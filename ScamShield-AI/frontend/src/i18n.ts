import { createContext, useContext } from "react";
import type { Risk, ScamCategory } from "./types.ts";

export type Lang = "en" | "si" | "ta";

export type UiText = {
  skip: string;
  tag: string;
  hero: string;
  intro: string;
  stop: string;
  stopdesc: string;
  home: string;
  checkNav: string;
  learnNav: string;
  helpNav: string;
  start: string;
  smsTitle: string;
  smsBody: string;
  waTitle: string;
  waBody: string;
  emailTitle: string;
  emailBody: string;
  howTitle: string;
  how1: string;
  how2: string;
  how3: string;
  scan: string;
  choose: string;
  channel: string;
  sms: string;
  whatsapp: string;
  email: string;
  texttab: string;
  imagetab: string;
  msg: string;
  example: string;
  pick: string;
  crop: string;
  imagePreparing: string;
  imageReady: string;
  imagePreview: string;
  removeShot: string;
  coverDetails: string;
  coverHelp: string;
  access: string;
  code: string;
  privacy: string;
  check: string;
  busy: string;
  three: string;
  r1: string;
  r2: string;
  r3: string;
  already: string;
  recovery: string;
  report: string;
  assessment: string;
  signs: string;
  phrases: string;
  urls: string;
  ocr: string;
  review: string;
  edit: string;
  next: string;
  share: string;
  again: string;
  foot: string;
  placeholder: string;
  invalid: string;
  imageError: string;
  network: string;
  errorAccess: string;
  errorUnavailable: string;
  errorRejected: string;
  cooldown: string;
  providerRules: string;
  providerLimited: string;
  providerClaude: string;
  providerNova: string;
  resetForm: string;
  claimedOrg: string;
  requestedAction: string;
  amounts: string;
  noSignals: string;
  ai: string;
  rules: string;
  noImage: string;
  uncertain: string;
  score: string;
  copied: string;
  shareFailed: string;
  learnTitle: string;
  learnIntro: string;
  helpTitle: string;
  helpIntro: string;
  emergency: string;
  emergencyBody: string;
  certNote: string;
  offline: string;
  switchLanguage: string;
  largerText: string;
  smallerText: string;
  textSizeValue: string;
};

export const FONT_SIZES = [18, 20, 22, 24] as const;
export type FontSize = (typeof FONT_SIZES)[number];

export type I18nValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  large: boolean;
  setLarge: (large: boolean) => void;
  fontSize: FontSize;
  setFontSize: (size: FontSize) => void;
  t: UiText;
};

export const LanguageContext = createContext<I18nValue | null>(null);

export function useI18n(): I18nValue {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("LanguageProvider is required");
  return value;
}

export const NEXT_LANG: Record<Lang, Lang> = { en: "si", si: "en", ta: "en" };
export const NEXT_LANG_LABEL: Record<Lang, string> = { en: "සිංහල", si: "English", ta: "English" };

export function storedLang(): Lang {
  try {
    if (localStorage.getItem("scamshield-lang") === "si") return "si";
  } catch {
    /* storage can be blocked */
  }
  return "en";
}

export function storedLarge(): boolean {
  return storedFontSize() > 18;
}

export function storedFontSize(): FontSize {
  try {
    const saved = Number(localStorage.getItem("scamshield-font-size"));
    if (FONT_SIZES.includes(saved as FontSize)) return saved as FontSize;
    if (localStorage.getItem("scamshield-large") === "1") return 22;
  } catch {
    /* storage can be blocked */
  }
  return 18;
}

