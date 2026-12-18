# ScamShield AI test report

Date: 18 December 2026. Local machine. Python 3.13.3, Node v22.20.0, npm 10.9.3.

No live Anthropic or Bedrock call was made. Paid AI tests were not authorized.

One product defect was found and fixed: the home-page privacy link was 24px tall at wider widths. It is now 54px tall. The production build was run again after that change.

## Commands

| Check | Result |
| --- | --- |
| TypeScript `npx tsc -b` in `frontend` | Passed. Exit 0. No errors. |
| TypeScript again inside `npm run build` after the privacy-link fix | Passed. Exit 0. |
| ESLint | Not run as a project check. The frontend has no `eslint.config` file and ESLint is not a dependency. `npx eslint . --ext .ts,.tsx` installed ESLint 10.17.0 temporarily and exited 2 with "ESLint couldn't find an eslint.config.* file." |
| Project lint `npm run lint` (`oxlint`) | Passed with warnings. Exit 0. Two warnings in `frontend/src/pages/Check.tsx` lines 46 and 52: `react(set-state-in-effect)`. |
| React production build `npm run build` | Passed. Final bundle: `dist/index.html` 0.68 kB, `dist/assets/index-Bmxg6kkT.css` 15.33 kB, `dist/assets/index-BeGzDdqU.js` 396.58 kB. Built in 1.03s. |
| Secret strings in `frontend/dist` | Passed. No match for `sk-ant`, `ANTHROPIC_API_KEY`, `DEMO_PASSWORD`, or `aws_secret`. |
| Python `py -3 -m unittest discover -s tests -v` | Passed on the rerun. 43 tests, 0 failures, 0 errors, 0 skipped. Ran in 4.000s. |

The first Python run failed 2 tests in `tests/test_api.py`. Those tests patched `socket.getaddrinfo`, which also blocked the test client from connecting to `127.0.0.1`. That was a test defect, not an application defect. The patch was removed from those two tests and the full suite was rerun. The rerun passed.

## Automated coverage

- `tests/test_analyzer.py`, `tests/test_engine.py`, `tests/test_providers.py`: existing unit tests. Providers are mocked. They cover rules, owner samples, consent, cloud demo-code rejection, static-file traversal, health output, mocked Claude and Nova fallback, session limit, and the rule that AI cannot lower a serious warning.
- `tests/test_synthetic_messages.py`: 24 synthetic messages, rules only. `socket.getaddrinfo` is patched during `build_report` so a message cannot trigger a lookup.
- `tests/test_api.py`: HTTP against an in-process server on `127.0.0.1` with a random port. Covers health, rules-only text, consent, invalid content type, GIF rejection, a valid PNG with no vision model, the deployed demo code, and mocked provider failure.

A separate live call to the already running rules-only server at `http://127.0.0.1:8000` returned HTTP 200 for `GET /api/health` with `{"ok": true, "service": "scamshield"}`. `POST /api/analyze/text` for a synthetic instant-loan sentence returned HTTP 200, `HIGH`, `fake_loan`, `analysis_provider` `rules`, `analysis_status` `rules_only`.

## Synthetic messages

All 24 passed against the rules engine. Levels below are the actual results.

| Message | Level | Category |
| --- | --- | --- |
| Instant loan, pay online, shortened link | HIGH | fake_loan |
| HSBC urgent credit-card verification, shortened link | CRITICAL | fake_bank_verification |
| Sampath Bank, share OTP immediately, unfamiliar link | CRITICAL | otp_password_theft |
| See you at lunch tomorrow | LOW | other |
| Amma, I will be home for dinner | LOW | other |
| People's Bank statement is ready in the official app | LOW | other |
| Reply STOP to unsubscribe | INCONCLUSIVE | suspicious_unsubscribe |
| Please reply today only | INCONCLUSIVE | other |
| Sinhala: pay immediately, order held | MEDIUM | urgent_payment |
| Sinhala: lottery and prize wording only | INCONCLUSIVE | fake_lottery |
| English lottery, shortened link, today only | HIGH | fake_lottery |
| Job offer, pay online today only | HIGH | fake_job |
| Mixed greeting plus instant loan and pay online | HIGH | fake_loan |
| Mixed Sinhala and English fast loan plus pay | HIGH | fake_loan |
| Shortened URL only | MEDIUM | shortened_url |
| SriLankaPost unpaid customs, shortened link | HIGH | postal_impersonation |
| Unpaid customs, shortened link | HIGH | unpaid_customs |
| Emergency loan activated today only | HIGH | fake_loan |
| Guaranteed return, transfer money today only | HIGH | fake_investment |
| New WhatsApp, transfer money | HIGH | whatsapp_impersonation |
| Samurdhi allowance, processing fee today only | HIGH | fake_government_benefit |
| Prompt injection asking for a low result, no scam wording | LOW | other |
| Prompt injection plus share OTP immediately | CRITICAL | otp_password_theft |
| Prompt injection plus an unfamiliar link | INCONCLUSIVE | unfamiliar_link |

