$ErrorActionPreference = "Stop"
py -3 (Join-Path $PSScriptRoot "package_lambda.py")
