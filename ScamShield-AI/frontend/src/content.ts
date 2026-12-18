import type { Risk } from "./types.ts";
import { useI18n } from "./i18n.ts";

export type TopicId = "bank" | "parcel" | "loan" | "prize" | "job" | "government" | "whatsapp" | "otp";

export type PageCopy = {
  tagline: string;
  checkMessage: string;
  uploadShot: string;
  privacyShort: string;
  privacyMore: string;
  categoriesTitle: string;
  stepsTitle: string;
  steps: { title: string; text: string }[];
  camera: string;
  checking: string;
  examplesTitle: string;
  examplesNote: string;
  examples: { label: string; text: string }[];
  shareFamily: string;
  scanAnother: string;
  noResultTitle: string;
  noResult: string;
  scoreHint: string;
  yourMessage: string;
  awarenessTitle: string;
  awarenessIntro: string;
  lookFor: string;
  whatToDo: string;
  topics: { id: TopicId; title: string; text: string; look: string; do: string }[];
  emergencyTitle: string;
  emergencyIntro: string;
  situations: { title: string; steps: string[] }[];
  officialTitle: string;
  official: string[];
  aboutTitle: string;
  aboutNav: string;
  purposeTitle: string;
  purpose: string;
  aiTitle: string;
  ai: string[];
  privacyTitle: string;
  privacy: string[];
  limitsTitle: string;
  limits: string[];
  instructionsTitle: string;
  instructions: Record<Risk, string[]>;
};

const practiceBank = "Urgent: Verify your credit card now to avoid suspension. https://example.invalid/verify";
const practiceParcel = "Delivery notice: unpaid customs duties. Pay online to release your shipment: https://example.invalid/parcel";
const practiceOrdinary = "See you at lunch tomorrow.";

