#!/usr/bin/env python3
"""Install the portable Pi profile into a new agent directory."""

import argparse
import hashlib
import json
from pathlib import Path, PurePosixPath
import shutil
import subprocess
import tarfile
import tempfile

CONFIG = Path(__file__).resolve().parent
PROFILE = CONFIG / "pi"


def install_skills(source, archive, skills):
    url = source["url"]
    print(f"Fetch {url}", flush=True)
    subprocess.run([
        "curl", "-q", "--fail", "--silent", "--show-error", "--location",
        "--proto", "=https", "--max-time", "120", "--retry", "2",
        "--output", str(archive), url,
    ], check=True)
    if hashlib.sha256(archive.read_bytes()).hexdigest() != source["sha256"]:
        raise ValueError(f"Archive checksum mismatch: {url}")

    roots = {PurePosixPath("skills", name): skills / PurePosixPath(name).name for name in source["skills"]}
    with tarfile.open(archive, "r:gz") as bundle:
        for entry in bundle:
            if not entry.isfile():
                continue
            path = PurePosixPath(entry.name)
            if path.is_absolute() or ".." in path.parts or "\\" in entry.name or ":" in entry.name:
                raise ValueError(f"Invalid archive path: {entry.name}")
            path = PurePosixPath(*path.parts[1:])
            parent = next((p for p in path.parents if p in roots), None)
            if parent is None:
                continue
            dest = roots[parent] / path.relative_to(parent)
            dest.parent.mkdir(parents=True, exist_ok=True)
            with bundle.extractfile(entry) as src, dest.open("xb") as out:
                shutil.copyfileobj(src, out)
            if entry.mode & 0o111:
                dest.chmod(0o755)
    for folder in roots.values():
        if not (folder / "SKILL.md").is_file():
            raise ValueError(f"Missing skill: {folder.name}")


def prepare(stage, target, original_models):
    for name in ("skills", "agents", "extensions", "themes"):
        shutil.copytree(PROFILE / name, stage / name)
    instructions = (PROFILE / "AGENTS.md").read_text(encoding="utf-8")
    (stage / "AGENTS.md").write_text(instructions.replace("~/.pi/agent/", target.as_posix() + "/"), encoding="utf-8")
    for source in json.loads((CONFIG / "skills.lock.json").read_text()):
        install_skills(source, stage.parent / "skills.tgz", stage / "skills")

    framer = stage / "skills/framer/SKILL.md"
    template = framer.read_text(encoding="utf-8")
    template = template.replace("{{FRAMER_AGENT_COMMAND}}", "npx @framer/agent")
    template = template.replace("{{FRAMER_TEMPORARY_DIR}}", (Path(tempfile.gettempdir()) / "framer").as_posix())
    template = template.replace("{{FRAMER_SKILL_DIR}}", (Path.home() / ".agents/skills/framer").as_posix())
    framer.write_text(template, encoding="utf-8")

    settings = json.loads((PROFILE / "settings.fragment.json").read_text())
    if not original_models:
        del settings["defaultProvider"], settings["defaultModel"]
        for role in settings["subagents"]["agentOverrides"].values():
            del role["model"]
    (stage / "settings.json").write_text(json.dumps(settings, indent=2) + "\n")
    packages = [spec.removeprefix("npm:") for spec in settings["packages"]]
    subprocess.run([
        "npm", "install", "--prefix", str(stage / "npm"), "--save-exact", "--ignore-scripts",
        "--legacy-peer-deps", "--no-audit", "--no-fund", *packages,
    ], cwd=stage, check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--dir", type=Path, default=Path.home() / ".pi/mi-pi")
    parser.add_argument("--original-models", action="store_true", help="Require the original provider and role models")
    args = parser.parse_args()
    target = args.dir.expanduser().absolute()
    if target.exists() or target.is_symlink():
        parser.error(f"{target} already exists. No changes made. Choose a new --dir.")
    target.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=target.parent) as temp:
        stage = Path(temp) / "profile"
        stage.mkdir(mode=0o700)
        prepare(stage, target, args.original_models)
        stage.rename(target)
    print(f"Installed Pi profile: {target}")


if __name__ == "__main__":
    main()
