# Analytics v3 — runtime de prova sintética (rascunho)
Este diretório não é um endpoint MCP nem um serviço publicado. Não contém credenciais.
Node.js 22; dependência direta pg fixada em 8.23.1. Lockfile gerado pelo npm em CI temporária isolada (execução 49027485354), com origem e integridade verificadas, npm ci --ignore-scripts aprovado e npm audit sem vulnerabilidades reportadas naquele momento. Driver real importado sem conexão de banco. Em ambiente confiável, sem segredos, instalar com npm ci --ignore-scripts --registry=https://registry.npmjs.org e repetir a auditoria antes de provisionar a credencial. Não usar npm install sem lockfile em ambiente com credenciais. O probe recusa execução sem lockfile e pacote local na versão fixada.
Para futura homologação autorizada, fornecer exclusivamente pelo ambiente seguro:
- SIE_CPC_ANALYTICS_MODE=homologation
- SIE_CPC_ANALYTICS_PROBE_ENABLED=true (ativação explícita)
- SIE_CPC_ANALYTICS_HOMOLOGATION_REF e SUPABASE_URL coerentes com projeto isolado
- SIE_CPC_ANALYTICS_READER_PASSWORD: credencial exclusiva do papel restrito
- SIE_CPC_ANALYTICS_DB_CA_PEM: CA oficial do projeto
Não armazenar segredos em arquivos do repositório nem enviar por chat. Não usar credencial administrativa. Validar configuração e rede IPv6/direta no host confiável, sem fallback para pooler ou TLS sem verificação.
O comando npm run probe só retorna estado e totais fictícios, fecha o pool mesmo em erro. Não libera consultas reais. O papel permanece NOLOGIN até provisionamento autorizado; revogar a credencial após os testes. A importação do driver real foi validada em CI; testes simulados e importação não certificam conexão real nem servidor.

## Preparação local do teste (Windows)
Em uma cópia revisada do commit de desenvolvimento, execute primeiro `powershell -NoProfile -File .\local-probe.ps1 -Mode Prepare` a partir deste diretório, sem credenciais de banco no ambiente. Exige Node.js 22, npm, instalação pelo lockfile e auditoria aprovada. Não ativa login nem conecta ao banco. Depois, somente com autorização e credencial temporária provisionada pelo administrador via prompt seguro do psql, execute o modo Probe com `-ProjectRef` do ambiente isolado e `-CAPath` do certificado oficial. O script pede a senha restrita em entrada mascarada e a repassa apenas ao processo filho Node; não grava arquivo de segredo. Não passar a senha como argumento. A prova exige na mesma sessão TLS, identidade, atributos, ausência de associações, RLS efetiva da fixture, ausência dos privilégios de escrita/CREATE/coluna restrita e totais 2/45. Revogar a credencial após o teste. Não utilizar o modo Probe em produção. O script PowerShell precisa de homologação local no Windows.
