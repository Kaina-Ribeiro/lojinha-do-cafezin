# Protótipo aprovado (cópia de referência)

Fonte visual do site. Não é código do app; não edite aqui.

- `pranchetas/`: as telas aprovadas do canvas (https://claude.ai/artifact/LbSoS1tPm8U91nd676Uisf, versão 88). `Main.dc.html` é a home desktop (responsiva de 431 px para cima); `HomeCelular.dc.html` é a home até 430 px; as outras são `<Tela>.dc.html` (desktop) e `<Tela>Celular.dc.html`. Cada prancheta é HTML + CSS + um `<script type="text/x-dc">` com a lógica (componentDidMount).
- `imagens/`: as imagens dos itens que as pranchetas referenciam como `/_blob/<id>`; o arquivo aqui tem o mesmo `<id>` no nome.
- `design-system/`: tokens (`tokens.json`, claro e escuro), `components/bundle.css` e a documentação de cada componente (https://claude.ai/artifact/Q45QcRaVFWcDEiRK7Cm4vW).
- `painel/`: o desenho aprovado do painel da vendedora e da dona (tarefa 4.3), clicável. Comece pelo `README.md` de lá.
- **Acabamento e espaçamento (10/12/2026):** o Gabriel escolheu o acabamento "Relevo" e os mínimos de espaçamento, que valem
  mais que este protótipo. O site (`src/styles`) é a referência. `design-system/acabamento-relevo.css` leva o acabamento às
  pranchetas: está colado no fim do `<style>` de cada uma e do `bundle.css`, entre as marcas `acabamento-relevo:start` e
  `:end`. Mudou o arquivo? Cole de novo nas 26. O painel (`painel/painel.css`) já foi editado direto.
