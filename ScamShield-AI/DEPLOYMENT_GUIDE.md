# Deploy ScamShield AI from the AWS Management Console

Public checks can run with warning rules and no access code. Paid Claude Haiku and Amazon Nova stay off until you approve a DynamoDB quota table and set `AI_QUOTA_VERIFIED` to `1`. The steps below use the AWS website only. Do not use the AWS CLI, SAM, CDK, or Terraform, and do not create that table until you approve it.

The package is `deployment/ScamShield-Lambda.zip`. Rebuild it on Windows with:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/build-lambda.ps1
```

The zip stays under the 50 MB console upload limit. It contains `app.py`, `engine.py`, `providers.py`, `quota.py`, and `dist/` (the React production build). It does not contain `node_modules`, `.env`, Git history, a virtual environment, or API keys. The Lambda Python 3.12 runtime already includes Boto3, so Boto3 is not copied into the zip.

## Update the existing Lambda and Amplify apps

Keep these addresses. Do not create a new function or a new Amplify app.

- Site: `https://scamshield-ai-srilanka.amplify.app/`
- Function URL: `https://lezw7dkttla77bw273hi6hm42q0kfeqa.lambda-url.us-east-1.on.aws/`

1. Open the existing Lambda function in us-east-1.
2. Choose **Upload from** > **.zip file** and upload `deployment/ScamShield-Lambda.zip`.
3. Confirm the handler is still `app.lambda_handler`, the timeout is 1 minute, and the memory is 512 MB.
4. Open **Configuration** > **Environment variables** and apply the table below. Save.
5. Leave the Function URL as it is. CORS must keep allowing the Amplify origin, methods `GET` and `POST`, and headers `content-type` and `x-demo-password`.
6. Push `main` to GitHub. Amplify rebuilds the site from `amplify.yml`, which sets `VITE_API_BASE_URL` to the Function URL above when the Amplify console variable is empty. Do not put `VITE_API_BASE_URL`, an API key, or the demo code in Lambda.

With `DEMO_MODE=0` and no verified quota table, a text check needs no access code. The result says it used warning rules and that no AI model was used. A screenshot still asks the person to type the text when no vision model is called.

| Action | Key | Value |
| --- | --- | --- |
| Add | `DEMO_MODE` | `0` |
| Leave | `DEMO_PASSWORD` | The current code. It is ignored while `DEMO_MODE` is `0` and is required again if you set `DEMO_MODE` back to `1` |
| Leave | `ENABLE_BEDROCK` | `0` until the quota section below is finished |
| Leave | `ANTHROPIC_API_KEY` | Empty, or the key already stored in Lambda. Public mode does not call it until `AI_QUOTA_VERIFIED` is `1` |
| Leave | `CLAUDE_MODEL` | `claude-haiku-5-5` |
| Leave | `BEDROCK_REGION` | `us-east-1` |
| Leave | `BEDROCK_MODEL_ID` | `amazon.nova-lite-v1:0` |
| Leave | `BEDROCK_FALLBACK_MODEL_ID` | `amazon.nova-micro-v1:0` |
| Leave | `AI_MAX_OUTPUT_TOKENS` | `800` |
| Leave | `AI_DEADLINE_SECONDS` | `20` |
| Leave | `AI_ATTEMPT_TIMEOUT` | `8` |
| Leave | `AI_SESSION_LIMIT` | `5` |
| Do not add yet | `QUOTA_TABLE` | Add `ScamShieldQuota` only after you create the table |
| Do not add yet | `QUOTA_IP_SALT` | A long random string, typed only in the Lambda console |
| Do not add, or set to `0` | `AI_QUOTA_VERIFIED` | `1` only after the sixth AI check falls back to rules |
| Do not remove | any existing key | Nothing in the current function needs to be deleted |

`AI_SESSION_LIMIT` is a per-process cap. It is not the shared daily quota.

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
| `DEMO_MODE` | `0` for password-free rule checks. Use `1` only to require the demo code again |
| `DEMO_PASSWORD` | Your demo code, at least 12 characters. Required while `DEMO_MODE` is `1` |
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

`AI_SESSION_LIMIT` resets whenever a new Lambda environment starts. It is not the public daily quota.

Leave these unset until you approve the DynamoDB table in the next section:

| Key | Value |
| --- | --- |
| `QUOTA_TABLE` | `ScamShieldQuota` |
| `QUOTA_IP_SALT` | A long random string you type only in this console |
| `AI_QUOTA_VERIFIED` | `0` until the sixth AI scan falls back to rules |
| `AI_DAILY_IP_LIMIT` | `5` |
| `AI_DAILY_GLOBAL_LIMIT` | `25` |
| `RULES_DAILY_IP_LIMIT` | `40` |

