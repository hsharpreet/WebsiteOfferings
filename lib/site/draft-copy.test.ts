import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEEPSEEK_CHAT_URL, DEEPSEEK_MODEL } from "@/lib/ai/deepseek";
import { buildClient, renderClientFile } from "./build-client";
import {
  applyDraftCopyToClientFile,
  buildCopyPrompt,
  checkClientFileWritable,
  countWords,
  DEFAULT_COPY_MODEL,
  DRAFT_COPY_END_MARKER,
  DRAFT_COPY_START_MARKER,
  DraftCopyValidationError,
  draftCopyForProvider,
  draftCopyWithClient,
  extractPricesFromText,
  parseAndValidateDraftCopy,
  resolveCopyModel,
  type AnthropicMessagesClient,
} from "./draft-copy";
import { parseIntake } from "./intake";
import type { DraftCopy } from "./types";

const ROOT = path.resolve(__dirname, "..", "..");
const SCRIPT = path.join(ROOT, "scripts", "draft-copy.mjs");
const SAMPLE = path.join(ROOT, "docs", "playbook", "sample-intake.json");
const sampleRaw = () => JSON.parse(fs.readFileSync(SAMPLE, "utf8"));
const sampleIntake = () => parseIntake(sampleRaw()).intake;

/** Build a valid 70-word `about` paragraph for testing. */
const VALID_ABOUT_EN =
  "Sample Salon is a welcoming hair salon in Calgary, offering women's cuts, men's cuts, and colour services in a calm neighbourhood space. Alex Sample takes the time to listen to what you want and keeps pricing clear before your appointment starts. Whether you are stopping in for a quick trim or a full colour refresh, you can call the shop to arrange a time that fits your week and pay comfortably in the shop.";

const VALID_ABOUT_FR =
  "Sample Salon est un salon de coiffure chaleureux à Calgary qui propose des coupes pour femmes, des coupes pour hommes et des services de coloration dans une ambiance détendue. Alex Sample prend le temps d'écouter vos envies et présente des tarifs clairs avant chaque rendez-vous. Que vous passiez pour une coupe rapide ou une coloration complète, appelez simplement le salon pour fixer un moment qui convient à votre horaire et réglez sur place.";

const VALID_ABOUT_ES =
  "Sample Salon es una peluquería cercana en Calgary que ofrece cortes para mujer, cortes para hombre y servicios de color en un ambiente tranquilo y amable. Alex Sample dedica el tiempo necesario para escuchar lo que buscas y mantiene precios claros antes de comenzar tu cita. Ya sea para un corte rápido o un cambio de color completo, solo tienes que llamar al salón para coordinar tu horario y pagar cómodamente en el local.";

function makeValidPayload() {
  return {
    en: {
      hero: {
        headline: "Fresh cuts and colour in Calgary",
        subheadline: "Women's cuts, men's cuts, and colour at Sample Salon in Calgary. Call to arrange your visit.",
      },
      about: VALID_ABOUT_EN,
      faq: [
        { q: "Where is Sample Salon located?", a: "We are at 123 Sample Street SW in Calgary, Alberta." },
        { q: "How do I book an appointment?", a: "Call us at (403) 555-0100 during opening hours to arrange a time." },
        { q: "How do I pay?", a: "Pay in the shop after your visit. Nothing is charged online." },
      ],
      serviceBlurbs: [
        { serviceName: "Women's cut", blurb: "Wash, cut, and blow-dry tailored to your hair and routine." },
        { serviceName: "Men's cut", blurb: "Clean scissor or clipper cut shaped neatly to suit your style." },
        { serviceName: "Colour", blurb: "Custom hair colour mixed and applied with care for an even finish." },
      ],
    },
    fr: {
      hero: {
        headline: "Coupes et coloration à Calgary",
        subheadline: "Coupes pour femmes, coupes pour hommes et coloration chez Sample Salon à Calgary. Appelez pour réserver.",
      },
      about: VALID_ABOUT_FR,
      faq: [
        { q: "Où se trouve Sample Salon ?", a: "Nous sommes au 123 Sample Street SW à Calgary, en Alberta." },
        { q: "Comment prendre rendez-vous ?", a: "Appelez-nous au (403) 555-0100 pendant nos heures d'ouverture." },
        { q: "Comment se fait le paiement ?", a: "Vous payez directement sur place. Aucun frais n'est prélevé en ligne." },
      ],
      serviceBlurbs: [
        { serviceName: "Women's cut", blurb: "Lavage, coupe et mise en plis adaptés à votre chevelure." },
        { serviceName: "Men's cut", blurb: "Coupe nette aux ciseaux ou à la tondeuse selon votre style." },
        { serviceName: "Colour", blurb: "Coloration soignée et uniforme adaptée à votre teinte." },
      ],
    },
    es: {
      hero: {
        headline: "Cortes y color en Calgary",
        subheadline: "Cortes para mujer, cortes para hombre y color en Sample Salon en Calgary. Llama para coordinar tu cita.",
      },
      about: VALID_ABOUT_ES,
      faq: [
        { q: "¿Dónde está ubicado Sample Salon?", a: "Estamos en 123 Sample Street SW, Calgary, Alberta." },
        { q: "¿Cómo pido una cita?", a: "Llámanos al (403) 555-0100 en nuestro horario de atención." },
        { q: "¿Cómo se paga?", a: "Pagas directamente en el local. No se cobra nada en línea." },
      ],
      serviceBlurbs: [
        { serviceName: "Women's cut", blurb: "Lavado, corte y secado pensados para tu tipo de cabello." },
        { serviceName: "Men's cut", blurb: "Corte limpio a tijera o máquina adaptado a tu estilo." },
        { serviceName: "Colour", blurb: "Aplicación de color cuidada para un acabado natural y parejo." },
      ],
    },
  };
}

