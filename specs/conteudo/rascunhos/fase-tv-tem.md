# Rascunho: fase TV TEM (v1, 05/12/2026)

Fonte: relato do João no thread (05/12/2026). Números a confirmar se podem ser publicados.
Sem nomes de sistemas internos nem código.

## Órbita
- **Kicker:** Fase 03 · 2025–agora
- **Título:** TV TEM
- **Frase de impacto:** Relatórios que levavam 15 minutos agora abrem em segundos.
- **Métrica destaque:** 15 min → 5–7 s
- **Tags:** Laravel · ASP.NET · SQL · Cache · Docker

## Disco: cartões STAR

### 1. Relatórios de um sistema de 20 anos
- **S/T:** O sistema de gestão orçamentária da empresa, em ASP.NET e em produção há mais de 20 anos,
  tinha relatórios que levavam cerca de 15 minutos para carregar, além de bugs críticos.
- **A:** Analisei as consultas mais lentas, reescrevi e otimizei as queries e adicionei cache nos
  relatórios, além de corrigir falhas críticas no legado.
- **R:** Os relatórios passaram a carregar em 5 a 7 segundos, **mais de 99% mais rápido**
  (cerca de 130 a 180 vezes).

### 2. Portal de faturas e cobranças
- **S/T:** O envio de faturas e cobranças era manual: reunir documentos, redigir e-mails e disparar
  um por um.
- **A:** Ajudei a desenvolver um portal interno em PHP com Laravel que centraliza os documentos e
  automatiza a montagem e o envio das cobranças.
- **R:** O processo ficou **pelo menos 60% mais rápido** que o anterior.

## Além do horizonte (sem código)
Diagrama genérico "antes e depois" do relatório: consulta pesada direto no banco → consulta
otimizada + camada de cache. Mostra o raciocínio sem expor o sistema.

## Perguntas abertas
- Esses números podem ser publicados? E o nome "TV TEM" junto deles?
- Que técnicas exatamente: índices, reescrita de joins, procedures, paginação? Que cache (memória,
  Redis, cache de saída do ASP.NET)?
- No portal, qual foi a sua parte? Quantas faturas por mês, mais ou menos?
- Quais foram os bugs críticos (sem detalhe sensível)?
