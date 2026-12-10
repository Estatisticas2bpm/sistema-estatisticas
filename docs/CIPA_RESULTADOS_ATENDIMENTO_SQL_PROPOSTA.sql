-- PROPOSTA NÃO APLICADA. Exige homologação e autorização de migração.
-- Colunas nullable: NULL representa ausência de classificação histórica.
-- Não alterar dados antigos, políticas RLS, grants ou tabelas das outras unidades.
ALTER TABLE public.cipa_ocorrencias_ambientais
  ADD COLUMN IF NOT EXISTS resultado_procedimento_administrativo boolean,
  ADD COLUMN IF NOT EXISTS resultado_educacao_ambiental boolean;
COMMENT ON COLUMN public.cipa_ocorrencias_ambientais.resultado_procedimento_administrativo IS 'Resultado administrativo declarado pelo operador; NULL = não classificado.';
COMMENT ON COLUMN public.cipa_ocorrencias_ambientais.resultado_educacao_ambiental IS 'Resultado de educação ambiental declarado pelo operador; NULL = não classificado.';
