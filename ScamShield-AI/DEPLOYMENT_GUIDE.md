# Deploy ScamShield AI from the AWS Management Console

This is a password-protected demonstration. It is not ready for unrestricted public traffic. The steps below use the AWS website only. Do not use the AWS CLI, SAM, CDK, or Terraform for this upload.

The package is `deployment/ScamShield-Lambda.zip`. Rebuild it on Windows with:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/build-lambda.ps1
```

The zip stays under the 50 MB console upload limit. It contains `app.py`, `engine.py`, `providers.py`, and `dist/` (the React production build). It does not contain `node_modules`, `.env`, Git history, a virtual environment, or API keys. The Lambda Python 3.12 runtime already includes Boto3, so Boto3 is not copied into the zip.

## Before you start

1. Sign in at https://console.aws.amazon.com/.
2. In the top-right corner, set the Region to **US East (N. Virginia) us-east-1**. Leave it there for every step below.
3. Choose a demo access code of at least 12 characters. You will type it into Lambda later. Do not put it in the zip or in Git.
4. Leave the Anthropic key empty unless you have decided to pay for a Claude test. Bedrock stays off unless you set `ENABLE_BEDROCK` to `1`.

## 1. Create a billing budget

A budget sends an email. It does not stop AWS from charging you.

1. Open **Billing and Cost Management**.
2. Open **Budgets**, then **Create budget**.
3. Choose **Customize (advanced)** if that choice is shown, then **Cost budget**. If the page offers a monthly cost template, that is fine too.
4. Name it `ScamShield-demo`.
5. Period: **Monthly**. Budget amount: **5** USD, or whatever amount you are willing to notice.
6. Add your email address.
7. Create an alert at **80%** of the budgeted amount, and another at **100%**.
8. Choose **Create budget**.

Also open **Bedrock**, then **Model access** in us-east-1, and do not enable models until you intend to set `ENABLE_BEDROCK` to `1`. Nova Lite and Nova Micro are the only models this app is allowed to call.

## 2. Create the Lambda function

1. Open **Lambda** > **Functions** > **Create function**.
2. Choose **Author from scratch**.
3. Function name: `ScamShieldAI`.
4. Runtime: **Python 3.12**.
5. Architecture: **x86_64**.
6. Execution role: **Create a new role with basic Lambda permissions**. This lets the function write logs. It does not let it call Bedrock yet.
7. Choose **Create function**.

## 3. Upload the zip

1. On the function page, open the **Code** tab.
2. Choose **Upload from** > **.zip file**.
3. Select `deployment/ScamShield-Lambda.zip`.
4. Choose **Save**. Wait until the upload finishes.
5. Confirm the file list shows `app.py` at the top, next to a `dist` folder. If you see an extra parent folder around `app.py`, the upload is wrong and the handler will not start.

## 4. Set the handler, memory, and timeout

1. In **Runtime settings**, choose **Edit**.
2. Handler: `app.lambda_handler`.
3. Save.
4. Open **Configuration** > **General configuration** > **Edit**.
5. Memory: **512 MB**.
6. Timeout: **1 minute 0 seconds**. The model call itself stops at 20 seconds, and never waits longer than 45 seconds, so this stays under the timeout.
7. Save.

## 5. Reserve one concurrent execution

The in-memory request counter and the in-memory AI call counter do not coordinate across Lambda instances. One reserved execution keeps this demo on a single environment. It is still not a public rate limit.

1. Open **Configuration** > **Concurrency**.
2. Choose **Edit**.
3. Choose **Reserve concurrency** and enter **1**.
4. Save. If the account quota is already used, leave the function unreserved and keep the demo private.

## 6. Environment variables

Open **Configuration** > **Environment variables** > **Edit** > **Add environment variable**.

| Key | Value |
| --- | --- |
| `DEMO_PASSWORD` | Your demo code, at least 12 characters |
| `ENABLE_BEDROCK` | `0` |
| `ANTHROPIC_API_KEY` | Leave empty unless a paid Claude test is authorized |
| `CLAUDE_MODEL` | `claude-haiku-5-5` |
| `AI_MAX_OUTPUT_TOKENS` | `800` |
| `AI_DEADLINE_SECONDS` | `20` |
| `AI_ATTEMPT_TIMEOUT` | `8` |
| `AI_SESSION_LIMIT` | `5` |
| `BEDROCK_REGION` | `us-east-1` |
| `BEDROCK_MODEL_ID` | `amazon.nova-lite-v1:0` |
| `BEDROCK_FALLBACK_MODEL_ID` | `amazon.nova-micro-v1:0` |

Save. Do not change the model names to Sonnet, Opus, Nova Pro, or any other model. The handler rejects those names, and the IAM policy below does not allow them.

`AI_SESSION_LIMIT` resets whenever a new Lambda environment starts. It is not a durable spending cap.

## 7. Bedrock permission

Skip this section while `ENABLE_BEDROCK` is `0`. Add it before you change that variable to `1`.

1. Open **Configuration** > **Permissions**.
2. Choose the role name. It opens IAM.
3. Choose **Add permissions** > **Create inline policy**.
4. Open the **JSON** tab and replace the sample with the contents of `infrastructure/bedrock-policy.json`.
5. Name the policy `ScamShieldBedrockNova`.
6. Create the policy.

The policy allows `bedrock:InvokeModel` only for Amazon Nova Lite and Amazon Nova Micro in us-east-1. It does not allow other models, S3, EC2, or a database.

In the Bedrock console, enable those two models in us-east-1 before the first Bedrock call. If AWS asks you to use a different model ID, stop and leave `ENABLE_BEDROCK` at `0`. Do not replace the policy with `*`.

## 8. Create the Function URL

1. Back on the Lambda function, open **Configuration** > **Function URL**.
2. Choose **Create function URL**.
3. Auth type: **NONE**.
4. Invoke mode: **BUFFERED**. Do not choose response streaming.
5. Leave additional CORS configuration off. The React app calls `/api` on the same Function URL, so a cross-origin rule is not needed.
6. Save.
7. Copy the Function URL. It looks like `https://<id>.lambda-url.us-east-1.on.aws/`.

