/** A row of the `leads` table as the /leads page uses it. */
export interface Lead {
  id: string;
  name: string;
  category: string;
  phone: string;
  address: string;
  city: string;
  website: string;
  maps_url: string;
  rating: number | null;
  review_count: number | null;
  site_verdict: string;
  site_summary: string;
  site_platform: string;
  site_year: number | null;
  /** The full report. Rows found before 15 Nov 2026 have no offer, script or AI read until they are checked again. */
  site_report: {
    offer?: "website" | "ai_receptionist" | "both";
    offerWhy?: string;
    script?: string[];
    /** Three scores out of 100, each with its reason. A null value means "not known". */
    scores?: Record<"website" | "newWebsite" | "ai", { value: number | null; why: string }>;
    mobileFriendly?: boolean;
    https?: boolean;
    onlineBooking?: boolean;
    onePage?: boolean;
    phoneOnSite?: boolean;
    addressOnSite?: boolean;
    staffNamed?: boolean;
    /** Fit score from lib/leads/fit.ts (0–100; 0 = dropped). Only on rows found after WEB-137. */
    fit?: { value: number; reasons: string[] };
    /** Leads v2 (WEB-168): call track and 0–100 AI-receptionist likelihood. Older rows have neither; the track is then worked out from the category. */
    track?: "ai_first" | "booking_first";
    aiLikelihood?: { value: number; reasons: string[] };
    checkedAt?: string;
    /** The website refused our automatic check, so the yes/no facts are unknown. */
    unchecked?: boolean;
    ai?: { impression: string; quality: string; found: string[]; talkingPoints: string[] } | null;
  };
  pointers: string[];
  opening_line: string;
  score: number;
  status: LeadStatus;
  notes: string;
  follow_up: string | null;
  last_called_at: string | null;
  updated_at?: string | null;
  batch_date: string;
  /** Optional owner name when stored separately from notes. */
  owner_name?: string | null;
  /** Verbal yes on the call, UTC. Null until they agree to a text. */
  consent_text_at?: string | null;
  /** "verbal yes on call by <caller>". */
  consent_note?: string | null;
  /** When the info text last went out, UTC. One send per 24 hours. */
  info_text_sent_at?: string | null;
}

export const LEAD_STATUSES = ["new", "no_answer", "call_back", "interested", "not_interested", "do_not_call", "customer"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const STATUS_LABEL: Record<LeadStatus, string> = {
  new: "Not called yet",
  no_answer: "No answer / busy",
  call_back: "Call back",
  interested: "Interested",
  not_interested: "Not interested",
  do_not_call: "Do not call again",
  customer: "Signed up",
};

export const LEAD_COLUMNS =
  "id,name,category,phone,address,city,website,maps_url,rating,review_count,site_verdict,site_summary,site_platform,site_year,site_report,pointers,opening_line,score,status,notes,follow_up,last_called_at,updated_at,batch_date,consent_text_at,consent_note,info_text_sent_at";