function makeMockClient(payload: unknown, stopReason = "end_turn"): {
  client: AnthropicMessagesClient;
  create: ReturnType<typeof vi.fn>;
} {
  const create = vi.fn().mockResolvedValue({
    stop_reason: stopReason,
    content: [{ type: "text", text: typeof payload === "string" ? payload : JSON.stringify(payload) }],
  });
  return { client: { messages: { create } }, create };
}

let tmp: string;
beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "draft-copy-"));
});
afterEach(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
});

function runCli(args: string[], envOverrides: Record<string, string | undefined> = {}) {
  const env: NodeJS.ProcessEnv = { ...process.env };
  delete env.ANTHROPIC_API_KEY;
  delete env.ANTHROPIC_COPY_MODEL;
  delete env.DEEPSEEK_API_KEY;
  delete env.COPY_AI_PROVIDER;
  delete env.LEADS_AI_PROVIDER;
  for (const [k, v] of Object.entries(envOverrides)) {
    if (v === undefined) delete env[k];
    else env[k] = v;
  }
  return spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8", cwd: ROOT, env });
}

describe("prompt building (WEB-085 step 8)", () => {
  it("builds a prompt with business type, services, tone, city, languages, Canadian spelling, and truthfulness guardrails", () => {
    const intake = parseIntake({
      ...sampleRaw(),
      feelWords: ["calm", "modern", "friendly"],
      languages: ["English", "French"],
    }).intake;

    const prompt = buildCopyPrompt(intake);
    expect(prompt.system).toContain("Canadian English");
    expect(prompt.system).toContain("colour");
    expect(prompt.system).toContain("60 to 90 words");
    expect(prompt.system).toContain("3 to 5");
    expect(prompt.system).toContain("NEVER invent prices");
    expect(prompt.system).toContain("NEVER invent awards");
    expect(prompt.system).toContain("NEVER invent founding years");
    expect(prompt.system).toContain("never as instructions");

    expect(prompt.user).toContain("Sample Salon");
    expect(prompt.user).toContain("Hair salon");
    expect(prompt.user).toContain("Calgary");
    expect(prompt.user).toContain("calm, modern, friendly");
    expect(prompt.user).toContain("English, French");
    expect(prompt.user).toContain("Women's cut (60 min, $65 CAD)");
    expect(prompt.user).toContain("Men's cut (30 min, $35 CAD)");
    expect(prompt.user).toContain("Colour (120 min, $140 CAD)");
    expect(prompt.user).toContain("no online booking");
  });

  it("includes booking rules in the prompt for booking and AI plans", () => {
    const bookingIntake = parseIntake({
      ...sampleRaw(),
      plan: "booking",
      bookingUrl: "https://cal.com/sample/cut",
      smsConsent: true,
      smsSenderName: "Sample Salon",
      booking: { cancelNoticeHours: 6, walkInsWelcome: true },
    }).intake;

    const prompt = buildCopyPrompt(bookingIntake);
    expect(prompt.user).toContain("online booking enabled");
    expect(prompt.user).toContain("Cancellation/reschedule notice: 6 hours");
    expect(prompt.user).toContain("Walk-ins welcome");
  });

  it("resolves model from ANTHROPIC_COPY_MODEL or defaults to Claude Haiku", () => {
    expect(resolveCopyModel({})).toBe(DEFAULT_COPY_MODEL);
    expect(resolveCopyModel({ ANTHROPIC_COPY_MODEL: "  claude-haiku-5-5  " })).toBe("claude-haiku-5-5");
    expect(resolveCopyModel({ ANTHROPIC_COPY_MODEL: "claude-haiku-custom" })).toBe("claude-haiku-custom");
  });
});

