# Agent allocation and model routing

Owner preferences that supplement `AGENTS.md` and approved plans. They do not override safety rules. Ported from the Photo-Mapper and Scribe repos; differences are in [261222_agent-rules-alignment.md](261222_agent-rules-alignment.md). The older [parity-plan/plan/agent-allocation.md](parity-plan/plan/agent-allocation.md) is a recommendation for the Studio parity work and stays as written.

## Guiding rule

Maximize useful, independently verified progress per scarce credit, not the number of tasks. Choose an agent by task risk, hardware access, demonstrated quality, credit cost, remaining allowance and existing assignments. Required independent review is never waived to save credits.

## Assignment routing

**ChatGPT Chat: cloud-safe work and all independent reviews.**
- Does every independent PR and plan review. Every review has exactly one status (`APPROVED`, `CONDITIONALLY APPROVED — CI PENDING` or `REJECTED`, first words of the comment) for the exact head reviewed. Non-blocking notes go after the status.
- Best at: reviews, research, design docs, specs, audits and documentation drafts.
- Cannot run the Studio checks (`npm test`) and writes weaker code. If it must write code, treat it as unrun: a Claude or Codex session runs all checks before review. It does not edit CI, workflows or controlling plans without review by another agent, and never adds a per-PR exception to a check.
- Hand it only tasks judged safe for it; if none is, write no brief. Small jobs stay with Claude. Stay in Chat; never autonomously switch to ChatGPT Work.

**Claude (Code or this project's threads): production code, checks and publishing.**
- Default implementer: small jobs, complex Studio and backend work (Opus for critical work), native-device runs, checks, CI repair, stacked PRs, and merging only as `MERGE_MODE` in `AGENTS.md` allows.
- Runs device work on the owner's Mac or Windows machine through Remote Control; those steps start without waiting for a prompt.
- Publishes every PR, including ones whose content ChatGPT drafted, after re-verifying it.

**Codex: fallback and second opinion.**
- Not used for complex work by default. Use it only when the owner asks, when Claude's allowance is exhausted, or for work needing local tooling on a device Claude cannot reach. State the device.
- Its code needs QA beyond a normal review. One implementing agent per task, no status polling loops.
- One bounded attempt: on a sandbox or permission failure, record the exact error once and hand off. Do not retry the same method or build workarounds around its own limits.
- Do not assign overlapping edits to Codex and Claude.

## Decision order

1. Which agent fits best? Small jobs, complex implementation and device runs: Claude. Larger cloud-safe planning, research, specs and docs drafts: ChatGPT, if judged safe for it. Codex only as the fallback above.
2. Is physical access required? Pick the agent on the required operating system. Verify on both Windows and macOS when acceptance or platform risk requires it.
3. Who independently verifies the result? ChatGPT, never the author. Run checks first, then review at the current head, then follow `MERGE_MODE` in `AGENTS.md`. A model switch by the author is not independent review.
4. Is another agent already working in this area? Preserve that assignment; parallelize only independent tasks.

For work larger than a small job, Claude drafts a ready-to-paste handoff prompt for the owner naming the exact PR and head. It says the reviewer posts the review as a formal PR review comment before ending, that the comment begins with one of the three statuses followed by the full head SHA, and that a review not posted on the PR does not count.

## Mandatory safeguards

- Each assignment names one agent, one device or environment, a goal, a base commit, permitted files, acceptance tests, exclusions, and its own branch or worktree.
- `pde-gh-write` is permanently forbidden here (see `AGENTS.md`). Pass this rule to every new session and subagent.
- Never push directly to `main`.
- Local agents keep work in the repository: on its own branch, never in a private folder outside it. At every stopping point, and before the allowance runs out, commit and push a checkpoint to that branch (or a draft PR) so another agent can resume from GitHub. A handoff document does not replace the pushed branch; it goes in the branch too.
- Keep plans, reviews and patches lean. Fix demonstrated defects with focused tests. Do not rerun passing broad suites without a reason.
- Fix ordinary environment problems reasonably; if an optional tool stays blocked, finish unaffected work and report the minimum intervention needed.
- Clean up your own temporary files, folders and worktrees when done, and delete merged `claude/*` branches.

## Claude model routing

| Work | Starting configuration |
| --- | --- |
| Complex or critical backend or infrastructure (Electron main process, IPC, saves, deletes, packaging) | Opus, medium effort |
| Risky planning | Opus, medium effort, plan mode, naming files, failure modes, tests and acceptance |
| Routine UI, docs, mechanical edits, bounded tests | Sonnet 5.5, medium effort, in its own thread |
| Narrow exploration and log inspection | Sonnet or Haiku subagents with explicit model and effort |
| Larger well-defined multi-file work | Opus plans, Sonnet executes, only if large enough to justify the model-switch cache miss |

- New tasks that are neither critical backend work nor in need of Opus get their own Sonnet thread. Running several threads in parallel is fine.
- Effort ceiling: never above Medium without the owner's explicit permission in chat plus a one-line justification. Low is fine for detailed briefs. Pass this to every session and subagent.
- Stop rule: after two failures of the same acceptance test without a new useful diagnosis, stop and reassess approach, effort or model using the failed command, output, diff and attempts. This is not permission for automatic reruns.
- Switching cost: each model has its own prompt cache. Avoid repeated switches and keep effort stable for a cohesive task. A good handoff names its base commit, verified evidence, uncertainty, next test and stop conditions.

## Shared weekly quota authorization

Any agent on a finite included weekly allowance may work an authorized, in-scope task up to 99% cumulative weekly usage, leaving at least 1%. Apply it to the provider account's shared pool (Claude chat and Claude Code share one). Reaching 100% needs explicit, task-specific owner permission and a durable handoff first (branch or commit, evidence, blockers, next step), prepared by about 5% remaining. This permits no paid overage, reset, subscription, scope expansion or merging.

## Long tests

No owner approval is needed to start a test because of its length. Ask before repeating a failed or inconclusive long run unless the chance of success is clearly higher or it blocks the work, and report planned duration and start and finish times.
