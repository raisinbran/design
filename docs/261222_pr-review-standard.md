# Pull request review standard

Condensed from the Photo-Mapper review standard and the Scribe review rules, which agree on every point below. `AGENTS.md` holds the rules on statuses and merging; this file holds the procedure. Brief a reviewer with "review PR #N under `docs/261222_pr-review-standard.md`".

## For authors

1. Fill in the "Author pre-review record" in the PR template before requesting review. Write N/A with a reason for an item that does not apply. The reviewer verifies each item; a filled template is a claim, not proof.
   - Ownership: for every delete, truncate, overwrite or rename, how the code knows it owns the target, or the specific authorization for it.
   - Shared resources: each cache, queue, lock, temporary name or handle added or used, and who else uses it.
   - Lifecycle: cancel, close, reset and retry behavior of new asynchronous work.
   - Failure exits: partial success and every error path.
   - Regression evidence: which test fails if the change is reverted. Not needed for harmless prose edits.
2. After a rejection, submit one coherent correction with the changed head, passing checks and a response to every finding ID. Name the defect class and the search used to find sibling paths in the affected feature, with each site found and its disposition. A disagreement needs evidence or an owner decision, not silence.

## Reviewing

**Status.** The comment's first words are exactly `APPROVED`, `APPROVED PENDING CHECKS` or `REJECTED`, then the full head SHA reviewed. Anything else ("looks good", "approved with notes", "conditionally approved") is not a status and authorizes nothing. Non-blocking notes go after the status, under their own heading, and never turn into blockers later.

**Approved pending checks.** `APPROVED PENDING CHECKS <full head SHA>` is for a review finished while checks at that head are still queued or running. Do not use it if a check has already failed or been cancelled.

- It counts as `APPROVED` once every check at that same SHA has passed, with no second review. Until then it approves nothing.
- A check that fails or is cancelled voids it until that check passes at the same SHA.
- Unfinished checks are the only condition allowed. An approval that depends on anything else, such as a fix, an answer or missing evidence, is not a status.
- It applies to reviews posted after this rule is on `master`. Earlier conditional reviews stay invalid.

**Posting.** Post it on the PR as a review with the `COMMENT` event, or failing that a PR comment, with the reviewed SHA as the commit ID where the API allows. Read the text back after writing it. A verdict in chat, a report or a file is not a review; if posting fails, report the review as unposted. Never withhold the comment because GitHub refused an Approve or Request changes event on your own PR. Never include private paths, credentials or attribution lines.

**When.** `APPROVED` is given only after the PR's checks have passed at that head. Green checks at an older head do not count. Reread the remote head, target and checks just before and just after posting; if the head changed, review the new delta before issuing a status.

**Scope.** Review the whole PR: every changed file (deletions, renames, config, lockfiles, generated files, docs), plus callers, shared helpers and tests of changed code, and the claims in its body. Follow a user action through state changes, async completion and what the user sees afterward. Do not add scope to reach `APPROVED`: a missing feature, wider plan requirement, refactor or style preference outside the PR is an optional note or follow-up issue, not a blocker. A defect the PR introduces elsewhere, such as a broken caller, is in scope.

**Complete first pass.** Read the whole change and report every blocker in one review; do not stop at the first one. Each blocker gives the file and line, the triggering conditions, what goes wrong, the evidence (executed, from CI or inferred from source) and the smallest fix with an observable acceptance condition. Try to disprove your own findings before posting; do not present a suspicion as a demonstrated bug. For a regression fix, check that the test would fail with the bug restored. Mocks that always succeed prove nothing about the behavior they replace. Evaluate critique rather than accepting it automatically: an unsupported style preference must not become a blocker, and a genuine unproven acceptance condition must not be dismissed as optional.

**Late findings.** A later review of an unchanged head must not add new blockers unless it says why the earlier review missed them. A new blocker after the first complete report is classified as an earlier review miss, a correction regression, or new scope or evidence, with the evidence for that class.

**Re-review.** Compare the previous reviewed head to the new head and the new head to its base. Check every earlier finding against the new head and review the new commits and what they touch; reuse the earlier review for unchanged code. A finding stays open until its fix is checked. When a repeated round is needed a third time, publish the full remaining finding set with a short cause analysis, and ask for a fresh independent session or an owner decision rather than another piecemeal cycle.

**Owner decides.** The owner may overrule any finding or mark it invalid, in a PR comment or in chat. An overruled finding no longer blocks `APPROVED`. A reviewer may note disagreement once, then follows the owner's decision.

## Clean update merge keeps an approval

An `APPROVED` status carries to a newer head without a new review when all of these hold, checked live by whoever reports the PR as ready. An `APPROVED PENDING CHECKS` status carries only if every check had passed at the head it names; otherwise the new head needs a new review.

1. Every commit added since the approved head is a merge of the PR's target branch into it (GitHub's Update branch), with no conflict resolved and nothing else changed.
2. The PR still targets the same branch.
3. The PR's own diff is unchanged: this prints the same ID for the approved head and the new head, with `<target>` the PR's base branch and `<sha>` each head in turn:
   `git diff $(git merge-base origin/<target> <sha>) <sha> | git patch-id --stable`
   For a stacked PR the target is its parent branch, not `main`.
4. Every check that ran at the approved head has passed at the new head.

Anything else (a new commit, a conflict resolution, a retarget or a failed check) needs a new review. The report that calls the PR ready names both heads and says the approval carried over under this section.

## Readiness

A verdict is not merge readiness. Readiness is checked live and needs a current `APPROVED` at the current head (or an `APPROVED PENDING CHECKS` whose checks have all passed at that SHA, or either carried by the section above), passing exact-head checks, an up-to-date branch and not a draft. When a PR is ready, state the merge type and whether to delete the branch. The "Status reporting rules" in `AGENTS.md` govern every status list.