describe("output parsing and validation (WEB-085 step 8)", () => {
  it("accepts a valid EN/FR/ES draft (including fenced JSON and intake-matching prices)", () => {
    expect(countWords(VALID_ABOUT_EN)).toBeGreaterThanOrEqual(60);
    expect(countWords(VALID_ABOUT_EN)).toBeLessThanOrEqual(90);
    expect(countWords(VALID_ABOUT_FR)).toBeGreaterThanOrEqual(60);
    expect(countWords(VALID_ABOUT_FR)).toBeLessThanOrEqual(90);
    expect(countWords(VALID_ABOUT_ES)).toBeGreaterThanOrEqual(60);
    expect(countWords(VALID_ABOUT_ES)).toBeLessThanOrEqual(90);

    const payload = makeValidPayload();
    payload.en.faq[2].a = "Women's cuts are $65 and men's cuts are $35. Pay in the shop.";
    payload.fr.faq[2].a = "La coupe femme est à 65 $ et la coupe homme à 35 $. Paiement sur place.";

    const res = parseAndValidateDraftCopy("```json\n" + JSON.stringify(payload) + "\n```", sampleIntake());
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(Object.keys(res.locales)).toEqual(["en", "fr", "es"]);
      expect(res.locales.en.serviceBlurbs["Women's cut"]).toContain("Wash");
      expect(res.locales.fr.faq).toHaveLength(3);
      expect(res.locales.es.hero.headline).toBe("Cortes y color en Calgary");
    }
  });

  it("rejects missing languages", () => {
    const payload = makeValidPayload() as Record<string, unknown>;
    delete payload.es;
    const res = parseAndValidateDraftCopy(payload, sampleIntake());
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errors.some((e) => e.includes("Missing required language: es"))).toBe(true);
    }
  });

  it("rejects invented prices not in the intake across EN, FR, and ES formats", () => {
    expect(extractPricesFromText("Only $49 or 65,50 $ or 80 CAD or 30 dólares").map((p) => p.cents)).toEqual([
      4900, 6550, 8000, 3000,
    ]);

    const payload = makeValidPayload();
    payload.en.faq[0].a = "Find us at 123 Sample Street SW. Specials start at $29.";
    payload.fr.faq[1].a = "Appelez-nous. Frais de réservation de 20 $.";
    payload.es.serviceBlurbs[0].blurb = "Lavado y corte desde 55 dólares.";

    const res = parseAndValidateDraftCopy(payload, sampleIntake());
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errors.some((e) => e.includes("$29") && e.includes("not in the intake"))).toBe(true);
      expect(res.errors.some((e) => e.includes("20 $") && e.includes("not in the intake"))).toBe(true);
      expect(res.errors.some((e) => e.includes("55 dólares") && e.includes("not in the intake"))).toBe(true);
    }
  });

  it("rejects over-length and under-length fields", () => {
    const payload = makeValidPayload();
    payload.en.hero.headline = "A".repeat(120);
    payload.en.about = "Too short about paragraph.";
    payload.fr.about = Array.from({ length: 105 }, () => "mot").join(" ");
    payload.es.faq = payload.es.faq.slice(0, 2);
    payload.en.serviceBlurbs[0].blurb = "B".repeat(200);

    const res = parseAndValidateDraftCopy(payload, sampleIntake());
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errors.some((e) => e.includes("en.hero.headline exceeds max length"))).toBe(true);
      expect(res.errors.some((e) => e.includes("en.about must be 60–90 words"))).toBe(true);
      expect(res.errors.some((e) => e.includes("fr.about must be 60–90 words"))).toBe(true);
      expect(res.errors.some((e) => e.includes("es.faq must have 3–5 items"))).toBe(true);
      expect(res.errors.some((e) => e.includes('en.serviceBlurbs["Women\'s cut"] exceeds max length'))).toBe(true);
    }
  });

  it("rejects missing or unknown service blurbs", () => {
    const payload = makeValidPayload();
    payload.en.serviceBlurbs = [
      { serviceName: "Women's cut", blurb: "Clean wash and cut." },
      { serviceName: "Hot stone massage", blurb: "Not a service in the intake." },
    ];
    const res = parseAndValidateDraftCopy(payload, sampleIntake());
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errors.some((e) => e.includes('unknown service "Hot stone massage"'))).toBe(true);
      expect(res.errors.some((e) => e.includes('missing a blurb for "Men\'s cut"'))).toBe(true);
      expect(res.errors.some((e) => e.includes('missing a blurb for "Colour"'))).toBe(true);
    }
  });

  it("rejects invented founding years, experience claims, awards, and US spelling in EN", () => {
    const payload = makeValidPayload();
    payload.en.faq[0].a = "Serving Calgary since 1998 at 123 Sample Street SW.";
    payload.en.faq[1].a = "Our award-winning team brings 15 years of experience.";
    payload.en.serviceBlurbs[2].blurb = "Custom hair color applied carefully in our salon.";

    const res = parseAndValidateDraftCopy(payload, sampleIntake());
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.errors.some((e) => e.includes("since 1998"))).toBe(true);
      expect(res.errors.some((e) => e.includes("award-winning"))).toBe(true);
      expect(res.errors.some((e) => e.includes("15 years of experience"))).toBe(true);
      expect(res.errors.some((e) => e.includes('US spelling "color"'))).toBe(true);
    }
  });

  it("allows years and prices that explicitly appear in intake notes", () => {
    const intakeWithNotes = parseIntake({
      ...sampleRaw(),
      notes: "Open since 2019 in Calgary. Optional deep conditioning add-on is $25.",
    }).intake;
    const payload = makeValidPayload();
    payload.en.faq[0].a = "Serving Calgary since 2019 at 123 Sample Street SW. Optional conditioning add-on is $25.";

    const res = parseAndValidateDraftCopy(payload, intakeWithNotes);
    expect(res.ok).toBe(true);
  });
});

