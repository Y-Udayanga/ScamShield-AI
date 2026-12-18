# ScamShield AI – Sri Lanka

A mobile-first checker that helps older adults and people with limited digital literacy review suspicious SMS, WhatsApp and email messages before they click, pay, or share a code.

The React app never holds an API key. Analysis runs in Python. Warning rules always run on this server. If `ANTHROPIC_API_KEY` is set, Claude can add a second opinion. If `ENABLE_BEDROCK=1`, Amazon Bedrock (Nova Lite, then Nova Micro) can do the same through boto3. AI is allowed to raise the risk level only. It cannot turn a risky message into a safe one.

Links from a message are shown as inert text. The server does not open, expand, or look up those links. Message text is not written to logs.

`GET /api/health` checks that the service is up. The React app still posts to `POST /api/scan`. `POST /api/analyze/text` and `POST /api/analyze/image` return the richer report: risk level, heuristic score, category, claimed organization, requested action, amounts, defanged links, warning signs, and English and Sinhala guidance. Levels are `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`, and `INCONCLUSIVE`. The score is a warning indicator, not a probability. A low result is not a guarantee that a message is safe. An SMS that only asks someone to reply STOP stays inconclusive. If Claude and Bedrock both fail, the rules report is still returned. A screenshot needs a working vision model; otherwise the image result is inconclusive and marked uncertain.

## This computer

| Tool | Result |
| --- | --- |
| Node.js | v22.20.0 |
| npm | 10.9.3 |
| Python | 3.13.3 is installed. Python 3.12 is not. |

AWS Lambda is configured for the Python 3.12 runtime. The backend uses the standard library plus optional boto3, and the same code runs on the installed Python 3.13.3. Install Python 3.12 only if you want the local interpreter to match Lambda exactly.

## Run locally

From this folder, in two terminals:

```powershell
py -3 backend/app.py
```

```powershell
npm run dev --prefix frontend
```

Open http://localhost:5173. Vite forwards `/api` to http://127.0.0.1:8000. Without keys, checks use rules only. On this machine Vite listens on localhost (IPv6), so use `localhost` rather than `127.0.0.1` for the React app.

`scripts/dev.ps1` starts both.

For a real Claude check, set the key in that PowerShell window only. Do not paste it into chat or into a file:

```powershell
$secret = Read-Host 'Anthropic API key' -AsSecureString
$env:ANTHROPIC_API_KEY = [System.Net.NetworkCredential]::new('', $secret).Password
$env:CLAUDE_MODEL = 'claude-haiku-5-5'
py -3 backend/app.py
```

Closing the terminal clears the key. For Bedrock, install boto3 in a local environment (`py -3 -m pip install -r backend/requirements.txt`), sign in with an AWS profile that may invoke the two Nova models, then set `ENABLE_BEDROCK=1`, `BEDROCK_REGION=us-east-1`, and `AWS_PROFILE`. Leave `ENABLE_BEDROCK=0` when you do not want AWS charges.

A public Function URL needs `DEMO_PASSWORD` of at least 12 characters. Local use works with no password. The browser sends the code in `X-Demo-Password`. That code is not an API key.

## Production shape

`scripts/package.ps1` builds `frontend/dist` and writes `ScamShield-Lambda.zip`. The zip contains `app.py`, `engine.py`, and `static/` (the React build). The Lambda handler serves the React app and `/api` from the same origin. Handler: `app.lambda_handler`. Runtime: Python 3.12. Memory: 256 MB. Timeout: 60 seconds. boto3 is already in the Lambda runtime and is not packed into the zip.

`infrastructure/template.yaml` creates the CloudWatch log group `/aws/lambda/ScamShieldAI` (14-day retention), a metric filter for provider failures, and an execution role. The role can write logs and invoke only Amazon Nova Lite and Nova Micro. It does not create EC2, a database, or S3. Deploy the stack, then create the function in the console (or CLI) with that role and upload the zip. Create a Function URL with auth type NONE only for a private demo, and set the environment variables from `.env.example` in the Lambda console. Reserve concurrency at 1 if your quota allows it. Set a billing budget before enabling Bedrock. Budget alerts are not a spending cap.

After the demo, delete the Function URL, the function, the role, and the log group if you no longer need them. Rotate any key that was exposed.

## Tests

```powershell
py -3 -m unittest discover -s tests -v
```

## Safety limits

This is a risk check, not proof that a message is safe. Screenshot reading needs a working vision model; rules-only mode cannot read images. Crop private details before uploading. No user content is stored by this app. Do not follow links from sample messages.
