// The load test of itodev (plan task 6.3, decision 26): up to 500 people at once, 10 times the peak, on the seed's
// data. Run it with `pnpm load:itodev` (scripts/load-itodev.mjs), which logs the demo buyer in, measures the
// neighbours and runs this file in k6 inside Docker. It writes nothing: no order, no message, no Pix.
//
// What each person does:
// - browsing (70%): the home, the catalog, an item or the kit, with a pause to read between pages;
// - waiting for the Pix (15%): the buyer's Pix page asked again every 4 s, as it will poll once the Pix exists (3.4);
// - in the chat (15%): the order's messages asked for every 4 s, as the order page does.
// People come in steps of 50 (STEP_SIZE), each step held for STEP, up to PEAK, which holds two steps more.
//
// The goals of dia 0: pages under 1 s, the Pix page (with its QR, after 3.4) under 3 s, a message within 5 s.
//
// The server is shared with other projects' production. The `neighbours` scenario asks each address of NEIGHBOURS
// (one read, every 5 s) and stops the whole test at once when one of them fails, or when the median of its last
// three answers is twice its time before the test (BASELINES, measured by the script).
import { check, sleep } from 'k6'
import exec from 'k6/execution'
import http from 'k6/http'
import { Trend } from 'k6/metrics'

const site = __ENV.SITE
const cookie = __ENV.BUYER_COOKIE
const pixOrder = __ENV.PIX_ORDER
const chatOrder = __ENV.CHAT_ORDER
const neighbours = (__ENV.NEIGHBOURS || '').split(',').filter(Boolean)
const baselines = (__ENV.BASELINES || '').split(',').filter(Boolean).map(Number)
const peak = Number(__ENV.PEAK || 500)
const stepSize = Number(__ENV.STEP_SIZE || 50)
const step = __ENV.STEP || '1m'

if (!site || !cookie || !pixOrder || !chatOrder) {
  throw new Error('SITE, BUYER_COOKIE, PIX_ORDER and CHAT_ORDER come from scripts/load-itodev.mjs.')
}
if (baselines.length !== neighbours.length) throw new Error('One baseline per neighbour.')

const pages = new Trend('page_ms', true)
const pix = new Trend('pix_page_ms', true)
const chat = new Trend('chat_poll_ms', true)
const neighbour = new Trend('neighbour_ms', true)

const ITEMS = [
  'perola-de-dano-nivel-4',
  'pedra-de-fortalecimento-nivel-5',
  'cupons-pacote-com-1000',
  'pet-germine-verde-3-estrelas',
  'princesa-risonha-feminino',
  'bau-de-cartao-tauren',
  'dom-de-anjo',
]
const CATEGORIES = ['perolas', 'pedras', 'pets', 'roupas', 'kits']

/** The people of one kind at each step: `share` of 50, 100, 150… up to the peak, held, then gone. */
function ramp(share) {
  const stages = []
  for (let people = stepSize; people <= peak; people += stepSize) {
    stages.push({ duration: step, target: Math.max(1, Math.round(people * share)) })
  }
  const top = stages[stages.length - 1]
  stages.push({ ...top }, { ...top }, { duration: step, target: 0 })
  return stages
}
const steps = ramp(1).length
/** The whole test, in seconds, for the neighbours' watch. */
const seconds = steps * (parseInt(step, 10) * (step.endsWith('m') ? 60 : 1))

/**
 * An sslip.io name carries its address (a-b-c-d.sslip.io is a.b.c.d): k6 uses it without asking sslip.io's DNS,
 * whose rare failures would otherwise read as a neighbour that failed and stop the test.
 */