const en: UiText = {
  skip: "Skip to content",
  tag: "YOUR DIGITAL SAFETY COMPANION",
  hero: "Is this message safe?",
  intro: "Check suspicious messages before you click, pay or share personal details.",
  stop: "Stop. Think. Check.",
  stopdesc: "Never share your OTP, password or card PIN.",
  home: "Home",
  checkNav: "Check",
  learnNav: "Learn",
  helpNav: "Help",
  start: "Check a message",
  smsTitle: "SMS",
  smsBody: "Bank alerts, parcel notices and prize texts.",
  waTitle: "WhatsApp",
  waBody: "New-number messages, family emergencies and job offers.",
  emailTitle: "Email",
  emailBody: "Account warnings, delivery fees and unexpected invoices.",
  howTitle: "How a check works",
  how1: "Links in a message are shown as plain text. This app never opens them.",
  how2: "Simple warning rules always run, even when AI is not configured.",
  how3: "If a key is configured on the server, Claude or Amazon Bedrock can add a second opinion. It cannot mark a risky message as safe.",
  scan: "Check a message",
  choose: "Choose how you want to check it.",
  channel: "Where did this message arrive?",
  sms: "SMS",
  whatsapp: "WhatsApp",
  email: "Email",
  texttab: "Paste a message",
  imagetab: "Upload screenshot",
  msg: "Your message",
  example: "Try a safe example",
  pick: "Choose a screenshot (PNG or JPG)",
  crop: "Cover passwords, codes and account numbers on this phone before you continue. The photo is made smaller here and is not saved.",
  imagePreparing: "Preparing the photo on this phone.",
  imageReady: "Photo ready. Cover any private details, then confirm consent.",
  imagePreview: "Screenshot preview",
  removeShot: "Remove photo",
  coverDetails: "Cover private details",
  coverHelp: "Drag your finger over anything you do not want to send.",
  access: "Demo access code (if required)",
  code: "Access code",
  privacy: "I removed private details and agree that my message or image may be sent to Anthropic or AWS for analysis.",
  check: "Check my message",
  busy: "Checking…",
  three: "Three simple rules",
  r1: "Do not click the link.",
  r2: "Do not share secret codes or banking details.",
  r3: "Call the real organization using a number you already trust.",
  already: "Already shared details?",
  recovery: "If you sent money or shared bank details, contact your bank immediately using its official number. Keep evidence. If you shared a password, change it from a trusted device.",
  report: "Report to Sri Lanka CERT",
  assessment: "MESSAGE ASSESSMENT",
  signs: "Warning signs",
  phrases: "Suspicious text",
  urls: "Links shown safely (not clickable)",
  ocr: "Text read from the screenshot",
  review: "Check for mistakes before trusting the assessment.",
  edit: "Correct and check text again",
  next: "What should I do now?",
  share: "Share safe summary",
  again: "Check another message",
  foot: "ScamShield is a risk assessment tool, not a guarantee that a message is safe. No uploaded content is intentionally stored by this app.",
  placeholder: "Paste your suspicious message here",
  invalid: "Please enter a message or choose an image and confirm consent.",
  imageError: "Could not read this image. Try a different PNG or JPG.",
  network: "Could not finish the scan. Check your connection and try again.",
  errorAccess: "The access code was not accepted. Open Demo access code and try again.",
  errorUnavailable: "This demo is not open yet. Ask the person who set it up.",
  errorRejected: "That message or photo could not be checked. Use a PNG or JPG under 2 MB, or type the words.",
  cooldown: "Please wait a few seconds before checking again.",
  providerRules: "Checked with built-in warning rules. No AI model was used.",
  providerLimited: "The daily AI limit was reached, so this result uses the warning rules only.",
  providerClaude: "Checked with Claude",
  providerNova: "Checked with Amazon Nova",
  resetForm: "Clear and start again",
  claimedOrg: "Name used in the message",
  requestedAction: "What the message asks you to do",
  amounts: "Amounts mentioned",
  noSignals: "No specific warning signs detected. This does not prove the message is safe.",
  ai: "AI and rule-based assessment",
  rules: "Limited assessment: AI unavailable or not configured; rules only.",
  noImage: "Image analysis unavailable. Please type or paste the message instead.",
  uncertain: "Text extraction may contain mistakes.",
  score: "Rule evidence score (not a probability): ",
  copied: "Safe summary copied.",
  shareFailed: "Sharing unavailable; you can show the result to someone you trust.",
  learnTitle: "Common warning signs",
  learnIntro: "These are reminders, not examples to copy. Do not open a link from a message you did not expect.",
  helpTitle: "Need help now?",
  helpIntro: "If you sent money or shared a secret code, act now.",
  emergency: "Who to call",
  emergencyBody: "For an emergency, call the police on 119. For your bank, use the number printed on your card or on a statement you already have. Do not call a number that arrived inside the suspicious message.",
  certNote: "Cyber incidents can be reported to Sri Lanka CERT.",
  offline: "Message checking is not connected on this site yet. You can still read the guides. This page will not invent a result.",
  switchLanguage: "Switch language",
  largerText: "Larger text",
  smallerText: "Smaller text",
  textSizeValue: "Text size",
};

