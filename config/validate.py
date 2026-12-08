#!/usr/bin/env python3
"""Validate the public Poteto package without provider access."""
from pathlib import Path
import json
import re
import sys

base = Path(__file__).resolve().parent / "pi"
errors = []
skills = list((base / "skills").glob("*/SKILL.md"))
for skill in skills:
    text = skill.read_text()
    if not text.startswith("---\n"):
        errors.append(f"{skill}: missing frontmatter")
        continue
    frontmatter = text.split("---", 2)[1]
    name = re.search(r"^name:\s*(.+)$", frontmatter, re.M)
    description = re.search(r"^description:\s*(.+)$", frontmatter, re.M)
    if not name or name.group(1).strip() != skill.parent.name:
        errors.append(f"{skill}: name mismatch")
    if not description or len(description.group(1)) > 1024:
        errors.append(f"{skill}: invalid description")
    for reference in re.findall(r"`((?:\.\./)+[^`]+\.md)`", text):
        if "<" in reference:
            continue
        if not (skill.parent / reference).resolve().exists():
            errors.append(f"{skill}: missing reference {reference}")

router = (base / "skills/poteto-mode/SKILL.md").read_text()
playbooks = set(re.findall(r"`(playbooks/[^`]+\.md)`", router))
actual = {str(path.relative_to(base / "skills/poteto-mode")) for path in (base / "skills/poteto-mode/playbooks").glob("*.md")}
if playbooks != actual:
    errors.append(f"Playbook mismatch: missing={sorted(actual - playbooks)}, referenced={sorted(playbooks - actual)}")
if len(actual) != 22:
    errors.append(f"Expected 22 playbooks, got {len(actual)}")
principles = list((base / "skills").glob("principle-*/SKILL.md"))
if len(principles) != 24:
    errors.append(f"Expected 24 principles, got {len(principles)}")

agents = {path.stem for path in (base / "agents").glob("*.md")}
settings = json.loads((base / "settings.fragment.json").read_text())
roles = set(settings["subagents"]["agentOverrides"])
if roles != agents:
    errors.append(f"Agent mismatch: files={sorted(agents)}, roles={sorted(roles)}")
for agent in (base / "agents").glob("*.md"):
    text = agent.read_text()
    if "inheritGlobalContext: true" not in text:
        errors.append(f"{agent}: missing global context")
    if "acceptanceRole:" not in text:
        errors.append(f"{agent}: missing acceptance role")

package = json.loads((base / "package.json").read_text())
for path in package["pi"]["extensions"] + package["pi"]["skills"] + package["pi"]["subagents"]["agents"]:
    if not (base / path).exists():
        errors.append(f"Package path missing: {path}")
for path in base.rglob("*"):
    if path.is_file() and path.suffix in {".md", ".json", ".ts"}:
        text = path.read_text()
        if re.search(r"\b(?:ghp_|github_pat_|sk-(?:proj-|ant-)?)[A-Za-z0-9_-]{20,}", text):
            errors.append(f"{path}: possible secret")
        if "BEGIN PRIVATE KEY" in text:
            errors.append(f"{path}: private key content")

if errors:
    print("\n".join(errors))
    sys.exit(1)
print(json.dumps({"skills": len(skills), "playbooks": len(actual), "principles": len(principles), "agents": len(agents), "status": "PASS"}, indent=2))
