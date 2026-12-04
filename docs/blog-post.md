---
title: "Spec-driven resurrection: how a Kiro-style .kiro folder shaped a tool that revives dead Python repos"
tags: kiro, python, hackathon, opensource
---

*Written for the Kiroween 2026 hackathon (category: Resurrection).*

Kiro's idea is simple: before you write code, write down what it must do (requirements),
how it will work (design) and the order you'll build it in (tasks). I took that idea
seriously on a project about bringing abandoned Python repositories back to life, and then
turned it around: the tool itself writes a Kiro-style spec for every repo it resurrects.
This post is about how that went, what each piece of the `.kiro/` folder did, and where I
fell short of the full Kiro workflow.

- Source: https://github.com/Yashika2211/kiroween
- Live demo (recorded runs): https://necromancer-iota.vercel.app

## The project in one paragraph

**Necromancer** takes a GitHub URL for a dead Python repo and runs four stages. An
*autopsy* produces a Death Certificate (Python 2 markers, dead dependencies, known CVEs from
OSV, a decay score). A *ritual* writes a resurrection spec. The *resurrection* applies 2to3,
pyupgrade, a removed-API table and dependency bumps, then runs the tests in a sealed Docker
sandbox with the network off. The *rise* opens a pull request. On the demo repo `pyfin`
(13 known CVEs, numpy pins that can't build today) that took it from "won't install" to
8/8 tests passing on Python 3.12, with no LLM involved.

## Specs: requirements, design, tasks

The repository has seven feature specs under `.kiro/specs/`: `autopsy`, `sandbox`,
`ritual`, `resurrection`, `rise`, `graveyard-ui` and `mcp-osv`. Each has the three files.

Requirements use EARS, which forces a precise shape: *WHEN something happens THE system
SHALL respond*. For example, from the resurrection spec: "WHEN any module is parsed with
Python 3.12 THEN it SHALL NOT raise SyntaxError". That sentence is directly testable, and it
became a test.

The design file is where I decided things before they were expensive to change: that cloned
code is never imported on the host, that `setup.py` is read with `ast` and never executed,
that the sandbox gets no network during tests.

The tasks file is an ordered checklist, and I built in that order. The useful part was
the notes I added when reality disagreed with the plan. The resurrection spec gained three
tasks once the demo repos showed me that **"parses on Python 3" is not "works on Python 3"**:
PyClojure's tests compared `map(...)` to a list, and pyfin compared `dict.keys()` to a list.
Both files are valid Python 3 and both are wrong in it. The fix was to treat the whole
codebase as Python 2 once any file fails to parse, and apply full 2to3 semantics everywhere.
Having the tasks written down made that change a small edit, not a rethink.

## Steering: rules that load only when they matter

Steering documents carry the decisions I didn't want to repeat in every prompt:

- `sandbox-security.md` treats cloned code like malware and lists what may and may not run
  on the host. It is scoped to backend files.
- `theme-and-tone.md` fixes the UI vocabulary (Summon, Death Certificate, Ritual, Rise),
  the palette and the accessibility rules, such as honouring `prefers-reduced-motion` and
  never showing a score by colour alone. It is scoped to frontend files.
- `product.md`, `tech.md` and `code-style.md` cover the basics.

Scoping with `inclusion: always` versus `fileMatch` mattered more than I expected: security
rules appear only when backend code is in play, so they stay short and sharp.

## Hooks: the boring, useful automation

Four hooks live in `.kiro/hooks/`:

1. Run the backend tests when a Python file is saved.
2. Typecheck the frontend on save.
3. Review every new React component against the accessibility rules.
4. Re-query OSV whenever a `requirements*.txt`, `setup.py`, `setup.cfg` or
   `pyproject.toml` changes, so a dependency bump never quietly reintroduces a known CVE.

The fourth one is my favourite, because it uses the next piece.

## MCP: a custom server for vulnerability lookups

`mcp-osv` is a small MCP server (Python SDK v2) with two tools: `query_vulns(package,
version)` and `get_vuln(id)`. It is registered in `.kiro/settings/mcp.json`, so the IDE can
ask about vulnerabilities directly and the rescan hook can use it. It shares its OSV logic
with the app, so the IDE and the product always agree on what counts as vulnerable.

## Property-based testing

For a tool whose job is to rewrite other people's code, example tests aren't enough.
Hypothesis properties cover the risky parts: the URL parser never crashes and never yields a
path-traversal name on arbitrary input; the decay score stays within 0 to 100 and always
equals its visible breakdown; and rewritten Python 2 code (`iteritems`, `xrange`, and so on)
returns the same results as the Python 2 meaning on generated dictionaries. Necromancer also
*generates* Hypothesis tests for the repos it resurrects, comparing each rewritten pure
function with a frozen copy of the original.

## Honest limits

- I did not use Kiro Crew, custom agents or Kiro powers.
- The specs, steering and implementation were written with an AI coding assistant (Claude
  Code), working in Kiro's spec, design, tasks order. I did not run the whole build inside
  the Kiro IDE, so this is a project that follows Kiro's method and file formats, not a
  recording of a Kiro session.

## What I'd tell someone starting

Write the requirements as sentences you can turn into tests. Keep the tasks file honest:
when the plan is wrong, change the plan, don't just change the code. And let steering carry
your non-negotiables so you stop retyping them.

## Try it

```bash
git clone https://github.com/Yashika2211/kiroween.git && cd kiroween
make setup && make api   # terminal 1
make web                 # terminal 2, then open http://localhost:3000
```

Let dead code rest… or don't.
