# Proposta Edge v3 — revisão antes de publicação

Rascunho em desenvolvimento, fora da pasta de funções publicáveis. A versão v2.1 hospedada permanece intacta. O adaptador de entrada Web Request reutiliza o núcleo de fixture; o ponto de entrada Deno é uma proposta não compilada no runtime Edge. Dependências e empacotamento, conexão IPv6 direta com TLS verificado, limites de execução e compatibilidade Muse precisam ser validados. Não utilizar SUPABASE_DB_URL, service_role, SQL de cliente ou credencial administrativa. O projeto Edge injeta segredos privilegiados padrão: não utilizados pelo código proposto, mas presentes no ambiente; não afirmar isolamento absoluto contra comprometimento do próprio runtime.

## Escopo de campos
A primeira prova usa apenas mês e total fictício, não BOs. O catálogo interno existente contém 30 campos físicos, em 15 fontes, e 14 medidas adicionais; nenhum está aprovado para exposição real. Proposta de primeira fase real: somente totais mensais por fonte e medidas já mapeadas, conciliados com indicadores oficiais e autorizados. Natureza, unidade, bairro, origem, resultados, perfis, bens, materiais e contexto requerem validação adicional de semântica, agregação e privacidade. Não devolver identificadores pessoais, endereços/coord. exatas ou histórico livre por padrão. Não confundir contagem de registros físicos com ocorrências distintas.

## Critérios antes de liberar
- Revisão do código, build Deno e dependências fixadas, prova de rede/TLS e credencial temporária restrita apenas no projeto isolado.
- Testar autenticação e revogação, operações de escrita, comandos/SQL arbitrários e parâmetros extra antes de qualquer consulta.
- Conferir grants efetivos de tabelas, colunas, schemas, funções SECURITY DEFINER, associações e atributos; RLS, transações somente leitura; testar INSERT/UPDATE/DELETE/TRUNCATE/CREATE/ALTER/DROP na fixture isolada de forma controlada e reversível, verificar contagem/conteúdo e ausência de sessões. Nada em produção.
- Confirmar limites/cotas e ausência de aumento de plano ou custo; quotas locais por instância não garantem teto de faturamento. Se não for possível preservar restrições, parar.
- Homologar Muse e WhatsApp somente com fixture. Aprovação expressa antes de qualquer publicação ou migração; dados reais exigem revisão institucional.
