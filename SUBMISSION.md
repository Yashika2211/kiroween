# Devpost submission: copy and paste

Kiroween 2026 · category **Resurrection** · deadline **Dec 4, 2026, 2:00 PM PT (Dec 5, 3:30 AM IST)**.
Every field of the form is below, in order. Things only you can do are marked **YOU**.

## Before you submit (about 10 minutes)

1. **YOU: upload the video to YouTube as Public.** File: `necromancer-demo.mp4` on your Desktop
   (2:34). Title: `Necromancer: resurrecting abandoned Python repos (Kiroween 2026)`. Add
   `necromancer-demo.srt` as English subtitles (YouTube Studio → Subtitles → Upload file).
   Copy the YouTube link into the "Video demo link" field.
2. **YOU: paste the fields below into the Devpost form**, pick category **Resurrection**, and submit.
3. Optional: post the social post and the blog post (end of this file) for the two bonus prizes.
4. Optional: `fly auth login`, then `scripts/deploy.sh`, if you want the live site to accept
   new repositories instead of showing the recorded demo (Fly needs a card, about $15/month).

---

## Project name

Necromancer

## Elevator pitch (200 characters max)

Paste a dead Python repo. Necromancer performs an autopsy, writes a Kiro-style resurrection spec, rewrites it for Python 3.12 in a sealed sandbox, and opens a pull request.

## Category

Resurrection

## Try it out links

- Live app: https://necromancer-iota.vercel.app
- Source: https://github.com/Yashika2211/kiroween

## Video demo link

**YOU:** the YouTube link from step 1.

## Notes for judges (private field)

No login is needed. The live site serves **recorded runs** of the three demo repositories and
says so in a banner, because the sandbox backend needs a Docker host. To try it end to end
with any repository, run it locally in about 5 minutes: `git clone`, `make setup`,
`make api`, `make web` (Docker, uv and Node 20 required; see the README).
Optional `.env` keys: `GITHUB_TOKEN` (real pull requests) and `ANTHROPIC_API_KEY`
(the Claude repair loop).

## About the project (the main description, markdown)

## Inspiration
Companies run on open-source packages that nobody maintains anymore. They break on current
Python, pin versions with known CVEs, and stay in production only because rewriting them is
expensive. I wanted to give those projects a proper autopsy, then bring them back.

## What it does
Paste the URL of an abandoned Python repository. Necromancer:

1. **Performs an autopsy** (about 10 s) and issues a **Death Certificate**: born and died
   dates from GitHub, Python 2 markers found by a static scanner that never runs the code,
   dead and outdated dependencies checked against PyPI, known vulnerabilities from the OSV
   database, whether it still installs on Python 3.12, a **decay score** out of 100 with its
   breakdown, and a one-line **cause of death**.
2. **Performs the ritual**: it writes a Kiro-style resurrection spec from the findings
   (`requirements.md` in EARS format, `design.md`, `tasks.md`).
3. **Resurrects it**, task by task: 2to3 fixers, pyupgrade, a removed-API replacement table,
   dependency bumps that also clear the CVEs, generated smoke tests and hypothesis property
   tests, then the real test suite inside a Docker sandbox with the network switched off.
   Missing dependencies are detected from the test output and added. Anything still failing
   goes to Claude, one file at a time, and a fix is kept only if it parses and passes.
4. **Rises**: it opens a pull request on your fork with the autopsy and the spec in the body,
   or hands you a patch.

Every step streams live: candles light up as tasks finish, and every rewrite appears as a diff
labelled with the tool that made it.