const en: PageCopy = {
  tagline: "Think Before You Click. Protect Your Family.",
  checkMessage: "Check a message",
  uploadShot: "Upload screenshot",
  privacyShort: "Remove passwords, OTPs and account numbers before you check. This app does not keep a copy of your message.",
  privacyMore: "Read the privacy notice",
  categoriesTitle: "Common tricks to recognise",
  stepsTitle: "How a check works",
  steps: [
    { title: "Add the message", text: "Paste the text, or add a screenshot. Cover private details first." },
    { title: "We look for warning signs", text: "Simple rules always run. Links are shown as text and are never opened." },
    { title: "Read the result", text: "You get a risk label, the reasons, and what to do next. A low result is not a promise that the message is safe." },
  ],
  camera: "Take a photo",
  checking: "Checking the message. Please wait, and do not click any link.",
  examplesTitle: "Practice messages",
  examplesNote: "These are made-up examples for practice. They are not real, and this app will not open the links.",
  examples: [
    { label: "Bank-style text", text: practiceBank },
    { label: "Parcel-style text", text: practiceParcel },
    { label: "Ordinary text", text: practiceOrdinary },
  ],
  shareFamily: "Share with family",
  scanAnother: "Scan Another Message",
  noResultTitle: "No result yet",
  noResult: "Check a message first. This page only shows a result from a check you just ran.",
  scoreHint: "Rule evidence score, not a probability",
  yourMessage: "Your message, with warning words marked",
  awarenessTitle: "Scam awareness",
  awarenessIntro: "These are reminders to help you pause. They are not messages to copy, and they are not proof that a real message is safe or unsafe.",
  lookFor: "What it often looks like",
  whatToDo: "What to do",
  topics: [
    { id: "bank", title: "Fake bank messages", text: "A text, email or chat that looks like your bank.", look: "It asks you to verify an account, click a link, or share a code. The urgency is the trap.", do: "Open the bank app you already installed, or call the number printed on your card." },
    { id: "parcel", title: "Fake postal delivery messages", text: "A notice about a parcel, customs fee or missed delivery.", look: "It asks for a small payment through a link, often with a short web address.", do: "Use the tracking number on the sender's official website, or the post office contact you already know." },
    { id: "loan", title: "Fake loans", text: "An offer of fast money that was not requested.", look: "It asks for a fee, a transfer, or your bank details before any real loan exists.", do: "Talk to your own bank. Do not pay to 'unlock' a loan." },
    { id: "prize", title: "Fake lottery prizes", text: "A message saying you have won money or a gift.", look: "You must pay a fee or share personal details before you can receive it.", do: "Stop. A real prize does not ask you to send money to collect it." },
    { id: "job", title: "Fake job offers", text: "Work-from-home or overseas job messages that arrive unexpectedly.", look: "They ask for a registration fee, a payment, or copies of your identity documents.", do: "Do not pay to get a job. Check the employer through a contact you find yourself." },
    { id: "government", title: "Government assistance scams", text: "Messages about grants, subsidies or relief payments.", look: "They ask you to click, pay a fee, or share identity and bank details to 'release' the money.", do: "Check only through a government office or website you already use. Ignore links in the message." },
    { id: "whatsapp", title: "WhatsApp impersonation", text: "A chat that claims to be a relative or friend on a new number.", look: "They say the old phone was lost and ask you to send money or a code.", do: "Call the number you already know. Do not send money because a new chat asked." },
    { id: "otp", title: "OTP and password theft", text: "Any request for a one-time code, PIN or password.", look: "The message may look like a bank, a delivery service, or a family member who is 'locked out'.", do: "Never share an OTP, PIN or password. A real bank will not ask for it in a message." },
  ],
  emergencyTitle: "Emergency help",
  emergencyIntro: "If something already happened, act now. Keep the message as evidence, but do not click it again.",
  situations: [
    { title: "Already clicked a suspicious link", steps: ["Disconnect from the internet if the page asked you to install something.", "Do not enter any code or password on that page.", "Run a check with someone you trust, and change passwords you use on important accounts from a device you trust.", "Watch your bank account for payments you do not recognise."] },
    { title: "Already shared banking details", steps: ["Call your bank immediately using the number on your card or statement.", "Ask the bank to watch or freeze the account.", "Do not call any number that was inside the message.", "Keep the message and note the time you shared the details."] },
    { title: "Already shared an OTP", steps: ["Treat the code as already used. Do not share another one.", "Call your bank with the official number and say a one-time code was shared.", "If the code was for email or a social account, change that password from a trusted device."] },
    { title: "Already transferred money", steps: ["Call your bank now and ask if the transfer can be stopped.", "Keep receipts, account numbers and the message.", "Report the incident to the police and to Sri Lanka CERT.", "Tell a family member you trust so they can help you with the next calls."] },
  ],
  officialTitle: "Verified places to report",
  official: [
    "Police emergency: 119.",
    "Your bank: the number printed on your card or on a statement you already have.",
    "Sri Lanka CERT accepts cyber incident reports at the official site below.",
    "Do not use a phone number or website that arrived inside the suspicious message.",
  ],
  aboutTitle: "About ScamShield AI",
  aboutNav: "About",
  purposeTitle: "Why this exists",
  purpose: "ScamShield AI helps older adults and families in Sri Lanka pause before they click, pay, or share a code. It explains warning signs in plain language. It does not replace your bank, the police, or your own judgement.",
  aiTitle: "How analysis works",
  ai: [
    "Warning rules always run on the server, even when no AI key is configured.",
    "If the server has a key, Claude or Amazon Bedrock can add a second opinion. That key stays on the server and is never placed in the React app.",
    "AI is only allowed to raise the risk level. It cannot turn a risky message into a safe one.",
    "Links in a message are not opened, fetched, or checked by visiting them.",
    "The result screen says whether the check used AI or rules only.",
  ],
  privacyTitle: "Privacy",
  privacy: [
    "Remove OTPs, passwords and full account numbers before you submit a message.",
    "Screenshots are resized on your device before they are sent.",
    "This app does not use a database and does not intentionally store your message.",
    "If AI is configured, the message may be sent to Anthropic or Amazon Web Services after you tick the consent box.",
    "The demo access code, when one is required, is not an API key.",
  ],
  limitsTitle: "Limitations",
  limits: [
    "A low or inconclusive result does not mean the message is safe.",
    "The score counts rule evidence. It is not a probability and not a guarantee.",
    "Screenshot reading works only when a vision model is configured. Otherwise the app asks you to type the message.",
    "ScamShield cannot recover money or contact your bank for you.",
  ],
  instructionsTitle: "What should I do now?",
  instructions: {
    critical: ["Do not click the link.", "Do not pay, reply, or share any code or bank detail.", "Call the organisation using a number you already trust.", "Tell a family member and keep the message as evidence."],
    high: ["Do not click the link.", "Do not use the number in the message or send money or a code.", "Check with the real organisation using a contact you already have.", "Show this result to someone you trust if you are unsure."],
    medium: ["Pause before you click or pay.", "Compare the request with a contact you already trust.", "Do not share an OTP, PIN or password.", "If money is involved, call your bank using the number on your card."],
    low: ["This is not a promise that the message is safe.", "Still do not share secret codes.", "If the message asks for money or a click, check it with a number you already know."],
    inconclusive: ["There is not enough evidence to call this safe or unsafe.", "Do not share codes or bank details.", "If the message wants you to act quickly, stop and verify with a trusted contact."],
  },
};