const hosts = Object.fromEntries(
  [site, ...neighbours]
    .map((address) => address.replace(/^https?:\/\//, '').split(/[/:?]/)[0])
    .map((host) => [host, host.match(/(\d+)-(\d+)-(\d+)-(\d+)\.sslip\.io$/)])
    .filter(([, ip]) => ip)
    .map(([host, ip]) => [host, ip.slice(1).join('.')]),
)

export const options = {
  hosts,
  scenarios: {
    browsing: { executor: 'ramping-vus', exec: 'browse', stages: ramp(0.7) },
    pix: { executor: 'ramping-vus', exec: 'waitForPix', stages: ramp(0.15) },
    chat: { executor: 'ramping-vus', exec: 'readChat', stages: ramp(0.15) },
    ...(neighbours.length > 0
      ? {
          neighbours: {
            executor: 'constant-vus',
            exec: 'watchNeighbours',
            vus: 1,
            duration: `${seconds}s`,
          },
        }
      : {}),
  },
  thresholds: {
    // Stops the test: the site fails one request in five.
    http_req_failed: [{ threshold: 'rate<0.20', abortOnFail: true, delayAbortEval: '20s' }],
    // The goals: measured and reported, they do not stop the test.
    page_ms: ['p(95)<1000'],
    pix_page_ms: ['p(95)<3000'],
    chat_poll_ms: ['p(95)<5000'],
  },
  summaryTrendStats: ['avg', 'med', 'p(90)', 'p(95)', 'p(99)', 'max'],
}

const pick = (list) => list[Math.floor(Math.random() * list.length)]

/**
 * What a browser asks for. k6 asks for no compression unless told, and then downloads the home whole (225 KB
 * instead of 27 KB): the test then measures the internet of the computer that runs it, and compares each
 * neighbour with a time the script took with gzip (Node's fetch asks for it). k6 unpacks the answer itself.
 */
const COMPRESSED = { 'Accept-Encoding': 'gzip, deflate, br' }

function get(url, trend, params = {}) {
  const answer = http.get(url, {
    timeout: '20s',
    tags: { kind: trend.name },
    ...params,
    headers: { ...COMPRESSED, ...params.headers },
  })
  trend.add(answer.timings.duration)
  check(answer, { [`${trend.name} 200`]: (r) => r.status === 200 })
  return answer
}

export function browse() {
  get(`${site}/`, pages)
  sleep(2 + Math.random() * 3)
  get(`${site}/itens?categoria=${pick(CATEGORIES)}`, pages)
  sleep(2 + Math.random() * 3)
  get(`${site}/item/${pick(ITEMS)}`, pages)
  sleep(2 + Math.random() * 3)
  if (Math.random() < 0.2) {
    get(`${site}/kit/kit-bakufu-feminino-completo`, pages)
    sleep(2 + Math.random() * 3)
  }
}

const asBuyer = { headers: { cookie } }

export function waitForPix() {
  get(`${site}/pedido/${pixOrder}/pix`, pix, asBuyer)
  sleep(4)
}

export function readChat() {
  get(`${site}/api/orders/${chatOrder}/messages?after=0`, chat, asBuyer)
  sleep(4)
}

/** The last answers of each neighbour, in ms. */
const recent = neighbours.map(() => [])
const median = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)]

export function watchNeighbours() {
  neighbours.forEach((address, index) => {
    const answer = http.get(address, {
      timeout: '15s',
      redirects: 0,
      headers: COMPRESSED,
      tags: { kind: 'neighbour', neighbour: address },
    })
    neighbour.add(answer.timings.duration, { neighbour: address })
    const people = exec.instance.vusActive
    if (answer.status !== 200) {
      exec.test.abort(`${address} answered ${answer.status || answer.error} with ${people} people`)
    }
    const last = recent[index]
    last.push(answer.timings.duration)
    if (last.length > 3) last.shift()
    const limit = 2 * baselines[index]
    if (last.length === 3 && median(last) > limit) {
      exec.test.abort(
        `${address} took ${Math.round(median(last))} ms (normal ${baselines[index]} ms) with ${people} people`,
      )
    }
  })
  sleep(5)
}
