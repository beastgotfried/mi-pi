#!/usr/bin/env python3
"""Validate the public main workflow package without provider access."""
from pathlib import Path
import json
import re
import sys

base = Path(__file__).resolve().parent / "pi"
errors = []
skills = list((base / "skills").glob("*/SKILL.md"))
sources = json.loads((base.parent / "skills.lock.json").read_text())
external = [Path(name).name for source in sources for name in source["skills"]]
local = {path.parent.name for path in skills}
if len(local) != 40 or len(set(external)) != 61 or len(external) != 61 or local.intersection(external):
    errors.append("Expected 40 bundled and 61 distinct external skills")
if sum(name.startswith("firecrawl") for name in external) != 32:
    errors.append("Expected 32 on-demand Firecrawl skills")
for source in sources:
    if not re.fullmatch(r"[0-9a-f]{64}", source["sha256"]):
        errors.append("Invalid archive digest")
for skill in skills:
    text = skill.read_text()
    if not text.startswith("---\n"):
        errors.append(f"{skill}: missing frontmatter")
        continue
    frontmatter = text.split("---", 2)[1]
    name = re.search(r"^name:\s*(.+)$", frontmatter, re.M)
    description = re.search(r"^description:\s*(.+)$", frontmatter, re.M)
    if not name or name.group(1).strip().strip('"') != skill.parent.name:
        errors.append(f"{skill}: name mismatch")
    if not description or len(description.group(1)) > 1024:
        errors.append(f"{skill}: invalid description")
    for reference in re.findall(r"`((?:\.\./)+[^`]+\.md)`", text):
        if "<" in reference:
            continue
        if reference in {f"../{item}/SKILL.md" for item in external}:
            continue
        if reference == "../firecrawl*/SKILL.md" and any(item.startswith("firecrawl") for item in external):
            continue
        if not (skill.parent / reference).resolve().exists():
            errors.append(f"{skill}: missing reference {reference}")

router = (base / "skills/main-workflow/SKILL.md").read_text()
playbooks = set(re.findall(r"`(playbooks/[^`]+\.md)`", router))
actual = {str(path.relative_to(base / "skills/main-workflow")) for path in (base / "skills/main-workflow/playbooks").glob("*.md")}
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
if roles | {"researcher"} != agents:
    errors.append(f"Agent mismatch: files={sorted(agents)}, roles={sorted(roles)}")
for agent in (base / "agents").glob("*.md"):
    text = agent.read_text()
    if agent.stem in roles and "inheritGlobalContext: true" not in text:
        errors.append(f"{agent}: missing global context")
    if agent.stem in roles and "acceptanceRole:" not in text:
        errors.append(f"{agent}: missing acceptance role")
    frontmatter = text.split("---", 2)[1] if text.startswith("---\n") else ""
    name = re.search(r"^name:\s*(.+)$", frontmatter, re.M)
    if not name or name.group(1).strip() != agent.stem:
        errors.append(f"{agent}: name mismatch")
    declared_skills = re.search(r"^skills:\s*(.+)$", frontmatter, re.M)
    if declared_skills:
        for skill_name in map(str.strip, declared_skills.group(1).split(",")):
            if not (base / "skills" / skill_name / "SKILL.md").exists():
                errors.append(f"{agent}: missing skill {skill_name}")

package = json.loads((base / "package.json").read_text())
for path in package["pi"]["extensions"] + package["pi"]["skills"] + package["pi"]["subagents"]["agents"] + package["pi"]["themes"]:
    if not (base / path).exists():
        errors.append(f"Package path missing: {path}")
for path in base.rglob("*"):
    if "poteto" in path.name.lower():
        errors.append(f"{path}: legacy brand in resource name")
    if path.is_file() and path.suffix in {".md", ".json", ".ts"}:
        text = path.read_text()
        if re.search(r"\b(?:ghp_|github_pat_|sk-(?:proj-|ant-)?)[A-Za-z0-9_-]{20,}", text):
            errors.append(f"{path}: possible secret")
        if re.search(r"/(?:Users|home)/[^/\s]+/|/var/folders/|https?://[^\s]+(?:[?]|@)|-----BEGIN [^-]*PRIVATE KEY", text):
            errors.append(f"{path}: possible local path, sensitive URL or private key")
        if path.name != "PROVENANCE.md" and re.search(r"poteto", text, re.I):
            errors.append(f"{path}: legacy brand outside provenance")

if errors:
    print("\n".join(errors))
    sys.exit(1)
print(json.dumps({"bundled_skills": len(skills), "external_skills": len(external), "playbooks": len(actual), "principles": len(principles), "agents": len(agents), "status": "PASS"}, indent=2))
