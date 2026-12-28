# mi-pi: portable Pi profile

Use this profile with the **published Pi CLI**. You do not need to build this fork. The configuration lives on the `config/super-setup` branch, not `main`.

**Review [AGENTS.md](AGENTS.md) before use.** This profile directs agents to commit and push completed work to writable remotes. It also permits bounded delegation. Edit those rules before your first task if you prefer manual approval. Pi runs extensions with your user permissions. A separate profile is not a sandbox.

## Quick start

Use macOS or Linux with Python 3.10+ and npm; the script installs the pinned Pi CLI when needed. Installation requires access to GitHub and the public npm registry.

One-shot install from the configuration branch:

```bash
curl -fsSL https://raw.githubusercontent.com/beastgotfried/mi-pi/config/super-setup/install.sh | bash
```

Or clone the branch and use the same script locally:

```bash
git clone --depth 1 --branch config/super-setup https://github.com/beastgotfried/mi-pi.git
cd mi-pi
bash install.sh
```

The script runs the validator, installs the pinned Pi version when `pi` is missing, downloads all skill archives, installs the npm packages, and creates `~/.pi/mi-pi`. It refuses to overwrite an existing directory. It does not modify `~/.pi/agent` or `~/.agents/skills`. Pass `--dir PATH`, `--original-models`, or `--skip-pi-install` when needed.

Start Pi from your own project directory:

```bash
PI_CODING_AGENT_DIR="$HOME/.pi/mi-pi" pi
```

1. Use `/login` to connect your own provider if necessary.
2. Select an available model with `/model`.
3. Check `/main-workflow status` and `/goal status`.
4. Ask Pi to inspect a project without edits.

Use the same environment variable on each launch. To return to your original profile, run `pi` without it. To use this as a first installation instead, specify `--dir "$HOME/.pi/agent"` **only if that directory does not exist**.

## Contents

- **103 skills**: 40 in [skills](skills/), 61 from [six verified archives](../skills.lock.json), and 2 from `pi-subagents`. The installer includes reference files. It does not copy your project data.
- **32 Firecrawl skills** stay out of automatic discovery. [web-on-demand](skills/web-on-demand/SKILL.md) routes requests to individual files. The main workflow also stays out of the list because its extension selects it directly.
- **Six agents**: one writer, one scout, three reviewers and a web researcher.
- **Three local extensions**: workflow checklists, [persistent goals](extensions/goal/README.md) and RPC reload.
- **Three npm packages**: computer use, subagents and web access. The installer pins direct versions and disables npm install scripts. npm resolves transitive dependencies at installation.
- **Themes**: dark by default, with the optional `cat` theme.

To enable one Firecrawl command for a single launch:

```bash
PI_CODING_AGENT_DIR="$HOME/.pi/mi-pi" pi --skill "$HOME/.pi/mi-pi/skills/firecrawl-search/SKILL.md"
```

Use `/skill:firecrawl-search` in that session. Firecrawl needs its CLI and your account for live requests. Other service skills also need their own tools or accounts. Framer setup creates project context in your own shared skills directory. Desktop automation needs a graphical session and platform permissions. Use `/computer-use` to inspect its setup.

## Models and private configuration

The default install omits the original model IDs. Choose your own chat model. Agents inherit that model unless you set overrides. The [settings fragment](settings.fragment.json) records the original model choices and effort levels.

Use `python3 config/install.py --original-models --dir "$HOME/.pi/mi-pi-original"` only if you already have the required provider integrations. Set `PI_CODING_AGENT_DIR` to that directory at launch. This option selects the original models. It does not provide access to them.

The installer does not copy provider adapters, credentials, authorization links, MCP connections, trust decisions, sessions or caches. Configure private services only in your local profile. Do not copy the installed profile back into Git.

## Updates

Pull the branch with `git pull --ff-only`. Install into a new directory with `python3 config/install.py --dir "$HOME/.pi/mi-pi-next"`. Select that directory at launch. Keep the old profile until you verify the new one. Use `/reload` for resource edits inside a profile.

See [validation](VALIDATION.md) and [provenance](PROVENANCE.md). The package manifest alone does not install the full profile.
