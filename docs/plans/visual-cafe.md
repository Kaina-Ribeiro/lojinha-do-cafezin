# Plan: the café look and the OLED theme

Approved by Gabriel on 11/12/2026, over a whole proposal session: warm café tones in place of the dark blue in the
store and in the panel, a third theme "OLED" (pure black), and a theme menu with 3 options.

- Reference ("gabarito"): the public canvas https://claude.ai/artifact/6qw7f3kYXMuvZHPknqvVBg, tabs
  "Desktop · todas as telas, 3 temas" and "Mobile · todas as telas, 3 temas" (16 screens: 6 of the store, 10 of the
  panel, each in claro, escuro and OLED), plus the pages "Tema · menu com 3 opções" and "Tema OLED · exemplo".
- The approved layers were prototype overrides (`!important`) injected into screenshots of an older build. Here they
  become tokens (`prototipo/design-system/tokens.json` → `pnpm tokens`) and component CSS.

## Decided (do not revisit)

- Café replaces the dark blue in the store AND in the panel. The panel also gets the "dir3" structure: the side menu
  with icons from 1024 px, the store's pages inside it, a solid phone header, one kind of field, plain cards.
- OLED = `data-theme="dark"` + `data-tone="oled"`. Page, header, the home's sky and the hill are #000
  (`--sky-1..4`, `--sky-hill`); only the sunset band (`--sky-5..7`) and the orange glow under the header stay lit.
  Cards #0e0a07; secondary buttons keep a warm fill, never the page's colour.
- OLED, no gradient in a card (Gabriel, 11/12, option "A, sem degradê"): every card and block inside one is one
  colour; only lines (the 3 px top of the buy box) and the item's own frame and glow stay lit.
- The theme button opens a menu (Claro, Escuro, OLED); its icon is the current theme's (sun, moon outline, filled
  moon). Esc closes, arrows move, focus goes back to the button. Same button in the site header and `PanelHeader`.
  The choice persists like today's theme.
- Kept: the logo's circle (#1c1a48, brand), the game's quality colours (Raro, Excelente…), Discord's blue on the
  Discord button and avatar.

## Phases

| #   | Phase                                                                                                        | Status       |
| --- | ------------------------------------------------------------------------------------------------------------ | ------------ |
| 1   | Tokens café + OLED (generator writes the OLED block), fixed colours outside the tokens                       | done: PR #81 |
| 2   | Theme menu with 3 options (domain, boot script, `ThemeMenu`, focus and width e2e)                            | done: PR #82 |
| 3   | Site screens: compare the 6 store screens with the canvas in the 3 themes, fix the differences               | done: PR #90 |
| 4   | Panel structure "dir3": side menu at ≥1024 px, Loja pages inside it, phone tabs, `--d-*` palette, panel OLED | done: PR #86 |
| 5   | Panel screens: compare the 10 panel screens with the canvas in the 3 themes, fix the differences             | pending      |

Each phase is its own PR into `release/v0.1`. Done when: `pnpm check` and the e2e of the touched screens are green,
`hover.test.ts` and `light-scroll.test.ts` stay green, and the screenshots at 375, 768, 1024 and 1440 px in the
3 themes were compared side by side with the canvas, differences listed in the PR.

## Notes per phase

### Phase 1

- Every value comes from `final-loja.css` (site) of the proposal; the dir3 panel palette (`--d-*`) waits for phase 4.
- Fixed colours found by scanning `src/styles/*.css` for blue-violet hex and rgba (home search and chat, focus rings on
  the night, the account dot, dropdowns, dialogs' backdrop, shadows tinted navy, the login card in dark).

### Phase 2

- `ThemeMenu` replaces `ThemeButton` in the site header and `PanelHeader`; the menu's look comes from `mock-tema.mjs`
  of the proposal (196 px, rows of 48 px, `#24160f`, OLED `#1a110b`, orange ✓), 54 px under the top of the button.
- Compared with the canvas page "Tema · menu com 3 opções" at 375 and 1440 in the 3 themes: the same, pixel for pixel
  but the anti-aliasing of the icons.

### Phase 3

- Compared with the canvas at 375 and 1440 in the 3 themes, logged in as the owner like the canvas: the home, `/itens`,
  an item, the kit, "Finalizar compra" and "Termos de compra", 36 pairs. The same, pixel for pixel but the anti-aliasing
  of the words: phases 1 and 2 had left nothing to fix there, and these 36 captures are the same before and after.
- Different on purpose: in OLED the payment box of "Finalizar compra" is the card's colour with a divider on top, one
  pixel taller; the canvas still had the night with its glow (no gradient in a card, decided after it, PR #83). On the
  phone the canvas's photo of an item and of the kit has no buy bar: it is fixed at the bottom of the screen, so a
  whole-page capture shows it wherever the screen was.
- 768 and 1024 px are not in the canvas: the 6 screens were looked at whole in the 3 themes. Only the home had defects,
  the same in the 3 themes, fixed here and guarded by `e2e/widths.spec.ts`:
  - "Mais buscados" (768 to 880 px, and 431 to 520): "Pets" and "Kit Bakufu" fell alone to a second row. The label now
    goes above its four chips where the search block has no room for the five in one row (`@container` on `.hm-find`).
  - The trust strip (1000 to 1190 px, and 567 to 690): "Nunca pedimos senha" took two lines and its item four, with
    the titles at three heights. A title is one line, the titles of a row are level, and the column that needs more
    room takes it from the others.
  - The footer (768 to 819 px): "Lojinha do Cafezin" broke after "do". The name keeps one line beside its mark.
- The three fixes were measured too in the Chromium of the Playwright Linux image (the CI's wider words), on an iPad
  (WebKit) and on an Android tablet.
- Left as it is, a question for the owner: on the home from 768 to about 860 px (and 431 to 520) the placeholder of the
  search ends in "…" ("Buscar cupons, péro…"), with 204 px beside "Buscar" for a sentence of 301 px. It only fits with
  the button under the field, as on the phone, and that changes the drawing.
- Seen and left: at 1024 px the note under the first place's price takes two lines ("por pacote, à vista no Pix"), and
  so does the second step of the chat in "Por que comprar aqui". Both stay inside their boxes.
- Before and after: `docs/capturas/visual-cafe-fase-3/`, each screen at 375 and 1440 px and the home at 768 and 1024 px;
  `home-o-que-mudou-<theme>.png` has the three changes at full size, the defect marked on the before side.

### Phase 4

- `--d-*` became `panel-palette.css` (`--pn-*`, under `.pn`); the structure and the two surfaces (card, paper) are in
  `panel.css`. Gone: the band behind the title, the dashed stitches, the leather frame around the bag, the waves and
  the arc of time of the postmark. ARCHITECTURE, "The panel", has the menu and the widths.
- Compared with the canvas at 375 and 1440 in the 3 themes. Different on purpose: fields have the border of 3:1
  (`--line-field`), the canvas's was about 1.7:1; the arrow of a list box, which the prototype's layer had lost; the
  attributes are one table, not boxes in a box; the tabs of "Loja" on the phone are 44 px high, scroll to the open one
  and have 16 px, not 40, down to the title; the team's cards have a plain line.
- In OLED the bag of "Itens" is one colour of leather; the canvas still had its gradient (decided after it, PR #83).
- At 1024 px, not in the canvas, the page is one column beside the menu (the canvas's layer broke there).

### Left for phase 5

- Clicking "Pessoas" in the menu sends the role of every person again, unchanged, and shows "… agora é Comprador"
  (`use-typed-early.ts` takes React's lists for lists changed by hand; since PR #48). Not a matter of looks: a fix of
  its own.
