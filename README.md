# portfolio-meirinho

Portfólio pessoal do João Meirinho: storytelling semi-gameficado em volta de um buraco negro
renderizado em tempo real (WebGL2). Protótipo v0.7.

![Home](docs/screenshots/d-home.png)

## Rodar

```bash
npm install
npm run dev          # https://localhost:5173 (e https://IP-DO-PC:5173 na rede; aceite o aviso de certificado)
npm run dev:http     # mesmo servidor em HTTP (o giroscópio do celular não funciona assim)
npm run build        # gera dist/ (GitHub Pages)
npm run build:single # gera dist-single/index.html (um arquivo só, para preview)
```

## Como navegar
- Menu: mouse, ou ↑ ↓ e Enter. Rolar/deslizar também avança uma fase.
- Nas fases: ← → / roda / swipe trocam de fase, Esc volta ao menu.
- Mova o mouse (ou incline o celular) para orbitar o buraco negro.

## Documentação
Todo o contexto de funcionalidades, decisões e pendências fica em [`specs/`](specs/README.md).
Atualize os arquivos de lá junto com o código.

## Desempenho
Abra com `?debug` no fim da URL (ex.: `http://IP-DO-PC:5173/?debug`) para ver fps, resolução interna
e se a qualidade adaptativa reduziu algo. Detalhes em `specs/black-hole-hero/`.