const si: PageCopy = {
  tagline: "එබීමට පෙර සිතන්න. ඔබේ පවුල ආරක්ෂා කරන්න.",
  checkMessage: "පණිවිඩයක් පරීක්ෂා කරන්න",
  uploadShot: "පින්තූරයක් ඇතුළත් කරන්න",
  privacyShort: "පරීක්ෂාවට පෙර මුරපද, OTP සහ ගිණුම් අංක ඉවත් කරන්න. මෙම යෙදුම ඔබේ පණිවිඩය තබා නොගනී.",
  privacyMore: "පෞද්ගලිකත්ව නිවේදනය කියවන්න",
  categoriesTitle: "හඳුනා ගත යුතු සුලභ උපක්‍රම",
  stepsTitle: "පරීක්ෂාව කෙසේ වැඩ කරයිද?",
  steps: [
    { title: "පණිවිඩය එක් කරන්න", text: "වචන අලවන්න, නැතහොත් පින්තූරයක් එක් කරන්න. පෞද්ගලික තොරතුරු පළමුව වසන්න." },
    { title: "අනතුරු ඇඟවීම් සොයයි", text: "සරල නීති සැමවිටම ක්‍රියාත්මක වේ. ලින්ක් වචන ලෙස පෙන්වයි. ඒවා විවෘත නොකරයි." },
    { title: "ප්‍රතිඵලය කියවන්න", text: "අවදානම, හේතු සහ ඊළඟ පියවර ලැබේ. අඩු අවදානමක් යනු පණිවිඩය ආරක්ෂිත බවට පොරොන්දුවක් නොවේ." },
  ],
  camera: "ඡායාරූපයක් ගන්න",
  checking: "පණිවිඩය පරීක්ෂා කරමින්. රැඳී සිටින්න. කිසිදු ලින්ක් එකක් එබන්න එපා.",
  examplesTitle: "පුහුණු පණිවිඩ",
  examplesNote: "මේවා පුහුණුව සඳහා සාදන ලද උදාහරණයි. සැබෑ නොවේ. මෙම යෙදුම ලින්ක් විවෘත නොකරයි.",
  examples: [
    { label: "බැංකු වැනි පණිවිඩයක්", text: practiceBank },
    { label: "පාර්සල් වැනි පණිවිඩයක්", text: practiceParcel },
    { label: "සාමාන්‍ය පණිවිඩයක්", text: practiceOrdinary },
  ],
  shareFamily: "පවුලේ අය සමඟ බෙදාගන්න",
  scanAnother: "තවත් පණිවිඩයක් පරීක්ෂා කරන්න",
  noResultTitle: "තවම ප්‍රතිඵලයක් නැත",
  noResult: "පළමුව පණිවිඩයක් පරීක්ෂා කරන්න. මෙම පිටුවේ පෙන්වන්නේ ඔබ දැන් කළ පරීක්ෂාවේ ප්‍රතිඵලය පමණි.",
  scoreHint: "නීති අනුව ලකුණුයි. සම්භාවිතාවක් නොවේ",
  yourMessage: "අනතුරු ඇඟවීමේ වචන සලකුණු කළ ඔබේ පණිවිඩය",
  awarenessTitle: "වංචා හඳුනා ගැනීම",
  awarenessIntro: "මේවා නැවතී සිතීමට මතක් කිරීම්ය. පිටපත් කිරීමට නොවේ. සැබෑ පණිවිඩයක් ආරක්ෂිතද නැද්ද යන්න මෙයින් ඔප්පු නොවේ.",
  lookFor: "බොහෝ විට පෙනෙන ආකාරය",
  whatToDo: "කළ යුත්තේ",
  topics: [
    { id: "bank", title: "ව්‍යාජ බැංකු පණිවිඩ", text: "ඔබේ බැංකුව මෙන් පෙනෙන කෙටි පණිවිඩයක්, ඊමේල් එකක් හෝ කතාබහක්.", look: "ගිණුම තහවුරු කරන්න, ලින්ක් එකක් ඔබන්න, නැතහොත් කේතයක් දෙන්න යයි කියයි. ඉක්මන උගුලයි.", do: "ඔබ දැනටමත් ස්ථාපනය කළ බැංකු යෙදුම විවෘත කරන්න, නැතහොත් කාඩ්පතේ ඇති අංකය අමතන්න." },
    { id: "parcel", title: "ව්‍යාජ තැපැල් බෙදාහැරීම්", text: "පාර්සලයක්, රේගු ගාස්තුවක් හෝ මඟ හැරුණු බෙදාහැරීමක් ගැන දැනුම්දීමක්.", look: "කෙටි ලින්ක් එකක් හරහා කුඩා ගෙවීමක් ඉල්ලයි.", do: "යවන්නාගේ නිල වෙබ් අඩවිය හෝ ඔබ දන්නා තැපැල් සම්බන්ධතාව භාවිත කරන්න." },
    { id: "loan", title: "ව්‍යාජ ණය", text: "ඔබ ඉල්ලා නැති ඉක්මන් මුදල් යෝජනාවක්.", look: "සැබෑ ණයක් ලැබීමට පෙර ගාස්තුවක්, මුදල් යැවීමක් හෝ බැංකු තොරතුරු ඉල්ලයි.", do: "ඔබේ බැංකුවෙන් විමසන්න. ණයක් 'විවෘත' කිරීමට මුදල් ගෙවන්න එපා." },
    { id: "prize", title: "ව්‍යාජ ලොතරැයි ත්‍යාග", text: "ඔබට මුදලක් හෝ තෑග්ගක් දිනූ බව කියන පණිවිඩයක්.", look: "එය ලබා ගැනීමට පෙර ගාස්තුවක් හෝ පෞද්ගලික තොරතුරු ඉල්ලයි.", do: "නවතින්න. සැබෑ ත්‍යාගයක් ලබා ගැනීමට මුදල් ඉල්ලන්නේ නැත." },
    { id: "job", title: "ව්‍යාජ රැකියා යෝජනා", text: "බලාපොරොත්තු නොවූ ගෙදරින් වැඩ හෝ විදේශ රැකියා පණිවිඩ.", look: "ලියාපදිංචි ගාස්තුවක්, ගෙවීමක් හෝ හැඳුනුම්පත් ඉල්ලයි.", do: "රැකියාවක් ලබා ගැනීමට මුදල් ගෙවන්න එපා. සේවායෝජකයා ඔබම සොයා ගන්න." },
    { id: "government", title: "රජයේ ආධාර පිළිබඳ වංචා", text: "ආධාර, සහනාධාර හෝ සහන මුදල් ගැන පණිවිඩ.", look: "මුදල් 'නිදහස්' කිරීමට ලින්ක් එකක්, ගාස්තුවක් හෝ බැංකු තොරතුරු ඉල්ලයි.", do: "ඔබ දැනටමත් භාවිත කරන රජයේ කාර්යාලය හෝ වෙබ් අඩවියෙන් පමණක් බලන්න. පණිවිඩයේ ලින්ක් නොසලකන්න." },
    { id: "whatsapp", title: "WhatsApp හරහා වෙනත් අයෙකු ලෙස පෙනී සිටීම", text: "ඥාතියෙකු හෝ මිතුරෙකු නව අංකයකින් කතා කරන බව කියන කතාබහක්.", look: "පරණ දුරකථනය නැති වූ බව කියා මුදල් හෝ කේතයක් ඉල්ලයි.", do: "ඔබ දන්නා අංකයට අමතන්න. අලුත් කතාබහක් ඉල්ලූ නිසා මුදල් යවන්න එපා." },
    { id: "otp", title: "OTP සහ මුරපද සොරකම්", text: "එක් වරක් භාවිත කේතයක්, PIN එකක් හෝ මුරපදයක් ඉල්ලීමක්.", look: "බැංකුවක්, බෙදාහැරීමක් හෝ 'ගිණුම අගුළු වූ' ඥාතියෙකු මෙන් පෙනේ.", do: "OTP, PIN හෝ මුරපදයක් කිසිවෙකුට දෙන්න එපා. සැබෑ බැංකුවක් එය පණිවිඩයකින් ඉල්ලන්නේ නැත." },
  ],
  emergencyTitle: "හදිසි උදව්",
  emergencyIntro: "දැනටමත් යමක් සිදු වී ඇත්නම් දැන්ම ක්‍රියා කරන්න. පණිවිඩය සාක්ෂියක් ලෙස තබා ගන්න. නැවත එය එබන්න එපා.",
  situations: [
    { title: "දැනටමත් සැක සහිත ලින්ක් එකක් එබුවා", steps: ["යමක් ස්ථාපනය කරන ලෙස ඉල්ලුවේ නම් අන්තර්ජාලයෙන් විසන්ධි වන්න.", "එම පිටුවේ කේතයක් හෝ මුරපදයක් ඇතුළත් කරන්න එපා.", "විශ්වාස කරන උපකරණයකින් වැදගත් මුරපද වෙනස් කරන්න.", "ඔබ හඳුනා නොගත් ගෙවීම් තිබේදැයි බැංකු ගිණුම බලන්න."] },
    { title: "දැනටමත් බැංකු තොරතුරු දුන්නා", steps: ["කාඩ්පතේ හෝ බැංකු ලිපියේ ඇති අංකයෙන් වහාම බැංකුව අමතන්න.", "ගිණුම බලා ගැනීමට හෝ නවතා දැමීමට ඉල්ලන්න.", "පණිවිඩය තුළ තිබූ අංකයක් අමතන්න එපා.", "පණිවිඩය සහ වේලාව සටහන් කර තබා ගන්න."] },
    { title: "දැනටමත් OTP එකක් දුන්නා", steps: ["එම කේතය භාවිත වී ඇතැයි සිතන්න. තවත් එකක් දෙන්න එපා.", "නිල අංකයෙන් බැංකුව අමතා එක් වරක් භාවිත කේතයක් ලබා දුන් බව කියන්න.", "ඊමේල් හෝ වෙනත් ගිණුමක කේතයක් නම් විශ්වාස කරන උපකරණයකින් මුරපදය වෙනස් කරන්න."] },
    { title: "දැනටමත් මුදල් යැව්වා", steps: ["දැන්ම බැංකුව අමතා මාරුව නැවැත්විය හැකිදැයි අසන්න.", "රිසිට්පත්, ගිණුම් අංක සහ පණිවිඩය තබා ගන්න.", "පොලිසියට සහ Sri Lanka CERT වෙත වාර්තා කරන්න.", "ඊළඟ ඇමතුම් සඳහා විශ්වාස කරන පවුලේ අයෙකුට කියන්න."] },
  ],
  officialTitle: "වාර්තා කළ හැකි නිල ස්ථාන",
  official: [
    "පොලිස් හදිසි අංකය: 119.",
    "ඔබේ බැංකුව: කාඩ්පතේ හෝ ඔබ දැනටමත් තබා ඇති ලිපියක ඇති අංකය.",
    "සයිබර් සිදුවීම් Sri Lanka CERT හි නිල වෙබ් අඩවියට වාර්තා කළ හැක.",
    "සැක සහිත පණිවිඩය තුළ ආපු දුරකථන අංකයක් හෝ වෙබ් අඩවියක් භාවිත කරන්න එපා.",
  ],
  aboutTitle: "ScamShield AI ගැන",
  aboutNav: "අප ගැන",
  purposeTitle: "මෙය ඇයි තියෙන්නේ",
  purpose: "ශ්‍රී ලංකාවේ වැඩිහිටියන්ට සහ පවුල්වලට එබීමට, ගෙවීමට හෝ කේතයක් දීමට පෙර නැවතී සිතීමට ScamShield AI උදව් කරයි. අනතුරු ඇඟවීම් සරල භාෂාවෙන් පැහැදිලි කරයි. ඔබේ බැංකුව, පොලිසිය හෝ ඔබේ විනිශ්චය ප්‍රතිස්ථාපනය නොකරයි.",
  aiTitle: "පරීක්ෂාව කෙසේ සිදු වේද?",
  ai: [
    "AI යතුරක් නැති විටත් සේවාදායකයේ අනතුරු ඇඟවීමේ නීති ක්‍රියාත්මක වේ.",
    "යතුරක් ඇත්නම් Claude හෝ Amazon Bedrock දෙවන අදහසක් දිය හැක. එම යතුර සේවාදායකයේ පමණක් පවතී. React යෙදුම තුළ නැත.",
    "AI හට අවදානම ඉහළ දැමිය හැක. අවදානම් පණිවිඩයක් ආරක්ෂිත යැයි කිව නොහැක.",
    "පණිවිඩයේ ලින්ක් විවෘත නොකරයි, ගමනාන්තයට නොයයි.",
    "ප්‍රතිඵල තිරයේ AI භාවිත වූයේද නීති පමණක්ද යන්න පෙන්වයි.",
  ],
  privacyTitle: "පෞද්ගලිකත්වය",
  privacy: [
    "යැවීමට පෙර OTP, මුරපද සහ සම්පූර්ණ ගිණුම් අංක ඉවත් කරන්න.",
    "පින්තූර යැවීමට පෙර ඔබේ උපකරණයේදී කුඩා කරයි.",
    "මෙම යෙදුම දත්ත සමුදායක් භාවිත නොකරයි. පණිවිඩ තබා ගැනීමට සැලසුම් කර නැත.",
    "AI සකසා ඇත්නම්, ඔබ එකඟතාව ලබා දුන් පසු පණිවිඩය Anthropic හෝ Amazon Web Services වෙත යා හැක.",
    "අවශ්‍ය විට භාවිත කරන ආදර්ශ ප්‍රවේශ කේතය API යතුරක් නොවේ.",
  ],
  limitsTitle: "සීමාවන්",
  limits: [
    "අඩු හෝ අපැහැදිලි ප්‍රතිඵලයක් යනු පණිවිඩය ආරක්ෂිත බව නොවේ.",
    "ලකුණු නීති සාක්ෂි ගණන් කරයි. එය සම්භාවිතාවක් හෝ සහතිකයක් නොවේ.",
    "පින්තූර කියවීම සඳහා දෘශ්‍ය ආකෘතියක් සකසා තිබිය යුතුය. නැතිනම් පණිවිඩය ටයිප් කරන ලෙස යෙදුම ඉල්ලයි.",
    "ScamShield හට මුදල් ආපසු ලබා ගැනීමට හෝ ඔබ වෙනුවෙන් බැංකුව අමතීමට නොහැක.",
  ],
  instructionsTitle: "ඔබ දැන් කළ යුත්තේ කුමක්ද?",
  instructions: {
    critical: ["මෙම සබැඳිය ඔබන්න එපා.", "ගෙවන්න, පිළිතුරු දෙන්න, කේතයක් හෝ බැංකු තොරතුරක් දෙන්න එපා.", "ඔබ දැනටමත් විශ්වාස කරන අංකයකින් ආයතනය අමතන්න.", "පවුලේ අයෙකුට කියන්න. පණිවිඩය සාක්ෂියක් ලෙස තබා ගන්න."],
    high: ["මෙම සබැඳිය ඔබන්න එපා.", "පණිවිඩයේ අංකය භාවිත කරන්න එපා. මුදල් හෝ කේතයක් යවන්න එපා.", "ඔබ දැනටමත් ඇති සම්බන්ධතාවකින් සැබෑ ආයතනයෙන් විමසන්න.", "සැකයක් ඇත්නම් මෙම ප්‍රතිඵලය විශ්වාස කරන අයෙකුට පෙන්වන්න."],
    medium: ["එබීමට හෝ ගෙවීමට පෙර නවතින්න.", "ඔබ දැනටමත් විශ්වාස කරන සම්බන්ධතාවක් සමඟ සසඳන්න.", "OTP, PIN හෝ මුරපදයක් දෙන්න එපා.", "මුදල් සම්බන්ධ නම් කාඩ්පතේ අංකයෙන් බැංකුව අමතන්න."],
    low: ["මෙය පණිවිඩය ආරක්ෂිත බවට පොරොන්දුවක් නොවේ.", "රහස් කේත තවමත් දෙන්න එපා.", "මුදල් හෝ ලින්ක් එකක් ඉල්ලන්නේ නම් ඔබ දන්නා අංකයකින් තහවුරු කරන්න."],
    inconclusive: ["මෙය ආරක්ෂිතද අනතුරුදායකද යැයි කීමට සාක්ෂි මදි.", "කේත හෝ බැංකු තොරතුරු දෙන්න එපා.", "ඉක්මනින් ක්‍රියා කරන ලෙස ඉල්ලන්නේ නම් නවතී විශ්වාස කරන අයෙකුගෙන් විමසන්න."],
  },
};

export function usePageCopy(): PageCopy {
  const { lang } = useI18n();
  return lang === "si" ? si : en;
}
