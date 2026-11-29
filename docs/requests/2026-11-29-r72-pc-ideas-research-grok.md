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