const si: UiText = {
  skip: "අන්තර්ගතයට යන්න",
  tag: "ඔබේ ඩිජිටල් ආරක්ෂාව සඳහා",
  hero: "මේ පණිවිඩය විශ්වාස කරන්න පුළුවන්ද?",
  intro: "ලින්ක් එකක් ඔබන්න, මුදල් ගෙවන්න හෝ පෞද්ගලික තොරතුරු දෙන්න කලින් පණිවිඩය පරීක්ෂා කරන්න.",
  stop: "නවතින්න. සිතන්න. පරීක්ෂා කරන්න.",
  stopdesc: "OTP, මුරපද හෝ බැංකු කාඩ්පතේ PIN අංක කිසිවෙකුට දෙන්න එපා.",
  home: "මුල් පිටුව",
  checkNav: "පරීක්ෂාව",
  learnNav: "ඉගෙන ගන්න",
  helpNav: "උදව්",
  start: "පණිවිඩයක් පරීක්ෂා කරන්න",
  smsTitle: "කෙටි පණිවිඩ",
  smsBody: "බැංකු, පාර්සල් සහ ත්‍යාග පණිවිඩ.",
  waTitle: "WhatsApp",
  waBody: "අලුත් අංක, පවුලේ හදිසි ඉල්ලීම් සහ රැකියා පණිවිඩ.",
  emailTitle: "ඊමේල්",
  emailBody: "ගිණුම් අනතුරු ඇඟවීම්, බෙදාහැරීමේ ගාස්තු සහ බිල්පත්.",
  howTitle: "පරීක්ෂාව කෙසේ වැඩ කරයිද?",
  how1: "පණිවිඩයේ ලින්ක් වචන ලෙස පෙන්වයි. මෙම යෙදුම ඒවා විවෘත නොකරයි.",
  how2: "AI නොමැති විටත් සරල අනතුරු ඇඟවීම් ක්‍රියාත්මක වේ.",
  how3: "සේවාදායකයේ යතුරක් ඇත්නම් Claude හෝ Amazon Bedrock දෙවන අදහසක් එක් කළ හැක. අවදානම් පණිවිඩයක් ආරක්ෂිත යැයි කිව නොහැක.",
  scan: "පණිවිඩයක් පරීක්ෂා කරන්න",
  choose: "ඔබට පහසු ක්‍රමය තෝරන්න.",
  channel: "මෙම පණිවිඩය ලැබුණේ කොහෙන්ද?",
  sms: "කෙටි පණිවිඩ",
  whatsapp: "WhatsApp",
  email: "ඊමේල්",
  texttab: "පණිවිඩය ඇතුළත් කරන්න",
  imagetab: "පින්තූරයක් ඇතුළත් කරන්න",
  msg: "ඔබේ පණිවිඩය",
  example: "උදාහරණයක් බලන්න",
  pick: "පණිවිඩයේ පින්තූරයක් තෝරන්න (PNG හෝ JPG)",
  crop: "මුරපද, කේත සහ ගිණුම් අංක මෙම දුරකථනයේදීම වසන්න. පින්තූරය මෙහි කුඩා කරයි. එය සුරකින්නේ නැත.",
  imagePreparing: "පින්තූරය දුරකථනයේ සූදානම් කරමින්.",
  imageReady: "පින්තූරය සූදානම්. පෞද්ගලික තොරතුරු වසා, එකඟතාව ලබා දෙන්න.",
  imagePreview: "පින්තූරයේ පෙරදසුන",
  removeShot: "පින්තූරය ඉවත් කරන්න",
  coverDetails: "පෞද්ගලික තොරතුරු වසන්න",
  coverHelp: "යැවීමට අවශ්‍ය නැති දේ මත ඇඟිල්ල ඇදගෙන යන්න.",
  access: "ආදර්ශ යෙදුමේ ප්‍රවේශ කේතය (අවශ්‍ය නම්)",
  code: "ප්‍රවේශ කේතය",
  privacy: "පෞද්ගලික තොරතුරු ඉවත් කළෙමි. පරීක්ෂාව සඳහා පණිවිඩය හෝ පින්තූරය Anthropic හෝ AWS වෙත යැවීමට එකඟ වෙමි.",
  check: "පණිවිඩය පරීක්ෂා කරන්න",
  busy: "පරීක්ෂා කරමින්…",
  three: "සරල ආරක්ෂක නීති තුනක්",
  r1: "මෙම සබැඳිය ඔබන්න එපා.",
  r2: "රහස් අංක හෝ බැංකු තොරතුරු දෙන්න එපා.",
  r3: "විශ්වාස කරන නිල අංකයක් භාවිත කර අදාළ ආයතනය අමතන්න.",
  already: "දැනටමත් තොරතුරු ලබා දුන්නාද?",
  recovery: "මුදල් යවා ඇත්නම් හෝ බැංකු තොරතුරු ලබා දී ඇත්නම් වහාම බැංකුවේ නිල අංකයට අමතන්න. සාක්ෂි තබා ගන්න. මුරපදයක් ලබා දී ඇත්නම් ආරක්ෂිත උපකරණයකින් එය වෙනස් කරන්න.",
  report: "Sri Lanka CERT වෙත වාර්තා කරන්න",
  assessment: "පණිවිඩ පරීක්ෂාවේ ප්‍රතිඵලය",
  signs: "අවදානම් ලක්ෂණ",
  phrases: "සැක සහිත වචන",
  urls: "ආරක්ෂිතව පෙන්වන ලින්ක් (එබිය නොහැක)",
  ocr: "පින්තූරයෙන් කියවූ වචන",
  review: "ප්‍රතිඵලය විශ්වාස කිරීමට පෙර වැරදි තිබේද බලන්න.",
  edit: "නිවැරදි කර නැවත පරීක්ෂා කරන්න",
  next: "ඔබ දැන් කළ යුත්තේ කුමක්ද?",
  share: "ආරක්ෂිත සාරාංශය බෙදා ගන්න",
  again: "තවත් පණිවිඩයක් පරීක්ෂා කරන්න",
  foot: "මෙය අවදානම් පරීක්ෂාවකි. පණිවිඩයක් ආරක්ෂිත බව සහතික නොකරයි. යෙදුම ඇතුළත් කළ පණිවිඩ හෝ පින්තූර ගබඩා කිරීමට සැලසුම් කර නැත.",
  placeholder: "සැක සහිත පණිවිඩය මෙතැන ඇතුළත් කරන්න",
  invalid: "පණිවිඩයක් හෝ පින්තූරයක් ඇතුළත් කර එකඟතාව ලබා දෙන්න.",
  imageError: "පින්තූරය කියවිය නොහැක. වෙනත් PNG හෝ JPG පින්තූරයක් උත්සාහ කරන්න.",
  network: "පරීක්ෂාව සම්පූර්ණ කළ නොහැක. සම්බන්ධතාවය බලා නැවත උත්සාහ කරන්න.",
  errorAccess: "ප්‍රවේශ කේතය පිළිගත්තේ නැත. ආදර්ශ ප්‍රවේශ කේතය විවෘත කර නැවත උත්සාහ කරන්න.",
  errorUnavailable: "මෙම ආදර්ශය තවම විවෘත නැත. එය සූදානම් කළ අයගෙන් විමසන්න.",
  errorRejected: "මෙම පණිවිඩය හෝ පින්තූරය පරීක්ෂා කළ නොහැක. 2 MB ට අඩු PNG හෝ JPG එකක් යොදන්න, නැතහොත් වචන ටයිප් කරන්න.",
  cooldown: "නැවත පරීක්ෂා කිරීමට තත්පර කිහිපයක් රැඳී සිටින්න.",
  providerRules: "ඇතුළත අනතුරු ඇඟවීම් නීතිවලින් පරීක්ෂා කළා. AI ආකෘතියක් භාවිත කළේ නැත.",
  providerLimited: "දෛනික AI සීමාව ඉක්මවා ඇත. මෙම ප්‍රතිඵලය අනතුරු ඇඟවීම් නීතිවලින් පමණක් සකසා ඇත.",
  providerClaude: "Claude මගින් පරීක්ෂා කළා",
  providerNova: "Amazon Nova මගින් පරීක්ෂා කළා",
  resetForm: "මකා නැවත පටන් ගන්න",
  claimedOrg: "පණිවිඩයේ සඳහන් නම",
  requestedAction: "පණිවිඩය ඉල්ලන දේ",
  amounts: "සඳහන් මුදල්",
  noSignals: "විශේෂ අවදානම් ලක්ෂණ හමු නොවීය. එය ආරක්ෂිත බවට සහතිකයක් නොවේ.",
  ai: "AI සහ නීති මත පදනම් වූ පරීක්ෂාව",
  rules: "සීමිත පරීක්ෂාවකි: AI නොමැති නිසා නීති පමණක් භාවිත විය.",
  noImage: "පින්තූර පරීක්ෂාව කළ නොහැක. පණිවිඩය ටයිප් කරන්න.",
  uncertain: "පින්තූරයෙන් කියවූ වචනවල වැරදි තිබිය හැක.",
  score: "නීති අනුව ලකුණු (සම්භාවිතාවක් නොවේ): ",
  copied: "ආරක්ෂිත සාරාංශය පිටපත් කරන ලදී.",
  shareFailed: "බෙදා ගැනීමට නොහැක. ප්‍රතිඵලය විශ්වාස කරන අයෙකුට පෙන්වන්න.",
  learnTitle: "සුලභ අනතුරු ඇඟවීම්",
  learnIntro: "මේවා මතක් කිරීම් පමණි. බලාපොරොත්තු නොවූ පණිවිඩයක ලින්ක් එකක් ඔබන්න එපා.",
  helpTitle: "දැන් උදව් අවශ්‍යද?",
  helpIntro: "මුදල් යවා ඇත්නම් හෝ රහස් අංකයක් දී ඇත්නම් දැන්ම ක්‍රියා කරන්න.",
  emergency: "අමතන්නේ කාවද?",
  emergencyBody: "හදිසි අවස්ථාවක පොලිසියට 119 අමතන්න. බැංකුවට, කාඩ්පතේ හෝ ඔබ දැනටමත් තබා ඇති ලිපියක ඇති නිල අංකය භාවිත කරන්න. සැක සහිත පණිවිඩයේ ඇති අංකය අමතන්න එපා.",
  certNote: "සයිබර් සිදුවීම් Sri Lanka CERT වෙත වාර්තා කළ හැක.",
  offline: "මෙම වෙබ් අඩවියේ පණිවිඩ පරීක්ෂාව තවම සම්බන්ධ කර නැත. උපදෙස් කියවිය හැක. මෙම පිටුව ප්‍රතිඵලයක් ගොතන්නේ නැත.",
  switchLanguage: "භාෂාව මාරු කරන්න",
  largerText: "විශාල අකුරු",
  smallerText: "කුඩා අකුරු",
  textSizeValue: "අකුරු ප්‍රමාණය",
};