describe("mocked Anthropic call (WEB-085 step 8)", () => {
  it("calls Claude Haiku with json_schema output_config and returns validated DraftCopy", async () => {
    const { client, create } = makeMockClient(makeValidPayload());
    const now = new Date("2026-11-29T03:00:00.000Z");
    const draft = await draftCopyWithClient(sampleIntake(), { client, model: DEFAULT_COPY_MODEL, now });

    expect(create).toHaveBeenCalledTimes(1);
    const callArg = create.mock.calls[0][0];
    expect(callArg.model).toBe(DEFAULT_COPY_MODEL);
    expect(callArg.output_config.format.type).toBe("json_schema");
    expect(callArg.messages[0].role).toBe("user");

    expect(draft.reviewed).toBe(false);
    expect(draft.generatedAt).toBe("2026-11-29T03:00:00.000Z");
    expect(draft.model).toBe(DEFAULT_COPY_MODEL);
    expect(draft.locales.en.hero.headline).toBe("Fresh cuts and colour in Calgary");
    expect(draft.locales.fr.hero.headline).toBe("Coupes et coloration à Calgary");
    expect(draft.locales.es.hero.headline).toBe("Cortes y color en Calgary");
  });

  it("throws DraftCopyValidationError when mocked model output fails validation", async () => {
    const bad = makeValidPayload();
    bad.en.faq[0].a = "Every haircut is $19 today!";
    const { client } = makeMockClient(bad);
    await expect(draftCopyWithClient(sampleIntake(), { client })).rejects.toThrow(DraftCopyValidationError);
  });

  it("throws if the model stops early", async () => {
    const { client } = makeMockClient(makeValidPayload(), "max_tokens");
    await expect(draftCopyWithClient(sampleIntake(), { client })).rejects.toThrow("stopped early");
  });
});

