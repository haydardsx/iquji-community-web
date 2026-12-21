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
                self.assertNotIn("if", steps[index])
                self.assertNotIn("continue-on-error", steps[index])
                self.assertNotIn("continue-on-error", gate)
                if publish:
                    self.assertEqual(jobs[publish]["needs"], check)
                    self.assertEqual(jobs[publish]["permissions"]["id-token"], "write")
                    uploads = [i for i, step in enumerate(steps) if step.get("uses", "").startswith("actions/upload-")]
                    self.assertTrue(uploads and min(uploads) > index)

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