const ta: UiText = {
  skip: "உள்ளடக்கத்துக்குச் செல்லவும்",
  tag: "உங்கள் டிஜிட்டல் பாதுகாப்பு துணை",
  hero: "இந்த செய்தி பாதுகாப்பானதா?",
  intro: "இணைப்பை அழுத்தும், பணம் செலுத்தும் அல்லது தனிப்பட்ட விவரங்களைப் பகிரும் முன் செய்தியைச் சரிபாருங்கள்.",
  stop: "நில்லுங்கள். யோசியுங்கள். சரிபாருங்கள்.",
  stopdesc: "OTP, கடவுச்சொல் அல்லது அட்டை PIN-ஐ யாரிடமும் பகிர வேண்டாம்.",
  home: "முகப்பு",
  checkNav: "சரிபார்ப்பு",
  learnNav: "கற்றுக்கொள்ள",
  helpNav: "உதவி",
  start: "ஒரு செய்தியைச் சரிபார்க்கவும்",
  smsTitle: "குறுஞ்செய்தி",
  smsBody: "வங்கி எச்சரிக்கை, பார்சல் அறிவிப்பு மற்றும் பரிசு செய்திகள்.",
  waTitle: "WhatsApp",
  waBody: "புதிய எண், குடும்ப அவசரம் மற்றும் வேலை சலுகை செய்திகள்.",
  emailTitle: "மின்னஞ்சல்",
  emailBody: "கணக்கு எச்சரிக்கை, டெலிவரி கட்டணம் மற்றும் எதிர்பாராத இடாப்பு.",
  howTitle: "சரிபார்ப்பு எப்படி நடக்கும்?",
  how1: "செய்தியிலுள்ள இணைப்புகள் உரையாகக் காட்டப்படும். இந்த செயலி அவற்றைத் திறக்காது.",
  how2: "AI அமைக்கப்படாவிட்டாலும் எளிய எச்சரிக்கை விதிகள் இயங்கும்.",
  how3: "சேவையகத்தில் திறவுகோல் இருந்தால் Claude அல்லது Amazon Bedrock இரண்டாவது கருத்தைச் சேர்க்கும். ஆபத்தான செய்தியைப் பாதுகாப்பானது என்று அது சொல்லாது.",
  scan: "ஒரு செய்தியைச் சரிபார்க்கவும்",
  choose: "உங்களுக்கு எளிய முறையைத் தேர்ந்தெடுக்கவும்.",
  channel: "இந்த செய்தி எங்கிருந்து வந்தது?",
  sms: "குறுஞ்செய்தி",
  whatsapp: "WhatsApp",
  email: "மின்னஞ்சல்",
  texttab: "செய்தியை ஒட்டவும்",
  imagetab: "திரைப்பிடிப்பைப் பதிவேற்றவும்",
  msg: "உங்கள் செய்தி",
  example: "ஒரு எடுத்துக்காட்டைப் பார்க்கவும்",
  pick: "திரைப்பிடிப்பைத் தேர்ந்தெடுக்கவும் (PNG அல்லது JPG)",
  crop: "கடவுச்சொல், குறியீடு மற்றும் கணக்கு எண்களை இந்த தொலைபேசியிலேயே மறைக்கவும். படம் இங்கே சிறிதாக்கப்படும். அது சேமிக்கப்படாது.",
  imagePreparing: "படம் இந்த தொலைபேசியில் தயாராகிறது.",
  imageReady: "படம் தயார். தனிப்பட்ட விவரங்களை மறைத்து ஒப்புதலை உறுதி செய்யுங்கள்.",
  imagePreview: "பட முன்னோட்டம்",
  removeShot: "படத்தை நீக்கு",
  coverDetails: "தனிப்பட்ட விவரங்களை மறை",
  coverHelp: "அனுப்ப விரும்பாத இடத்தின் மேல் விரலை இழுக்கவும்.",
  access: "செயல்விளக்க அணுகல் குறியீடு (தேவைப்பட்டால்)",
  code: "அணுகல் குறியீடு",
  privacy: "தனிப்பட்ட விவரங்களை நீக்கிவிட்டேன். பகுப்பாய்வுக்காக என் செய்தி அல்லது படம் Anthropic அல்லது AWS-க்கு அனுப்பப்படலாம் என்று ஒப்புக்கொள்கிறேன்.",
  check: "என் செய்தியைச் சரிபார்க்கவும்",
  busy: "சரிபார்க்கிறது…",
  three: "மூன்று எளிய விதிகள்",
  r1: "இந்த இணைப்பை அழுத்த வேண்டாம்.",
  r2: "ரகசிய குறியீடு அல்லது வங்கி விவரங்களைப் பகிர வேண்டாம்.",
  r3: "நீங்கள் ஏற்கெனவே நம்பும் அதிகாரப்பூர்வ எண்ணில் அந்த அமைப்பை அழைக்கவும்.",
  already: "ஏற்கெனவே விவரங்களைப் பகிர்ந்துவிட்டீர்களா?",
  recovery: "பணம் அனுப்பியிருந்தால் அல்லது வங்கி விவரங்களைப் பகிர்ந்திருந்தால், உடனே வங்கியின் அதிகாரப்பூர்வ எண்ணில் தொடர்பு கொள்ளுங்கள். ஆதாரத்தை வைத்திருங்கள். கடவுச்சொல்லைப் பகிர்ந்திருந்தால் நம்பகமான சாதனத்தில் அதை மாற்றுங்கள்.",
  report: "Sri Lanka CERT-க்குப் புகாரளிக்கவும்",
  assessment: "செய்தி மதிப்பீடு",
  signs: "எச்சரிக்கை அறிகுறிகள்",
  phrases: "சந்தேகமான சொற்கள்",
  urls: "பாதுகாப்பாகக் காட்டப்படும் இணைப்புகள் (அழுத்த முடியாது)",
  ocr: "படத்திலிருந்து படித்த உரை",
  review: "முடிவை நம்புவதற்கு முன் பிழைகள் உள்ளதா என்று பாருங்கள்.",
  edit: "திருத்தி மீண்டும் சரிபார்க்கவும்",
  next: "இப்போது என்ன செய்ய வேண்டும்?",
  share: "பாதுகாப்பான சுருக்கம் பகிரவும்",
  again: "வேறு செய்தியைச் சரிபார்க்கவும்",
  foot: "இது ஒரு ஆபத்து மதிப்பீடு. ஒரு செய்தி பாதுகாப்பானது என்று உறுதி செய்யாது. பதிவேற்றிய உள்ளடக்கத்தை இந்த செயலி சேமிக்கும் நோக்கம் இல்லை.",
  placeholder: "சந்தேகமான செய்தியை இங்கே ஒட்டவும்",
  invalid: "ஒரு செய்தி அல்லது படத்தைச் சேர்த்து ஒப்புதலை உறுதி செய்யுங்கள்.",
  imageError: "இந்த படத்தைப் படிக்க முடியவில்லை. வேறு PNG அல்லது JPG முயற்சிக்கவும்.",
  network: "சரிபார்ப்பை முடிக்க முடியவில்லை. இணைப்பைப் பார்த்து மீண்டும் முயற்சிக்கவும்.",
  errorAccess: "அணுகல் குறியீடு ஏற்கப்படவில்லை. செயல்விளக்க குறியீட்டைத் திறந்து மீண்டும் முயற்சிக்கவும்.",
  errorUnavailable: "இந்த செயல்விளக்கம் இன்னும் திறக்கப்படவில்லை. அதை அமைத்தவரிடம் கேளுங்கள்.",
  errorRejected: "இந்த செய்தியையோ படத்தையோ சரிபார்க்க முடியவில்லை. 2 MB-க்குக் குறைந்த PNG அல்லது JPG பயன்படுத்தவும், அல்லது சொற்களைத் தட்டச்சு செய்யவும்.",
  cooldown: "மீண்டும் சரிபார்க்க சில வினாடிகள் காத்திருக்கவும்.",
  providerRules: "உள்ளமைந்த எச்சரிக்கை விதிகளால் சரிபார்க்கப்பட்டது. AI மாதிரி பயன்படுத்தப்படவில்லை.",
  providerLimited: "தினசரி AI வரம்பை எட்டிவிட்டது. இந்த முடிவு எச்சரிக்கை விதிகளால் மட்டும் தயாரிக்கப்பட்டது.",
  providerClaude: "Claude மூலம் சரிபார்க்கப்பட்டது",
  providerNova: "Amazon Nova மூலம் சரிபார்க்கப்பட்டது",
  resetForm: "அழித்து மீண்டும் தொடங்கவும்",
  claimedOrg: "செய்தியில் சொல்லப்பட்ட பெயர்",
  requestedAction: "செய்தி கேட்கும் செயல்",
  amounts: "குறிப்பிட்ட தொகைகள்",
  noSignals: "குறிப்பிட்ட எச்சரிக்கை அறிகுறிகள் இல்லை. இது செய்தி பாதுகாப்பானது என்று நிரூபிக்காது.",
  ai: "AI மற்றும் விதி அடிப்படையிலான மதிப்பீடு",
  rules: "வரையறுக்கப்பட்ட மதிப்பீடு: AI இல்லை; விதிகள் மட்டும் பயன்பட்டன.",
  noImage: "படப் பகுப்பாய்வு இயலவில்லை. செய்தியைத் தட்டச்சு செய்யுங்கள்.",
  uncertain: "படத்திலிருந்து படித்த உரையில் பிழைகள் இருக்கலாம்.",
  score: "விதி ஆதார மதிப்பெண் (நிகழ்தகவு அல்ல): ",
  copied: "பாதுகாப்பான சுருக்கம் நகலெடுக்கப்பட்டது.",
  shareFailed: "பகிர முடியவில்லை. முடிவை நீங்கள் நம்பும் ஒருவரிடம் காட்டுங்கள்.",
  learnTitle: "பொதுவான எச்சரிக்கை அறிகுறிகள்",
  learnIntro: "இவை நினைவூட்டல்கள். எதிர்பாராத செய்தியிலுள்ள இணைப்பைத் திறக்க வேண்டாம்.",
  helpTitle: "இப்போது உதவி வேண்டுமா?",
  helpIntro: "பணம் அனுப்பியிருந்தால் அல்லது ரகசிய குறியீட்டைப் பகிர்ந்திருந்தால் உடனே செயல்படுங்கள்.",
  emergency: "யாரை அழைப்பது",
  emergencyBody: "அவசரத்துக்கு காவல்துறையை 119-ல் அழைக்கவும். வங்கிக்கு, உங்கள் அட்டையில் அல்லது ஏற்கெனவே உள்ள அறிக்கையில் அச்சிடப்பட்ட எண்ணைப் பயன்படுத்துங்கள். சந்தேகமான செய்தியில் வந்த எண்ணை அழைக்க வேண்டாம்.",
  certNote: "சைபர் சம்பவங்களை Sri Lanka CERT-க்குப் புகாரளிக்கலாம்.",
  offline: "இந்த தளத்தில் செய்தி சரிபார்ப்பு இன்னும் இணைக்கப்படவில்லை. வழிகாட்டிகளைப் படிக்கலாம். இந்தப் பக்கம் ஒரு முடிவை உருவாக்காது.",
  switchLanguage: "மொழியை மாற்றவும்",
  largerText: "பெரிய எழுத்து",
  smallerText: "சிறிய எழுத்து",
  textSizeValue: "எழுத்து அளவு",
};

