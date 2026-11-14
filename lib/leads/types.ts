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
  pointers: string[];
  opening_line: string;
  score: number;
  status: LeadStatus;
  notes: string;
  follow_up: string | null;
  last_called_at: string | null;
  batch_date: string;
}

export const LEAD_STATUSES = ["new", "no_answer", "call_back", "interested", "not_interested", "do_not_call", "customer"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export const STATUS_LABEL: Record<LeadStatus, string> = {
  new: "Not called yet",
  no_answer: "No answer",
  call_back: "Call back",
  interested: "Interested",
  not_interested: "Not interested",
  do_not_call: "Do not call again",
  customer: "Signed up",
};

export const LEAD_COLUMNS =
  "id,name,category,phone,address,city,website,maps_url,rating,review_count,site_verdict,site_summary,site_platform,site_year,pointers,opening_line,score,status,notes,follow_up,last_called_at,batch_date";
