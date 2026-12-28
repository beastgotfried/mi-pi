# Validate the Pi profile

Run these commands from the repository root with the [quick start prerequisites](README.md#quick-start):

```bash
bash -n install.sh
python3 config/validate.py
node --test config/pi/extensions/*/state.test.ts
python3 config/test_install.py
```

The validator checks local resources, archive declarations, role definitions, skill references and playbooks. The Node tests cover the checklist and goal state.

The install test downloads public dependencies into a temporary home. It verifies all 103 skill names and rejects a second installation over the existing profile. It starts Pi in offline RPC mode without a user prompt or provider credentials. It checks extension commands and explicit Firecrawl selection. Pi registers the main workflow as a command but does not advertise it in the model’s skill list.

These checks do not test paid model requests, desktop permissions, or third-party accounts. They do not prove which skill a model will select for an arbitrary request.

For changes to the extensions, use a hydrated development checkout and run:

```bash
npx tsc -p config/pi/tsconfig.json
npm run check
```

These last two checks require the monorepo dependencies. The installer does not.