export const copy: Record<Lang, UiText> = { en, si, ta };

export type Lesson = { title: string; text: string };

export const lessons: Record<Lang, Lesson[]> = {
  en: [
    { title: "Bank or card messages", text: "A text or email that looks like your bank and tells you to verify, click, or share an OTP is a common trick. Open the bank app you already installed, or call the number on your card." },
    { title: "WhatsApp and new numbers", text: "Someone may claim to be family, say they lost their phone, and ask for money. Call the number you already know. Do not send money because a chat asked you to." },
    { title: "Parcels and customs fees", text: "A message about a stuck parcel and a fee, especially with a short link, is a frequent scam. Check with the delivery service using a contact from its official website, not from the message." },
    { title: "Prizes, loans and jobs", text: "If you must pay first to receive a prize, a loan, or a job, stop. Real prizes do not ask you to send money to collect them." },
  ],
  si: [
    { title: "බැංකු හෝ කාඩ් පණිවිඩ", text: "බැංකුවක් ලෙස පෙනෙන පණිවිඩයක් OTP එකක් හෝ ලින්ක් එකක් ඉල්ලන්නේ නම් සැක කරන්න. ඔබ දැනටමත් ස්ථාපනය කළ බැංකු යෙදුම විවෘත කරන්න, නැතහොත් කාඩ්පතේ අංකය අමතන්න." },
    { title: "WhatsApp සහ අලුත් අංක", text: "පවුලේ කෙනෙකු ලෙස පෙනී, දුරකථනය නැති වූ බව කියා, මුදල් ඉල්ලිය හැක. ඔබ දන්නා අංකයට අමතන්න. කතාබස් එකක් ඉල්ලූ නිසා මුදල් යවන්න එපා." },
    { title: "පාර්සල් සහ රේගු ගාස්තු", text: "පාර්සලයක් හිරවී ඇතැයි කියා කෙටි ලින්ක් එකක් සමඟ ගාස්තුවක් ඉල්ලන පණිවිඩ සුලභ වංචාවකි. පණිවිඩයේ නොව, නිල වෙබ් අඩවියේ ඇති අංකය භාවිත කරන්න." },
    { title: "ත්‍යාග, ණය සහ රැකියා", text: "ත්‍යාගයක්, ණයක් හෝ රැකියාවක් ලබා ගැනීමට පළමුව මුදල් ගෙවිය යුතු නම් නවතින්න. සැබෑ ත්‍යාගයක් ලබා ගැනීමට මුදල් ඉල්ලන්නේ නැත." },
  ],
  ta: [
    { title: "வங்கி அல்லது அட்டை செய்திகள்", text: "வங்கியைப் போலத் தோன்றும் செய்தி OTP அல்லது இணைப்பைக் கேட்டால் சந்தேகியுங்கள். நீங்கள் ஏற்கெனவே நிறுவிய வங்கி செயலியைத் திறக்கவும், அல்லது அட்டையிலுள்ள எண்ணை அழைக்கவும்." },
    { title: "WhatsApp மற்றும் புதிய எண்கள்", text: "குடும்பத்தினர் போலக் காட்டி, தொலைபேசி தொலைந்தது என்று சொல்லி பணம் கேட்கலாம். உங்களுக்குத் தெரிந்த எண்ணை அழைக்கவும். ஒரு அரட்டை கேட்டதால் பணம் அனுப்ப வேண்டாம்." },
    { title: "பார்சல் மற்றும் சுங்கக் கட்டணம்", text: "பார்சல் சிக்கியது என்று குறுகிய இணைப்புடன் கட்டணம் கேட்பது பொதுவான மோசடி. செய்தியில் உள்ள எண்ணை அல்ல, அதிகாரப்பூர்வ இணையதளத்திலுள்ள தொடர்பைப் பயன்படுத்துங்கள்." },
    { title: "பரிசு, கடன் மற்றும் வேலை", text: "பரிசு, கடன் அல்லது வேலையைப் பெற முதலில் பணம் கேட்டால் நில்லுங்கள். உண்மையான பரிசு அதைப் பெற பணம் கேட்காது." },
  ],
};

