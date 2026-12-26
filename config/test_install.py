#!/usr/bin/env python3
"""Exercise the full installer and offline Pi command discovery in a disposable home."""

import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

CONFIG = Path(__file__).resolve().parent


class ProfileTest(unittest.TestCase):
    def test_isolated_profile(self):
        with tempfile.TemporaryDirectory(prefix="mi-pi test ") as directory:
            home = Path(directory)
            target = home / ".pi/mi-pi"
            env = {"HOME": directory, "PATH": os.environ["PATH"]}
            install = [sys.executable, str(CONFIG / "install.py")]
            subprocess.run(install, cwd=home, env=env, check=True)
            self.assertFalse((home / ".pi/agent").exists())
            self.assertFalse((home / ".agents").exists())
            for private in ("auth.json", "mcp-auth.json", "mcp.json", "models.json", "sessions", "trust.json"):
                self.assertFalse((target / private).exists(), private)
            settings = (target / "settings.json").read_bytes()
            self.assertNotIn("defaultProvider", json.loads(settings))
            duplicate = subprocess.run(install, cwd=home, env=env, capture_output=True)
            self.assertNotEqual(duplicate.returncode, 0)
            self.assertIn(b"already exists", duplicate.stderr)
            self.assertEqual(settings, (target / "settings.json").read_bytes())

            names = {path.parent.name for path in (CONFIG / "pi/skills").glob("*/SKILL.md")}
            for source in json.loads((CONFIG / "skills.lock.json").read_text()):
                names.update(Path(name).name for name in source["skills"])
            self.assertEqual(names, {path.parent.name for path in (target / "skills").glob("*/SKILL.md")})
            self.assertTrue((target / "npm/node_modules/pi-web-access/dist/index.js").is_file())
            names.update({"council-mode", "pi-subagents"})
            self.assertEqual(len(names), 103)
            visible = {"skill:" + name for name in names if not name.startswith("firecrawl")}
            env["PI_CODING_AGENT_DIR"] = str(target)
            for extra in ([], ["--skill", str(target / "skills/firecrawl-search/SKILL.md")]):
                result = subprocess.run(
                    ["pi", "--mode", "rpc", "--no-session", "--offline", *extra],
                    cwd=home, env=env, input='{"type":"get_commands","id":"probe"}\n',
                    capture_output=True, timeout=60, text=True, check=True,
                )
                replies = [json.loads(line) for line in result.stdout.splitlines()]
                reply = next(item for item in replies if item.get("id") == "probe")
                commands = [cmd["name"] for cmd in reply["data"]["commands"]]
                for name in ("main-workflow", "goal", "reload", "computer-use", "websearch", "subagents"):
                    self.assertEqual(commands.count(name), 1, name)
                expected = visible | ({"skill:firecrawl-search"} if extra else set())
                self.assertCountEqual([c for c in commands if c.startswith("skill:")], expected)


if __name__ == "__main__":
    unittest.main()
