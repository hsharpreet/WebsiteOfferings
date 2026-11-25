import { AI_RECEPTIONIST } from "@/lib/pricing";

/**
 * Default live AI calls per business. The /pricing line uses the same number
 * (`AI_RECEPTIONIST.simultaneousCalls`). A row in `ai_lines` can set its own
 * `max_concurrent`; new rows pick up the column default from migration 0010.
 */
export const DEFAULT_MAX_CONCURRENT = AI_RECEPTIONIST.simultaneousCalls;