const text = (enText: string, siText: string, taText: string): Record<Lang, string> => ({
  en: enText,
  si: siText,
  ta: taText,
});

export const riskLabel: Record<Risk, Record<Lang, string>> = {
  inconclusive: text("Not enough information", "තොරතුරු ප්‍රමාණවත් නැත", "போதுமான தகவல் இல்லை"),
  low: text("Low risk – stay cautious", "අඩු අවදානමක් – සැලකිලිමත් වන්න", "குறைந்த ஆபத்து – எச்சரிக்கையாக இருங்கள்"),
  medium: text("Medium risk", "මධ්‍යම අවදානමක්", "நடுத்தர ஆபத்து"),
  high: text("High risk", "ඉහළ අවදානමක්", "அதிக ஆபத்து"),
  critical: text("Critical risk – do not proceed", "ඉතා ඉහළ අවදානමක් – ඉදිරියට යන්න එපා", "மிக அதிக ஆபத்து – தொடர வேண்டாம்"),
};

export const categoryLabel: Record<ScamCategory, Record<Lang, string>> = {
  fake_loan: text("Fake loan", "ව්‍යාජ ණය", "போலி கடன்"),
  fake_bank_verification: text("Fake bank verification", "ව්‍යාජ බැංකු තහවුරු කිරීම", "போலி வங்கி சரிபார்ப்பு"),
  postal_impersonation: text("Postal or courier impersonation", "තැපැල් හෝ කුරියර් වංචාව", "தபால் அல்லது கூரியர் ஆள்மாறாட்டம்"),
  unpaid_customs: text("Unpaid customs duty", "නොගෙවූ රේගු ගාස්තුව", "செலுத்தாத சுங்கக் கட்டணம்"),
  fake_lottery: text("Fake lottery or prize", "ව්‍යාජ ලොතරැයි ත්‍යාගය", "போலி லாட்டரி அல்லது பரிசு"),
  fake_government_benefit: text("Fake government benefit", "ව්‍යාජ රජයේ ආධාර", "போலி அரசு உதவி"),
  fake_job: text("Fake job offer", "ව්‍යාජ රැකියා යෝජනාව", "போலி வேலை வாய்ப்பு"),
  fake_investment: text("Fake investment", "ව්‍යාජ ආයෝජනය", "போலி முதலீடு"),
  otp_password_theft: text("OTP or password theft", "OTP හෝ මුරපද සොරකම", "OTP அல்லது கடவுச்சொல் திருட்டு"),
  whatsapp_impersonation: text("WhatsApp impersonation", "WhatsApp හරහා වෙනත් අයෙකු ලෙස පෙනී සිටීම", "WhatsApp ஆள்மாறாட்டம்"),
  suspicious_unsubscribe: text("Unsubscribe instruction", "දායකත්වය නැවැත්වීමේ උපදෙස", "சந்தா நிறுத்த அறிவுறுத்தல்"),
  urgent_payment: text("Urgent payment request", "හදිසි ගෙවීම් ඉල්ලීම", "அவசர கட்டணக் கோரிக்கை"),
  shortened_url: text("Shortened link", "කෙටි සබැඳිය", "சுருக்கப்பட்ட இணைப்பு"),
  brand_domain_mismatch: text("Name and link do not match", "නම සහ සබැඳිය නොගැලපේ", "பெயரும் இணைப்பும் பொருந்தவில்லை"),
  unfamiliar_link: text("Unfamiliar link", "නුහුරු සබැඳිය", "அறிமுகமில்லாத இணைப்பு"),
  other: text("Other / unknown", "වෙනත් / නොදන්නා", "மற்றவை / தெரியாதது"),
};

