$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

Write-Host "Building the React app"
npm run build --prefix frontend
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "Creating deployment/ScamShield-Lambda.zip"
py -3 (Join-Path $PSScriptRoot "package_lambda.py")
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host "Checking the zip and the Function URL handler"
py -3 (Join-Path $PSScriptRoot "verify_lambda_zip.py")
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
