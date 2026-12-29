"""Check the effective permissions and prerequisites of each publication path offline."""

import json
from pathlib import Path
import subprocess
import unittest


ROOT = Path(__file__).resolve().parents[2]


def workflow(name):
    # Use the pinned runtime's YAML parser. No access to the Actions service is required.
    path = ROOT / ".github" / "workflows" / f"{name}.yml"
    return json.loads(subprocess.check_output([
        "bun", "-e", "console.log(JSON.stringify(Bun.YAML.parse(await Bun.stdin.text())))"
    ], input=path.read_bytes(), cwd=ROOT))


class WorkflowTests(unittest.TestCase):
    def test_all_publication_paths_require_the_same_checks(self):
        scripts = json.loads((ROOT / "package.json").read_text())["scripts"]
        self.assertEqual(scripts["check:release"].split(" && "), [
            "bun run check", "bun run test:browser", "bun run test:matrix",
            "bun run test:a11y", "bun run test:visual",
        ])
        self.assertEqual(scripts["test:matrix"], "playwright test --project chromium --grep @matrix")
        self.assertIn("test:consumer", (ROOT / "scripts/check.mjs").read_text())
        for name, check, publish in (
            ("ci", "check", None), ("pages", "build", "deploy"), ("release", "verify-tag", "publish"),
        ):
            with self.subTest(workflow=name):
                jobs = workflow(name)["jobs"]
                gate = jobs[check]
                steps = gate["steps"]
                commands = [step.get("run") for step in steps]
                index = commands.index("bun run check:release")
                self.assertEqual(steps[index]["env"]["IQUJI_PLAYWRIGHT_INSTALL"], "all")
                self.assertNotIn("bun install --frozen-lockfile", commands)
                self.assertFalse(any("unittest discover" in (cmd or "") for cmd in commands))
                self.assertNotIn("continue-on-error", steps[index])
                self.assertNotIn("continue-on-error", gate)
                if name == "ci":
                    quick = commands.index("bun run check:quick")
                    self.assertEqual(steps[quick]["if"],
                                     "github.event_name == 'pull_request' || github.event_name == 'merge_group'")
                    self.assertEqual(steps[index]["if"],
                                     "github.event_name != 'pull_request' && github.event_name != 'merge_group'")
                    uploads = [step for step in steps[index+1:] if step.get("uses", "").startswith("actions/upload-")]
                    self.assertEqual(len(uploads), 2)
                    for step in uploads:
                        self.assertIn("github.ref_protected", step["if"])
                        self.assertIn("github.sha", step["with"]["name"])
                        self.assertIn("github.run_attempt", step["with"]["name"])
                if publish:
                    self.assertEqual(steps[index]["if"], "inputs.rebuild")
                    restore = next(step for step in steps[:index] if "main_build.py" in step.get("run", ""))
                    self.assertNotIn("if", restore)
                    self.assertNotIn("continue-on-error", restore)
                    self.assertIn("--verify-only", restore["run"])
                    self.assertIn("site" if name == "pages" else "packages", restore["run"])
                    self.assertEqual(jobs[publish]["needs"], check)
                    self.assertEqual(jobs[publish]["permissions"]["id-token"], "write")
                    uploads = [i for i, step in enumerate(steps) if step.get("uses", "").startswith("actions/upload-")]
                    self.assertTrue(uploads and min(uploads) > index)

    def test_pages_only_accepts_the_current_main_push(self):
        pages = workflow("pages")
        self.assertEqual(pages["on"]["workflow_run"]["workflows"], ["Community Web CI"])
        self.assertEqual(pages["on"]["workflow_run"]["branches"], ["main"])
        self.assertNotIn("concurrency", pages)
        self.assertFalse(pages["jobs"]["deploy"]["concurrency"]["cancel-in-progress"])
        self.assertIn("git/ref/heads/main", pages["jobs"]["deploy"]["steps"][0]["run"])
        self.assertEqual(pages["jobs"]["deploy"]["permissions"]["contents"], "read")
        for step in pages["jobs"]["build"]["steps"]:
            if "setup-" in step.get("uses", ""):
                self.assertEqual(step["if"], "inputs.rebuild")
        condition = pages["jobs"]["build"]["if"]
        for fact in ("workflow_run.event == 'push'", "workflow_run.conclusion == 'success'",
                     "workflow_run.head_sha == github.sha", "head_repository.full_name == github.repository"):
            self.assertIn(fact, condition)
        self.assertIn("main_build.py packages --verify-only",
                      workflow("tag-main")["jobs"]["preflight"]["steps"][-1]["run"])

    def test_source_pr_keeps_architecture_checks_without_browsers(self):
        source = (ROOT / "scripts/check.mjs").read_text()
        self.assertIn("if (!quick && install)", source)
        architecture = source.index('run("bun", "run", "check:architecture")')
        all_packages = source.index("packages.every((name) => directories.includes(name))")
        stop = source.index("if (quick) {")
        self.assertLess(architecture, all_packages)
        self.assertLess(all_packages, source.index('run("bun", "run", "check:api")'))
        self.assertLess(source.index('run("bun", "run", "check:api")'), stop)
        self.assertLess(stop, source.index('run("bun", "run", "test:consumer")'))

    def test_check_owns_the_root_install_and_browser_setup(self):
        source = (ROOT / "scripts/check.mjs").read_text()
        install = 'run("bun", "install", "--frozen-lockfile")'
        self.assertEqual(source.count(install), 1)
        self.assertIn('install === "all" ? ["chromium", "firefox", "webkit"] : ["chromium"]', source)
        browser = 'run("bunx", "--no-install", "playwright", "install", "--with-deps", ...browsers)'
        self.assertLess(source.index(install), source.index(browser))
        self.assertLess(source.index(browser), source.index('run("bun", "run", "test:consumer")'))
        self.assertEqual(source.count('"unittest"'), 2)
        verification = workflow("release")["jobs"]["verify-registry"]["steps"][-1]["run"]
        self.assertIn("IQUJI_PLAYWRIGHT_INSTALL=chromium bun run check", verification)
        self.assertNotIn("bun install", verification)

    def test_fork_ci_is_read_only(self):
        ci = workflow("ci")
        self.assertIn("main", ci["on"]["pull_request"]["branches"])
        self.assertNotIn("pull_request_target", ci["on"])
        self.assertNotIn("secrets.", json.dumps(ci))
        self.assertNotIn("--terms-file", json.dumps(ci))
        for job in ci["jobs"].values():
            self.assertEqual(set(job.get("permissions", ci["permissions"]).values()), {"read"})
            self.assertNotIn("environment", job)
            for step in job["steps"]:
                if step.get("uses", "").startswith("actions/checkout@"):
                    self.assertFalse(step["with"]["persist-credentials"])
