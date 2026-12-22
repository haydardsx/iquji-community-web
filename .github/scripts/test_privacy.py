"""Public source policy and redaction checks using synthetic content only."""

import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import community_guard as policy
import check_maintainer


class PrivacyTests(unittest.TestCase):
    def test_source_and_package_paths(self):
        allowed = policy.Scan()
        for path in ("AGENTS.md", "CONTRIBUTING.md", "CHANGELOG.md",
                     "docs/tokens.md", "UI.md", "docs/visual-review.md"):
            allowed.path(path)
        allowed.path("dist/design/consumer.md", artifact=True, package=True)
        self.assertFalse(allowed.findings)
        for path, artifact in (("other/AGENTS.md", False), ("AGENTS.md", True),
                               ("docs/local.md", False), ("docs/UI.md", False), ("docs/tools.md", False), ("docs/consumer.md", True),
                               ("dist/design/consumer.md", False), ("other/CHANGELOG.md", False),
                               ("dist/design/unknown.md", True), ("docs/.env", False)):
            denied = policy.Scan()
            denied.path(path, artifact=artifact, package=artifact)
            self.assertTrue(denied.findings, path)

    def test_resources_belong_to_their_module(self):
        names = {"README.md", "README.zh-CN.md", "component/src/resources/icon.svg", "resources.ts"}
        allowed = policy.Scan()
        allowed.source_layout(names)
        allowed.source_layout(names | {"resources/legacy.json"}, historical=True)
        self.assertFalse(allowed.findings)
        for path in ("resources/fixture.json", "Resources/nested/example.ts"):
            denied = policy.Scan(locations=True)
            denied.source_layout(names | {path})
            self.assertEqual(denied.findings, {("root-resources", path, 0)})

    def test_supplemental_rules_are_external_and_redacted(self):
        with tempfile.TemporaryDirectory() as directory, patch.dict(os.environ, {"GITHUB_EVENT_NAME": "push"}):
            root = Path(directory) / "project"
            root.mkdir()
            path = root.parent / "synthetic.txt"
            path.write_text("SyntheticPhrase\n", encoding="utf8")
            scan = policy.Scan(True, policy.private_terms(root, path))
            scan.path("SyntheticPhrase.txt")
            scan.blob("example.ts", b"let a = 'syntheticphrase';")
            self.assertEqual(len(scan.findings), 2)
            self.assertNotIn("syntheticphrase", repr(scan.findings).lower())
            with self.assertRaises(ValueError):
                policy.private_terms(root.parent, path)
            for event in ("pull_request", "pull_request_target", "merge_group"):
                os.environ["GITHUB_EVENT_NAME"] = event
                with self.assertRaises(ValueError):
                    policy.private_terms(root, path)

    def test_public_and_protected_identities(self):
        public = b"42+guest@users.noreply.github.com"
        records = b"\x00".join([public, b"noreply@github.com", b""])
        with patch.object(check_maintainer.subprocess, "check_output", return_value=records):
            check_maintainer.check("a" * 40, "b" * 40, protected=False)
            with self.assertRaises(ValueError):
                check_maintainer.check("a" * 40, "b" * 40, protected=True)
