import { Banknote, Briefcase, Building2, KeyRound, Landmark, MessageCircle, Package, Ticket, type LucideIcon } from "lucide-react";
import type { TopicId } from "../content.ts";

export const topicIcons: Record<TopicId, LucideIcon> = {
  bank: Landmark,
  parcel: Package,
  loan: Banknote,
  prize: Ticket,
  job: Briefcase,
  government: Building2,
  whatsapp: MessageCircle,
  otp: KeyRound,
};
