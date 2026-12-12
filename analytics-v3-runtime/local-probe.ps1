# Internal one-shot homologation helper. No role changes or deployment.
[CmdletBinding()]
param(
 [Parameter(Mandatory=$true)][ValidateSet('Prepare','Probe')][string]$Mode,
 [string]$ProjectRef,
 [string]$CAPath
)
$ErrorActionPreference = 'Stop'
$runtime = $PSScriptRoot
if ($env:NODE_TLS_REJECT_UNAUTHORIZED -eq '0') { throw 'TLS_DISABLED' }
$node = (Get-Command node.exe -ErrorAction Stop).Source
if ((& $node --version) -notmatch '^v22\.') { throw 'NODE_22_REQUIRED' }
if ($Mode -eq 'Prepare') {
 if ($env:PGPASSWORD -or $env:SIE_CPC_ANALYTICS_READER_PASSWORD) { throw 'REMOVE_DATABASE_SECRETS_BEFORE_INSTALL' }
 $npm = (Get-Command npm.cmd -ErrorAction Stop).Source
 Push-Location $runtime
 try {
  & $npm ci --ignore-scripts --no-audit --no-fund --registry=https://registry.npmjs.org
  if ($LASTEXITCODE -ne 0) { throw 'INSTALL_FAILED' }
  & $npm audit --omit=dev --audit-level=moderate --registry=https://registry.npmjs.org
  if ($LASTEXITCODE -ne 0) { throw 'AUDIT_FAILED' }
  & $node -e "require('./probe.cjs').loadPinnedDriver(); console.log('DRIVER_READY')"
  if ($LASTEXITCODE -ne 0) { throw 'DRIVER_NOT_VERIFIED' }
 } finally { Pop-Location }
 return
}
if ($ProjectRef -cnotmatch '^[a-z0-9]{20}$' -or -not $CAPath) { throw 'INVALID_PROBE_CONFIGURATION' }
$resolved = (Resolve-Path -LiteralPath $CAPath).ProviderPath
if (-not (Test-Path -LiteralPath $resolved -PathType Leaf)) { throw 'CA_NOT_FOUND' }
if ((Get-Item -LiteralPath $resolved).Length -gt 65536) { throw 'INVALID_CA' }
$ca = [IO.File]::ReadAllText($resolved)
$secure = Read-Host 'Senha temporaria exclusiva do leitor (nao a administrativa)' -AsSecureString
$bstr = [IntPtr]::Zero
$proc = $null
$psi = $null
try {
 $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
 $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
 $psi = New-Object System.Diagnostics.ProcessStartInfo
 $psi.FileName = $node
 $psi.Arguments = 'probe.cjs'
 $psi.WorkingDirectory = $runtime
 $psi.UseShellExecute = $false
 foreach ($key in @('PGPASSWORD','PGHOST','PGUSER','PGDATABASE','PGPORT','PGSSLMODE','PGOPTIONS','DATABASE_URL','SUPABASE_DB_URL','SUPABASE_SERVICE_ROLE_KEY','NODE_OPTIONS','NODE_PATH')) { $psi.EnvironmentVariables.Remove($key) }
 $psi.EnvironmentVariables['SIE_CPC_ANALYTICS_MODE'] = 'homologation'
 $psi.EnvironmentVariables['SIE_CPC_ANALYTICS_PROBE_ENABLED'] = 'true'
 $psi.EnvironmentVariables['SIE_CPC_ANALYTICS_HOMOLOGATION_REF'] = $ProjectRef
 $psi.EnvironmentVariables['SUPABASE_URL'] = 'https://' + $ProjectRef + '.supabase.co'
 $psi.EnvironmentVariables['SIE_CPC_ANALYTICS_DB_CA_PEM'] = $ca
 $psi.EnvironmentVariables['SIE_CPC_ANALYTICS_READER_PASSWORD'] = $plain
 $proc = [System.Diagnostics.Process]::Start($psi)
 if (-not $proc) { throw 'PROBE_START_FAILED' }
 if (-not $proc.WaitForExit(60000)) {
  $proc.Kill()
  $proc.WaitForExit()
  throw 'PROBE_TIMEOUT'
 }
 if ($proc.ExitCode -ne 0) { throw 'PROBE_FAILED' }
} finally {
 if ($proc) { $proc.Dispose() }
 if ($psi) { $psi.EnvironmentVariables.Remove('SIE_CPC_ANALYTICS_READER_PASSWORD') }
 if ($bstr -ne [IntPtr]::Zero) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
 $plain = $null
 if ($secure) { $secure.Dispose() }
}
