$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Write-Host "Python backend: http://127.0.0.1:8000"
Write-Host "React app:      http://localhost:5173"
Start-Process -FilePath "py" -ArgumentList "-3", "backend/app.py" -WorkingDirectory $Root
Set-Location (Join-Path $Root "frontend")
npm run dev