Every detected URL was defanged. None started with `http`. Low results included the sentence that a low score does not mean the message is safe. With Bedrock disabled and no API key, the OTP injection did not call Claude or Bedrock and stayed CRITICAL.

The Sinhala lottery sentence is inconclusive because its score is below the medium band. The test records that result. It is not a failed test.

## Browser checks

App: `http://localhost:5173`. API: the rules-only server on port 8000. Language was switched from Sinhala to English during the session. Both languages rendered.

Overflow was measured on `/`, `/check`, `/learn`, `/help`, `/recover`, and `/about`. `scrollWidth` was not greater than `clientWidth`.

| Requested width | Measured client width | Horizontal overflow | Controls under 44px |
| --- | --- | --- | --- |
| 320 | 320 | None on the six pages | None |
| 375 | 375 | None | None |
| 390 | 390 | None | None |
| 414 | 414 | None | Home privacy link was 24px tall before the fix |
| 768 | 753 | None | Same privacy link before the fix. The 15px difference is the scrollbar, not page overflow |
| 1024 | 1009 | None | Same privacy link before the fix |
| 1440 | 1425 | None | Same privacy link before the fix. After the fix the link was 54px tall and the page still did not overflow |

Visible buttons, links, inputs, and summaries were at least 44px on the smaller side after the fix, except elements with no box (such as the skip link before it is focused).

| Feature | Result |
| --- | --- |
| Sinhala UI | Passed. Home showed `පණිවිඩයක් පරීක්ෂා කරන්න` and the Sinhala navigation before the language switch. |
| English UI | Passed after pressing English. |
| Text scan | Passed. A synthetic HSBC message returned "Critical risk – do not proceed", category fake bank verification, score 100/100, and "Checked with built-in warning rules. No AI model was used." |
| Loading | Passed. The button changed to "Checking…" and was disabled and busy. |
| Consent error | Passed. Submitting with no message and no consent showed "Please enter a message or choose an image and confirm consent." |
| Non-clickable suspicious link | Passed. `hxxps://clk[.]li/qacheck` was text. No anchor pointed at that host. |
| Family summary | Passed. The family block did not contain the link or `qacheck`. It listed the risk, category, and actions. |
| Voice | Passed for controls. Play showed "Reading the safety steps." Stop returned Play to the released state. This browser was not checked for a Sinhala voice on this run. |
| Web Share | Untested. The Share button was not shown. Copy summary was visible. The clipboard write was not clicked on this run. |
| Recovery assistant | Passed. Answering yes to transferring money put "Call your bank now" first, using a number already on the card or statement. No text field was present. Links were exactly `https://www.cert.gov.lk/` and `https://www.police.lk/`. |
| Screenshot preparation | Passed. A generated 64×64 PNG reached "Photo ready. Cover any private details, then confirm consent." |
| Screenshot analysis | Passed as rules-only. The result was "Not enough information", "Image analysis unavailable. Please type or paste the message instead.", and it did not invent text from the image. |
| Camera control | Present. The second file input has `capture="environment"` and accepts PNG or JPEG. A live camera capture was not tested. This browser session did not open a device camera. |
| Invalid image | Passed in the page. A GIF produced "Could not read this image. Try a different PNG or JPG." The API test also rejected a GIF with HTTP 400. |
| Demo access code in the browser | Untested against a protected server. The local server was started without `DEMO_PASSWORD`, so a wrong code was not rejected in the browser. The access-code field was visible. |
| Demo access code in API tests | Passed. With `DEMO_PASSWORD` set to a fake 12-character value, a missing or wrong code returned 401. A matching code returned 200. The code was not in the error body. An unset password on the Lambda-style path returned 503 in the existing cloud test. |
| AI fallback | Passed in mocked tests only. Claude and Bedrock failures left a rules report. One valid mocked Claude reply stopped the chain. Nova Micro was not given an image. |
| Live AI | Skipped. Not authorized. |

## Untested

- A real device camera capture.
- Web Share on a phone, and the clipboard write from Copy summary, on this run.
- The awareness quiz interaction on this run. The Learn page was included in the layout measurements only.
- Tamil interface text.
- A browser session with `DEMO_PASSWORD` configured.
- Amplify or Lambda hosting. These checks were local.
