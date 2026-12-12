# Analytics v3 — runtime de prova sintética (rascunho)
Este diretório não é um endpoint MCP nem um serviço publicado. Não contém credenciais.
Node.js 22; dependência direta pg fixada em 8.23.1. A instalação real ainda depende da revisão do lockfile gerado pelo npm.
Em ambiente confiável, sem segredos e com acesso ao registro oficial, gerar o lockfile com npm install --package-lock-only --ignore-scripts; revisar origem, integridade e auditoria das dependências e versionar o lockfile na branch de desenvolvimento. Somente depois instalar com npm ci --ignore-scripts e executar testes reais. Não usar npm install sem lockfile em ambiente com credenciais. O probe recusa execução sem lockfile e pacote local na versão fixada.
Para futura homologação autorizada, fornecer exclusivamente pelo ambiente seguro:
- SIE_CPC_ANALYTICS_MODE=homologation
- SIE_CPC_ANALYTICS_PROBE_ENABLED=true (ativação explícita)
- SIE_CPC_ANALYTICS_HOMOLOGATION_REF e SUPABASE_URL coerentes com projeto isolado
- SIE_CPC_ANALYTICS_READER_PASSWORD: credencial exclusiva do papel restrito
- SIE_CPC_ANALYTICS_DB_CA_PEM: CA oficial do projeto
Não armazenar segredos em arquivos do repositório nem enviar por chat. Não usar credencial administrativa. Validar configuração e rede IPv6/direta no host confiável, sem fallback para pooler ou TLS sem verificação.
O comando npm run probe só retorna estado e totais fictícios, fecha o pool mesmo em erro. Não libera consultas reais. O papel permanece NOLOGIN até provisionamento autorizado; revogar a credencial após os testes. Testes automatizados simulados não certificam o driver nem o servidor.
