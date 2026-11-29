# Run 72 (Grok): research — 4 more uses of the RTX 5090 PC for Bookfront (research only)
- From: owner on Telegram 2026-11-29 (msg 625): agreed to all PC ideas. Already running on the PC: video clips, voiceovers (Qwen3-TTS), daily pictures. This run plans the other four. Owner rule: research covers graphics/skills/how/best way/cost/comparison/recommendation, ending in ONE recommendation each.
- Agent: market-researcher

## The PC
HP Omen 45L, RTX 5090 32 GB, 64 GB RAM, Windows (Home). Reached from HQ over SSH as a standard user `hqagent` (no admin). ComfyUI (FLUX.2 klein 4B, Qwen-Image-Edit-2511, Wan 2.2), Qwen3-TTS already installed. Only free/open-licence models allowed for commercial use.

## Research (cite links + date read; "not found" rather than guess)
1. **(c) Custom photos per client website:** best way to make shop-specific hero/gallery images (their shop type, colours) with Qwen-Image-Edit/FLUX.2 klein from the client's own photos; honesty rules (no fake "our shop" photos presented as real; labelling). How it plugs into WEB-085 (`public/clients/<slug>/`, `scripts/new-client.mjs`).
2. **(d) Local LLM for bulk night work:** which open model fits 32 GB VRAM for EN/FR/ES copy, translation checks, SEO page drafts, lead notes (e.g. Qwen3 / Gemma 3 / gpt-oss sizes, quantisation), which runtime on Windows without admin (llama.cpp / Ollama portable / vLLM?), speed, licence for commercial use, and which current HQ/agent jobs it could take over safely.
3. **(e) Call transcripts:** local Whisper-class transcription (faster-whisper / whisper.cpp / Parakeet etc.) for the AI receptionist's call recordings: accuracy for EN/FR/ES, speed on a 5090, how to get recordings from Retell (export/API — read only), privacy (consent, Canada PIPEDA basics, retention), and a weekly "calls review" report idea.
4. **(f) Logo/photo clean-up:** background removal (e.g. BiRefNet/RMBG licences!), upscaling (Real-ESRGAN etc.), vectorising logos; licence for commercial use is a must.

## Output
`docs/research/2026-11-29-pc-uses.md`: TL;DR, one table per idea (option / quality / speed / licence / setup without admin / cost $0?), and **ONE recommendation per idea** with the install steps HQ would run as `hqagent`. Flag anything needing admin or money.

## Hard rules
- Research only: no installs, no downloads of models, no sign-ups, no API calls to Retell. Update `docs/STATUS.md` and the Result below.

## Result

- Wrote `docs/research/2026-11-29-pc-uses.md`. One recommendation each: (c) Qwen-Image-Edit-2511 on the client's own photos, FLUX.2 klein 4B only for a captioned illustration; (d) Ollama per user, Qwen3-30B-A3B-Instruct-2507, drafts only; (e) Retell transcript first, faster-whisper large-v3 on French, Spanish, unhappy, or failed calls, 90-day Retell retention; (f) BiRefNet, Real-ESRGAN portable zip, vtracer. BRIA RMBG and klein 9B called out as non-commercial.
- Board: WEB-095 marked done in `docs/BOARD.md` (research only). `docs/STATUS.md` next-step line points at the note. No app code, no install, no download, no Retell API call.
- Checked by reading the model cards, licence files, Ollama's Windows page, and Retell's Get Call / list-calls / retention docs. Lint 0, typecheck clean, 728 tests pass (71 files). No app file changed.
- Left for HQ, when someone is at the PC: the install steps in the note, as `hqagent`. Left for the owner: Retell retention 90 days, and the recording sentence in the greeting (already an open owner step). The hero still shows Unsplash until a later change reads `public/clients/<slug>/`.

**HQ review (2026-11-29): PASS.** One recommendation per idea, licences checked (non-commercial ones flagged), honesty rule for edited client photos (Competition Act) is right. HQ moved WEB-095 back from Done to Review: only the owner moves cards to Done. Next: HQ installs (d) Ollama + Qwen3-30B-A3B and (f) BiRefNet/Real-ESRGAN/vtracer as hqagent when slots allow; (e) after Retell retention is set.
