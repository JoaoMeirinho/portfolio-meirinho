# Proposta: texturas pré-renderizadas no Blender

Pedido do João (04/12/2026), depois de perguntar se valia usar o Blender: testar o
caminho híbrido. O Blender (Cycles) gera texturas de alta qualidade uma vez, offline,
e o shader WebGL continua cuidando de lente gravitacional, movimento, mouse/giroscópio
e do mergulho entre páginas.

## Por que híbrido e não vídeo/imagem pronta do Blender
- Vídeo ou imagem renderizada não reage ao mouse, ao giroscópio nem à transição.
- Arquivos de vídeo em tela cheia pesam muito para o celular.
- O que o Blender faz muito melhor que o celular em tempo real é **luz em volume**
  (gás emissivo, poeira que absorve) e ruído de alta qualidade com muitas oitavas.

## Requisitos
- Céu 360° realista: faixa da Via Láctea com gás volumétrico, bojo quente, faixas de
  poeira escura na frente do brilho, estrelas com distribuição natural.
- Textura do gás do disco mais orgânica, no mesmo formato da procedural.
- Nada pode travar a abertura: o site abre com as texturas procedurais e troca quando
  as do Blender terminam de baixar (céu com fade; disco com troca direta).
- Arquivos leves e versões menores para o celular.
- Scripts reprodutíveis no repositório (`tools/blender/`), sem interface do Blender.

## Critérios de aceite
- `?proc` na URL mantém as procedurais (comparação).
- Painel `?debug` mostra de onde vieram as texturas e quanto demoraram.
- Falha ao baixar → continua com as procedurais, sem erro na tela.
