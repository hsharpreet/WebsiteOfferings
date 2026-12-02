import type { SignupRecord } from "@/lib/signup-notify";
import type { RefundInput } from "@/lib/admin/refund";

export interface SignupRow {
  id: string;
  stripe_session: string;
  mode: "live" | "test";
  business_name: string;
  email: string;
  record: Partial<SignupRecord> | null;
  created_at: string;
}

export interface OnboardingRow {
  id: string;
  stripe_session: string | null;
  business_name: string;
  email: string;
  details: Record<string, unknown> | null;
  created_at: string;
}

export interface SmsLogRow {
  id: string;
  booking_id: string | null;
  kind: string;
  to_phone: string;
  body: string;
  provider?: string | null;
  twilio_sid: string | null;
  ok: boolean;
  error: string | null;
  created_at: string;
}

export interface SmsOptoutRow {
  phone: string;
  created_at: string;
}

export interface DemoBookingRow {
  id: string;
  name: string;
  phone: string;
  email: string;
  starts_at: string;
  status: string;
  appointment_type?: string | null;
  created_at: string;
}

export interface CallListStatsRow {
  id: string;
  status: string;
  last_called_at: string | null;
}

export interface StripePaymentItem {
  id: string;
  date: string;
  amountCad: number;
  currency: string;
  status: string;
  description: string;
  dashboardUrl: string;
  receiptUrl: string | null;
}

export interface StripeCustomerSummary {
  available: boolean;
  source: "stripe" | "skipped_mode" | "unconfigured" | "error";
  subscriptionStatus: string | null;
  lastPaymentDate: string | null;
  lastPaymentAmountCad: number | null;
  lastPaymentId: string | null;
  nextChargeDate: string | null;
  nextChargeAmountCad: number | null;
  recurringMonthlyCad: number | null;
  dashboardCustomerUrl: string | null;
  dashboardPaymentUrl: string | null;
  payments: StripePaymentItem[];
}

export type CustomerStatusTone = "active" | "pending" | "warning" | "canceled";

export interface AdminCustomerSummary {
  id: string;
  requestNumber: string;
  mode: "live" | "test";
  ownerName: string;
  businessName: string;
  email: string;
  phone: string;
  planDisplay: string;
  code: string;
  /** Whether the customer pays monthly (regular or CHRISTMAS50) or prepaid a year up front (CHRISTMAS60/CHRISTMAS). */
  billingMode: "monthly" | "prepaid_year";
  status: string;
  statusTone: CustomerStatusTone;
  signupDate: string;
  createdAt: string;
  paidTodayCad: number;
  monthlyEstimateCad: number;
  includedTextsMonthly: number;
  includedMinutesMonthly: number;
  prepaidMonths: number;
  onboardingReceived: boolean;
  smsOptIn: boolean;
  smsOptedOut: boolean;
  stripe: StripeCustomerSummary;
}

export type TimelineKind = "order" | "onboarding" | "payment" | "sms_out" | "sms_in" | "opt_out" | "opt_in";

export interface TimelineEvent {
  id: string;
  at: string;
  kind: TimelineKind;
  title: string;
  detail: string;
  meta?: string;
  ok?: boolean;
  url?: string;
}

export interface AdminCustomerDetail {
  customer: AdminCustomerSummary;
  record: Partial<SignupRecord>;
  refundDefaults: RefundInput;
  textsSentThisMonth: number;
  timeline: TimelineEvent[];
  stripeDashboardRefundUrl: string | null;
}

export interface AdminInsights {
  signupsThisWeek: number;
  signupsThisMonth: number;
  signupsTotal: number;
  testSignupsTotal: number;
  mrrEstimateCad: number;
  activeCustomers: number;
  textsSentThisMonth: number;
  textsIncludedThisMonth: number;
  demoBookingsThisMonth: number;
  demoBookingsUpcoming: number;
  demoBookingsTotal: number;
  leadsCalled: number;
  leadsTotal: number;
  callAttemptsTotal: number;
  stripeConfigured: boolean;
  stripeMode: "live" | "test" | null;
}

export interface AdminOverviewResponse {
  insights: AdminInsights;
  customers: AdminCustomerSummary[];
  generatedAt: string;
}
