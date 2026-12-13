# Gera o token permanente do conector Muse (SIE-CPC) no SEU computador.
# - O token vai direto para a área de transferência (cole no cofre do Muse).
# - Na tela aparece apenas o SHA-256 (cole no segredo SIE_CPC_MUSE_TOKEN_SHA256 do Supabase).
# O token nunca é gravado em disco nem exibido.
$ErrorActionPreference = 'Stop'
$bytes = New-Object byte[] 48
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
$rng.Dispose()
$token = [Convert]::ToBase64String($bytes).TrimEnd('=').Replace('+', '-').Replace('/', '_')
$sha = [System.Security.Cryptography.SHA256]::Create()
$hash = ($sha.ComputeHash([System.Text.Encoding]::UTF8.GetBytes($token)) | ForEach-Object { $_.ToString('x2') }) -join ''
$sha.Dispose()
Set-Clipboard -Value $token
$token = $null
[Array]::Clear($bytes, 0, $bytes.Length)
Write-Host ''
Write-Host '1) O TOKEN ja esta copiado. Cole AGORA no cofre do Muse (campo Bearer/Authorization).' -ForegroundColor Yellow
Write-Host '2) Depois, copie o valor abaixo e cole no segredo SIE_CPC_MUSE_TOKEN_SHA256 do Supabase:' -ForegroundColor Yellow
Write-Host ''
Write-Host $hash -ForegroundColor Cyan
Write-Host ''
