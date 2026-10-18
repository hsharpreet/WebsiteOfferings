# Kickoff prompts for Claude Code

## Continue from the Oct 18 cloud session (use this first)
```
You are the orchestrator for the Bookfront project. Read CLAUDE.md, STATUS.md and AGENTS.md first.
The glass-theme tenant site and a demo booking flow already exist (see STATUS.md "Done").

1. Run: pnpm install && pnpm lint && pnpm typecheck && pnpm test && pnpm build
   Report any failure with the exact error and stop.
2. Start the dev server and tell me the URL for the demo shop (/s/northline).
3. Then use the lead-architect subagent to update docs/tickets/week-01.md against STATUS.md:
   keep what is done marked done, and tighten the remaining tickets (Supabase, RLS tests,
   CI, Docker + VPS deploy, Sentry). Ask me for the VPS details and the root domain before T-1.6.
Do not change the glass design unless I ask; design notes are in docs/11-glass-theme.md.
```


## 0. One-time setup (you, in a terminal)
```bash
unzip bookfront-starter.zip && cd bookfront
git init && git add . && git commit -m "Project plan, agents, week-1 tickets"
claude            # start Claude Code in this folder; agents in .claude/agents load at session start
```
Optional: connect your Notion MCP and put the new build-log page ID where doc-syncer can find it (`NOTION_PAGE_ID`).
Tip for credits: run the main session on a mid-tier model; `lead-architect` and `security-reviewer` are already set to the top tier in their files, `test-runner` and `doc-syncer` to the small tier.

---

## 1. First session - orientation (paste this)
```
You are the orchestrator for the Bookfront project. Do not write any code yet.

1. Read CLAUDE.md, README.md, then docs/01 through docs/10, docs/decisions/, docs/tickets/week-01.md,
   supabase/migrations/0001_init.sql and every file in .claude/agents/.
2. Reply with:
   a) a 10-line summary of what we are building and the rules you will follow,
   b) anything in the docs that is contradictory, missing or risky (max 10 bullets, most important first),
   c) the questions you need me (Harry) to answer before week 1 can start - for example VPS OS and specs,
      root domain, account credentials still needed.
3. Then use the lead-architect subagent to review docs/tickets/week-01.md and tighten the tickets
   (keep the format). Show me the diff summary and wait for my go-ahead.
```

## 2. Every working session - one ticket (paste, change the ticket id)
```
Read CLAUDE.md. Take ticket T-1.1 from docs/tickets/week-01.md.
- Delegate it to the subagent named in "Owner", giving it the ticket text and the docs listed under "Reads".
- When it reports done, run the test-runner subagent on that ticket.
- If tests are red, send the failures back to the owner (max 3 rounds, then mark BLOCKED and stop).
- When green, run doc-syncer, mark the ticket done, commit with message "T-1.1: <title>".
- Finish with a 5-line report: what changed, tests added, env vars or migrations added, anything I must do by hand.
Stay strictly inside the ticket's "Files" and "Out of scope".
```
Then `/clear` before the next ticket. One ticket per session keeps cost down and avoids stalled long runs.

## 3. Start of each new week
```
Read CLAUDE.md and docs/07-build-plan.md. Use the lead-architect subagent to write docs/tickets/week-NN.md
for week NN, following the ticket format in its instructions, ordered so the app stays deployable after
each ticket. Note any open questions for me at the top. Do not start building.
```

## 4. End of each phase (weeks 2, 4, 6, 9)
```
Run the security-reviewer subagent on the whole repo, then the lead-architect subagent for a phase review
against docs/03 and docs/04. Give me one combined table of findings sorted by severity, and propose
tickets for the top 5. Do not fix anything yet.
```

## 5. When something is stuck
```
Stop. Summarise in 8 lines: what you were trying to do, what you tried, the exact error, your best guess
at the cause, and two options with trade-offs. Write the same under BLOCKED in the ticket. Wait for me.
```
