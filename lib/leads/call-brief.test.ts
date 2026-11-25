import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CALL_BRIEF_IDS, callBrief, type CallBriefInput } from "@/lib/leads/offer";
import { PLAYBOOK } from "@/lib/leads/playbook";
import { AI_RECEPTIONIST, AI_TILE, PREPAID_YEAR, PRICING, money } from "@/lib/pricing";

const fade: CallBriefInput = {
  name: "Fade Room",
  city: "Calgary",
  verdict: "basic",
  offer: "website",
  openingLine: "Clients can't book a visit online.",
  pointers: ["No text reminders on the site."],
  rating: 4.8,
  reviews: 86,
  onlineBooking: false,
};

function textOf(input: CallBriefInput): string {
  return callBrief(input).sections.flatMap((section) => [
    section.title,
    ...section.lines,
    ...section.blocks.flatMap((block) => [block.label, ...block.lines]),
  ]).join("\n");
}

function block(input: CallBriefInput, sectionId: string, label: string): string {
  const section = callBrief(input).sections.find((item) => item.id === sectionId);
  const found = section?.blocks.find((item) => item.label === label);
  return found?.lines.join(" ") ?? "";
}

describe("call brief", () => {
  it("has the seven parts, with this shop's name in the checklist", () => {
    const { sections } = callBrief(fade);
    expect(sections.map((section) => section.id)).toEqual([...CALL_BRIEF_IDS]);
    expect(sections[0]?.lines).toHaveLength(3);
    expect(sections[0]?.lines[2]).toContain("Fade Room");
    expect(sections[0]?.lines[2]).toContain("Clients can't book a visit online.");
    expect(sections[0]?.lines.join(" ")).toMatch(/Do Not Call List/);
    expect(sections[0]?.lines.join(" ")).toMatch(/9:30/);
  });

  it("fills the business name into different owner and staff openings", () => {
    const owner = block(fade, "opening", "Owner picks up");
    const staff = block(fade, "opening", "Staff picks up");
    const about = block(fade, "opening", "If staff ask what this is about");
    expect(owner).toContain("Fade Room");
    expect(owner).toContain("Clients can't book a visit online.");
    expect(owner).toContain("here in Calgary");
    expect(owner).toContain("25 seconds");
    expect(owner).toContain("weren't expecting");
    expect(staff).toContain("Fade Room");
    expect(staff).not.toContain("25 seconds");
    expect(staff).toMatch(/owner of Fade Room/);
    expect(about).toContain("Clients can't book a visit online.");
    expect(owner).not.toBe(staff);
  });

  it("says Alberta when the shop is not in Calgary, and uses the first pointer when there is no opening line", () => {
    const brief = textOf({ ...fade, city: "Edmonton", openingLine: "", name: "Northline" });
    expect(brief).toContain("here in Alberta");
    expect(brief).not.toContain("here in Calgary");
    expect(brief).toContain("Northline");
    expect(brief).toContain("No text reminders on the site.");
  });

  it("prices come from lib/pricing, and AI calls are said as the live cap", () => {
    const spoken = textOf({ ...fade, offer: "ai_receptionist", verdict: "modern", onlineBooking: true });
    expect(spoken).toContain(money(PRICING.basicSetupRegular));
    expect(spoken).toContain(money(PRICING.monthlyRegular));
    expect(spoken).toContain(money(AI_TILE.setup));
    expect(spoken).toContain(money(AI_TILE.monthly));
    expect(spoken).toContain(money(PREPAID_YEAR.booking));
    expect(spoken).toContain(money(PREPAID_YEAR.aiAlone));
    expect(spoken).toContain(`${AI_RECEPTIONIST.simultaneousCalls} calls at once`);
    expect(AI_RECEPTIONIST.simultaneousCalls).toBe(2);
    for (const file of ["offer.ts", "playbook.ts"]) {
      const source = readFileSync(new URL(`./${file}`, import.meta.url), "utf8");
      expect(source, file).not.toMatch(/\$\d/);
    }
  });

  it("states the recording rule and does not tell you to say it on every call", () => {
    const spoken = textOf(fade);
    expect(spoken).toMatch(/only if you are actually recording/);
    expect(spoken).toMatch(/Do not say it/);
    expect(spoken).not.toMatch(/Always say/);
    const playbook = PLAYBOOK.flatMap((section) => section.items.flatMap((item) => item.lines)).join(" ");
    expect(playbook).toContain("[Business name]");
    expect(playbook).toContain(money(AI_TILE.monthly));
    expect(playbook).toMatch(/only if you are actually recording/);
    expect(playbook).not.toMatch(/Always say/);
    expect(PLAYBOOK.map((section) => section.title)).toEqual([
      "Before the call",
      "Opening",
      "If they're busy with a client",
      "Apologies and polite exits",
      "Objections",
      "Booking the next step",
      "Rules",
      "What never to say",
      "What each status means",
    ]);
  });
});
