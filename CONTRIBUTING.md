# Contributing to Community Web

Community Web welcomes fixes, documentation, tests and new features through pull requests from forks. Use neutral, invented examples. Keep private data, credentials, local paths, unrelated applications and private tooling out of every commit, screenshot and build artifact.

## Set up a contribution

Use Node.js 24, Bun 1.3.14, Git and Python 3.10 or later. Fork the public repository and create a branch from `main`, such as `fix/keyboard-focus` or `feat/document-tabs`. Use a lowercase, hyphenated slug and a maximum branch length of 64 characters. Set your Git author and committer email to your GitHub noreply address.

Run from the repository root.

```sh
bun install --frozen-lockfile
bun run check
```

The full check installs dependencies for the individual packages. For a focused edit, run `bun run check` in the affected package after building its local dependencies. Keep lockfiles synchronized with their own manifests. To check a staged snapshot and title locally, optionally install the repository hooks with `python3 scripts/check_staged.py --install`. Existing hooks remain untouched.

## Design and API changes

- Review [architecture](docs/architecture.md) and the [consumer guidelines](UI.md). Keep implementation imports acyclic and use public exports across packages. Choose a narrow entry for specialized features.
- Prefix public components and types with `Iquji`, hooks with `useIquji` and constants with `IQUJI_`. Use semantic CSS variables, keyboard-accessible controls and localized labels. Preserve controlled, uncontrolled, disabled, focus and form behavior.
- Include a failing case for the previous behavior and a regression test for the fix. Add matching Chinese and English examples. Update the API snapshot and [migration guide](docs/migration.md) for public changes. Explain any breaking change, its replacement and the impact on consumers.
- Use dependencies with compatible licenses and preserve required notices. By contributing, you agree to license your work under the repository's [MIT license](LICENSE).

## Verify the change

Run the narrow checks for your change before the full suite. Use `bun run check:architecture`, `bun run check:api`, `bun run check:tokens`, `bun run check:privacy` and `bun run test:consumer` as applicable.

For UI changes, install the version-pinned browsers and run the browser checks.

```sh
bunx --no-install playwright install --with-deps chromium firefox webkit
bun run test:browser
bun run test:a11y
bun run test:visual
```

Check keyboard navigation, focus return, light and dark surfaces, reduced motion, narrow containers and long bilingual labels. Include relevant screenshots and a description of the visible differences in the pull request. Review image contents and metadata before sharing. Update individual screenshot baselines only after reviewing the diff and recording the reason. See the [quality guide](docs/quality.md).

Use `python3 -B .github/scripts/community_guard.py --worktree --locations` to inspect local findings. CI scans the candidate tree and incoming commits. Maintainers can separately audit retained history with `--history` and supply additional literal rules from an external file with `--terms-file` in a trusted environment. Never upload that file or include matching content in reports.

## Open a pull request

Use a descriptive Conventional Commits title for each commit and the pull request, up to 100 characters. For example, `fix(terminal): refresh dimensions after a pane reopens`. Supported types are `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore` and `revert`. Use a package directory as the scope or choose `web`, `docs`, `deps`, `ci`, `test` or `build`.

Target `main`. Describe the problem, the change, test results and any remaining limitations. Read-only checks run for external contributions. Maintainers review and merge changes. Leave package identities, versions and publication settings unchanged. Protected release branches, version changes, tags and npm publication are managed by maintainers. Contributors do not need publishing credentials, paid models or external design tools.

## Recover a failed release check

A merged release branch stays closed unless its latest merge into main failed the full push check. A maintainer can open one same-repository `fix/*` pull request from the unchanged release tip if the tag and release record are both absent. Only CI and contribution guidance may have changed on main since the failed merge. Keep package identities and versions intact. Merge the fix through the release branch, open a new release pull request to main and wait for the full check on the new merge before requesting the tag. Published tags are immutable.
