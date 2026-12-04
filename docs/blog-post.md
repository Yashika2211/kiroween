---
title: "Necromancer: an autopsy, a spec and a pull request for abandoned Python repos"
tags: kiro, python, hackathon, opensource
---

*Written as part of the Kiroween 2026 hackathon (category: Resurrection).*

Every company depends on open-source packages that nobody maintains anymore. They pin
`numpy==1.8.1`, use `print` statements and `dict.iteritems()`, and carry CVEs fixed years
ago. Teams keep running them because a rewrite is expensive. **Necromancer** explains why a
repository died and then brings it back to life automatically.

- Live demo: https://necromancer-iota.vercel.app
- Source: https://github.com/Yashika2211/kiroween

## The four stages

**1. Autopsy.** Paste a GitHub URL. Necromancer makes a shallow clone with git hooks disabled
and writes a *Death Certificate*:

- vital records from the GitHub API (born, last commit, archived)
- Python 2 markers from a scanner that blanks out strings and comments and never imports the
  code, so it works on files that are syntax errors in Python 3
- every dependency checked against PyPI for the newest release that supports Python 3.12, plus
  a table of dead packages (`nose`, `pycrypto`, `unittest2`, …)
- known vulnerabilities from the OSV batch API, with CVSS-based severity and fixed versions
- an install probe: `pip install` on Python 3.12 inside a Docker sandbox
- a decay score from 0 to 100 with its breakdown, and a one-line cause of death

**2. Ritual.** From those findings, Necromancer writes a resurrection spec in the same shape
Kiro uses: `requirements.md` with EARS acceptance criteria ("WHEN any module is parsed with
Python 3.12 THEN it SHALL NOT raise SyntaxError"), `design.md` and an ordered `tasks.md`.

**3. Resurrection.** The tasks run in order, and each change is streamed to the UI as a diff:

1. 2to3 fixers via fissix (a maintained fork of lib2to3, which is gone in Python 3.13)
2. `pyupgrade --py312-plus`
3. a table of removed APIs (`collections.Mapping`, `base64.encodestring`, unittest aliases, …)
4. dependency manifests rewritten with minimal diffs, which also clears the CVEs
5. generated smoke tests and hypothesis property tests
6. install and test in the sandbox, network off; missing modules are added automatically
7. if anything still fails, Claude repairs one file at a time, and a fix is kept only if it
   parses and passes the tests

**4. Rise.** A pull request on your fork, with the autopsy and the spec in the body.

## What surprised me

**"Parses on Python 3" is not "works on Python 3".** PyClojure's tests compared `map(...)` to
a list; pyfin compared `dict.keys()` to a list. Both files are perfectly valid Python 3 and
both are wrong in it. The fix was to treat the whole *codebase* as Python 2 once any file
fails to parse or uses a Python-2-only builtin, and apply full 2to3 semantics everywhere.

**Deterministic first, LLM last.** pyfin, a finance library with 13 known CVEs and numpy
pins that can't even build today, went to **8/8 tests passing on Python 3.12 with no LLM
involved**. The model is reserved for the leftovers that static tools can't see, like a
`getattr(operator, "div")` built from a string.

**Untrusted code needs a lot of small decisions.** No network during tests. A read-only root
filesystem. A non-root user. No secrets in the container environment. `setup.py` read with
`ast`, never executed on the host. Each of those has a test.

## Kiro in this project

The repository's `.kiro/` folder holds seven feature specs (requirements → design → tasks),
steering documents for sandbox security and UI tone, four agent hooks (tests on save,
typecheck on save, an accessibility review for new components, and an OSV rescan when
dependency files change), and a custom MCP server, `mcp-osv`, for vulnerability lookups.
The product follows the same idea: every repository it resurrects gets its own spec in
the pull request.

The code was written with an AI coding assistant (Claude Code), working through those specs in
order.

## Try it

```bash
git clone https://github.com/Yashika2211/kiroween.git && cd kiroween
make setup && make api   # terminal 1
make web                 # terminal 2, then open http://localhost:3000
```

Let dead code rest… or don't.
