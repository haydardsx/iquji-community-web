"""覆盖发布分支、维护改动和标签来源。"""
import copy
import os
import unittest
from unittest.mock import patch

import release_branch as policy


REPO = "example/project"
HEAD = "a" * 40
BASE = "b" * 40


def pull(source, target):
    return {"author_association": "OWNER", "head": {"ref": source, "sha": HEAD, "repo": {"full_name": REPO}},
            "base": {"ref": target, "sha": BASE, "repo": {"full_name": REPO}}}


class ReleasePolicyTests(unittest.TestCase):
    def test_stable_branch_names(self):
        self.assertEqual(policy.release_version("release/0.2.0"), "0.2.0")
        for invalid in ("release/0.02.0", "release/v1.2.3", "release/1.2", "release/1.2.3-rc1", "main"):
            self.assertIsNone(policy.release_version(invalid))

    def test_version_and_same_repository(self):
        change = pull("release/1.2.3", "main")
        with patch.object(policy, "check_version") as check:
            policy.validate_pull(change, REPO)
            check.assert_called_once_with("1.2.3")
        change["head"]["repo"]["full_name"] = "example/fork"
        with self.assertRaises(ValueError):
            policy.validate_pull(change, REPO)

    def test_fork_contribution_allowed_on_main_only(self):
        change = pull("feat/navigation", "main")
        change["head"]["repo"]["full_name"] = "example/fork"
        change["author_association"] = "NONE"
        with patch.object(policy, "verify_package_changes") as verify:
            policy.validate_pull(change, REPO)
            verify.assert_called_once_with(BASE, HEAD)
        change["base"]["ref"] = "release/1.0.0"
        with self.assertRaises(ValueError):
            policy.validate_pull(change, REPO)

    def test_non_maintainer_release_rejected(self):
        change = pull("release/1.2.3", "main")
        change["author_association"] = "CONTRIBUTOR"
        with self.assertRaises(ValueError):
            policy.validate_pull(change, REPO)

    def test_package_versions_protected(self):
        manifest = b'{"name":"example","version":"1.0.0"}'
        for candidate, allowed in [
            (b'{"name":"example","version":"1.0.0","dependencies":{}}', True),
            (b'{"name":"example","version":"1.1.0"}', False),
            (b'{"name":"other","version":"1.0.0"}', False),
            (b'{"name":"example","version":"1.0.0","private":true}', False),
        ]:
            with self.subTest(candidate=candidate), patch.object(policy.subprocess, "check_output",
                    side_effect=[BASE.encode(), b"component/package.json\0", manifest, candidate]):
                if allowed:
                    policy.verify_package_changes(BASE, HEAD)
                else:
                    with self.assertRaises(ValueError):
                        policy.verify_package_changes(BASE, HEAD)

    def test_archived_branch_rejects_integrations(self):
        integration = pull("fix/panel", "release/1.2.3")
        with patch.object(policy, "api", return_value=[]):
            policy.validate_pull(integration, REPO)
        merged = dict(pull("release/1.2.3", "main"), merged_at="date")
        with patch.object(policy, "api", return_value=[merged]), self.assertRaises(ValueError):
            policy.validate_pull(integration, REPO)

    def test_recover_only_failed_untagged_exact_release(self):
        fix = pull("fix/preview", "release/1.2.3")
        previous = dict(pull("release/1.2.3", "main"), merged_at="2026-01-01", merge_commit_sha="c" * 40)
        previous["head"]["sha"] = BASE
        failed = {"id": 1, "event": "push", "path": ".github/workflows/ci.yml", "head_branch": "main",
                  "head_sha": previous["merge_commit_sha"], "status": "completed", "conclusion": "failure",
                  "head_repository": {"full_name": REPO}, "repository": {"full_name": REPO}}

        def validate(request=fix, pulls=(previous,), tags=(), releases=(), runs=(failed,)):
            with patch.object(policy, "api", side_effect=[pulls, tags, releases, {"workflow_runs": runs}]):
                policy.validate_pull(request, REPO)

        with patch.object(policy.subprocess, "run") as ancestry, patch.object(policy, "verify_package_changes") as packages, \
                patch.object(policy, "check_version") as version:
            validate(tags=[{"ref": "refs/tags/v1.2.30"}])
            packages.assert_called_once_with(BASE, HEAD)
            version.assert_called_once_with("1.2.3")
            ancestry.assert_any_call(["git", "merge-base", "--is-ancestor", BASE, HEAD], check=True)
            ancestry.assert_any_call(["git", "merge-base", "--is-ancestor", "c" * 40, "origin/main"], check=True)
            newer = dict(pull("release/1.2.3", "main"), merged_at="2026-01-02", merge_commit_sha=HEAD)
            for case in ({"request": pull("feat/preview", "release/1.2.3")}, {"pulls": [newer, previous]},
                         {"tags": [{"ref": "refs/tags/v1.2.3"}]}, {"releases": [{"tag_name": "v1.2.3"}]},
                         {"runs": []}, {"runs": [failed, dict(failed, id=2, conclusion="success")]}):
                with self.subTest(case=case), self.assertRaises(ValueError):
                    validate(**case)
            for change in ({"event": "pull_request"}, {"head_branch": "other"}, {"head_sha": HEAD},
                           {"path": ".github/workflows/pages.yml"}, {"head_repository": {"full_name": "fork/web"}},
                           {"status": "in_progress"}, {"conclusion": "cancelled"}, {"conclusion": "success"}):
                with self.subTest(change=change), self.assertRaises(ValueError):
                    validate(runs=[{**failed, **change}])
            ancestry.side_effect = policy.subprocess.CalledProcessError(1, "git")
            with self.assertRaises(policy.subprocess.CalledProcessError):
                validate()

    def test_tag_requires_actual_merge_and_original_branch_tip(self):
        merged = dict(pull("release/1.2.3", "main"), merged_at="date", merge_commit_sha=BASE)
        tip = {"object": {"type": "commit", "sha": HEAD}}
        with patch.dict(os.environ, {"GITHUB_REPOSITORY": REPO}):
            with patch.object(policy, "api", side_effect=[[merged], tip]):
                self.assertTrue(policy.merged_release(BASE, "1.2.3"))
            for field, value in (("merge_commit_sha", HEAD), ("merged_at", None)):
                with patch.object(policy, "api", return_value=[dict(merged, **{field: value})]):
                    self.assertFalse(policy.merged_release(BASE, "1.2.3"))
            for side, key, value in (("base", "ref", "trunk"), ("head", "ref", "release/0.1.0"),
                                      ("head", "repo", None), ("base", "repo", {"full_name": "example/fork"})):
                other = copy.deepcopy(merged)
                other[side][key] = value
                with patch.object(policy, "api", return_value=[other]):
                    self.assertFalse(policy.merged_release(BASE, "1.2.3"))
            with patch.object(policy, "api", side_effect=[[merged], {"object": {"type": "commit", "sha": BASE}}]):
                self.assertFalse(policy.merged_release(BASE, "1.2.3"))