`DEMO_MODE=1` keeps the current access code. The Check page shows **Demo access code** only when health reports that mode. `DEMO_MODE=0` removes the code and serves rule-based scans. Paid Claude or Nova calls stay off in that mode until `QUOTA_TABLE`, `QUOTA_IP_SALT`, and `AI_QUOTA_VERIFIED=1` are all set. API keys stay in these Lambda variables and are not written into the zip or the React app.

## 7. Bedrock permission

Skip this section while `ENABLE_BEDROCK` is `0`. Add it before you change that variable to `1`.

1. Open **Configuration** > **Permissions**.
2. Choose the role name. It opens IAM.
3. Choose **Add permissions** > **Create inline policy**.
4. Open the **JSON** tab and replace the sample with the contents of `infrastructure/bedrock-policy.json`.
5. Name the policy `ScamShieldBedrockNova`.
6. Create the policy.

The policy allows `bedrock:InvokeModel` only for Amazon Nova Lite and Amazon Nova Micro in us-east-1. It does not allow other models, S3, or EC2.

## 7a. Public access and the quota table

Do not create this table until you approve the extra AWS resource. Until it exists, keep `AI_QUOTA_VERIFIED` unset or `0`. `DEMO_MODE=0` is safe in that state: checks use the warning rules and do not call Claude or Nova.

1. Open **DynamoDB** > **Create table**.
2. Table name: `ScamShieldQuota`.
3. Partition key: `pk`, type **String**. Leave the sort key empty.
4. Table settings: **On-demand**.
5. Create the table.
6. Open the table > **Additional settings** > **Time to live** > **Turn on**. Attribute name: `expires_at`.
7. On the Lambda role, add a second inline policy named `ScamShieldQuota`. Use `infrastructure/quota-policy.json`. Replace `ACCOUNT_ID` with the 12-digit account ID shown in the console account menu. Do not use `*`.
8. Set `QUOTA_TABLE`, `QUOTA_IP_SALT`, `AI_DAILY_IP_LIMIT=5`, `AI_DAILY_GLOBAL_LIMIT=25`, and `RULES_DAILY_IP_LIMIT=40`. Leave `AI_QUOTA_VERIFIED` at `0`.
9. Confirm `DEMO_MODE` is `0`. With `AI_QUOTA_VERIFIED` still `0`, checks use the free rules and do not call Claude or Nova.
10. After the table, TTL, and quota policy exist, set `ENABLE_BEDROCK` to `1` only if Nova Lite and Nova Micro are enabled in us-east-1, or keep the Anthropic key for Claude Haiku. Then set `AI_QUOTA_VERIFIED` to `1`. Send six checks from the same network. The sixth result must say the daily AI limit was reached and that warning rules were used. If that sentence does not appear, set `AI_QUOTA_VERIFIED` back to `0`. Claude is tried first. Nova Lite is the fallback, and Nova Micro is the text-only fallback. One valid reply stops the chain.

The counters store a salted hash of the IP, the UTC day, and a hit count. They do not store the message, the screenshot, or the raw IP. A matching request repeated within about 45 seconds is rejected. When either the per-address or the global daily AI count is full, the response uses the rules and says so. If DynamoDB is unreachable, paid AI is skipped and the rules result is still returned.

In the Bedrock console, enable those two models in us-east-1 before the first Bedrock call. If AWS asks you to use a different model ID, stop and leave `ENABLE_BEDROCK` at `0`. Do not replace the policy with `*`.

## 8. Create the Function URL

1. Back on the Lambda function, open **Configuration** > **Function URL**.
2. Choose **Create function URL**.
3. Auth type: **NONE**.
4. Invoke mode: **BUFFERED**. Do not choose response streaming.
5. If the Amplify site calls this function, configure CORS for that origin, methods `GET` and `POST`, and headers `content-type` and `x-demo-password`. A page served by this same Function URL does not need CORS.
6. Save.
7. Copy the Function URL. It looks like `https://<id>.lambda-url.us-east-1.on.aws/`.

Auth type NONE means anyone who knows the URL can open the website and `GET /api/health`. While `DEMO_MODE` is `1`, message and screenshot checks still require `DEMO_PASSWORD`. The Check page shows **Demo access code** only in that mode. With `DEMO_MODE=0`, no code is required and the result says when warning rules were used instead of AI.

Open the Function URL in a browser. The home page should load. Refresh `/check`, `/learn`, `/help`, `/recover`, and `/about`. Each refresh should show the app, not a Lambda error. With `DEMO_MODE=0`, a text check without a code returns a rules result. With `DEMO_MODE=1`, the same check returns 401 or 503 instead of a stack trace.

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
