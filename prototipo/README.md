# Protótipo aprovado (cópia de referência)

Fonte visual do site. Não é código do app; não edite aqui.

- `pranchetas/`: as telas aprovadas do canvas (https://claude.ai/artifact/LbSoS1tPm8U91nd676Uisf, versão 88). `Main.dc.html` é a home desktop (responsiva de 431 px para cima); `HomeCelular.dc.html` é a home até 430 px; as outras são `<Tela>.dc.html` (desktop) e `<Tela>Celular.dc.html`. Cada prancheta é HTML + CSS + um `<script type="text/x-dc">` com a lógica (componentDidMount).
- `imagens/`: as imagens dos itens que as pranchetas referenciam como `/_blob/<id>`; o arquivo aqui tem o mesmo `<id>` no nome.
- `design-system/`: tokens (`tokens.json`, claro e escuro), `components/bundle.css` e a documentação de cada componente (https://claude.ai/artifact/Q45QcRaVFWcDEiRK7Cm4vW).
- `painel/`: o desenho do painel da vendedora e da dona (tarefa 4.3), clicável, **ainda não aprovado**. Diferente do resto desta pasta, ele pode mudar até a aprovação.
