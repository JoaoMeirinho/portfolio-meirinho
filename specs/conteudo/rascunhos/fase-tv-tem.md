# Rascunho: fase TV TEM (v2, 05/12/2026)

Fonte: relato do João no thread (05/12/2026). **Publicação dos números com o nome TV TEM aprovada pelo João.**
Sem nomes de sistemas internos nem código.

## Órbita
- **Kicker:** Fase 03 · 2025–agora
- **Título:** TV TEM
- **Frase de impacto:** Relatórios que levavam 15 minutos agora abrem em segundos.
- **Métrica destaque:** 15 min → 5–7 s
- **Tags:** Laravel · ASP.NET · SQL Server · Stored procedures · Docker

## Disco: cartões STAR

### 1. Relatórios de um sistema de 20 anos
- **S/T:** O sistema de gestão orçamentária da TV TEM, em ASP.NET e em produção há mais de 20 anos,
  tinha relatórios que levavam cerca de 15 minutos para carregar, além de bugs críticos.
- **A:** Reescrevi as queries e stored procedures dos relatórios mais pesados, usei linked servers
  para a comunicação entre bancos SQL Server e apliquei cache. Também corrigi erros na geração de
  relatórios muito usados, falhas de permissionamento e erros na exibição de valores.
- **R:** Os relatórios passaram a carregar em 5 a 7 segundos, **mais de 99% mais rápido**
  (cerca de 130 a 180 vezes).

### 2. Portal de faturas e cobranças
- **S/T:** O envio de faturas e cobranças era manual: reunir documentos, redigir e-mails e disparar
  um por um.
- **A:** No portal interno em Laravel, construí a geração e o envio dos documentos de fatura e boa
  parte do módulo de cobrança: modelagem de dados, regras de negócio, geração de documentos e envio.
- **R:** O processo ficou **pelo menos 60% mais rápido** que o anterior.

## Além do horizonte (sem código)
Diagrama genérico "antes e depois" do relatório: consulta pesada direto no banco → consulta
otimizada + camada de cache. Mostra o raciocínio sem expor o sistema.

## Perguntas abertas
- Volume aproximado de faturas/cobranças por mês (opcional, reforça o cartão 2).
- O cache dos relatórios ficou onde (banco, aplicação)? Só para o diagrama ficar fiel.
