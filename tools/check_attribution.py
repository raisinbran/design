# Fails when a commit carries attribution: an agent as author or committer, or a byline in its message.
# Usage: python3 tools/check_attribution.py <base>..<head>
import re, subprocess, sys
from datetime import datetime

# Commits made before the identity rule are still on open branches; only their messages are checked.
IDENTITY_FROM = datetime.fromisoformat("2026-12-23T22:00:00+00:00")
AGENT = re.compile(r"@(?:anthropic|openai)\.com>|^(?:claude|codex|chatgpt)\b", re.I)
BYLINE = re.compile(
    r"^[ \t]*(?:(?:co-authored|co-developed|assisted|generated)-by:|claude-session:"
    # Dependabot signs its own commits, which stay in range when someone updates its branch.
    r"|signed-off-by:(?![ \t]*dependabot\[bot\])|(?:🤖\s*)?_?generated (?:by|with) \[?(?:claude|chatgpt|codex)"
    r"|_?requested by \*\*|<!--\s*claude-projects-attribution|https://claude\.ai/code/)",
    re.I | re.M,
)


def problems(author, committer, date, message):
    found = []
    if datetime.fromisoformat(date) >= IDENTITY_FROM:
        found += [f"agent identity: {who}" for who in (author, committer) if AGENT.search(who)]
    return found + [f"byline: {m.group().strip()}" for m in BYLINE.finditer(message)]


def main(revisions):
    log = subprocess.run(
        ["git", "log", "-z", "--format=%h%x01%an <%ae>%x01%cn <%ce>%x01%cI%x01%B", revisions, "--"],
        capture_output=True, text=True, encoding="utf-8", errors="replace", check=True,
    ).stdout
    failed = False
    for record in filter(None, log.split("\0")):
        sha, *fields = record.split("\x01", 4)
        for problem in problems(*fields):
            failed = True
            print(f"{sha}: {problem}")
    if failed:
        print("See the 'No attribution' and 'Commit identity' rules in AGENTS.md.")
    return int(failed)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
