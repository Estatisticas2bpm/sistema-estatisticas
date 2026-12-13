# Conector Muse — produção, somente leitura

Edge Function `muse-cpc-estatisticas` no projeto Supabase de produção. Servidor MCP (Streamable HTTP, JSON) que entrega ao Muse **somente agregados estatísticos**, calculados com o mesmo código dos dashboards.

## Como garante leitura apenas

| Camada | Controle |
|---|---|
| Acesso | `Authorization: Bearer <token>` comparado ao SHA-256 do segredo `SIE_CPC_MUSE_TOKEN_SHA256`. Sem esse segredo, toda requisição é recusada (401). |
| Ferramentas | 9 ferramentas fixas de consulta. Não há SQL livre, escrita, recursos, prompts nem acesso a arquivos. |
| Banco | Cada leitura roda em `BEGIN READ ONLY` + `SET LOCAL ROLE sie_cpc_muse_leitor`. É um papel sem login, só com `SELECT` nas fontes dos dashboards e `EXECUTE` nas funções de leitura deles. Antes de ler, a transação confere o papel e o modo somente leitura. |
| Transporte | TLS verificado com a CA do Supabase (`SIE_CPC_MUSE_DB_CA_PEM`). Sem a CA, a função não conecta. |
| Dados liberados | Autorizado pelo responsável do sistema: as ferramentas estatísticas devolvem agregados; `listar_ocorrencias` lista BOs com número, endereço, coordenadas, comandante e VTR (até 100 por página, ou 20 com `completo=true`, que traz todos os campos cadastrados); `detalhar_ocorrencia` traz o cadastro completo de um BO (histórico, observações, guarnição, pessoas, apreensões) e os registros vinculados (TCO, CIPA). Só ficam de fora os campos técnicos de sincronização. |

## Conciliação com os dashboards

- As ocorrências e os TCOs vêm das mesmas RPCs das páginas: `obter_dados_dashboard_territorial` e `obter_tcos_dashboard_territorial`.
- As fontes especializadas usam as mesmas colunas e datas de `cipa-home.js`, `cipg-home.js` e `cpc-indicadores-dashboard.js`.
- Os cálculos executam o código literal de `naturezas-estatisticas.js`, `estatistica-indicadores.js`, `cipa-home.js`, `cipg-home.js`, `cpc-indicadores-dashboard.js` e dos auxiliares de `dashboard.html`. Esse código é copiado para `vendor.mjs` por `scripts/gerar-muse-cpc-vendor.cjs`.
- O teste `tests/muse-cpc-estatisticas-producao.test.cjs` reprova se `vendor.mjs` ficar desatualizado. Ele também executa o `renderizarPainel` original do CPC e exige cartões idênticos.
- O leitor vê o mesmo universo do Comando do CPC: a árvore ativa de unidades a partir de `CPC`. A migração `20261212200000` aborta se a contagem divergir.

## Relatórios com identidade visual

`identidade_visual(unidade)` devolve as logos (PMRR à esquerda, unidade à direita) como imagens anexadas e URLs públicas, o cabeçalho da capa, o título, o cabeçalho/rodapé das páginas e as seções do modelo de relatório da unidade (territorial, CPC, CIPA, Cavalaria, CIPG, CIPTUR e GIRO). Subunidades sem logo própria usam a da unidade superior.

As logos ficam embutidas em `logos.mjs`, gerado por `node scripts/gerar-muse-logos.cjs` (precisa do Playwright). O teste reprova se alguma logo do sistema mudar sem regerar o arquivo.

## Operação

- **Desativar na hora:** apague o segredo `SIE_CPC_MUSE_TOKEN_SHA256` no painel.
- **Trocar o token:** rode `scripts/gerar-token-muse.ps1`. Durante a troca, o segredo aceita até 3 hashes separados por vírgula.
- **Após mudar algum módulo dos dashboards:** rode `node scripts/gerar-muse-cpc-vendor.cjs` e publique a função de novo.
- **Remover por completo:** apague a função e execute o bloco de reversão comentado no fim da migração.
