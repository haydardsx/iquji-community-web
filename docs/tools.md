# Optional design tools

Start with the consumer guide listed in the installed package’s `design.json`. Identify the user’s task and choose a page pattern before deciding whether you need design suggestions. You can complete the review with a browser and the project’s own checks.

## Choose a tool for the task

| Task | Optional tool | A question to ask |
| --- | --- | --- |
| Plan a page | [Taste](https://github.com/Leonxlnx/taste-skill) | Where should the document title, filters and main action go for easy scanning? |
| Review an existing page | [Impeccable](https://github.com/pbakaus/impeccable) `critique` | Can the reader identify the selected document and the next action? |
| Check accessibility and layout | `audit` | Can keyboard users open a collapsed pane on a narrow screen? |
| Refine typography | `polish` | Does the toolbar still align with the content when English or Chinese titles wrap? |

Check suggestions against mandatory accessibility and API requirements first. Then consider application needs, brand rules and Community Web defaults, in that order. Repeat the task in a browser after editing. Check narrow screens, keyboard focus and light and dark themes.

## Install for your user account

Builds and CI run independently of these tools. Each command below changes your user environment. Choose the one you need and check its release, runtime requirements and installation scope before running it. Use Node.js 24 and Chromium for browser checks.

```sh
npx skills add Leonxlnx/taste-skill --skill design-taste-frontend -g --agent codex
npx impeccable@4.13.16 install --providers=codex --scope=global --no-hooks
```

After installation, check that `design-taste-frontend` or `impeccable` appears in the user-level skills list. Keep third-party files, local paths and automatic hooks outside the repository.

## Update or remove a tool

- Use `list` in the [Skills CLI](https://github.com/vercel-labs/skills) to view installed skills. Manage Taste with `update` or `remove`.
- Review the [CLI contract](https://github.com/pbakaus/impeccable/blob/main/docs/CLI-CONTRACT.md) before running Impeccable’s `check` or `update`. When removing it, clean up only that installation’s skill and dedicated resources. Preserve other configuration.
