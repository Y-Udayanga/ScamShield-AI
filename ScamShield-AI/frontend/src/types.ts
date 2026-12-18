export type Risk = "inconclusive" | "low" | "medium" | "high" | "critical";
export type Category =
  | "loan"
  | "bank"
  | "parcel"
  | "sms"
  | "prize"
  | "job"
  | "investment"
  | "impersonation"
  | "other";
export type Channel = "sms" | "whatsapp" | "email" | "other";

export type ScanResult = {
  risk: Risk;
  score: number;
  category: Category;
  signals: string[];
  phrases: string[];
  urls: string[];
  model: string;
  status: "ai" | "rules_only" | "image_unavailable";
  attempts: number;
  extracted_text: string;
  ocr_uncertain: boolean;
};