**Results on the three demo repos:** `opendoor-labs/pyfin` (13 known CVEs, numpy 1.8.1 pins
that can't build today) goes from "won't install" to **8/8 tests passing** with deterministic
fixes alone. `PyClojure` (real Python 2 syntax) and `nvie/times` (dead `unittest2`
dependency, archived) install and get most of the way. Each then stops on one failing test that
static tools can't fix, which is the Claude step's job. The UI shows those two as
"Stirring", not "Risen".

## How I built it
- **Backend:** Python 3.12, FastAPI, Server-Sent Events, SQLite; fissix (a maintained lib2to3
  fork, since lib2to3 is gone in 3.13), pyupgrade, the OSV batch API, the GitHub REST API and
  the Anthropic API.
- **Sandbox:** a fresh Docker container per phase with all capabilities dropped,
  `no-new-privileges`, CPU, memory and PID limits, a read-only root, a non-root user and **no
  network during tests**. The host never imports or executes cloned code; `setup.py` is read
  with `ast`.
- **Frontend:** Next.js 14, TypeScript (strict), Tailwind, Framer Motion: canvas fog, an
  aged-paper Death Certificate, SVG candles, and a tombstone that cracks open when the tests
  pass. Every animation respects `prefers-reduced-motion`, scores are never shown by colour
  alone, and everything is keyboard-reachable.
- **Custom MCP server** `mcp-osv` (`query_vulns`, `get_vuln`).
- **Tests:** 190+ backend tests (pytest + hypothesis), 24 frontend tests, CI on every push.

## How I used Kiro
Everything Kiro reads is in `.kiro/` at the root of the repository.

**Spec-driven development.** Seven feature specs (`autopsy`, `sandbox`, `ritual`,
`resurrection`, `rise`, `graveyard-ui`, `mcp-osv`), each with `requirements.md` in EARS
format, `design.md` and `tasks.md`. Requirements and designs were written before any code, and
the build followed the task lists. The tasks are ticked off, with notes where reality differed:
the resurrection spec gained three tasks once the demo repos showed Python 2 semantics hiding
in files that parse. The product is spec-driven too: Necromancer writes a Kiro-style spec for
every repo it resurrects and ships it in the pull request under `.necromancer/plan/`.

**Steering.** `sandbox-security.md` treats cloned code like malware and lists what may and may
not run on the host. `theme-and-tone.md` fixes the UI vocabulary (Summon, Death Certificate,
Ritual, Rise), the palette and the accessibility rules. `code-style.md`, `product.md` and
`tech.md` cover the rest. They are scoped with `inclusion: always` or `fileMatch`, so frontend
rules only load for frontend files and sandbox rules only for backend files.

**Agent hooks.** Four hooks: run the backend tests when a Python file is saved; typecheck the
frontend on save; review every new React component against the accessibility rules; and
re-query OSV, through the MCP server, whenever a requirements, `setup.py`, `setup.cfg` or
`pyproject.toml` file changes.

**MCP.** A custom `mcp-osv` server (MCP Python SDK v2) registered in
`.kiro/settings/mcp.json`, so vulnerability lookups are available inside the IDE and drive the
rescan hook. It vendors the same OSV logic as the app, so the IDE and the product agree.

**Property-based testing.** Hypothesis properties cover the risky parts: the URL parser never
crashes and never yields a path-traversal name on arbitrary input; the decay score stays within
0–100 and always equals its visible breakdown; and rewritten Python 2 code (`iteritems`,
`xrange`, …) returns the same results as the Python 2 meaning on generated dictionaries.
Necromancer also *generates* hypothesis tests for the repos it resurrects, comparing each
rewritten pure function with a frozen copy of the original.

**Not used:** Kiro Crew, custom agents and Kiro powers.

**How the code was written:** the specs, steering documents and implementation were written
with an AI coding assistant (Claude Code), working in Kiro's spec → design → tasks order.

## Challenges I ran into
- **Python 2 semantics hide in code that parses.** PyClojure's tests compared `map(...)` to a
  list; pyfin compared `dict.keys()` to a list. Both files are valid Python 3 and both are wrong
  in it. The fix: detect a Python 2 *codebase* (any unparseable file or any Python-2-only
  builtin) and apply full 2to3 semantics everywhere.
- **Live updates that froze.** The ritual page could sit on "Awaiting the ritual" while the job
  ran. The fix: snapshots carry the event sequence number, the client ignores replays the
  snapshot already reflects, reopens the stream if it ends early, and polls if it goes quiet.
- **Sandboxes on real servers.** On Linux the unprivileged test container couldn't read a
  root-only file in `.git`, the copy failed, and pytest started scanning the whole filesystem.
  Repos are now copied without `.git`, and a failed copy stops the run.
- **Honesty in the UI.** A job that finished but still fails its tests is "Stirring", not
  "Risen".

## Accomplishments that I'm proud of
- pyfin from "won't install, 13 CVEs" to 8/8 passing tests on Python 3.12, with no LLM involved.
- A pipeline that treats every repository as untrusted, with tests proving it: secrets never
  reach the sandbox, `setup.py` never runs on the host, and the GitHub token never lands in git
  config.

## What I learned
- "Parses on Python 3" is not "works on Python 3".
- Deterministic tools first, the LLM last, and only for what is left, one file at a time,
  verified by tests.
- Running untrusted code safely is many small decisions, and each one deserves a test.

## What's next for Necromancer
- Batch mode: resurrect every dead dependency in a `requirements.txt`.
- The same pipeline for JavaScript and Node.
- A GitHub App that posts a Death Certificate when a PR adds an abandoned dependency.

## Built with

python, fastapi, docker, next.js, typescript, tailwindcss, framer-motion, sqlite, osv, github-api, anthropic, mcp, kiro, hypothesis, fissix, pyupgrade, vercel

---

## Social Blitz post (optional bonus)

The rules require the hashtag at the very start, and they ask for *your* favourite thing about
Kiro. Fill in the bracket with your own words before posting.

> #KiroweenHackathon26 I built Necromancer: paste an abandoned Python repo and it performs an
> autopsy (Python 2 markers, dead dependencies, CVEs), writes a Kiro-style resurrection spec,
> fixes it inside a network-isolated Docker sandbox, and opens a pull request. pyfin went from
> 13 CVEs and "won't install" to 8/8 tests passing on Python 3.12. [Your favourite thing about
> Kiro, in your words.] 🧟 https://github.com/Yashika2211/kiroween

Paste the post's URL into the Devpost form.

## Blog post (optional bonus)

A ready draft is in [`docs/blog-post.md`](docs/blog-post.md). Publish it on dev.to, Medium or
Hashnode, then paste its URL into the form. It already says it was written for Kiroween 2026,
as the rules require.
