# CONTEXTO MESTRE — SIE-CPC / PMRR

**Levantamento-base em:** 07/12/2026. **Última atualização verificada:** 10/12/2026. **Escopo:** Sistema Integrado de Estatísticas Operacionais do Comando de Policiamento da Capital (SIE-CPC). **Repositório:** [Estatisticas2bpm/sistema-estatisticas](https://github.com/Estatisticas2bpm/sistema-estatisticas).

> **Fonte oficial e permanente de continuidade, decisão institucional de 07/12/2026:** o documento reside **exclusivamente** na branch `docs/contexto-mestre-sie-cpc-20261207`. **Não precisa e não deve ser integrado à `main`** nesta política. O ChatGPT está permanentemente autorizado a atualizar *somente este arquivo Markdown* nessa branch quando houver mudanças relevantes durante interações com o projeto, verificando gravação e informando o commit. Isso não constitui monitoramento nem trabalho em segundo plano.
>
> **Regra de segurança:** não registrar credenciais, tokens, dados pessoais, números ou relatos de BO, dados individuais de policiais/vítimas/suspeitos, coordenadas operacionais ou resultados policiais sensíveis. Inventário de arquitetura e nomes de tabelas não é autorização para consultar linhas operacionais.

## Decisão permanente de governança documental — 07/12/2026

1. **Local oficial:** `docs/contexto-mestre-sie-cpc-20261207` é a branch **permanente e exclusivamente documental** para o arquivo `CONTEXTO_MESTRE_SIE_CPC.md`. A `main` é independente e não é destino de merge deste documento.
2. **Autorização contínua e restrita:** o ChatGPT pode atualizar **apenas este arquivo** na branch documental, durante interações futuras em que uma mudança relevante seja comprovada, sem pedir nova autorização para essa edição documental. Antes de cada atualização, deve reler a versão atual, verificar efeitos automáticos, preservar dados sensíveis, atualizar evidências e, após a escrita, fazer leitura de confirmação e informar o SHA do commit. Não executar atualizações em segundo plano; não presumir conexão disponível.
3. **Gatilhos verificados:** `.github/workflows/ci.yml`, único workflow encontrado em `.github/workflows/` da `main`, usa `push: branches: [main]` e `pull_request: branches: [main]`, além de `workflow_dispatch`. A branch documental não se enquadra nos filtros de `push` e não possui PR para `main`. A consulta de Actions não encontrou execuções na branch documental. O último histórico observado de GitHub Pages mostra build e deploy sobre commit da `main` ([execução](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/46016126542)). **Conclusão limitada à configuração e às execuções verificadas:** o commit exclusivamente na branch documental não acionou esses workflows nem publicação observável; não é garantia contra futuros gatilhos alterados, configurações de Pages não expostas ao conector ou webhooks externos.
4. **Controles de acesso — avaliação com ressalva:** repositório **público**, conexão GitHub oficial com permissão **admin**, nenhum *ruleset* retornado e `main` sem proteção. A consulta da proteção específica da branch documental não pôde ser completada no conector. **Não é possível confirmar controles de integridade suficientemente restritos para uma fonte permanente.** Qualquer colaborador com escrita pode potencialmente editar, reescrever ou excluir a branch, conforme políticas externas. Recomenda-se revisão administrativa dos colaboradores e regras de proteção/ruleset da branch contra force-push, exclusão e escrita não revisada, sob autorização própria. **Nenhuma configuração de acesso foi alterada.**
5. **Restrições preservadas:** não alterar código funcional, workflows, migrações, infraestrutura, segredos, autorizações de usuários, projeto operacional, deploy, contas pagas ou a `main` com base nesta autorização documental. Não acessar nem alterar recursos da MACUXI na Mata.
6. **Evidência da decisão:** pedido explícito do responsável pelo projeto na conversa de 07/12/2026; avaliação de workflow, execução de Pages, permissões e rulesets via consultas de leitura na mesma data.

## Como interpretar este documento e suas evidências

- **IMPLEMENTADO NO CÓDIGO:** arquivo/rotina constatado no GitHub; não prova acesso funcional por usuário.
- **APLICADO NO BANCO DE PRODUÇÃO:** tabela, coluna, função ou migração constatada por consulta de metadados; não prova qualidade dos registros nem telas.
- **TESTADO AUTOMATICAMENTE:** teste com evidência de execução e resultado; a mera existência de teste não basta. Testes sintéticos não equivalem a usuários reais.
- **HOMOLOGADO:** aprovado com cenários, perfis, dados de referência e responsável institucional, documentados; **não presumir homologação**.
- **PUBLICADO:** versão estática efetivamente publicada no GitHub Pages ou função/migração efetivamente instalada no projeto de produção; publicação não significa homologação.
- **EM DESENVOLVIMENTO / DESATIVADO / PENDENTE:** distinguir código em branch, bloqueio deliberado e funcionalidade não implementada.
- Estado é um **retrato datado**; confirmar commit, migrations, status do ambiente e CI na próxima retomada antes de executar ações.

### Fontes primárias da revisão

1. Conversas anteriores deste projeto, usadas **somente para decisões e requisitos declarados pelo usuário**. Onde uma decisão não foi comprovada em código/testes, marcar como diretriz e não como entrega.
2. GitHub `main`, commit verificado `4473dfa44fe2c928bcd9fba2678c0c95dacbf74a`: [código](https://github.com/Estatisticas2bpm/sistema-estatisticas/tree/main), [commit](https://github.com/Estatisticas2bpm/sistema-estatisticas/commit/4473dfa44fe2c928bcd9fba2678c0c95dacbf74a); [plano de refinamento](PLANO_REFINAMENTO_SIE_CPC.md); [roteiro institucional](HOMOLOGACAO_SIE_CPC_2026.md).
3. Supabase **SIE-CPC** (projeto operacional, região São Paulo): metadados de tabelas, colunas, funções Edge e histórico de migrações consultados somente em leitura em 07/12/2026. **Nenhuma linha com dados policiais pessoais foi extraída.**
4. Supabase **sie-cpc-ia-homologacao** (projeto separado): estado, objetos e migrações consultados somente em leitura.
5. IA experimental: [PR #152](https://github.com/Estatisticas2bpm/sistema-estatisticas/pull/152) e [resultado de homologação parcial](https://github.com/Estatisticas2bpm/sistema-estatisticas/blob/feature/ia-cpc-admin-comandante-20261111/docs/IA_CPC_HOMOLOGACAO_HOSPEDADA_RESULTADOS_2026-11-27.md).
6. Automação: [workflow da `main`](.github/workflows/ci.yml), [última CI da `main` observada — falhou](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/46016127564), [GitHub Pages — build e deploy concluídos](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/46016126542), ambos sobre o commit `4473dfa...`.

## 1. Objetivos e finalidade do sistema

- Centralizar o registro, consulta, análise, auditoria, indicadores, relatórios e acompanhamento estatístico do policiamento sob o CPC/PMRR, com painéis individuais e consolidação executiva.
- Reduzir redigitação de informações mediante importação/leitura assistida de BO, PPE e outros documentos; **o operador valida, ajusta e confirma antes de salvar**.
- Respeitar peculiaridades de 1º BPM, 2º BPM, BOPE e subunidades, Cavalaria, CIPA, CIPG, CIPTUR, GIRO e CPC; não confundir ocorrências criminais, abordagens, autos, serviços, fiscalizações ou atividades informativas.
- Criar trilhas estatísticas verificáveis, cruzamento de período/unidade/fonte, mapas, comparações e exportação, preservando registro de origem e segurança.
- Suportar decisão de gestão **com dados qualificados**. Os gráficos não comprovam causalidade; não devem recomendar automaticamente medidas contra pessoas ou territórios com dados inconsistentes.
- **Não** substituir boletim, investigação, laudo, decisão administrativa, autorização institucional ou fiscalização humana.

## 2. Arquitetura e tecnologias utilizadas

| Camada | Evidência e tecnologia | Estado |
| --- | --- | --- |
| Frontend | Aplicação multipágina com HTML, CSS e JavaScript no repositório; arquivos como `index.html`, `cadastro-base.html`, `consulta.html`, `dashboard-cpc.html`, `dashboard.html`, `mapa-criminal.html`, `relatorio.html` | Código na `main`; site estático no Pages |
| Hospedagem web | GitHub Pages: https://estatisticas2bpm.github.io/sistema-estatisticas/ | Deploy registrado; experiência autenticada por perfil não revalidada nesta auditoria |
| Cliente/backend | `@supabase/supabase-js@2` no navegador; PostgreSQL, PostgREST, RPCs, Auth, RLS e Supabase Edge Functions | Integração presente; ambiente operacional ativo |
| Gráficos | Chart.js v4 no dashboard CPC e outros componentes JS de indicadores | Código presente; reconciliação final pendente |
| Cartografia | Leaflet e agrupamento de marcadores, mapas por natureza/unidade e mapa de calor; módulos `mapa-cpc-profissional.js` e `mapa-unidade-profissional.js` | Código presente; inspeção visual real pendente |
| Documentos | Extratores/normalizadores JS para PDF, BO e PPE; `pdf-importer-core.js`, `pdf-historico.js`, módulos específicos CIPA e relatórios de unidades | Código e testes; exatidão documental caso a caso não homologada integralmente |
| Segurança de navegação | `auth-config.js`, `auth-guard.js`, `login.html`, `mfa.html`, `sessoes.html`; autorização efetiva deve ocorrer também no servidor/RLS | Código na `main`; testes de perfis reais ainda necessários |
| Banco versionado | SQL em `supabase/migrations/`, SQL legado/apoio em `migrations/`; migrações efetivas conferidas no Supabase | Banco evoluído; nem todo SQL no GitHub corresponde automaticamente a migração aplicada |
| Testes | GitHub Actions Node 22, contratos JS/CJS e verificação de scripts HTML/JS; testes SQL/integração IA na branch de desenvolvimento | CI `main` atualmente com falhas; IA sintética testada em branch |

Não foi evidenciado um backend monolítico Node permanentemente hospedado: o frontend é estático, com lógica segura concentrada em políticas, RPCs e Edge Functions do Supabase. Não expor chaves de serviço no navegador.

## 3. Infraestrutura e integrações

**GitHub oficial:** `Estatisticas2bpm/sistema-estatisticas`; branch padrão `main`, sem proteção de branch identificada na consulta disponível; não há rulesets retornados. O último HEAD verificado foi `4473dfa...` (27/11/2026). Revalidar antes de qualquer escrita.

**Produção Supabase:** projeto denominado `sistema-estatisticas-2bpm`, na região `sa-east-1`, status `ACTIVE_HEALTHY` na verificação; serviços instalados: `admin-users` (autenticação/administração), `perfil-operacional` e `google-sheets-sync`. A presença histórica desta última Edge Function **não significa integração Google Sheets ativa**.

**Homologação de IA:** projeto isolado `sie-cpc-ia-homologacao` na mesma região, `ACTIVE_HEALTHY`; Edge `ia-cpc` ativa **apenas nesse projeto**, com verificação JWT habilitada. Não importar base policial para homologação.

**Google Sheets:** decisão institucional de **encerramento total em 18/10/2026**, incluindo 1º e 2º BPM; PostgreSQL tornou-se fonte única. Há documentação e vestígios históricos (outbox/arquivos de auditoria/Edge legada), mas o fluxo não deve ser reativado sem nova autorização, conforme [documentação de encerramento](docs/GOOGLE_SHEETS_MULTIUNIDADE.md). O README de `google-apps-script/` contém instruções históricas **superadas** por essa decisão.

**Integrações de IA:** proposta de OpenAI na branch experimental, mas sem `OPENAI_API_KEY` homologada em produção, sem liberação de API paga e sem Edge `ia-cpc` no projeto operacional. Nem compras nem recargas automáticas autorizadas.

**Possíveis efeitos automáticos do GitHub:** `.github/workflows/ci.yml` aciona testes em todo `push` na `main` e PR direcionado à `main`; não contém deploy explícito. **Separadamente**, GitHub Pages gerou build **e deploy** no mesmo SHA e instante de um `push` na `main`. Assim, um simples arquivo Markdown nessa branch **pode disparar nova publicação do site**. Não fazer esse commit sem autorização específica para esse efeito automático. Não há garantia de ausência de outros webhooks externos não acessíveis pela leitura.

## 4. Estrutura do banco de dados

**Fotografia de metadados em 07/12/2026:** 66 tabelas observadas entre `public` e `private`; 164 entradas de migração no Supabase operacional. Esses totais são de estrutura, não de BOs. Não copiar dados pessoais para documentos de continuidade.

**Núcleo operacional e organizacional:**
- `public.ocorrencias`: identificação documental, data e hora do fato, natureza(s), unidade/subunidade, localização, origem, indicadores numéricos, pessoas em campos estruturados, histórico/observações, autoria, status de registro e referências de documentos. Dados pessoais **não** devem ser reproduzidos aqui.
- `public.tcos`: TCO associado ou independente segundo contrato próprio; não equiparar automaticamente TCO a BO.
- `public.unidades`: unidades e hierarquia (incluindo `parent_id`, `tipo` e agregação de descendentes).
- `public.perfis_usuarios`, `usuarios_unidades_escopo`, `modulos_sistema`, `unidades_modulos`: perfis, permissões por módulo, unidade principal e escopo.
- `public.sessoes_presenca`, `sessoes_revogadas`, `logs_sistema`: atividade e auditoria de acesso.
- Catálogos: `tipos_ocorrencia`, `subtipos_ocorrencia`, `bairros`, `enderecos_padronizados`, `comandantes`, `escolas`, `escolas_aliases`.

**Conjuntos especializados:**
- CIPA: `cipa_ocorrencias_ambientais`, `cipa_autos_infracao`, `cipa_termos_embargo`, `cipa_fauna`, `cipa_educacao_ambiental` e tabelas auxiliares de documentos e cadastro.
- CIPTUR: `ciptur_autos_infracao`, `ciptur_catalogo_infracoes`, `ciptur_agentes_transito`.
- GIRO: `giro_abordagens`, `giro_acessos_abordagem`, `giro_abordagens_exclusoes`.
- Cavalaria: `cavalaria_servicos_produtividade`, além de campos específicos do PPE/cadastro de ocorrência.
- CIPG: `cipg_servicos_guarda`, `cipg_eventos_guarda`, `cipg_postos`, `cipg_acessos_caderno`.
- BOPE/CPC e território: `bope_origens_ocorrencia`, `territorio_cpc_aisc`, `territorio_cpc_sisc`, `territorio_cpc_setores` e aliases territoriais.
- Naturezas documentais/PPE: `naturezas_ppe`, `ocorrencias_naturezas_ppe`, `naturezas_ppe_divergencias`, `naturezas_ppe_auditoria`, `ppe_tipos_integracao`.
- Históricos de integração/retificação sob schema `private`, separados do uso operacional.

**Homologação IA:** 14 tabelas entre `public` e `private`, com estrutura mínima **fictícia** e carteira isolada: `private.ia_cpc_usuarios`, `ia_cpc_recargas`, `ia_cpc_consumo`, `ia_cpc_alocacoes`, `ia_cpc_excedentes`, `ia_cpc_debitos_excedentes`, `ia_cpc_conciliacoes`. Duas migrações instaladas no projeto de testes; não confundir com produção.

**RLS:** verificada ativa nas tabelas operacionais públicas inspecionadas e nas tabelas da IA hospedada. Há objetos em `private` com RLS desabilitada no inventário de produção; isso **não comprova vulnerabilidade**, pois depende dos grants e schemas expostos. Exige auditoria de privilégios antes de concluir segurança integral.

## 5. Funcionalidades implementadas

A tabela indica **presença em código/banco**, **não homologação automática**.

| Funcionalidade | Implementação verificada | Evidência/limitação |
| --- | --- | --- |
| Login, perfis, múltiplas unidades, escopo e sessão | Frontend na `main`, Auth/RLS/RPC e funções administrativas em produção | Validar acesso cruzado de perfis reais; não presumir que toda interface foi homologada |
| Cadastro de BO com leitura prévia de PDF e revisão | Cadastro HTML/JS e núcleo de extração presentes | Testes de regressão existem; conferência de amostras e dados históricos pendente |
| Consulta e auditoria | `consulta.html`, `auditoria.html`, `auditoria-exportacao.js`, logs e trilha CPC | Relatórios devem respeitar RLS e origem |
| Dashboard completo e painel unificado CPC | `dashboard.html`, `dashboard-cpc.html`, indicadores, séries, filtros e detalhamento | Implementação na `main`; aceite estatístico completo por unidade pendente |
| Relatórios PDF por unidade | `relatorio.html`, módulos próprios 2º BPM, CIPA, BOPE e especializados | Testes de contrato; revisão visual A4 e conciliação documental pendentes |
| Mapas CPC e individuais | Mapas criminal, território, modos de agrupamento, ponto e calor, dados georreferenciados | Não inferir posição de registros sem coordenadas; testes visual/mobile pendentes |
| TCOs e painel temporal | `tco.html`, `tco-rapido.html`, `analise-temporal.html` e estrutura no banco | Fonte e período devem ser conciliados |
| BOPE e subunidades | `bope-painel.js`, `bope-subunidades.js`, campos e vínculos de origem | Identidade/indicadores condicionados à unidade; aceite por subunidade pendente |
| CIPA ambiental e PPE | Extrator CIPA, autos, embargos, fauna, relatórios e banco especializado | Datas documentais distintas; validação de PPEs originais pendente |
| CIPTUR | Autos, catálogo, indicações de remoção, etilômetro e relatórios | Quantidade de autos com remoção não equivale a veículos únicos removidos |
| GIRO | Cadastro e ranking de abordagens, autorizações individuais, indicadores e mapa | Regras exclusivas e revogação exigem testes com perfis reais |
| CIPG | Caderno/serviços/eventos de guarda, postos, relatórios e controle de acesso | Itens no código/banco; não confundir serviço sem alteração com BO |
| Cavalaria | Produtividade de serviço, eventos, PPE, modalidades de policiamento | Serviços não são necessariamente ocorrências; dados especializados incompletos não justificam marcar como homologado |
| PPE/catálogo documental de naturezas | Estrutura e migrações recentes, interface administrativa específica | Novo contrato precisa regressão e revisão de naturezas ambíguas |
| Identidade visual por unidade | Capas/brasões e estrutura por unidade/specialidade no frontend | Revisar responsividade e conformidade institucional |

**Publicado no site:** a `main` alimenta o GitHub Pages, cujo último deploy observado (27/11/2026) concluiu com sucesso. **Aplicado no backend:** as tabelas/migrações e três Edge Functions listadas no ambiente operacional. **Não foi comprovada nesta auditoria homologação integral das funcionalidades acima com todos os perfis e documentos reais.**

## 6. Funcionalidades em desenvolvimento

1. **IA CPC (PR #152; Draft, não mesclado):** `ia-cpc.html`, Edge `ia-cpc`, análise de indicadores consolidados e orçamento pré-pago manual. A implementação, carteira e testes sintéticos estão na branch `feature/ia-cpc-admin-comandante-20261111`; **não** na produção. Regras de acesso para duas identidades designadas. O ambiente hospedado da IA foi criado e passou testes SQL reversíveis, porém faltam contas reais fictícias via Auth e teste de Edge end-to-end.
2. **Unificação/precisão estatística:** normalização de naturezas, múltiplas naturezas por BO e recortes consolidados; as últimas mudanças exigem correção de regressões e verificação com fontes reais.
3. **Homologação executiva CPC e dashboards especializados:** conciliar cartão, painel, consulta, drill-down, CSV e PDF na mesma unidade/data/fonte.
4. **Melhoria da extração documental:** precisão do histórico, separação de campos, limpeza integral após salvar e preservação da edição humana.
5. **Mapa e relatório institucional:** checagem real de dispositivos, desempenho, mapas sem coordenadas inventadas e visualização de PDFs longos.
6. **Auditoria de permissões:** sessão real, RLS, leitura/edição cruzada, ações administrativas e funções SQL privilegiadas.
7. **Sincronização da branch IA com a `main`:** PR #152 ainda não mesclável (`mergeable=false` na leitura de 07/12/2026); não rebase/merge nesta etapa.

## 7. Funcionalidades pendentes ou deliberadamente suspensas

- **Modo TV do CPC: SUSPENSO por decisão institucional**, inclusive para ADMIN; manter código preservado e bloqueio até revisão após representatividade de dados, sem reativação automática. [Referência](docs/MODO_TV_CPC_SUSPENSAO_TEMPORARIA.md).
- **Fluxos da Seção:** bloqueado no `auth-guard.js`; não declarar disponível apesar de `fluxos.html` existir.
- **IA em produção:** não implantada; faltam homologação completa, API/controle financeiro validados, contas individualmente designadas, autorização para pagamento, revisão da privacidade e publicação específica.
- **Armazenamento privado dos PDFs originais:** o roteiro de refinamento observa ausência de bucket privado de anexos de BO naquele marco; confirmar desenho e autorização antes de afirmar que PDFs são preservados.
- **Homologação institucional geral:** assinaturas/aceite dos painéis, BO/PPE, mapas, PDFs, CSV, regras de unidade, tabelas especializadas e dispositivos reais; [roteiro](HOMOLOGACAO_SIE_CPC_2026.md).
- **Correção da CI da `main`:** testes `tests/admin-multiunidade.test.js` e `test-naturezas-estatisticas.cjs` falharam no último run observado; não alterar código funcional durante este levantamento.
- **Revisão de avisos do Supabase Security Advisor** antes de uma aprovação de segurança abrangente.

## 8. Decisões técnicas anteriores

- Centralizar a fonte operacional no PostgreSQL Supabase e **encerrar Google Sheets** em 18/10/2026; preservar trilha histórica protegida.
- Separar atividade estatística especializada (CIPA, CIPTUR, Cavalaria, GIRO, CIPG) de ocorrência/BO e evitar somas indevidas.
- Manter hierarquia de unidades, subunidades e escopo CPC; consolidação de leitura **não concede** escrita operacional.
- Preferir RLS/RPC e verificação de sessão no servidor a confiar apenas em menus ocultos no frontend.
- Exibir erro ou indisponibilidade de consulta diferente de zero estatístico legítimo.
- Preservar conteúdo documental, retificações auditáveis e critérios de data explícitos; não alterar em lote sem plano de reversão.
- Para IA: somente dados agregados e minimizados, sem nomes, histórico integral, PDF, identificadores ou pergunta literal enviados ao modelo; bloquear relatos até validação institucional.
- Controle financeiro da IA manual e pré-pago; orçamento local com validade por lote, reserva atômica e conciliação auditada; **sem compra automática ou liberação de API paga**.
- Suspender o Modo TV do CPC até existir representatividade temporal e aceite.
- Preferência operacional declarada nas conversas: mudanças autônomas por GitHub/Supabase conectados, sem Codex salvo necessidade, respeitando autorizações.

## 9. Regras de negócio a preservar

1. **Unidade e hierarquia:** cada BO, serviço, auto ou abordagem conserva unidade de origem e, quando houver, subunidade; não duplicar pai/filha em consolidados.
2. **Naturezas:** manter rótulo estatístico curto para descrições normativas extensas (por exemplo, VIAS DE FATO); consolidar grupos relacionados conforme catálogo de natureza aprovado. Solicitação de agrupamento **Maria da Penha/Violência Doméstica** inclui ameaças, lesões e violências domésticas pertinentes, mas o **aceite da implementação atual precisa ser verificado**, especialmente diante da falha de teste de naturezas da `main`.
3. **Unidade estatística:** contagem de BO distinta de número de prisões, conduzidos, autos, pessoas, serviços, material e abordagens. Declarar medida e fonte.
4. **Datas:** distinguir fato/ocorrência, elaboração de PPE/documento, inserção no sistema, autuação, embargo, serviço e abordagem. No GIRO, a série diária deve respeitar o fuso **America/Boa_Vista (UTC−04)**.
5. **CIPA:** operações, fauna, multas, áreas constatadas e áreas embargadas têm fatos e datas próprios; evitar dupla contagem e supor perícia pelo texto.
6. **CIPTUR:** `houve_remocao` representa auto com indicação de remoção, não veículo distinto removido.
7. **CIPG/Cavalaria:** relatório e serviço informativo podem ter valor estatístico sem ser BO criminal.
8. **Cadastros:** leitura de PDF é sugestão; operador revisa, corrige e salva; formulário deve limpar **todos** os campos para evitar contaminação pelo registro anterior.
9. **Origem de ocorrências:** houve decisão de examinar relatos recentes para classificar origem; tratar evidência histórica e regras já aplicadas com cautela. **Indicador de policiais/autoridades envolvidos** deve iniciar nos **novos cadastros**, sem reclassificação retroativa automática; respeitar escopo de acesso restrito ao CPC.
10. **Erro versus ausência:** resultados não carregados não são zeros; não preencher valores fictícios, coordenadas ou autorias presumidas.
11. **Privacidade:** qualquer estatística de pessoas ou relato requer minimização, finalidade legítima, controle de acesso e validação.
12. **Qualidade:** confrontar indicadores entre cadastro, dashboard, consulta e relatório sob filtros equivalentes e status documental correto.

Regras anotadas a partir de conversas são **diretrizes de produto**. Onde não houve inspeção ou teste específico, não elevá-las artificialmente a status de implementadas/homologadas.

## 10. Segurança e níveis de acesso

- Perfis observados na configuração web: `ADMIN`, `ESTATISTICA`, `OPERADOR`, `COMANDANTE`, `CONSULTA`, sujeitos também a unidades, módulos e RLS. Administração dispõe de visão ampliada; usuários de unidade devem ver apenas escopo autorizado.
- O comandante CPC utiliza o painel de consolidação, em caráter de leitura; não receber automaticamente edição de registros de outras unidades. Permissões de página são apenas uma camada de proteção, não o limite definitivo.
- Controle de sessões com revogação, RLS, logs e funções administrativas está presente no banco/código. Autenticação real por dispositivo, perfis cruzados e múltiplas sessões ainda exige homologação periódica.
- IA: permitir **exatamente duas identidades aprovadas**, uma conta ADMIN e uma conta COMANDANTE com unidade principal CPC. Não estender a todos os integrantes de qualquer perfil com o mesmo nome. Acesso à carteira/Edge bloqueado por padrão.
- Na homologação hospedada, testes SQL transacionais com cinco identidades sintéticas aprovaram os cenários de autorizado/negado, revogação/expiração e saldo zero; **não** houve login real persistido. Validar Auth/Edge/navegador separadamente antes do uso.
- Auditoria de segurança do Supabase operacional em 07/12/2026 identificou avisos em funções `SECURITY DEFINER` executáveis por papéis de API e aviso de proteção de senhas vazadas. São **achados de revisão**, não prova isolada de invasão. Verificar funções, grants e finalidade em procedimento específico; não expor segredos nem alterar políticas sem autorização. [Orientação Supabase](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable).

## 11. Histórico de desenvolvimento (marcos rastreáveis)

| Período | Marco e base de evidência |
| --- | --- |
| Agosto/2026 | Núcleo de BO, campos estruturados, TCOs, auditoria e autenticação em SQL/versionamento; conferir migrações legadas. |
| Setembro/2026 | Expansão do 2º BPM para CPC e 1º BPM; hierarquia, escopo entre unidades e módulos, implantação de unidades especializadas. Migrações `supabase/migrations/`. |
| Outubro/2026 | CIPA, CIPG, CIPTUR, GIRO, Cavalaria, BOPE, relatórios e mapas; correções de produtividade, RLS/segurança; decisão de encerrar Sheets e suspender TV. Plano de refinamento e arquivos de homologação. |
| 18/10/2026 | Auditoria de quantidades importadas no 1º BPM (modelos e calibres confundidos com quantidades); correção documentada, rastreável e aplicada ao banco. [Auditoria histórica](docs/AUDITORIA_QUANTIDADES_1BPM_20261018.md). |
| Novembro/2026 | Origem/identificadores, abordagens, escolas, Cavalaria/PPE, CIPG, naturezas múltiplas. Migrações de produção observadas até `corrigir_naturezas_multiplas_estatisticas_pr154`. |
| 11–27/11/2026 | Desenvolvimento da IA segregada, carteira pré-paga, testes isolados e hospedados com ROLLBACK; PR #152 permanece Draft e sem merge. |
| 27/11/2026 | `main` no SHA `4473dfa...`; Pages publicou com sucesso; CI de contrato teve **duas falhas**. |
| 07/12/2026 | Inventário **somente leitura**, distinção entre status de código/ambiente/testes e criação de contexto mestre preparatório em branch documental, sem alterar produção ou `main`. |

Datas históricas anteriores são marcos da documentação e migrações e não substituem um log único e completo de cada publicação.

## 12. Autorizações e restrições operacionais

**Autorização atual (07/12/2026):** consulta de leitura de históricos, GitHub e Supabase; **edição permanente exclusivamente documental do Contexto Mestre na branch indicada na seção de governança**, com verificação do commit. **Não autorizado nesta etapa:** alterar funções/HTML/SQL operacionais, migrar banco, criar ou modificar dados policiais, fazer merge/rebase funcional, ativar IA, comprar créditos, publicar/deployar site ou funções, modificar segurança/segredos, mexer em ambiente não SIE-CPC.

- **Não acessar nem alterar recursos da MACUXI na Mata**, inclusive conta conectada sob esse nome. Usar exclusivamente o repositório `Estatisticas2bpm` e conexão Supabase `SIE-CPC`.
- Não versionar dados pessoais, credenciais, segredos, logs sensíveis, sessões, BOs, narrativas ou relatórios protegidos; anonimizar qualquer evidência de teste.
- O Contexto Mestre **não deve ser transferido à `main`**: a branch documental é sua residência oficial. Qualquer proposta futura de mudança dessa decisão exige autorização nova e verificação de impactos de CI/Pages.
- Mudanças futuras sujeitas às autorizações disponíveis **naquele momento**; este documento é memória técnica, não consentimento permanente para operações sensíveis.
- Revisar custo/hospedagem/segredos e políticas de terceiros antes de ativar qualquer serviço pago ou sincronização.

### Atualização de georreferenciamento — commit de 07/12/2026

A `main` foi atualizada pelo commit [`8d7159178f3f21cccc70128e36527d7226b90a76`](https://github.com/Estatisticas2bpm/sistema-estatisticas/commit/8d7159178f3f21cccc70128e36527d7226b90a76), que modifica **somente** `cadastro-base.html` e adiciona `tests/cadastro-coordenadas-edicao.test.cjs`. Esse código foi **publicado** no GitHub Pages (execução [47910222691](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/47910222691), 07/12/2026, sucesso). O teste de regressão de coordenadas **passou** na execução da CI [47910223090](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/47910223090).

Detalhes verificados no diff:
- Entrada manual de latitude e longitude em graus decimais, incluindo valor `0`, vírgula decimal, validação de intervalos e preenchimento dos campos de persistência;
- Coordenadas explícitas manuais têm prioridade sobre seleção **automática** de endereço ou geocodificação do número, evitando sobrescrever GPS em uso;
- Na opção de coordenadas válidas, a busca automática de endereço pelo PDF não deve deslocar a localização; o endereço do PDF pode permanecer como referência de pesquisa;
- Ao editar ocorrência, latitude/longitude salvas são restauradas, e quando o endereço original não muda, o geocodificador não substitui silenciosamente a posição;
- A seleção **explícita** de outro endereço no Google Maps pode substituir a localização manual por decisão do operador;
- Tratamento da CIPA preservado; os campos `latitude` e `longitude` são preparados para o payload de salvamento.

**Precisão do status:** IMPLEMENTADO NA `main`, TESTADO EM CENÁRIOS AUTOMATIZADOS, PUBLICADO NO PAGES; **NÃO HOMOLOGADO em sessão real do cadastro**, pois não foi apresentada evidência de salvamento, reabertura, edição e exibição de pontos em ambiente autenticado. O teste de regressão não substitui auditoria por caso real, mas não há base para descrever essa correção como código ainda não implementado.

**Pendência de diagnóstico do usuário:** identificar se algum cenário específico continua falhando após esse commit (cadastro novo, edição, importação de PDF, coordenadas de área rural, CIPA ou visualização do mapa). Não realizar novas mudanças funcionais apenas pela descrição genérica de "corrigir coordenadas".

## 13. Erros identificados e correções realizadas

| Tema | Diagnóstico / correção documentada | Estado atual de evidência |
| --- | --- | --- |
| Importação de quantidades 1º BPM | Modelos e calibres interpretados como quantidades; retificação auditada e regressão no leitor | Migração e documento de auditoria; ainda cabem amostragens independentes |
| Formulário após salvar BO | Campos de registro anterior permaneciam preenchidos; criados scripts/testes para limpeza integral | Arquivos de teste e correções na `main`; confirmar em sessão real e diferentes unidades |
| Extração de histórico PDF | Mistura de narrativas e campos adjacentes solicitada para correção | Núcleo extrator e regressões; revisão com PDFs representativos ainda necessária |
| Filtro anual CPC | Timeout e comportamento de zero falso; otimizações SQL e tratamento de interface registrados | Código/migrações e testes; homologação com perfil real pendente |
| Consolidação de naturezas | Regras de natureza múltipla, simplificação de rótulos e grupos correlatos | Migração recente presente; **teste de contrato ainda falhando na `main`** |
| Teste administrativo multiunidade | CI da `main` espera contrato antigo de rótulo/atributo do formulário | **Falha de teste**, não afirmar que interface necessariamente falha |
| IA — segurança financeira | Reserva prévia, travas de custo e conciliações auditadas testadas com dados sintéticos | Branch/ambiente de homologação, não produção |
| IA — sincronização | A `main` avançou; PR #152 não mesclável na revisão | Reavaliar conflitos sem fazer merge ou alterar produção |
| Integrações ChatGPT | Chamadas sem seleção explícita da conta vinculada falhavam; seleção da conexão SIE-CPC/Estatisticas2bpm restabeleceu leitura | Corrigido no procedimento de uso da ferramenta, não é bug do site |

**Evidência CI `main`:** [run 46016127564](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/46016127564), 27/11/2026, com falhas em `tests/admin-multiunidade.test.js` e `test-naturezas-estatisticas.cjs`; todos os demais testes do job não equivalem a homologação ponta a ponta.

**Atualização 08/12/2026:** o último [workflow de validação da `main`, run 47910223090](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/47910223090), concluiu com **falha geral por dois testes anteriores**: `tests/admin-multiunidade.test.js` e `test-naturezas-estatisticas.cjs`. Na mesma execução o teste novo `tests/cadastro-coordenadas-edicao.test.cjs` concluiu com **PASS** (GPS manual, reabertura, legado com endereço, edição urbana, CIPA, busca automática e seleção explícita). Não declarar CI global verde.

## 14. Testes executados e respectivas evidências

| Teste/validação | Resultado comprovado | Fonte / ressalva |
| --- | --- | --- |
| GitHub Pages da `main` | **Build e deploy aprovados** para SHA `4473dfa...` | [run 46016126542](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/46016126542); não é aceite estatístico |
| CI de contrato da `main` | **Falha**: 2 testes de contrato (admin multiunidade e naturezas) | [run 46016127564](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/46016127564) |
| Branch IA antes da última documentação | Três jobs aprovados em versão de desenvolvimento anterior | [run 45520029075](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/45520029075); não confundir com `main` |
| Homologação hospedada IA: autorizações SQL | **Aprovada** simulação com 5 identidades e regras de unicidade/unidade/perfil | [relatório parcial 27/11](https://github.com/Estatisticas2bpm/sistema-estatisticas/blob/feature/ia-cpc-admin-comandante-20261111/docs/IA_CPC_HOMOLOGACAO_HOSPEDADA_RESULTADOS_2026-11-27.md); transações revertidas |
| Homologação hospedada IA: sessões | **Aprovada** simulação de sessão válida, alheia, inexistente, expirada e revogada | Relatório acima; **não** é login real Auth/Edge |
| Homologação hospedada IA: carteira | Saldo inicial zero, sem consumo/créditos ou usuários designados persistentes | Metadados SQL / relatório; não houve chamada paga ao provedor |
| Testes de contrato do sistema | Conjunto de testes JS/CJS amplo no repositório | A existência dos arquivos não representa aprovação geral: último job da `main` falhou |
| Homologação institucional por perfis/unidade | **Pendente** | [roteiro institucional](HOMOLOGACAO_SIE_CPC_2026.md), sem assinatura/aceite completo |
| Cartografia, PDF A4, CSV e dashboards autenticados | **Pendente como aceite integral** | Plano de refinamento; não inferir aprovação por capturas ou testes unitários isolados |

Recomendação de evidência futura: registrar SHA, ambiente, data, cenário, papel/autorização, versão de migração, resultado esperado/obtido, evidência sanitizada, responsável e aprovação. Nunca copiar token, BO real ou dado de pessoa para issues e commits.

## 15. Checklist geral de desenvolvimento

| Prioridade | Item | Situação em 07/12/2026 | Critério para encerrar |
| --- | --- | --- | --- |
| P0 | Garantir fonte única Supabase, isolamento por unidade e controle de acesso | **Operacional em código/banco**, homologação de todos os perfis pendente | Testes reais RLS e acesso cruzado |
| P0 | Corrigir duas falhas do CI da `main` | **PENDENTE** | Novo run `main` verde e revisão técnica |
| P0 | Reconciliação estatística painel/consulta/PDF/BO | **PARCIAL** | Amostras e critérios iguais, aceite por unidade |
| P0 | Tratar múltiplas naturezas, agrupamentos e deduplicação | **PARCIAL / regressão em falha** | Regressão verde e homologação com documentos |
| P1 | Revisar cadastro e extração documental | **IMPLEMENTADO COM TESTES**, aceite documental pendente | Casos reais sanitizados e validação do operador |
| P1 | Correção de coordenadas GPS no cadastro/edição (commit 8d715917) | **PUBLICADA E TESTADA AUTOMATICAMENTE; SEM HOMOLOGAÇÃO REAL** | Repetir cadastro/edição com GPS e endereço em sessão autorizada, validar banco/mapa com evidências sem divulgar coordenadas operacionais |
| P1 | Validar mapas, filtros, GPS, mobile e exportação | **IMPLEMENTADO NO CÓDIGO**, aceite pendente | Execução real por unidade/dispositivo |
| P1 | Homologar módulos CIPA, CIPTUR, GIRO, CIPG, Cavalaria e BOPE | **CÓDIGO/ESQUEMA PRESENTES** | Aceite das regras específicas |
| P1 | Homologação hospedada da IA (etapa 6 de 9 do plano próprio) | **PARCIAL** | Contas fictícias via Auth, Edge real, segredos de testes e auditoria |
| P1 | Sincronizar PR #152 com a `main` | **PENDENTE**, sem permissão de merge aqui | Revisão de conflitos, CI e aprovação institucional |
| P2 | Configurar API paga e liberar 2 identidades da IA | **NÃO AUTORIZADO/NÃO PUBLICADO** | Homologação prévia e aprovação específica |
| P2 | Reavaliar Modo TV CPC | **SUSPENSO** | Três meses de dados adequados, decisão formal |
| P0 | Manter Contexto Mestre como referência oficial na branch documental permanente | **AUTORIZADO / DOCUMENTO VERSIONADO** | Toda atualização relevante deste arquivo deverá ter leitura de confirmação e SHA informado |
| P1 | Revisar controles de proteção da branch documental | **RECOMENDADO; CONFIGURAÇÃO NÃO AUTORIZADA NESTA ETAPA** | Revisão de colaboradores e regras contra exclusão, force-push e edições não revisadas |

O plano da **IA** tem nove etapas próprias; o último checkpoint de conversa reportou cinco fechadas e sexta em execução. Não confundir esse número com a conclusão de todo o sistema: a `main` avançou depois do checkpoint, e o antigo item de sincronização deve ser reavaliado.

## 16. Estado atual e próxima etapa

**Retrato em 07/12/2026:**
1. O SIE-CPC possui site publicado, banco operacional ativo, 66 tabelas e 164 migrações registradas, três Edge Functions operacionais e módulos especializados em código/banco.
2. O GitHub Pages concluiu o último deploy observado, **mas o CI da `main` terminou com duas falhas**. Portanto não declarar o release totalmente validado.
3. A IA está **somente em branch Draft e projeto de homologação**, sem implantação de código/função financeira no Supabase operacional. A etapa 6 continua **parcialmente homologada**, sem login real da Edge.
4. A versão IA está atrás da `main` e sem merge liberado. Nenhuma funcionalidade, migração, ajuste financeiro ou deploy foi realizado na revisão de continuidade.
5. **Decisão permanente de 07/12/2026:** este arquivo é a fonte oficial exclusivamente na branch documental, **sem pendência de integração à `main`**; os controles de integridade da branch exigem revisão administrativa, pois não foi possível atestar proteção robusta.

**Próximos passos recomendados, condicionados às autorizações cabíveis:**
- **Documentação:** manter e atualizar o contexto oficial exclusivamente na branch documental, com leitura de confirmação e commit informado; a recomendação de proteger a branch deve ser avaliada separadamente, sem alterar infraestrutura nesta etapa.
- **Qualidade:** corrigir os dois contratos que falharam na `main`, testar e documentar o novo SHA; essa é uma **tarefa futura**, não autorizada neste levantamento.
- **SIE-CPC:** executar homologação institucional por unidade, perfil e fonte documental, conforme roteiro existente.
- **IA:** completar Auth/Edge hospedados com contas fictícias e cobrança desativada; rever segredos e avisos de segurança; depois re-sincronizar PR #152 mediante nova autorização.
- **Segurança:** revisar políticas e funções privilegiadas por finalidade, inclusive proteção de senhas, com equipe autorizada.

### Retomada verificada em 08/12/2026

- **Produção GitHub:** `main` no commit `8d7159178f3f21cccc70128e36527d7226b90a76`, um commit à frente do levantamento anterior (alterações apenas no cadastro de coordenadas e seu teste).
- **Publicação:** GitHub Pages [47910222691](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/47910222691) concluído com sucesso para essa versão. **Não equivale à homologação funcional**.
- **CI:** [47910223090](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/47910223090) falha em dois testes não relacionados a coordenadas; novo teste de coordenadas aprovado.
- **Supabase:** projetos `sistema-estatisticas-2bpm` (operacional) e `sie-cpc-ia-homologacao` (IA) consultados com status `ACTIVE_HEALTHY`. Nenhuma migração ou dado operacional modificado nesta atualização.
- **IA:** [PR #152](https://github.com/Estatisticas2bpm/sistema-estatisticas/pull/152) segue aberto, Draft, não mesclado e `mergeable=false`, conforme consulta atual.
- **Próxima ação no tema coordenadas:** definir o cenário exato relatado pelo operador, executar validação autenticada do fluxo de criação/edição e confirmar persistência e ponto no mapa. Não deduzir que novo bug exista antes da reprodução.
- **Controle de mudanças desta revisão:** somente Contexto Mestre foi atualizado em sua branch documental permanente; sem merge, alteração funcional, migração ou deploy induzido por esta documentação.

## 17. Protocolo permanente de atualização do contexto

1. **Antes de trabalhar** em qualquer nova solicitação do SIE-CPC: ler a versão mais recente do arquivo na **branch documental oficial**, conferir últimos commits da `main`, CI e ambiente envolvido. Não solicitar merge documental na `main`.
2. **Ao realizar alteração relevante** durante uma conversa autorizada: atualizar objetivos/regras afetadas, arquivos, migrations, ambientes, evidências, riscos, situação de testes/homologação/publicação, decisões e próximo passo.
3. **Não registrar conclusão sem prova**: vincular teste, execução, SHA, migração, página e aceite. Se ainda não testado, anotar PENDENTE. Distinguir código em branch, código na `main`, banco de produção e homologação institucional.
4. **Não registrar segredos ou informações operacionais sensíveis**. Referenciar apenas metadados e artefatos sanitizados, sem transcrever dados individuais.
5. **Preservar histórico e revisões**: registrar data, resumo, evidência e mudança de status. Evitar reescrever decisões antigas sem explicitar que foram superadas.
6. **Autorização documental permanente expressa:** é permitido atualizar somente o Contexto Mestre nesta branch, durante uma interação relevante e com conexão disponível, até revogação explícita. Isso não autoriza mudanças em código, workflow, infraestrutura, acesso, segredos, migrações ou deploy; não realizar trabalho em segundo plano.
7. **Isolamento de contas:** usar exclusivamente a conexão GitHub da organização `Estatisticas2bpm` e a conexão Supabase identificada como `SIE-CPC`. **Nunca acessar ou modificar recursos da MACUXI na Mata**.
8. **Antes de cada commit documental:** verificar a branch e o arquivo alvo, reler regras dos workflows e eventuais gatilhos de deploy, realizar escrita exclusivamente nesse Markdown, conferir o arquivo depois e comparar os commits para garantir que nenhum outro arquivo mudou. Se a automação mudar, suspender a escrita e informar o risco. Não tocar na `main`.
9. Na falta de evidência, registrar a lacuna e propor a consulta de leitura seguinte; nunca preencher inventário com suposições.

**Resumo e decisão confirmada em 07/12/2026:** o Contexto Mestre é oficial e permanente **na branch documental**, sem integração à `main`. A conexão oficial tem acesso administrativo, porém a proteção específica contra alterações indevidas não foi atestada. A atualização aqui é exclusivamente documental, sem dados pessoais, segredos, operações no banco de produção, merge nem deploy.

## 18. Retomada e regularização — 08/12/2026

**Versão documental:** checkpoint de regularização 2026-12-08.2. Registro incremental que complementa e, quanto aos estados abaixo, supera as fotografias anteriores; preservar o histórico.

### Entregas verificadas desde a última retomada

| Entrega | Evidência | Estado |
| --- | --- | --- |
| Coordenadas no cadastro e na edição | `8d7159178f3f21cccc70128e36527d7226b90a76`; [Pages 47910222691](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/47910222691) | Publicada; teste do responsável aprovado em 08/12/2026. |
| Consolidação de naturezas na análise detalhada e unidade operacional no ranking de comandantes | [PR #156](https://github.com/Estatisticas2bpm/sistema-estatisticas/pull/156), `b07c668193cf6ef4e949d34000553b11648c972a`; [Pages 48119395179](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/48119395179) | Publicada; exibição de unidade conferida visualmente. Conferência estatística integral de naturezas permanece pendente. Unidade registrada na ocorrência não equivale a lotação funcional. |
| Rastreabilidade de indicadores, listas de origem e consulta de documentos em leitura | [PR #157](https://github.com/Estatisticas2bpm/sistema-estatisticas/pull/157), `5a33d88c3be1f7e6a4b43ba9e7a2bf91c96dea08`; [Pages 48127484951](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/48127484951) | Publicada; teste e aprovação do responsável em 08/12/2026. Aceite específico do fluxo testado, não de toda a reconciliação ou de todos os perfis. |
| Carregamento automático da análise detalhada após aplicação dos filtros | [PR #158](https://github.com/Estatisticas2bpm/sistema-estatisticas/pull/158), `9d7d21bcd5810c001ee70cff7a273e1caecedcd7`; [Pages 48133623030](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/48133623030) | Publicada; testes específicos aprovados. Aceite real e desempenho anual ainda não confirmados. |
| Regularização de dois testes de contrato antigos | [PR #159](https://github.com/Estatisticas2bpm/sistema-estatisticas/pull/159), `30b1fe534c05ef475e1318e7a35a71cce8e99380`; [CI 48136899207](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/48136899207) | Aprovada integralmente na branch de desenvolvimento (zero falhas). PR Draft, ainda não integrado. A CI da main anterior permanece com duas falhas de contrato. |

A revisão dos testes preservou as verificações existentes e acrescentou cenários sintéticos de perfis, classificação e preservação das naturezas originais. Não alterou código funcional, regras de acesso ou dados. A equivalência entre as regras estatísticas do JavaScript e do SQL continua sendo objeto de revisão separada; não reclassificar registros sem critério aprovado.

### Governança documental e proteção de branches

Em 08/12/2026, após orientação ao responsável e sua confirmação de configuração, a consulta ao GitHub retornou `protected: true` para a main e para a branch documental. Na main, o status obrigatório é `validar`, com nível de aplicação retornado como `everyone`; na branch documental não há status obrigatório. O PR #159 apresenta validação aprovada e estado mesclável, sem integração realizada nesta consulta.

O repositório permanece público. Não registrar informação institucional sensível, credenciais, dados pessoais ou policiais nesta documentação. A escrita documental fica restrita a metadados de desenvolvimento e decisões sanitizadas. A leitura dos detalhes completos das regras retornou HTTP 403; portanto, não se atestam independentemente todas as opções de bloqueio de exclusão, force-push, bypass ou exigência de PR. A proteção ativa foi confirmada; a revisão de colaboradores e dos detalhes administrativos permanece recomendada. Não alterar visibilidade ou hospedagem sem avaliação de impacto e autorização.

Os workflows nas duas branches foram relidos: o único arquivo encontrado é `.github/workflows/ci.yml`, restrito a push na main, PR para main e execução manual. Não há PR aberto da branch documental para main nem histórico de execução de Actions nessa branch antes desta atualização. As publicações observadas foram da main; não há evidência de gatilho documental de deploy. A configuração administrativa de Pages não está disponível para confirmação integral pelo conector. Manter a separação permanente e conferir efeitos após cada commit.

### Progresso e pendências

O plano de refinamento existente registra 121 de 175 itens marcados como concluídos (69,1% por contagem simples). É um indicador histórico do documento, não um percentual atualizado de entrega global; exige reconciliação com mudanças e aceites posteriores. A IA permanece em desenvolvimento separado, PR #152 sem merge e com homologação parcial, sem autorização de ativação paga.

Prioridades: concluir a integração autorizada do PR #159 e verificar CI da main; confirmar o aceite da carga automática; revisar equivalência dos contratos estatísticos e a homologação institucional por unidade/perfil; revisar os avisos de segurança e controles administrativos; atualizar o inventário de progresso e retomar a IA em ambiente isolado. Nenhuma alteração funcional, migração, merge ou publicação é autorizada apenas por este registro documental.


### Regularização do CI da main — 08/12/2026

**Checkpoint documental 2026-12-08.3.** Após autorização expressa do responsável, o [PR #159](https://github.com/Estatisticas2bpm/sistema-estatisticas/pull/159) foi integrado à main protegida, sem desabilitar verificações. Commit oficial `f5aba37dfee415100feda9a4fbbd32055a16c062`. A conferência do commit identificou exclusivamente os dois arquivos de teste previstos.

A [validação oficial 48139226925](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/48139226925) concluiu com sucesso: 133 arquivos de teste executados, zero falhas; verificações de sintaxe do JavaScript externo e dos scripts HTML aprovadas. As duas falhas de contrato anteriormente abertas ficam encerradas quanto ao CI. Isto não constitui homologação integral das regras estatísticas ou dos perfis reais.

[Execução Pages 48139225662](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/48139225662): Publicação confirmada com sucesso. Não houve alteração funcional, de dados, de permissões ou de workflow no PR.

Proteção ativa nas duas branches novamente confirmada. Os workflows permaneceram restritos aos gatilhos anteriormente verificados; nenhum PR da branch documental para main ou execução de Actions nessa branch foi identificado antes do registro. O repositório continua público e este registro contém somente metadados sanitizados.

**Próxima etapa:** revisão de segurança do Supabase exclusivamente em leitura, com análise individual das funções privilegiadas e dos avisos existentes, antes de propor alterações específicas; manter pendentes a conciliação estatística, a homologação institucional, a atualização do percentual global e a IA isolada. Não efetuar migrações nem alterar permissões com base somente neste registro.


### Revisão preliminar de segurança — 08/12/2026

**Checkpoint documental 2026-12-08.4.** Autorizada a auditoria exclusivamente em leitura. Consultados os diagnósticos de segurança e os metadados do banco operacional, incluindo privilégios, políticas RLS, funções e configuração de armazenamento. Não foram consultados conteúdos de documentos, fotografias ou linhas de ocorrências. Nenhuma migração, alteração de usuário, privilégio, política ou configuração foi realizada.

Foi confirmada a existência de mecanismos de isolamento e autenticação no banco. A revisão de metadados produziu achados que exigem avaliação de menor privilégio, segurança de armazenamento, configuração de autenticação e consistência das regras de acesso. Por se tratar de repositório público, não registrar aqui nomes de objetos afetados, detalhes exploráveis, consultas de verificação ou evidências operacionais. Os resultados técnicos detalhados foram apresentados ao responsável na interação autorizada. A análise não comprova exploração, vazamento nem certifica segurança integral.

**Estado:** inventário e diagnóstico preliminar executados; validação prática com perfis reais e plano de correção ainda pendentes. Próxima etapa: preparar propostas de correção restritas, com análise de dependências, testes em ambiente isolado e reversão, submetendo cada mudança de produção à autorização correspondente. Preservar os fluxos das unidades, a leitura do comando e o acesso legítimo aos documentos. As demais pendências estatísticas, homologação institucional, revisão do progresso e IA permanecem abertas.

A main continua protegida e no commit oficial anteriormente registrado; o workflow documental foi relido, sem novos gatilhos identificados. Este registro é exclusivamente documental e sanitizado.


### Regularização de privilégios do banco — 08/12/2026

**Checkpoint documental 2026-12-08.5.** Após autorização do responsável para a primeira correção do plano de segurança, realizou-se uma alteração restrita de menor privilégio no ambiente operacional. Migração registrada e confirmada no histórico do Supabase: versão `20261208192052`. Os metadados antes e depois comprovam a remoção das concessões excedentes no escopo das tabelas auditadas. Foram comparadas 1.188 combinações de outras permissões, mantendo-se seus valores, os controles RLS e os privilégios do serviço interno. Validações transacionais foram aprovadas e a conferência independente após a migração também foi aprovada.

Não foram executados comandos de esvaziamento de tabelas, nem alterações de registros, funções, políticas RLS, contas ou código funcional. A revisão das concessões padrão futuras sob o papel de administração gerenciado pelo provedor requer avaliação separada, pois a conexão disponível não possui essa autoridade. A configuração padrão sob o papel de criação de tabelas utilizado na administração do projeto foi ajustada. Não divulgar aqui os objetos afetados, os detalhes das permissões anteriores, os comandos ou dados operacionais. O script da migração está registrado no histórico do banco; não foi publicado na main. Avaliar sua sincronização versionada em ambiente de acesso restrito, sem reaplicar a migração.

**Estado:** correção específica aplicada e verificada por metadados em produção; teste funcional com perfis reais ainda pendente. Nova consulta ao diagnóstico de segurança manteve os três avisos e o informativo anteriores, que correspondem a outros itens da auditoria. Próxima etapa proposta: diagnosticar em leitura os fluxos de armazenamento de imagens, preparar plano de acesso restrito e compatibilidade, sem mudar a configuração antes de autorização específica.

A branch principal permaneceu no commit oficial anteriormente registrado. Os workflows foram relidos e as duas branches continuam protegidas. Esta atualização é exclusivamente documental e sanitizada.


### Decisão de escopo: encerramento do recurso de fotografias — 08/12/2026

**Checkpoint documental 2026-12-08.6.** O responsável declarou que o SIE-CPC não trabalhará mais com fotografias. Essa decisão substitui o plano anterior de manter o recurso de imagens com acesso restrito. O levantamento de código em leitura identificou dependências remanescentes no cadastro de ações preventivas e na geração de relatórios. A busca automatizada não retornou correspondências; a inspeção direta dos arquivos confirmou essas dependências. O inventário completo permanece pendente.

Diretriz de implementação proposta: retirar o envio, a apresentação e o tratamento de fotografias do fluxo funcional, preservando os demais dados das ações preventivas, os relatórios estatísticos, os brasões e a identidade visual institucional. Preparar bloqueio de novos envios e acesso público aos arquivos antigos após análise de dependências, com preservação de registros existentes. Não excluir fotografias ou referências históricas, remover colunas, apagar armazenamento ou modificar políticas de produção sem autorização específica e avaliação de retenção documental. O encerramento do recurso não implica autorização de destruição de acervo.

**Estado:** decisão registrada; desativação técnica e teste de regressão ainda pendentes. Nesta interação não foram feitas alterações funcionais, de banco ou armazenamento. Próxima etapa: preparar correção isolada, validar cadastro e relatórios sem fotografias, planejar desativação segura do armazenamento legado e submetê-la à autorização correspondente. As demais pendências da segurança permanecem abertas.

As duas branches continuam protegidas, os workflows foram relidos sem novos gatilhos documentais identificados e este registro não inclui dados operacionais.


### Implementação da retirada de fotografias — 08/12/2026

**Checkpoint documental 2026-12-08.7.** Em continuidade à decisão de escopo, a retirada do recurso de fotografias do fluxo de ações preventivas e dos relatórios foi implementada em branch isolada. [PR #160](https://github.com/Estatisticas2bpm/sistema-estatisticas/pull/160), commit de desenvolvimento `922ca40449ac201c5d843b2e45be8e4982231a88`. Alterações limitadas a `acoes.html`, `relatorio.html` e dois arquivos de testes. Foram removidos controles de envio, compressão, exibição e anexos fotográficos, preservando os registros, as contagens, o escopo da prevenção, a identidade visual e os anexos técnicos. A importação de coordenadas a partir das imagens contidas em documentos PPE foi preservada por ser parte da leitura documental, e não do recurso independente de envio de fotografias.

[CI 48145159052](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/48145159052): 134 arquivos de teste executados, zero falhas, validações de sintaxe aprovadas. Novo teste sintético confirma cadastro sem armazenamento, listagem de registros legados sem consumir fotografias, e geração da seção de prevenção sem anexos fotográficos. Inspeção dos principais módulos não identificou outros consumidores diretos do fluxo de fotografias de ações, mas a busca global automatizada não retornou resultados e a revisão não representa prova exaustiva de ausência de dependências.

**Estado:** código preparado e CI aprovado em desenvolvimento; integração à main, publicação e homologação real pendentes. Nenhum arquivo histórico, coluna, registro ou objeto de armazenamento foi excluído, nenhuma política foi alterada e o ambiente operacional não foi modificado. As funções de leitura existentes ainda podem retornar metadados legados; o encerramento no servidor deve ser tratado separadamente. Próxima etapa: integrar e publicar o PR mediante autorização, verificar o site e, em sequência, planejar e executar o bloqueio de acesso e envio ao armazenamento legado com preservação do acervo e teste de regressão. Não apagar acervo sem autorização específica e avaliação de retenção.

A main permanece protegida no commit oficial anterior, os workflows foram relidos sem alteração de gatilhos e a branch documental permanece separada. Este registro é exclusivamente documental e sanitizado.


### Publicação e encerramento do fluxo fotográfico — 08/12/2026

**Checkpoint documental 2026-12-08.8.** Após autorização do responsável, o [PR #160](https://github.com/Estatisticas2bpm/sistema-estatisticas/pull/160) foi integrado à main protegida no commit `dd22bf6e1ccdf76de8a7217f2456e2367c45db07`. [CI oficial 48145541404](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/48145541404): 134 arquivos de teste, zero falhas; sintaxe aprovada. [Publicação 48145541060](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/48145541060): sucesso confirmado. Homologação funcional no navegador autenticado ainda pendente.

Após a publicação, a conferência de metadados constatou ausência de objetos no armazenamento legado. A migração de segurança `20261208194510` removeu exclusivamente as políticas de acesso anteriormente vinculadas ao recurso descontinuado, mantendo a proteção RLS ativa. Verificação independente após a migração confirmou o estado esperado. Nenhum objeto, registro, coluna ou referência histórica foi apagado. A configuração administrativa do armazenamento ainda requer ajuste via painel/API oficial, não disponibilizado pelo conector; não modificar diretamente os registros de metadados gerenciados pelo serviço. A migração está registrada no banco, sem sincronização SQL na main nesta etapa. Os detalhes de segurança e as instruções administrativas foram reservados à interação autorizada.

**Estado:** retirada da interface publicada e bloqueio dos envios normais implementado e verificado por metadados. Encerramento administrativo e homologação final pendentes. Preservar extração documental PPE, identidade visual e dados estatísticos. Próxima etapa: concluir o ajuste administrativo do armazenamento e homologar cadastro e relatório; depois retomar os demais itens do plano de segurança. Nenhuma exclusão de acervo autorizada.

A branch documental permanece protegida, separada da main e com gatilhos de publicação inalterados. Registro exclusivamente documental e sanitizado.


### Pausa nas regularizações restantes — 08/12/2026

**Checkpoint documental 2026-12-08.9.** O responsável decidiu deixar pendentes, por enquanto, o ajuste administrativo final do armazenamento descontinuado e as demais regularizações. Não prosseguir com essas alterações, migrações ou publicações até nova autorização. Preservar as entregas já publicadas e as medidas de segurança já aplicadas, sem revertê-las. Permanecem abertas as pendências do checkpoint anterior, a revisão dos demais controles de segurança, a homologação funcional, a conciliação estatística, a revisão do progresso global e a IA. Ao retomar, consultar este documento e verificar o estado real dos ambientes. Nenhum prazo ou retomada automática foi definido. Esta interação alterou somente o Contexto Mestre.


### Refinamento visual das análises completas do CPC — 08/12/2026

**Checkpoint documental 2026-12-08.10.** O responsável autorizou a alteração do painel de análises completas do CPC: remover o indicador de prisões informadas, simplificar o rótulo de conduções operacionais para Conduções e aperfeiçoar a apresentação institucional. Implementação em branch isolada, [PR #161](https://github.com/Estatisticas2bpm/sistema-estatisticas/pull/161), commit `29348a00c4531a6c8a75652568dda16e44a9c359`. Cinco arquivos modificados: módulo de análise, página CPC e três testes. Seis cards responsivos, hierarquia visual, identificação das unidades de medida, escopo e período destacados, refinamento dos rankings e remoção do indicador de prisões também do comparativo da seção. O vínculo dos indicadores aos BOs e a lógica original de conduções foram preservados. O resumo executivo separado e demais painéis não foram alterados nesta etapa; nenhum dado histórico ou campo do banco foi removido.

[CI 48149391866](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/48149391866): 134 arquivos de teste executados, zero falhas, validação de sintaxe aprovada. Testes sintéticos cobrem a exibição dos seis cards, a nomenclatura, a abertura dos BOs de origem, os totais e o comparativo; ainda não houve verificação visual em navegador autenticado ou homologação pelo responsável. **Estado:** implementação e testes automatizados aprovados em desenvolvimento, PR em rascunho, integração à main e publicação pendentes de autorização. Sem alteração no Supabase, permissões, workflows ou produção. Próximo passo: integrar e publicar após autorização, conferir CI oficial e homologar visual e funcionalmente. A pausa nas demais regularizações definida no checkpoint anterior permanece vigente. O progresso global continua pendente de atualização.

As duas branches permanecem protegidas e a configuração documental foi conferida. Registro exclusivamente documental e sanitizado.


### Integração e publicação do refinamento visual CPC — 09/12/2026

**Checkpoint documental 2026-12-09.1.** Após autorização expressa de publicação, o [PR #161](https://github.com/Estatisticas2bpm/sistema-estatisticas/pull/161) foi integrado à main protegida no commit `b70e19aba2ef209f5b20c43a70a4ebe001ff5c7e`. Conferência do commit confirmou exclusivamente os cinco arquivos previstos. [CI oficial 48305496868](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/48305496868): 134 arquivos de teste executados, zero falhas; validações de sintaxe e regressão aprovadas. [Publicação 48305496295](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/48305496295): Publicação confirmada com sucesso.

Alterações limitadas às análises completas do CPC, conforme escopo do checkpoint anterior. Preservados os dados, permissões, cálculos de conduções, rastreabilidade, carregamento automático, filtros e demais painéis. Nenhuma migração ou alteração de infraestrutura realizada. Homologação visual e funcional no navegador autenticado pendente, inclusive responsividade e abertura de BOs de origem. As demais regularizações de segurança e IA permanecem suspensas conforme decisão do responsável; progresso global ainda não recalculado.

As duas branches permanecem protegidas; conferidos os workflows, a separação documental e a ausência de PR documental para main. Registro exclusivamente documental e sanitizado.


### Ficha de consulta documental do CPC — 09/12/2026

**Checkpoint documental 2026-12-09.2.** O responsável autorizou a reorganização da consulta integral dos registros do CPC em ficha operacional e, posteriormente, sua publicação. [PR #162](https://github.com/Estatisticas2bpm/sistema-estatisticas/pull/162), desenvolvimento `a01f4ad612ac220f330ff014a0bb94caab89eb1b`; integrado à main protegida em `893a43e443a42298aacbc645a52076953c24e3b5`. Alterados exclusivamente o módulo `cpc-documento-leitura.js`, a apresentação em `dashboard-cpc.html` e o teste correspondente. Informações agrupadas por seções; objetos e listas estruturados em campos legíveis; valores zero e falso preservados; campos vazios em seção expansível; demais campos em informações complementares; datas simples formatadas; relato com quebras de linha; janela responsiva. Mantidos vínculos, consultas autorizadas, exclusões técnicas preexistentes e modo somente leitura. Adicionada conferência de autorização após retorno da consulta e limpeza da ficha ao fechar.

[CI desenvolvimento 48323669417](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/48323669417): 134 arquivos de teste, zero falhas. [CI oficial 48324423093](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/48324423093): Sucesso confirmado: 134 arquivos de teste, zero falhas. [Publicação 48324422070](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/48324422070): Publicação iniciada; confirmação final pendente (estado observado: in_progress).

Testes sintéticos cobrem apresentação de objetos, listas, JSON serializado válido, campos adicionais, valores ausentes, zero e falso, preservação do histórico, escape HTML, acesso e resposta após alteração de autorização. A homologação visual e funcional no navegador autenticado permanece pendente; o visualizador exibe os dados disponibilizados pelas consultas autorizadas, não substitui o PDF original e não comprova disponibilidade de todos os dados do BO. Nenhuma migração, alteração de permissões ou infraestrutura executada. As demais regularizações e IA continuam suspensas por decisão anterior. Progresso global pendente de revisão.

As branches principal e documental permanecem protegidas, com workflows conferidos e sem PR documental aberto para main; atualização exclusivamente documental, sanitizada.


### Resultados do atendimento da CIPA — 10/12/2026

**Checkpoint documental 2026-12-10.1.** O responsável autorizou a criação de duas opções de resultado do atendimento, a partir de solicitação da unidade: Procedimentos administrativos e Educação ambiental. Implementação preparada em branch isolada, [PR #163](https://github.com/Estatisticas2bpm/sistema-estatisticas/pull/163), commit `f62215825c87007d525002e5b1f3a0cc3a130211`. Cinco arquivos alterados; comparação com main confirmou o escopo. As duas opções são independentes e exclusivas da CIPA, podem coexistir com outros resultados não informativos, são incompatíveis com Informativo e são limpas na importação de novo PDF. Mantidos os campos específicos de detalhamento ambiental. A persistência proposta usa duas colunas booleanas independentes e nullable na tabela ambiental existente, preservando a distinção de registros históricos não classificados. Preparado SQL de proposta, não registrado como migração nem aplicado. O cadastro verifica a disponibilidade das colunas antes da gravação do PPE principal e restaura as marcações ao editar. Não inferir resultados a partir dos registros históricos nem criar contagens de documentos fictícias.

**Validação:** teste de contrato ampliado para as marcações, exclusividade do Informativo, restauração de estados e persistência proposta. Execução de CI observada: 48583061901: completed/success. Não há evidência de teste integrado no banco, homologação de usuário ou validação em produção. O PR permanece em rascunho; sem merge, publicação ou migração. O SQL é apenas proposta, pois o ambiente de desenvolvimento não dispõe da CLI Supabase para gerar a migração versionada. Indicadores nos painéis e relatórios específicos não foram modificados.

**Próxima etapa:** verificar CI e regressões, preparar migração versionada em ambiente isolado e homologar persistência/edição e coexistência das opções. Submeter migração e integração/publicação à autorização expressa; verificar schema e acesso antes de publicar. Nenhuma mudança na main ou no banco de produção. As pendências de segurança, IA e homologação global permanecem no estado anterior. Percentual global não recalculado.

Repositório público, conteúdo deste registro sanitizado; main e branch documental confirmadas protegidas. Conferido o único workflow da branch documental, restrito a push na main e PR para main; branch documental permanece independente. Registro exclusivamente documental.


### Migração e publicação dos resultados CIPA — 10/12/2026

**Checkpoint documental 2026-12-10.2.** Após autorização expressa do responsável para migração e deploy, a migração `20261210154136` (`cipa_resultados_atendimento_administrativo_educacao`) foi aplicada ao Supabase operacional e confirmada no histórico. Duas colunas booleanas nullable, sem valor padrão, foram verificadas; nenhuma atualização de linhas históricas foi executada. Comparação de metadados antes/depois confirmou RLS ativo, quatro políticas existentes e privilégios de leitura/inserção/atualização autenticados preservados, sem leitura anônima. O diagnóstico de segurança retornou os mesmos três avisos e um informativo anteriores; sua resolução continua fora deste escopo. Nenhum registro operacional foi consultado ou criado para testar. A migração tem histórico no Supabase e o SQL proposto permanece no GitHub; sincronização do arquivo versionado da migração pendente, sem reaplicação.

[PR #163](https://github.com/Estatisticas2bpm/sistema-estatisticas/pull/163) integrado à main protegida por squash, commit `a35291d7f187d05637448bf68b70f74ac4973a94`; comparação confirmou somente os cinco arquivos previstos. [CI oficial 48583610257](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/48583610257): sucesso, testes de contrato e verificações de sintaxe aprovados. [GitHub Pages 48583605966](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/48583605966): deploy concluído com sucesso e confirmado.

**Limites e próxima etapa:** homologar no navegador autenticado da CIPA cadastro, seleção simultânea, edição e restauração após recarga, exclusividade de Informativo e limpeza para novo PPE; verificar a publicação final se ainda pendente. Não houve homologação integrada em ambiente isolado nem teste com perfil real nesta interação; validação de schema e testes automatizados não os substituem. Os dashboards/relatórios não foram alterados. Percentual global continua pendente de revisão; demais pendências de segurança e IA permanecem suspensas. Repositório público, registro sanitizado, branches protegidas, workflow documental conferido e sem PR documental para main. Nenhuma alteração funcional por este commit documental.

### Estudo de assistente virtual externo — 11/12/2026

**Checkpoint documental 2026-12-11.1.** Em discussão de escopo, o responsável propôs avaliar um assistente conversacional externo, inicialmente com sua própria conta, para consultas estatísticas e relatórios personalizados em PDF. Excluídos do escopo fiscalização de operadores, auditoria de qualidade cadastral, gestão de usuários e alterações de dados operacionais. Alertas estatísticos, se retomados, dependerão de definição específica. O usuário apresentou resposta do assistente indicando suporte a conectores personalizados MCP remoto HTTPS/Streamable HTTP, token de API, fluxo de autorização OAuth e utilização pelo canal de mensagens. Essas capacidades foram declaradas pelo serviço, não verificadas ponta a ponta. A conta foi relatada como gratuita; limites e disponibilidade permanecem sujeitos ao provedor.

**Evidência preliminar:** PDF sintético de uma página A4 apresentado pelo responsável e conferido nesta interação, com gráfico, tabela e análise comparativa. Quantitativos e variações aritméticas corretos. Nenhum dado policial real foi utilizado; arquivo não anexado ao repositório público. A geração do PDF está comprovada nesse teste, mas conexão MCP, autenticação, persistência, transporte do arquivo no canal de mensagens e isolamento ainda exigem validação prática.

**Proposta para próxima etapa, sujeita à autorização:** conector mínimo separado, somente leitura de dados fictícios no ambiente de homologação existente, ferramentas parametrizadas sem SQL arbitrário, credencial própria revogável com prazo curto e escopo exclusivo de teste, auditoria técnica mínima e limites de requisição. Validar descoberta e chamada real de ferramenta, respostas conhecidas, rejeição de credenciais inválidas, bloqueio de escrita e ausência de acesso a produção/outros projetos. Não usar MCP administrativo nem chaves de serviço externas. Evoluir para autenticação individual e relatórios institucionais somente após teste bem-sucedido; dados reais e produção exigem nova autorização e avaliação institucional de segurança/privacidade. Não ativar cobrança ou modificar o PR #152 nesta etapa. 

**Estado:** pesquisa e ensaio preliminar de PDF concluídos; nenhuma integração criada, nenhum código funcional, banco, permissão ou ambiente alterado. Homologação da integração pendente. Demais regularizações continuam suspensas; progresso global não recalculado. Registro sanitizado exclusivamente documental; repositório público, ambas as branches protegidas, workflow conferido e sem PR documental para main.

### Conector Muse em homologação — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.2.** Autorização expressa para desenvolver e disponibilizar a prova de conceito exclusivamente no ambiente isolado já existente, sem dados reais, contratação de serviços pagos ou interferência em produção. Criado [PR #164](https://github.com/Estatisticas2bpm/sistema-estatisticas/pull/164) em rascunho, branch de desenvolvimento separada, commit `cfff751359ae9846cbfa2c670b5c02dc5eebf368`. Dois arquivos novos: função Edge e teste de contrato. A main permanece inalterada. A função usa três ferramentas parametrizadas para consultar totais, comparar meses e fornecer agregados para relatórios pelo cliente; base fixa sintética em memória, sem conexão ao banco, SQL arbitrário, acesso a outros serviços ou geração de PDF no servidor. Assim, a primeira etapa comprova transporte e comportamento da integração, não consulta real ao PostgreSQL. Nenhuma migração ou permissão do banco alterada.

**Validação:** 25 verificações simuladas aprovadas em execução do código, seguidas de [CI 48918162623](https://github.com/Estatisticas2bpm/sistema-estatisticas/actions/runs/48918162623) concluída com sucesso: 135 arquivos de teste, zero falhas. Conferidos totais fictícios, filtros e variações, dados para relatório, negociação inicial MCP, ferramentas permitidas, rejeição de escrita/SQL, token ausente/incorreto/expirado, projeto diferente, limites de corpo e requisições e logs sanitizados. A taxa é limitada por instância, não global. Sem homologação real do cliente.

**Implantação isolada:** nova função `muse-cpc-teste`, versão 1, estado ACTIVE no projeto de homologação, conteúdo recuperado e comparado integralmente com a fonte testada; função anterior preservada. Autenticação própria por token dedicado de alta entropia e vencimento máximo de sete dias, rejeição por padrão se configuração ausente ou inválida, verificação do projeto de origem. Verificação JWT do gateway desativada exclusivamente nessa nova função para permitir a autenticação própria; não significa acesso anônimo. Nenhum segredo configurado ou divulgado pelo ChatGPT. O conector disponível não oferece gravação de segredos Edge; o responsável precisará inserir a credencial diretamente nos cofres dos serviços, sem enviá-la ao chat. A tentativa de consulta HTTP externa sem credencial não pôde ser concluída por falha de resolução DNS no ambiente executor; a confirmação do estado ACTIVE não equivale à validação HTTP. Sem ativação de cobrança, sem alteração em produção, sem merge ou publicação da main.

**Próxima etapa:** configurar os segredos específicos de teste no painel do ambiente isolado, vincular o Muse via cofre do conector, testar descoberta e chamadas reais pelo WhatsApp, PDF, rejeição de acesso sem credencial, expiração/revogação e persistência. Não conceder acesso à base real nesta fase. A IA anterior e demais regularizações permanecem suspensas. Progresso global não recalculado. Registro exclusivamente documental e sanitizado; repositório público, branches protegidas e gatilhos documentais verificados.

### Primeira consulta HTTP autenticada em homologação — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.3.** O responsável cadastrou os dois segredos específicos da prova de conceito no painel do projeto isolado, conforme capturas apresentadas. Em seguida, executou no próprio computador uma solicitação HTTPS autenticada JSON-RPC `tools/list` e apresentou o retorno com os três nomes esperados: `consultar_ocorrencias_teste`, `comparar_meses_teste`, `dados_relatorio_teste`. Evidência fornecida pelo responsável confirma alcance externo, autenticação positiva e descoberta real de ferramentas. Nenhum valor de credencial ou digest registrado. Não foi verificada nesta interação a rejeição HTTP real de credenciais incorretas, chamada de ferramenta estatística, inicialização pelo cliente Muse, persistência, revogação ou entrega de PDF integrado; os respectivos testes automatizados anteriores não substituem essa validação.

**Próxima etapa:** conectar o Muse ao endpoint isolado via HTTPS/Streamable HTTP, com token dedicado inserido exclusivamente no campo seguro de credenciais, no cabeçalho Authorization Bearer. Solicitar chamada real de ferramenta e conferir os totais fictícios esperados, comparações, PDF identificado como homologação e continuidade em nova conversa. Se não houver campo seguro, interromper a vinculação e avaliar alternativa de autenticação. Manter produção e dados reais fora do escopo. Nenhum código funcional, banco ou permissão alterado pelo ChatGPT nesta etapa; atualização apenas documental sanitizada. Main e branch documental protegidas, workflow conferido e sem PR documental para main.

### Primeira consulta estatística pelo Muse — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.4.** O responsável autorizou a conexão pontual do conector personalizado no Muse via WhatsApp, conforme captura apresentada, e encaminhou resposta da primeira consulta. Todos os oito indicadores numéricos conferidos coincidem com a base fictícia fixa. Logs do projeto isolado consultados diretamente pelo ChatGPT confirmaram, na janela 22h35min12s–22h35min18s local (02h35 UTC de 12/12), quatro inicializações bem-sucedidas e quatro chamadas autenticadas `tools/call`: duas para `consultar_ocorrencias_teste` e duas para `comparar_meses_teste`, todas com outcome ok, HTTP 200, notificações intermediárias HTTP 202. Logs anteriores registraram descoberta e uma chamada de consulta na janela 22h33. A sequência temporal e a concordância dos resultados corroboram a consulta real do cliente; o token de teste compartilhado não identifica individualmente o cliente nem os filtros exatos nos logs. Não houve consulta a dados reais. Nenhum identificador de requisição, credencial, digest ou informação operacional incluído neste registro.

**Estado:** comunicação MCP, autenticação positiva, descoberta e chamadas de consulta e comparação validadas na prova de conceito. Ainda pendentes chamada de `dados_relatorio_teste`, PDF integrado, persistência entre conversas, testes negativos reais e revogação/expiração. O conector continua limitado à base sintética, não consulta PostgreSQL nem está autorizado para produção. Próxima etapa: relatório em PDF via Muse com consulta nova ao conector, conferência do documento e dos logs, seguido da validação negativa de segurança. Nenhuma alteração funcional ou de permissão realizada nesta interação. Registro exclusivamente documental, sanitizado, branches protegidas, gatilhos conferidos e main preservada. Demais pendências suspensas; progresso global não recalculado.

### Relatório integrado pelo Muse — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.5.** Recebido do responsável PDF de quatro páginas A4, identificado em todas as páginas como homologação com dados fictícios. Inspeção do documento e conferência aritmética com a base sintética fixa confirmaram total, média, distribuição mensal, unidades, naturezas, participações e variações percentuais. Os logs consultados diretamente no projeto isolado registraram uma chamada autenticada `tools/call` da ferramenta `dados_relatorio_teste`, outcome ok, às 22h36min47s locais (02h36 UTC de 12/12). A sequência temporal e o conteúdo corroboram a geração do PDF pelo cliente a partir de nova consulta. Nenhum dado real utilizado; arquivo não incluído no repositório público. Identificado corte parcial de rótulos no gráfico horizontal da página 2 e excesso de espaços em branco; padronização institucional e compactação do documento são melhorias posteriores.

**Estado:** integração de consulta e elaboração de PDF em homologação comprovadas, sem conexão a tabelas PostgreSQL. Seis de nove etapas do plano concluídas (66,7%, percentual por etapas, não progresso global). Pendências: validar persistência, rejeição real de acesso sem token e com token incorreto, operação não autorizada, revogação/expiração e restabelecimento de acesso. Homologação de segurança permanece pendente; liberação de dados reais exige desenho específico de autorização individual, revisão de privacidade/segurança, testes de consistência e autorização expressa. Não alterar credenciais existentes antes dos ensaios de continuidade; nenhuma mudança funcional, banco, produção ou permissão nesta interação. Atualização exclusivamente documental sanitizada, branches protegidas, gatilhos conferidos e main preservada. Próxima ação: executar testes negativos HTTP no ambiente isolado e validar continuidade pelo WhatsApp, depois revogação controlada.

### Teste negativo de autenticação — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.6.** O responsável executou a solicitação HTTP sem cabeçalho de autenticação no ambiente isolado e informou retorno HTTP 401, conforme esperado. Consulta de leitura aos logs da função confirmou evento de autenticação negada às 22h39min02s locais (02h39 UTC de 12/12), compatível com o teste. A rejeição sem credencial foi aprovada; ainda não comprova rejeição de credencial incorreta, operação não autorizada, revogação/expiração ou continuidade. Próximo teste: enviar credencial deliberadamente inválida, sem modificar a credencial válida. Nenhuma alteração funcional, banco, permissão ou produção; registro exclusivamente documental sanitizado, main e branch documental protegidas, gatilhos conferidos. Mantidos os seis de nove marcos do plano concluídos (66,7%); homologação de segurança em andamento. Demais pendências suspensas, sem recálculo global.

### Rejeição de token inválido — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.7.** O responsável informou retorno HTTP 401 no ensaio com credencial deliberadamente incorreta. Consulta de leitura aos logs do ambiente isolado confirmou novo evento de autenticação negada às 22h39min37s locais (02h39 UTC de 12/12), posterior ao teste sem credencial e compatível com o ensaio informado. Aprovado o bloqueio de token inválido. O token legítimo não foi alterado. Próximo teste: tentativa autenticada de chamar ferramenta de alteração inexistente, esperando erro JSON-RPC -32602; posteriormente testar continuidade e revogação controlada. Nenhuma alteração funcional, banco, permissão ou produção; registro exclusivamente documental sanitizado, branches protegidas, gatilhos conferidos. Mantidos seis de nove marcos concluídos (66,7%); homologação de segurança em andamento, sem recálculo global.

### Bloqueio de ferramenta não autorizada — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.8.** O responsável executou ensaio autenticado para solicitar ferramenta de alteração inexistente no conector isolado. O retorno JSON-RPC -32602, Ferramenta não autorizada, corresponde ao resultado esperado. Consulta de leitura aos logs confirmou evento unknown_tool às 22h41min08s locais (02h41 UTC de 12/12). Aprovado o bloqueio da chamada testada, sem alteração de registros. O conector continua limitado a agregados sintéticos fixos, sem conexão PostgreSQL, e não representa homologação de permissões sobre dados reais. Próxima etapa: nova consulta filtrada pelo Muse sem reconfiguração, seguida de teste de revogação/expiração e restabelecimento controlado. Validar continuidade entre conversas separadamente se possível. Mantidos seis de nove marcos do plano (66,7%); homologação de segurança em andamento. Nenhuma alteração funcional, banco, permissão ou produção; atualização exclusivamente documental sanitizada, branches protegidas e gatilhos conferidos. Demais pendências suspensas; sem recálculo global.

### Continuidade do conector Muse — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.9.** O responsável apresentou resposta correta à nova consulta filtrada por unidade, natureza e mês, sem relatar necessidade de reconfigurar o conector. Consulta de leitura aos logs confirmou nova chamada autenticada de consultar_ocorrencias_teste, outcome ok, às 22h42min28s locais (02h42 UTC de 12/12). A resposta coincide com o valor da base sintética; os logs não registram os filtros exatos. Aprovada a reutilização na sequência de testes; persistência após reinício ou nova conversa independente ainda não comprovada. Próximos ensaios: antecipar temporariamente a expiração no ambiente isolado, verificar HTTP 401 com a credencial válida, restaurar a validade e verificar sucesso; depois revogar por remoção ou substituição controlada do token e verificar rejeição do anterior e restabelecimento com credencial nova. Não utilizar dados reais nem alterar outros projetos. Mantidos seis de nove marcos do plano (66,7%); segurança em andamento. Nenhuma alteração funcional, banco, produção ou permissão realizada nesta interação; atualização exclusivamente documental sanitizada, branches protegidas e gatilhos conferidos. Sem recálculo global.

### Validação da expiração da credencial — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.10.** No ambiente isolado, o responsável antecipou temporariamente a expiração da credencial de teste e executou nova solicitação com a credencial anteriormente válida. Informou HTTP 401, conforme esperado. Consulta de leitura aos logs confirmou evento denied às 22h44min32s locais (02h44 UTC de 12/12), compatível com o ensaio. Aprovada a rejeição após antecipação do vencimento. Próxima etapa: restaurar a expiração original e confirmar descoberta autenticada das três ferramentas; depois testar revogação por substituição controlada do token exclusivo, verificar rejeição do anterior, sucesso do novo e reconfiguração segura do cliente. Persistência em nova conversa independente ainda não comprovada. Sete de oito itens do checklist de segurança da prova de conceito aprovados (87,5%); seis de nove marcos gerais concluídos (66,7%), homologação de segurança em andamento. Nenhuma consulta a dados reais, alteração funcional, banco, produção ou permissão pelo ChatGPT nesta interação. Registro exclusivamente documental sanitizado, branches protegidas e gatilhos conferidos. Sem recálculo global.

### Restabelecimento após teste de expiração — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.11.** Após restauração da validade original no ambiente isolado, o responsável apresentou a listagem das três ferramentas esperadas. Os logs confirmaram tools/list com outcome ok às 22h45min36s locais (02h45 UTC de 12/12). Aprovado o restabelecimento do acesso após teste de expiração. Próximo ensaio: gerar nova credencial exclusiva localmente, substituir somente o segredo de autenticação em homologação, verificar HTTP 401 com token anterior e descoberta das três ferramentas com novo token, sem divulgar valores; em seguida atualizar o conector Muse pelo campo seguro e verificar consulta efetiva. Persistência em conversa independente ainda pendente. Mantidos sete de oito itens do checklist de segurança (87,5%) e seis de nove marcos da integração (66,7%). Nenhum acesso a dados reais, alteração funcional, banco ou produção pelo ChatGPT. Registro exclusivamente documental sanitizado, branches protegidas e gatilhos conferidos. Sem recálculo global.

### Revogação e rotação da credencial de teste — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.12.** O responsável realizou a substituição da credencial exclusiva no ambiente isolado e apresentou os resultados do PowerShell: token anterior HTTP 401; token novo com três ferramentas disponíveis. A leitura direta dos logs confirmou evento denied às 22h47min33,072s e tools/list com outcome ok às 22h47min33,286s locais (02h47 UTC de 12/12), coerentes com o teste. Aprovados bloqueio da credencial anterior e autenticação da nova nas requisições ensaiadas, completando oito de oito itens do checklist básico de segurança da prova de conceito (100% desse checklist, não certificação de segurança em produção). Próximo passo: atualizar a credencial no campo seguro do Muse, confirmar nova consulta efetiva nos logs e testar reutilização em conversa independente; não divulgar valores de credenciais. Mantidos seis de nove marcos gerais (66,7%) até a validação final do cliente após rotação. Produção e dados reais permanecem fora do escopo; nenhuma alteração funcional, banco ou produção pelo ChatGPT. Registro exclusivamente documental sanitizado, branches protegidas e gatilhos conferidos, sem recálculo global.

### Atualização da credencial no cliente Muse — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.13.** O responsável confirmou a atualização da credencial do conector Muse após a rotação bem-sucedida em homologação. A confirmação do responsável não substitui o teste de execução. Próxima ação: consultar agregados sintéticos por natureza, unidade e comparação mensal com a nova credencial, preferencialmente em conversa independente, e conferir resposta e logs. Persistência entre conversas permanece pendente até evidência específica. Oito de oito itens do checklist básico de segurança já aprovados (100% desse checklist); seis de nove marcos gerais concluídos (66,7%) até validação final do cliente. Sem acesso a dados reais, alteração funcional, banco ou produção pelo ChatGPT. Registro exclusivamente documental sanitizado, branches protegidas e gatilhos conferidos. Sem recálculo global.

### Validação final após rotação da credencial — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.14.** O responsável apresentou a resposta do Muse à consulta filtrada por natureza, agrupamento por unidade e comparação entre fevereiro e março, após atualizar o token. Os sete indicadores conferidos coincidem integralmente com a base sintética. Leitura direta dos logs confirmou chamadas autenticadas com outcome ok de consultar_ocorrencias_teste às 22h49min26s e comparar_meses_teste às 22h49min27s locais (02h49 UTC de 12/12). A sequência corrobora o funcionamento após rotação. Não houve confirmação de que a consulta ocorreu em conversa independente; persistência entre conversas permanece como pendência complementar, sem bloquear a demonstração da prova de conceito. Oito de oito itens do checklist básico de segurança aprovados, validação pós-rotação concluída, sete de nove marcos do plano de integração (77,8%, por marcos, não progresso global). Não se trata de homologação de segurança de produção: conector usa base sintética fixa, sem acesso a tabelas reais, token compartilhado não identifica individualmente o cliente e limitação de taxa por instância. Próxima etapa proposta, sujeita a autorização expressa: planejamento de arquitetura e revisão institucional de privacidade e segurança para disponibilizar apenas agregados autorizados, com autorização individual, revogação, limites de granularidade, proteção contra inferência e conferência de consistência; testar em ambiente isolado antes de eventual publicação autorizada. Alternativamente apresentar demonstração com dados fictícios ao comandante sem liberar produção. Não conceder acesso a relatos históricos, registros individuais, coordenadas ou dados pessoais; nenhuma migração, merge, deploy, banco ou permissão alterados nesta interação. Registro exclusivamente documental sanitizado, branches protegidas e gatilhos conferidos. Demais pendências suspensas; sem recálculo global.

### Avaliação de alternativa de acesso à base real — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.15.** Após a aprovação da prova de conceito, foi levantada a possibilidade de antecipar a integração mediante acesso direto e irrestrito ao banco. Trata-se de proposta em avaliação, não de autorização inequívoca para produção. Recomendação técnica: acelerar a entrega sem ampliar privilégios; preservar a interface MCP já testada e substituir a fonte sintética, em homologação isolada, por uma camada de consultas parametrizadas a agregados autorizados, com credencial dedicada de privilégio mínimo, segregação de usuários, auditoria, limites de granularidade e proteção contra inferência. Não entregar chaves administrativas, credenciais de conexão irrestrita, SQL arbitrário, relatos ou registros individualizados ao cliente externo. Validar paridade com os indicadores oficiais, controles de autorização e revisão institucional de tratamento de dados antes de eventual liberação expressamente autorizada. Nenhuma autorização nova presumida; nenhuma alteração funcional, banco, permissão, deploy ou produção realizada. Mantidos sete de nove marcos do plano de integração (77,8%), oito de oito itens do checklist básico da prova de conceito aprovados; persistência em nova conversa ainda pendente. Registro exclusivamente documental sanitizado, repositório público e branches protegidas, gatilhos conferidos. Sem recálculo global.

### Ampliação de escopo analítico e geográfico — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.16.** O responsável autorizou a inclusão de informações detalhadas de ocorrências no escopo de relatórios sob demanda e destacou expressamente a necessidade de endereços e coordenadas para análises por bairro. Esta autorização de escopo deve orientar o desenho da próxima etapa, não equivale à liberação imediata de acesso externo à produção nem de credenciais irrestritas. Proposta técnica: utilizar a localização exata internamente para classificação territorial e agregação, permitir consultas por bairro e região, comparativos e mapas com granularidade adequada, e prever consulta de detalhes necessários a relatórios específicos, com controle individual de acesso e minimização de informações identificáveis. A eventual entrega externa de detalhes individualizados, textos livres ou localização precisa requer avaliação de necessidade, autorização institucional e revisão de privacidade e segurança; preferir dados tratados e agregados, e acesso autenticado ao próprio sistema para informações restritas. Preservar leitura somente, auditoria, proteção contra inferência e paridade estatística. Próxima ação: mapear em leitura os campos e regras oficiais e definir contratos de consulta e testes em homologação, sem alterar produção. Mantidos sete de nove marcos (77,8%) e oito testes básicos de segurança da prova de conceito aprovados; persistência em conversa independente ainda pendente. Nenhum dado real transferido ao Muse, nenhuma permissão, migração, merge, deploy ou alteração funcional realizada. Registro exclusivamente documental sanitizado, repositório público, branches protegidas e gatilhos conferidos; sem recálculo global.

### Definição do perfil funcional do assistente analítico — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.17.** O responsável esclareceu a finalidade e o escopo pretendido: liberdade de consulta sobre todos os campos de cadastro de ocorrências necessários à elaboração de relatórios, cruzamentos e respostas em linguagem natural, inclusive consultas individualizadas e geográficas quando pertinentes. O Muse deverá atuar exclusivamente como ferramenta analítica, sem cadastrar, editar ou excluir registros, modificar regras de negócio, código, estrutura do banco, administrar usuários ou infraestrutura, publicar versões ou agir como desenvolvedor ou administrador. A abrangência funcional desejada não implica disponibilização irrestrita de credenciais nem autorização para transmitir indiscriminadamente informações identificáveis ou operacionais sensíveis a um serviço externo. O desenho deve separar a cobertura interna dos campos da autorização de acesso e da informação efetivamente devolvida ao cliente, com minimização por finalidade, identidade individual, auditoria, proteção contra extração em massa, tratamento de textos livres e controle de granularidade. Informações restritas devem permanecer no ambiente institucional até revisão e autorização apropriadas. Preservar a interface MCP homologada e os controles já testados. Próxima ação: inventário de esquema e regras de negócio em leitura, sem recuperar registros reais desnecessários; definir contratos de consulta flexíveis e testes com dados sintéticos representativos de todos os campos. Avaliação institucional de privacidade, segurança e tratamento de dados pelo fornecedor permanece necessária antes de eventual integração real; nenhum acesso de produção, credencial ou dado real concedido ao Muse nesta interação. Sete de nove marcos do plano (77,8%) e oito de oito itens do checklist básico da prova de conceito aprovados; persistência em conversa independente ainda não comprovada. Registro exclusivamente documental sanitizado, repositório público, branches protegidas e gatilhos conferidos; nenhuma alteração funcional, migração, merge ou deploy. Sem recálculo global.

### Inventário inicial da cobertura analítica — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.18.** O responsável autorizou prosseguir com o mapeamento do cadastro. Foi consultado o Contexto Mestre mais recente, a árvore completa do código na main no commit a35291d7f187d05637448bf68b70f74ac4973a94 e somente metadados de information_schema do banco operacional SIE-CPC. Resultado confirmado por duas consultas de metadados: schema public com 60 tabelas, 697 colunas físicas, nenhuma view listada e 108 colunas na tabela central de ocorrências. Não houve leitura de linhas operacionais, transferência ao Muse, alteração no banco, credenciais ou permissões. Foram inspecionados os formulários comuns, personalizações por unidade, módulos especializados e código de indicadores, incluindo cadastro-base.html, cadastro.html, cipa-cadastro.js, cipa-regras-ppe.js, cavalaria-cadastro.js, cipg-produtividade.html, cipg-eventos.html, cipg-caderno.js, giro-abordagem.html, natureza(s) estatísticas (naturezas-estatisticas.js), estatistica-indicadores.js, cpc-indicadores-dashboard.js e bope-subunidades.js.

**Cobertura funcional inicial:** cadastro comum (identificação documental, classificação original/consolidada, datas, resultados, localização, perfis de envolvidos, equipe, materiais, observações e relato); itens repetíveis estruturados (naturezas e meios, armas, munições, objetos recuperados, entorpecentes, bens); módulos CIPA (autos, notificações, embargos, fauna, educação e demais procedimentos), CIPTUR (infrações e remoções), CIPG (serviços e eventos), GIRO (abordagens), Cavalaria (cadastro unificado e fonte legada), BOPE (origem e hierarquia), TCOs, atividades documentadas, catálogos e território. O inventário físico inclui também tabelas administrativas, de segurança, auditoria e integração que não constituem escopo de consulta do Muse. Confirmada existência de campos nominativos em módulos especializados, campos livres e identificadores em itens repetíveis: não presumir anonimização de toda a base a partir do cadastro comum. Não registrar detalhes identificáveis nem esquema sensível neste repositório público.

**Regras verificadas no código:** consolidação de famílias de naturezas sem alterar a descrição original; deduplicação por ocorrência e categoria (uma ocorrência pode ter várias categorias); distinguir consumado, tentativa e culposo; Cavalaria separa atividade documentada de BO policial e não deve somar automaticamente a fonte legada; conduções são indicador derivado, TCOs possuem fonte própria; módulos usam datas e unidades de medida próprias; efetivo empregado não é número de pessoas únicas; autos com remoção não equivalem a veículos únicos; abordagens e pessoas abordadas são medidas distintas. CIPA distingue origem de atuação e documento motivador; área desmatada constatada não se confunde com área embargada. A tabela ambiental possui os dois campos novos de resultado. Não foi concluída reconciliação de cada campo dinâmico/JSON, relação, RPC, regra legada ou indicador com a interface autenticada; a extração física de metadados não é validação funcional dos 697 campos.

**Próximo desenho proposto (não implementado):** catálogo de dimensões e medidas permitidas, filtros parametrizados e agrupamentos compostos para consultas flexíveis, comparações, relatórios, análises territoriais e tratamento institucional de textos livres. Separar cobertura analítica interna de dados retornáveis ao cliente externo. Não expor credenciais, tabelas administrativas, dados identificáveis, detalhes sensíveis ou SQL arbitrário; avaliar necessidade, autorização individual, proteção contra inferência, limites de volume e tratamento do fornecedor. Construir e testar com fixtures sintéticas representativas no ambiente isolado antes de qualquer autorização para dados reais. O levantamento inicial está concluído; dicionário semântico campo a campo, contratos, implementação e homologação permanecem pendentes. Mantidos sete de nove marcos gerais (77,8%) e oito testes básicos da prova de conceito aprovados, sem recálculo global. Persistência em conversa independente permanece pendente. Registro exclusivamente documental sanitizado; repositório público, branches protegidas e gatilhos conferidos. Nenhuma mudança funcional, migração, merge ou deploy.

### Núcleo analítico sintético v2 — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.19.** Após autorização para prosseguir, foi criada branch de desenvolvimento independente `feat/muse-analytics-sintetico-v2-20261211` a partir da main a35291d7f187d05637448bf68b70f74ac4973a94. Implementados motor puro em memória `muse-analytics-synthetic.cjs` (commit 0c6862fa968815911e8ee9dc5761cf37b55230d1) e teste de contrato `tests/muse-analytics-synthetic.test.cjs` (commit c03110cf8befdb15c4d6d86fb08764e7bb1b30eb). PR [#165](https://github.com/Estatisticas2bpm/sistema-estatisticas/pull/165) aberto em rascunho, sem merge. Ambos os arquivos foram relidos do GitHub e comparados integralmente com a fonte testada. Executadas 35 verificações no ambiente JavaScript do assistente, todas aprovadas; não equivalem à execução Node do CI nem a teste HTTP. CI do PR: execução 48923351984, estado completed, conclusão success no momento do registro.

**Entregas:** oito funções experimentais de consulta, estatística, comparação, geografia, contexto sintético pré-classificado, módulos especializados, relatório e dicionário. Sete domínios fictícios: ocorrências, TCOs, ambiental, trânsito, guarda, abordagens e atividades. Filtros por lista de valores autorizados, até duas dimensões de agrupamento, medidas específicas por domínio, separação de categorias não aditivas e tratamento de base anterior zero. Rejeição de ferramenta desconhecida, SQL e parâmetros fora da lista. Sem leitura de relatos reais, sem endereço exato ou registro identificável, sem conexão de banco, credencial ou rede. O dicionário implementado cobre somente dimensões e medidas do protótipo; não equivale ao catálogo completo dos 697 campos, nem comprova paridade com dashboards. Dados fictícios v2 são diferentes da prova de conceito anterior.

**Pendências e próxima ação:** completar dicionário semântico e regras de negócio, ampliar casos representativos, validar paridade em ambiente isolado, construir adaptador MCP com contratos JSON Schema e autenticação individual, revisar segurança e privacidade antes de conectar qualquer fonte real, e testar o novo conector pelo Muse. Não modificar a função existente ou liberar produção sem autorização própria. Não houve alteração de banco, deploy, merge, acesso a dados reais ou novo serviço pago. Sete de nove marcos do plano original (77,8%) permanecem concluídos; os oito testes básicos do conector anterior não certificam a nova versão. Registro exclusivamente documental sanitizado, repositório público, branches protegidas e gatilhos conferidos; sem recálculo global.

### Adaptador MCP analítico sintético v2.1 — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.20.** Em continuidade à autorização de desenvolvimento, ampliado o motor sintético com tipo de registro, meios empregados, perfis exemplificativos de vítima e infrator e medidas de armamentos, munições, orientações, bens recuperados e massa de entorpecentes; versão sintética 2.1. Rejeição explícita de domínio nulo/não escalar. Integração das oito funções ao transporte MCP em arquivo novo `supabase/functions/muse-cpc-analytics-teste/index.ts`, preservando a função anterior. Testes de contrato ampliados e novo teste do adaptador em ambiente simulado Node/VM. Branch `feat/muse-analytics-sintetico-v2-20261211`, PR [#165](https://github.com/Estatisticas2bpm/sistema-estatisticas/pull/165) em rascunho, HEAD 7dc22abf2aace27b2726d7bb62bb377348f32ff5. Quatro arquivos alterados no PR; fontes relidas e igualdade integral entre núcleo independente e núcleo incorporado confirmada. CI do último commit: execução 48923846262, estado completed, conclusão success no momento do registro. Nenhum teste HTTP remoto desta versão realizado.

**Controles implementados no código:** restrição ao projeto de homologação, autenticação de credenciais segregadas por identificador pseudônimo e hash SHA-256 de token aleatório, expiração e possibilidade de rotação/revogação por configuração, validação de argumentos conforme esquemas publicados e domínio, lista fechada de oito ferramentas de leitura, rejeição de origem/URL não permitidas e limitação de corpo e requisições por instância (não distribuída). Auditoria com identificador pseudônimo, sem conteúdo de consultas ou credenciais. A configuração de teste ainda não existe no ambiente hospedado; nenhuma credencial criada ou divulgada. Identificação por token não comprova identidade civil ou autorização institucional individual em produção.

**Limites:** dados exclusivamente sintéticos fixos, sem conexão ao banco, endereços precisos ou relatos reais. Dicionário ampliado parcial; cobertura integral dos campos de cadastro, semântica e paridade com painéis continuam pendentes. Não equivale a homologação do novo protocolo nem à liberação de dados reais. A próxima ação é conferir CI e corrigir eventuais falhas; depois, mediante autorização específica de implantação isolada, criar endpoint de teste separado e configurar credenciais exclusivas, testar com Muse e revisar desenho de acesso e privacidade. Nenhuma implantação, migração, merge, alteração da função antiga ou produção; nenhuma leitura de registros policiais nesta etapa. Sete de nove marcos originais (77,8%) permanecem concluídos; testes de segurança do conector anterior não certificam a nova versão. Registro exclusivamente documental sanitizado, branches protegidas e gatilhos conferidos; sem recálculo global.

### Implantação isolada do MCP Analytics v2.1 — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.21.** O responsável autorizou expressamente o deploy exclusivamente no projeto de homologação. Confirmados PR #165 em rascunho, HEAD 7dc22abf2aace27b2726d7bb62bb377348f32ff5, CI 48923846262 concluída com sucesso e projeto de homologação saudável. Implantada nova Edge Function `muse-cpc-analytics-teste`, versão de implantação 1, estado ACTIVE, a partir do blob d778218d0345d4623b00f3cf2f190a18becdbac3, hash de pacote 57837185b4b1b5bb636ea393cf9166dbf1b117f557116f359a8eb8c6ddc60dac. Releitura confirmou o código publicado correspondente ao GitHub e funções preexistentes com versões, hashes e configuração JWT iguais aos observados imediatamente antes do deploy. Apenas a nova função usa sua autenticação Bearer própria, com verify_jwt=false; nenhum acesso a dados reais ou banco. A função existente não foi alterada. A credencial independente da v2.1 não foi configurada nesta interação. Tentativa de POST sem credencial a partir do ambiente do assistente não alcançou o endpoint por falha de resolução DNS, portanto bloqueio HTTP remoto ainda não comprovado. Próxima ação: responsável executa teste PowerShell sem autenticação (esperado 401), gera token aleatório localmente e configura somente seu hash e expiração no segredo dedicado do projeto isolado, testa descoberta autenticada das oito ferramentas, bloqueios e depois vincula Muse pelo campo seguro. Nenhuma credencial ou hash de token registrado no documento. Permanecem pendentes homologação remota, catálogo integral, paridade, revisão institucional e autorização específica de eventual acesso real. Sete de nove marcos originais (77,8%); nenhuma migração, merge, alteração da main ou produção, nenhuma contratação de serviço pago. Registro exclusivamente documental sanitizado, branches protegidas e gatilhos conferidos; sem recálculo global.

### Validação remota inicial de autenticação Analytics v2.1 — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.22.** O responsável executou POST sem credencial para descoberta de ferramentas e relatou HTTP 401, resultado esperado. Consulta de leitura dos logs do projeto isolado corroborou a rejeição (`outcome=denied`, método http, 23h19min39s de Boa Vista, 12/12/2026 03h19min39s UTC). Aprovado o primeiro teste remoto de bloqueio sem autenticação da nova versão. Orientada geração local de token aleatório de 256 bits, hash SHA-256 e validade de quatro dias, com cadastro manual da configuração em segredo exclusivo no projeto de homologação. Nenhuma credencial, hash de token ou informação operacional registrada no repositório. Configuração do segredo ainda não confirmada. Próxima ação: verificar descoberta autenticada das oito ferramentas e testar bloqueio de token inválido, expiração e revogação; vincular o Muse ao novo endpoint exclusivamente por campo seguro de credencial e validar consultas sintéticas. Nenhum acesso real, migração, merge, redeploy ou alteração da função anterior; produção preservada. Sete de nove marcos originais (77,8%); homologação remota v2.1 em andamento. Registro exclusivamente documental sanitizado, branches protegidas e gatilhos conferidos; sem recálculo global.

### Descoberta autenticada do MCP Analytics v2.1 — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.23.** O responsável informou o retorno das oito ferramentas previstas pelo teste autenticado via PowerShell após configurar o segredo dedicado. Leitura dos logs do projeto isolado corroborou o sucesso de `tools/list` (`outcome=ok`, 23h22min47,802s de Boa Vista; 12/12/2026 03h22min47,802s UTC). Aprovados o bloqueio sem credencial e a descoberta autenticada remota; ainda não demonstrada execução individual das ferramentas nessa versão via Muse. Próxima ação: testar token inválido, cadastrar novo conector pelo campo seguro sem remover o anterior, confirmar descoberta e executar consultas sintéticas de cada domínio, incluindo comparações, geografia, contexto e relatório. Expiração e revogação remotas continuam pendentes. Nenhuma credencial, hash de token ou informação operacional registrada. Nenhuma alteração da main, produção, função anterior, banco, migração, merge ou redeploy; nenhuma transferência de dados reais. Sete de nove marcos originais (77,8%); homologação remota em andamento. Registro exclusivamente documental sanitizado, branches protegidas e gatilhos conferidos; sem recálculo global.

### Teste de rejeição adicional e início da validação do cliente Analytics v2.1 — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.24.** O responsável informou estar pronto após as orientações de teste com token inválido e vinculação do novo conector. Consulta aos logs do projeto isolado encontrou nova rejeição (`outcome=denied`, método http, 23h24min19,412s locais; 12/12/2026 03h24min19,412s UTC), compatível com teste de credencial inválida. O responsável não apresentou explicitamente o status HTTP desse segundo teste nem a resposta de descoberta pelo Muse; os logs não distinguem a causa específica da rejeição e não exibiram nova descoberta autenticada após o teste PowerShell anterior. Vinculação ao cliente ainda não confirmada independentemente. Orientado primeiro teste integrado pelo Muse usando exclusivamente v2.1: consultas sintéticas de ocorrências, série mensal, comparação, agrupamento por unidade e natureza, bairros, medidas de atendimento e material, contexto pré-classificado, abordagens e dicionário. Próxima ação: conferir respostas e chamadas reais nos logs, completar teste de dados_relatorio e demais domínios e testes remotos de segurança, sem revelar valores esperados ao cliente. Nenhuma credencial ou dado real registrado ou transferido. Nenhuma alteração funcional, produção, banco, merge, migração ou deploy. Sete de nove marcos originais (77,8%); homologação remota em andamento. Registro exclusivamente documental sanitizado, branches protegidas e gatilhos conferidos; sem recálculo global.

### Diagnóstico de autenticação no cliente Muse v2.1 — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.25.** O responsável apresentou resposta do Muse informando HTTP 401 ao acessar o novo conector, sem descoberta das ferramentas nem respostas baseadas em dados anteriores. Leitura dos logs isolados confirmou nova rejeição (`outcome=denied`, 23h27min07,223s locais; 12/12/2026 03h27min07,223s UTC), compatível com o relato. A descoberta autenticada anterior via PowerShell permanece comprovada. Causa específica do bloqueio ainda não determinada; investigar configuração do cabeçalho Bearer, credencial e validade, sem registrar ou solicitar valores de tokens. Próxima ação: repetir descoberta autenticada via PowerShell com a credencial v2 existente; se bem-sucedida, revisar somente a configuração segura do novo conector no Muse, evitar duplicação do prefixo Bearer e confirmar nova chamada tools/list antes de consultas. Não rotacionar credencial nem alterar servidor sem diagnóstico. Nenhuma alteração funcional, permissão, migração, merge, deploy ou acesso a dados reais. Homologação do cliente pendente; sete de nove marcos originais (77,8%). Registro exclusivamente documental sanitizado, branches protegidas e gatilhos conferidos; sem recálculo global.


### Restabelecimento da descoberta autenticada Analytics v2.1 — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.26.** Após erro 401 no cliente, o responsável repetiu o teste local; foi constatada inicialmente ausência da variável de credencial e, após seu preenchimento, persistência do 401. A comparação local reportou incompatibilidade entre o hash calculado e o hash informado pelo responsável, sem confirmação independente do valor anterior armazenado. O responsável autorizou expressamente a substituição exclusiva da credencial do Analytics v2.1 em homologação. Orientada geração criptográfica local e configuração manual do segredo dedicado, preservando autenticação obrigatória. O responsável apresentou saída do PowerShell com os oito nomes de ferramentas esperados, evidência de recuperação da descoberta autenticada após a substituição. Não houve acesso a dados reais nem alteração funcional pelo assistente; o teste não comprova execução individual das ferramentas, revogação remota da credencial anterior ou autenticação pelo Muse. Próxima ação: atualizar a credencial no campo seguro do cliente, testar as oito ferramentas com dados sintéticos, verificar logs e concluir testes de segurança. Mantidos sete de nove marcos originais (77,8%). Registro exclusivamente documental sanitizado; repositório público, branch documental listada como protegida e workflow CI conferido com filtro de push para main; configurações externas não verificáveis integralmente. Nenhum token ou hash registrado; nenhuma migração, merge ou deploy autorizado nesta etapa.


### Validação funcional remota das oito ferramentas Analytics v2.1 — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.27.** O responsável apresentou resultados de listagem e execução bem-sucedida das oito ferramentas pelo Muse exclusivamente com dados sintéticos. Leitura dos logs do projeto isolado confirmou inicialização, tools/list e oito tools/call distintos com outcome=ok entre 23h41min25s e 23h41min37s locais (12/12/2026 03h41min25s–03h41min37s UTC). Consistência aritmética dos resultados relatados conferida: nove ocorrências fictícias, totais mensais 3/4/2, agrupamentos geográfico, contextual e por unidade conciliados, comparação mensal +33,33%, abordagens conciliadas entre ferramentas. Logs comprovam execução, não conteúdo integral das respostas; sem certificação de paridade com produção. Validação funcional remota básica das oito ferramentas aprovada. Permanecem pendentes testes remotos de expiração e revogação, persistência em conversa independente, cobertura semântica integral, paridade estatística, avaliação institucional de segurança e privacidade e autorização específica de eventual acesso real. Mantidos sete de nove marcos originais (77,8%) sem redefinição do plano. Próxima ação proposta: completar testes negativos e cobertura dos demais domínios sintéticos, depois evoluir catálogo e camada de leitura restrita. Registro exclusivamente documental sanitizado; repositório público, branch documental protegida e filtro CI conferido; configurações externas não integralmente verificáveis. Nenhuma credencial, dado real, alteração funcional, migração, merge ou deploy.


### Priorização da cobertura analítica de dados reais — 11/12/2026 (horário de Boa Vista)

**Checkpoint documental 2026-12-11.28.** O responsável determinou priorizar diretamente a cobertura analítica das informações autorizadas do cadastro de ocorrências reais pelo Muse, sem repetir a validação funcional básica já aprovada da v2.1. Direção proposta: Analytics v3.0 com camada de leitura restrita e catálogo semântico dos campos autorizados, abrangendo módulos comuns e especializados, cruzamentos, relatórios e conciliação com indicadores oficiais. Preservar endpoint sintético validado. A prioridade não elimina a necessidade de definir os limites de retorno de informações identificáveis e operacionais sensíveis ao fornecedor externo, validar privilégios efetivos somente de leitura, autorização institucional, auditoria e controles essenciais de segurança antes da exposição real. Nenhuma credencial administrativa, SQL arbitrário ou acesso irrestrito ao banco deve ser entregue ao cliente. A autorização de prioridade não especifica migração, merge ou deploy de produção; nenhuma dessas operações executada. Próxima ação: desenvolver contrato de cobertura e camada analítica restrita em branch de desenvolvimento, com classificação de campos e testes de autorização, antes de solicitar aprovação específica da implantação. Nesta interação foi feita revisão documental; nenhuma implementação funcional, leitura de linhas operacionais ou transferência de dados reais. Mantidos sete de nove marcos originais (77,8%). Registro exclusivamente documental sanitizado; repositório público, branch documental protegida e filtro CI conferido, sem garantia sobre configurações externas.