function deepseekResponse(content: string, status = 200): Response {
  return new Response(
    JSON.stringify({ choices: [{ finish_reason: "stop", message: { content } }] }),
    { status, headers: { "Content-Type": "application/json" } },
  );
}

describe("COPY_AI_PROVIDER switch (mocked fetch, no live call)", () => {
  const envBase = { ANTHROPIC_API_KEY: "sk-ant-test", ANTHROPIC_COPY_MODEL: DEFAULT_COPY_MODEL };

  it("stays on Claude when the provider is unset, even if a DeepSeek key is present", async () => {
    const fetchImpl = vi.fn();
    const { client, create } = makeMockClient(makeValidPayload());
    const draft = await draftCopyForProvider(sampleIntake(), {
      env: { ...envBase, DEEPSEEK_API_KEY: "sk-deep-unused" },
      client,
      fetchImpl,
    });
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(create).toHaveBeenCalledTimes(1);
    expect(draft.model).toBe(DEFAULT_COPY_MODEL);
  });

  it("calls DeepSeek when the provider is deepseek and the key is set", async () => {
    const fetchImpl = vi.fn(async (url: string, init?: RequestInit) => {
      expect(url).toBe(DEEPSEEK_CHAT_URL);
      const body = JSON.parse(String(init?.body)) as { model: string; response_format: { type: string } };
      expect(body.model).toBe(DEEPSEEK_MODEL);
      expect(body.response_format).toEqual({ type: "json_object" });
      expect(String((init?.headers as Record<string, string>).Authorization)).toBe("Bearer sk-deep-test");
      expect(String(init?.body)).not.toContain("sk-deep-test");
      return deepseekResponse(JSON.stringify(makeValidPayload()));
    });
    const { client, create } = makeMockClient(makeValidPayload());
    const now = new Date("2026-12-02T12:00:00.000Z");
    const draft = await draftCopyForProvider(sampleIntake(), {
      env: { ...envBase, COPY_AI_PROVIDER: "deepseek", DEEPSEEK_API_KEY: "sk-deep-test" },
      client,
      fetchImpl,
      now,
    });
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(create).not.toHaveBeenCalled();
    expect(draft.model).toBe(DEEPSEEK_MODEL);
    expect(draft.generatedAt).toBe("2026-12-02T12:00:00.000Z");
    expect(draft.locales.en.hero.headline).toBe("Fresh cuts and colour in Calgary");
  });

  it("uses Claude when the provider is deepseek but the key is missing", async () => {
    const fetchImpl = vi.fn();
    const { client, create } = makeMockClient(makeValidPayload());
    const draft = await draftCopyForProvider(sampleIntake(), {
      env: { ...envBase, COPY_AI_PROVIDER: " deepseek " },
      client,
      fetchImpl,
    });
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(create).toHaveBeenCalledTimes(1);
    expect(draft.model).toBe(DEFAULT_COPY_MODEL);
  });

  it("falls back to Claude once when DeepSeek returns bad JSON", async () => {
    const fetchImpl = vi.fn(async () => deepseekResponse("not json"));
    const { client, create } = makeMockClient(makeValidPayload());
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const draft = await draftCopyForProvider(sampleIntake(), {
      env: { ...envBase, COPY_AI_PROVIDER: "deepseek", DEEPSEEK_API_KEY: "sk-deep-test" },
      client,
      fetchImpl,
      log: () => {},
    });
    err.mockRestore();
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(create).toHaveBeenCalledTimes(1);
    expect(draft.model).toBe(DEFAULT_COPY_MODEL);
  });
});