export const signalLabel: Record<string, Record<Lang, string>> = {
  short_link: text("A short link hides the destination.", "කෙටි ලින්ක් එකක් ගමනාන්තය සඟවයි.", "குறுகிய இணைப்பு சேருமிடத்தை மறைக்கிறது."),
  link: text("The message contains a link; its destination was not checked.", "පණිවිඩයේ ලින්ක් එකක් ඇත. ගමනාන්තය පරීක්ෂා කළේ නැත.", "செய்தியில் இணைப்பு உள்ளது. சேருமிடம் சரிபார்க்கப்படவில்லை."),
  urgency: text("Pressure to act quickly.", "ඉක්මනින් ක්‍රියා කිරීමට බලපෑම් කරයි.", "விரைந்து செயல்பட அழுத்தம் உள்ளது."),
  money: text("Request or offer involving money.", "මුදල් ඉල්ලීමක් හෝ යෝජනාවක් ඇත.", "பணம் தொடர்பான கோரிக்கை அல்லது சலுகை உள்ளது."),
  credential: text("Possible request to verify or share confidential details.", "රහස්‍ය තොරතුරු ඉල්ලීමක් විය හැක.", "ரகசிய விவரங்களைப் பகிரக் கேட்கும் கோரிக்கையாக இருக்கலாம்."),
  brand_mismatch: text("The link domain appears inconsistent with the claimed organization.", "ලින්ක් එක අදාළ ආයතනයට නොගැළපෙන බව පෙනේ.", "இணைப்பின் முகவரி சொல்லப்பட்ட நிறுவனத்துடன் பொருந்தவில்லை."),
  reward: text("Unexpected reward or attractive financial offer.", "අනපේක්ෂිත ත්‍යාගයක් හෝ ආකර්ෂණීය මුදල් යෝජනාවක්.", "எதிர்பாராத பரிசு அல்லது கவர்ச்சிகரமான பணச் சலுகை."),
  sms_instruction: text("Unverified instruction to send an SMS.", "තහවුරු නොකළ SMS උපදෙසක්.", "உறுதிப்படுத்தப்படாத குறுஞ்செய்தி அறிவுறுத்தல்."),
  impersonation_chat: text("This looks like a request to trust a new number or send money.", "අලුත් අංකයක් විශ්වාස කිරීමට හෝ මුදල් යැවීමට ඉල්ලීමක් මෙය විය හැක.", "புதிய எண்ணை நம்பி பணம் அனுப்பச் சொல்லும் கோரிக்கை போல் தெரிகிறது."),
  fake_loan: text("This looks like a fake loan offer.", "මෙය ව්‍යාජ ණය යෝජනාවක් ලෙස පෙනේ.", "இது போலி கடன் சலுகை போல் தெரிகிறது."),
  fake_bank_verification: text("This looks like a fake bank verification.", "මෙය ව්‍යාජ බැංකු තහවුරු කිරීමක් ලෙස පෙනේ.", "இது போலி வங்கி சரிபார்ப்பு போல் தெரிகிறது."),
  postal_impersonation: text("This uses a post office or courier name.", "මෙය තැපැල් හෝ කුරියර් නමක් භාවිත කරයි.", "இது தபால் அல்லது கூரியர் பெயரைப் பயன்படுத்துகிறது."),
  unpaid_customs: text("This asks for a customs payment.", "මෙය රේගු ගාස්තුවක් ඉල්ලයි.", "இது சுங்கக் கட்டணம் கேட்கிறது."),
  fake_lottery: text("This looks like a fake prize.", "මෙය ව්‍යාජ ත්‍යාගයක් ලෙස පෙනේ.", "இது போலி பரிசு போல் தெரிகிறது."),
  fake_government_benefit: text("This looks like a fake government benefit.", "මෙය ව්‍යාජ රජයේ ආධාරයක් ලෙස පෙනේ.", "இது போலி அரசு உதவி போல் தெரிகிறது."),
  fake_job: text("This looks like a fake job offer.", "මෙය ව්‍යාජ රැකියා යෝජනාවක් ලෙස පෙනේ.", "இது போலி வேலை வாய்ப்பு போல் தெரிகிறது."),
  fake_investment: text("This looks like a fake investment.", "මෙය ව්‍යාජ ආයෝජනයක් ලෙස පෙනේ.", "இது போலி முதலீடு போல் தெரிகிறது."),
  otp_password_theft: text("This asks for an OTP or password.", "මෙය OTP අංකයක් හෝ මුරපදයක් ඉල්ලයි.", "இது OTP அல்லது கடவுச்சொல்லைக் கேட்கிறது."),
  whatsapp_impersonation: text("This may be someone pretending to be a relative or friend.", "මෙය ඥාතියෙකු හෝ මිතුරෙකු ලෙස පෙනී සිටීමක් විය හැක.", "இது உறவினர் அல்லது நண்பர் போல் நடிக்கும் ஒருவராக இருக்கலாம்."),
  suspicious_unsubscribe: text("This looks like an unsubscribe instruction. A real one can look similar.", "මෙය දායකත්වය නැවැත්වීමේ උපදෙසක් ලෙස පෙනේ. සැබෑ එකක්ද මෙවැනිම විය හැක.", "இது சந்தா நிறுத்த அறிவுறுத்தல் போல் தெரிகிறது. உண்மையானதும் இப்படி இருக்கலாம்."),
  urgent_payment: text("This pushes you to pay.", "මෙය ගෙවීමට බල කරයි.", "இது பணம் செலுத்த அழுத்துகிறது."),
  shortened_url: text("A shortened link hides the destination.", "කෙටි සබැඳියක් ගමනාන්තය සඟවයි.", "சுருக்கப்பட்ட இணைப்பு சேருமிடத்தை மறைக்கிறது."),
  brand_domain_mismatch: text("The link does not match the named organization.", "සබැඳිය සඳහන් ආයතනයට නොගැලපේ.", "இணைப்பு சொல்லப்பட்ட நிறுவனத்துடன் பொருந்தவில்லை."),
  unfamiliar_link: text("The message contains a link. It was not opened.", "පණිවිඩයේ සබැඳියක් ඇත. එය විවෘත කළේ නැත.", "செய்தியில் இணைப்பு உள்ளது. அது திறக்கப்படவில்லை."),
};