Auth type NONE means anyone who knows the URL can open the website and `GET /api/health`. Message and screenshot checks still require `DEMO_PASSWORD`. On the Check page, open **Demo access code** and enter the same code before you submit.

Open the Function URL in a browser. The home page should load. Refresh `/check`, `/learn`, `/help`, `/recover`, and `/about`. Each refresh should show the app, not a Lambda error. A check without the demo code should fail with a short message, not a stack trace.

## 9. CloudWatch

1. Open **CloudWatch** > **Log groups**.
2. Open `/aws/lambda/ScamShieldAI`. The group appears after the first request. If it is missing, invoke the Function URL once and look again.
3. Open the latest log stream.

A normal check logs `analyze_complete` with the risk, score, category, provider, and text length. It does not log the message, the screenshot, an OTP, or the demo code.

| What you see | What to do |
| --- | --- |
| `Runtime.ImportModuleError` or `No module named 'app'` | The zip must have `app.py` at its root. Upload again. Handler must be `app.lambda_handler`. |
| Page is the sentence "The React app has not been built yet" | `dist/index.html` is missing. Run `scripts/build-lambda.ps1` and upload the new zip. |
| `/check` returns 404 after a refresh | The uploaded handler is old. Upload the zip from this build again. |
| Analysis returns 503 `Demo access has not been configured` | `DEMO_PASSWORD` is missing or shorter than 12 characters. |
| Analysis returns 401 | The code typed in the page does not match `DEMO_PASSWORD`. |
| Analysis returns 413 | The request is over the size limit. Use a PNG or JPEG under 2 MB. |
| Analysis returns 415 | The request was not JSON. |
| Task timed out after 3 seconds | Set the timeout to 1 minute. The default 3 seconds is too short. |
| `provider_unavailable` | Claude or Bedrock did not return a usable result. The rules result is still returned for text. A screenshot stays inconclusive instead of inventing text. |
| Bedrock `AccessDeniedException` | The inline policy or model access is missing, or Bedrock is still disabled. Leave `ENABLE_BEDROCK` at `0` until both are ready. |
| No log stream | The role needs the basic Lambda logging permission from step 2. |

## After the demo

Delete the Function URL, the function, the IAM role, and the log group if you no longer need them. Rotate the demo code and any Anthropic key you typed into the console.