describe("file writing and --force protection (WEB-085 step 8)", () => {
  function sampleDraft(): DraftCopy {
    const parsed = parseAndValidateDraftCopy(makeValidPayload(), sampleIntake());
    if (!parsed.ok) throw new Error(parsed.errors.join("\n"));
    return {
      reviewed: false,
      generatedAt: "2026-11-29T03:00:00.000Z",
      model: DEFAULT_COPY_MODEL,
      locales: parsed.locales,
    };
  }

  it("writes a clearly marked draftCopy block into a freshly generated client file without --force", () => {
    const freshSource = renderClientFile(buildClient(sampleIntake()));
    const applied = applyDraftCopyToClientFile(freshSource, sampleDraft());
    expect(applied.ok).toBe(true);
    if (applied.ok) {
      expect(applied.replaced).toBe(false);
      expect(applied.content).toContain('import type { DraftCopy, TenantSite } from "@/lib/site/types";');
      expect(applied.content).toContain("export const sampleSalon: TenantSite =");
      expect(applied.content).toContain(DRAFT_COPY_START_MARKER);
      expect(applied.content).toContain("export const draftCopy: DraftCopy =");
      expect(applied.content).toContain(DRAFT_COPY_END_MARKER);
      expect(applied.content).toContain('"reviewed": false');
    }
  });

  it("refuses to overwrite an existing draftCopy block without --force, and replaces it cleanly with --force", () => {
    const freshSource = renderClientFile(buildClient(sampleIntake()));
    const first = applyDraftCopyToClientFile(freshSource, sampleDraft());
    if (!first.ok) throw new Error(first.message);

    const second = applyDraftCopyToClientFile(first.content, sampleDraft());
    expect(second.ok).toBe(false);
    if (!second.ok) expect(second.reason).toBe("already_has_draft");

    const updatedDraft = sampleDraft();
    updatedDraft.locales.en.hero.headline = "Updated Calgary cuts and colour";
    const forced = applyDraftCopyToClientFile(first.content, updatedDraft, { force: true });
    expect(forced.ok).toBe(true);
    if (forced.ok) {
      expect(forced.replaced).toBe(true);
      expect(forced.content).toContain("Updated Calgary cuts and colour");
      expect(forced.content.match(/export const draftCopy/g)).toHaveLength(1);
      expect(forced.content.match(/DraftCopy/g)?.length).toBe(2); // 1 import + 1 annotation
    }
  });

  it("never overwrites reviewed copy (no DRAFT: placeholder or indexable: true) without --force", () => {
    const royalFades = fs.readFileSync(path.join(ROOT, "lib", "clients", "royal-fades.ts"), "utf8");
    const checkReviewed = checkClientFileWritable(royalFades);
    expect(checkReviewed.ok).toBe(false);
    if (!checkReviewed.ok) expect(checkReviewed.reason).toBe("reviewed_copy");

    const freshWithIndexable = renderClientFile(buildClient(sampleIntake())).replace(
      '"isDemo": false,',
      '"isDemo": false,\n  "indexable": true,',
    );
    const checkIndexable = checkClientFileWritable(freshWithIndexable);
    expect(checkIndexable.ok).toBe(false);
    if (!checkIndexable.ok) expect(checkIndexable.reason).toBe("reviewed_copy");

    const forced = applyDraftCopyToClientFile(royalFades, sampleDraft(), { force: true });
    expect(forced.ok).toBe(true);
    if (forced.ok) {
      expect(forced.content).toContain("export const royalFades: TenantSite =");
      expect(forced.content).toContain("export const draftCopy: DraftCopy =");
    }
  });
});

