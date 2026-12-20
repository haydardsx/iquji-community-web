"""模拟 Git 的只读结果和隔离检出过程，测试不创建仓库或写入 Git 对象。"""

import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, call, patch


sys.path.insert(0, str(Path(__file__).resolve().parent))
import check_staged as staged
import check_subjects as subjects


HEAD = "1" * 40
TREE = "2" * 40
COMMIT = "3" * 40
BRANCH = "test/staged-checks"
SNAPSHOT = Path("snapshot")


class StagedCheckTests(unittest.TestCase):
    def setUp(self):
        self.git = self.start(patch.object(staged, "git"))
        self.run = self.start(patch.object(subprocess, "run"))
        self.output = self.start(patch.object(subprocess, "check_output"))

    def start(self, patcher):
        self.addCleanup(patcher.stop)
        return patcher.start()

    def prepare_snapshot(self, *, tree=TREE, head=HEAD, branch=BRANCH):
        directory = self.start(patch.object(staged.tempfile, "TemporaryDirectory"))
        directory.return_value.__enter__.return_value = str(SNAPSHOT)
        self.start(patch.dict(os.environ, {
            "GIT_INDEX_FILE": "selected-index", "GIT_DIR": "active-repo", "PATH": "tools",
        }, clear=True))

        self.git.side_effect = [
            BRANCH, HEAD, TREE, "GIT_INDEX_FILE\nGIT_DIR",
            "", "", "", COMMIT, "",
            tree, head, branch,
        ]

    def test_isolates_staged_snapshot_and_uses_alternate_index_only_for_source(self):
        self.prepare_snapshot()
        staged.check_staged()
        clean = {"PATH": "tools"}
        identity = dict(clean, GIT_AUTHOR_NAME="IQuji Community", GIT_AUTHOR_EMAIL="community@iqu.lol",
                        GIT_COMMITTER_NAME="IQuji Community", GIT_COMMITTER_EMAIL="community@iqu.lol")
        self.assertEqual(self.git.call_args_list, [
            call("symbolic-ref", "--short", "HEAD"),
            call("rev-parse", "HEAD"),
            call("write-tree"),
            call("rev-parse", "--local-env-vars"),
            call("clone", "--quiet", "--shared", "--no-checkout", "--template=", "--",
                 str(staged.ROOT), str(SNAPSHOT), env=clean),
            call("read-tree", TREE, cwd=SNAPSHOT, env=clean),
            call("checkout-index", "--all", "--force", cwd=SNAPSHOT, env=clean),
            call("-c", "commit.gpgsign=false", "commit-tree", TREE, "-p", HEAD,
                 "-m", "ci(ci): check staged snapshot", cwd=SNAPSHOT, env=identity),
            call("update-ref", "HEAD", COMMIT, cwd=SNAPSHOT, env=clean),
            call("write-tree"),
            call("rev-parse", "HEAD"),
            call("symbolic-ref", "--short", "HEAD"),
        ])
        self.assertEqual(self.run.call_args_list, [
            call([sys.executable, ".github/scripts/community_guard.py", "--repo", ".",
                  "--tree", "HEAD", "--since", HEAD], cwd=SNAPSHOT, env=clean, check=True),
            call(["git", "diff", "--check", HEAD, "HEAD"], cwd=SNAPSHOT, env=clean, check=True),
            call(["bun", "run", "check"], cwd=SNAPSHOT, env=clean, check=True),
        ])
        self.assertEqual(os.environ["GIT_INDEX_FILE"], "selected-index")

    def test_quick_preflight_uses_the_guard_without_a_build(self):
        self.prepare_snapshot()
        staged.check_staged(quick=True)
        self.assertEqual([entry.args[0] for entry in self.run.call_args_list], [
            [sys.executable, ".github/scripts/community_guard.py", "--repo", ".", "--tree", "HEAD", "--since", HEAD],
            ["git", "diff", "--check", HEAD, "HEAD"],
        ])

    def test_failed_guard_stops_before_dependency_install(self):
        self.prepare_snapshot()
        self.run.side_effect = subprocess.CalledProcessError(1, "guard")
        with self.assertRaises(subprocess.CalledProcessError):
            staged.check_staged()
        self.run.assert_called_once()
        self.assertEqual(self.run.call_args.kwargs["cwd"], SNAPSHOT)
        self.assertEqual(self.git.call_args.args, ("update-ref", "HEAD", COMMIT))
        self.assertEqual(self.git.call_args.kwargs["cwd"], SNAPSHOT)

    def test_rejects_changed_branch_head_or_tree_during_validation(self):
        for change in ({"branch": "test/changed"}, {"head": COMMIT}, {"tree": HEAD}):
            with self.subTest(change=change):
                self.prepare_snapshot(**change)
                with self.assertRaisesRegex(ValueError, "检查期间变化"):
                    staged.check_staged()

    def check_message(self, title, author="community@iqu.lol", committer="community@iqu.lol"):
        path = Mock(spec=Path)
        path.read_text.return_value = title + "\n# comment\n"
        self.output.side_effect = [
            title + "\n",
            f"Example <{author}> 1234567890 +0000\n",
            f"Example <{committer}> 1234567890 +0000\n",
        ]
        subjects.check_message(path)

    def test_commit_message_checks_author_committer_and_title(self):
        for role in ("author", "committer"):
            with self.subTest(role=role), self.assertRaisesRegex(SystemExit, "maintenance identity"):
                self.check_message("test(test): verify identity", **{role: "person@example.invalid"})
        with self.assertRaisesRegex(SystemExit, "Conventional Commits"):
            self.check_message("fix(ci): fix")

    def test_noreply_contributor_identity_and_scopes(self):
        for title in ("fix(terminal): refresh hidden surface", "test(appearance): verify scoped theme"):
            self.output.reset_mock()
            self.check_message(title, author="123+contributor@users.noreply.github.com")
            self.assertEqual(self.output.call_args_list, [
                call(["git", "stripspace", "--strip-comments"], input=title + "\n# comment\n", text=True),
                call(["git", "var", "GIT_AUTHOR_IDENT"], text=True),
                call(["git", "var", "GIT_COMMITTER_IDENT"], text=True),
            ])

    def test_pull_request_checks_its_branch_and_each_commit_title(self):
        pull = {"base": {"ref": "main", "sha": HEAD}, "head": {"ref": BRANCH, "sha": COMMIT},
                "title": "test(test): verify the pull request"}
        event = {"pull_request": pull}
        self.output.return_value = b"test(test): verify fixture\0"
        subjects.check_event("pull_request", event, HEAD)
        self.output.assert_called_once_with(["git", "log", "--no-merges", "-z", "--format=%s",
                                             HEAD + ".." + COMMIT, "--"])
        self.output.return_value += b"fix(ci): fix\0"
        with self.assertRaisesRegex(SystemExit, "Conventional Commits"):
            subjects.check_event("pull_request", event, HEAD)
        for branch in ("reviewed/abcdef", "feat/uppercase-Slug", "test/" + "s" * 60):
            pull["head"]["ref"] = branch
            with self.subTest(branch=branch), self.assertRaisesRegex(SystemExit, "Use a branch"):
                subjects.check_event("pull_request", event, HEAD)

    def test_installer_preserves_an_existing_hook(self):
        with tempfile.TemporaryDirectory() as temp, patch.object(staged, "ROOT", Path(temp)):
            self.git.side_effect = ["pre-commit", "commit-msg"]
            self.run.return_value.returncode = 1
            hook = Path(temp) / "pre-commit"
            hook.write_text("#!/bin/sh\nexit 0\n")
            with self.assertRaisesRegex(ValueError, "已有 pre-commit"):
                staged.install()
            self.assertEqual(hook.read_text(), "#!/bin/sh\nexit 0\n")
            self.assertFalse((Path(temp) / "commit-msg").exists())


if __name__ == "__main__":
    unittest.main()
