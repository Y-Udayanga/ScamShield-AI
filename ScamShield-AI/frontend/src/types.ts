export type Risk = "inconclusive" | "low" | "medium" | "high" | "critical";
export type RiskLevel = "INCONCLUSIVE" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type Channel = "sms" | "whatsapp" | "email" | "other";
export type AnalysisProvider = "rules" | "anthropic" | "bedrock";
export type AnalysisStatus = "rules_only" | "hybrid" | "image_unavailable";

export type ScamCategory =
  | "fake_loan"
  | "fake_bank_verification"
  | "postal_impersonation"
  | "unpaid_customs"
  | "fake_lottery"
  | "fake_government_benefit"
  | "fake_job"
  | "fake_investment"
  | "otp_password_theft"
  | "whatsapp_impersonation"
  | "suspicious_unsubscribe"
  | "urgent_payment"
  | "shortened_url"
  | "brand_domain_mismatch"
  | "unfamiliar_link"
  | "other";

export type AnalysisReport = {
  risk_level: RiskLevel;
  risk_score: number;
  scam_category: ScamCategory;
  claimed_organization: string;
  requested_action: string;
  detected_amounts: string[];
  detected_urls: string[];
  suspicious_phrases: string[];
  warning_signs: string[];
  summary_en: string;
  summary_si: string;
  recommended_actions_en: string[];
  recommended_actions_si: string[];
  analysis_provider: AnalysisProvider;
  model_used: string;
  analysis_status: AnalysisStatus;
  extraction_uncertain: boolean;
  extracted_text: string;
  ai_limited: boolean;
};

export function riskKey(level: RiskLevel): Risk {
  return level.toLowerCase() as Risk;
}