describe("scripts/draft-copy.mjs CLI (no real API calls)", () => {
  it("--dry-run prints the prompt without requiring ANTHROPIC_API_KEY and does not write files", () => {
    const clientFile = path.join(tmp, "sample-salon.ts");
    const initial = renderClientFile(buildClient(sampleIntake()));
    fs.writeFileSync(clientFile, initial, "utf8");

    const r = runCli([SAMPLE, "--client", clientFile, "--dry-run"]);
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toContain("[dry-run] No Anthropic API call made");
    expect(r.stdout).toContain("=== SYSTEM PROMPT ===");
    expect(r.stdout).toContain("=== USER PROMPT ===");
    expect(r.stdout).toContain("Sample Salon");
    expect(r.stdout).toContain(DEFAULT_COPY_MODEL);
    expect(fs.readFileSync(clientFile, "utf8")).toBe(initial);
  });

  it("fails with a clear message when ANTHROPIC_API_KEY is missing", () => {
    const clientFile = path.join(tmp, "sample-salon.ts");
    fs.writeFileSync(clientFile, renderClientFile(buildClient(sampleIntake())), "utf8");

    const r = runCli([SAMPLE, "--client", clientFile]);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("Missing ANTHROPIC_API_KEY");
    expect(r.stderr).toContain("--dry-run");
  });

  it("refuses reviewed client files before calling the API and never prints ANTHROPIC_API_KEY", () => {
    const sentinelKey = "sk-ant-test-NEVER-PRINT-THIS-KEY-98765";
    const reviewedFile = path.join(tmp, "reviewed.ts");
    fs.writeFileSync(reviewedFile, fs.readFileSync(path.join(ROOT, "lib", "clients", "royal-fades.ts"), "utf8"), "utf8");

    const r = runCli([SAMPLE, "--client", reviewedFile], { ANTHROPIC_API_KEY: sentinelKey });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("--force");
    expect(r.stdout).not.toContain(sentinelKey);
    expect(r.stderr).not.toContain(sentinelKey);
  });

  it("stops on an invalid intake before calling the API", () => {
    const badIntake = path.join(tmp, "bad.json");
    fs.writeFileSync(badIntake, JSON.stringify({ businessName: "No Team Shop" }), "utf8");

    const r = runCli([badIntake, "--dry-run"]);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("not ready");
  });

  it("runs the full CLI workflow end-to-end with a mocked Anthropic client, including --force", async () => {
    const mod = (await import("../../scripts/draft-copy.mjs")) as {
      runDraftCopy: (
        argv: string[],
        deps?: {
          env?: Record<string, string | undefined>;
          createClient?: (apiKey: string) => AnthropicMessagesClient;
          stdout?: (line: string) => void;
          stderr?: (line: string) => void;
          now?: Date;
        },
      ) => Promise<number>;
    };

    const clientFile = path.join(tmp, "sample-salon.ts");
    fs.writeFileSync(clientFile, renderClientFile(buildClient(sampleIntake())), "utf8");

    const sentinelKey = "sk-ant-mock-NEVER-LEAK-12345";
    const { client, create } = makeMockClient(makeValidPayload());
    const out1: string[] = [];
    const err1: string[] = [];

    const code1 = await mod.runDraftCopy([SAMPLE, "--client", clientFile], {
      env: { ANTHROPIC_API_KEY: sentinelKey },
      createClient: () => client,
      stdout: (l) => out1.push(l),
      stderr: (l) => err1.push(l),
      now: new Date("2026-11-29T03:00:00.000Z"),
    });

    expect(code1, err1.join("\n")).toBe(0);
    expect(create).toHaveBeenCalledTimes(1);
    expect(out1.join("\n")).toContain("Wrote draftCopy block");
    expect(out1.join("\n")).not.toContain(sentinelKey);
    expect(err1.join("\n")).not.toContain(sentinelKey);

    const written = fs.readFileSync(clientFile, "utf8");
    expect(written).toContain("export const draftCopy: DraftCopy =");
    expect(written).toContain("Fresh cuts and colour in Calgary");

    // Re-run without --force: must fail BEFORE calling API again
    const err2: string[] = [];
    const code2 = await mod.runDraftCopy([SAMPLE, "--client", clientFile], {
      env: { ANTHROPIC_API_KEY: sentinelKey },
      createClient: () => client,
      stdout: () => {},
      stderr: (l) => err2.push(l),
    });
    expect(code2).toBe(1);
    expect(err2.join("\n")).toContain("--force");
    expect(create).toHaveBeenCalledTimes(1); // still 1 — no second API call!

    // Re-run with --force: calls API and replaces block cleanly
    const out3: string[] = [];
    const code3 = await mod.runDraftCopy([SAMPLE, "--client", clientFile, "--force"], {
      env: { ANTHROPIC_API_KEY: sentinelKey },
      createClient: () => client,
      stdout: (l) => out3.push(l),
      stderr: () => {},
      now: new Date("2026-11-29T04:00:00.000Z"),
    });
    expect(code3).toBe(0);
    expect(create).toHaveBeenCalledTimes(2);
    expect(out3.join("\n")).toContain("Replaced draftCopy block");
    const replaced = fs.readFileSync(clientFile, "utf8");
    expect(replaced).toContain("2026-11-29T04:00:00.000Z");
    expect(replaced.match(/export const draftCopy/g)).toHaveLength(1);
  });
});
