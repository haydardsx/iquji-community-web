"""发布和站点只使用同仓精确提交、同次验收的制品。"""
import contextlib
import hashlib
import io
from pathlib import Path
import tempfile
import unittest
import zipfile

from main_build import PACKAGES, restore, select_artifact, successful_run

REPOSITORY = "example/web"
SHA = "a" * 40
RUN = {
    "id": 42, "head_sha": SHA, "head_branch": "main", "run_attempt": 2,
    "event": "push", "status": "completed", "conclusion": "success",
    "path": ".github/workflows/ci.yml", "repository": {"full_name": REPOSITORY},
    "head_repository": {"full_name": REPOSITORY},
}


def archive(paths):
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, "w") as files:
        for name in paths:
            files.writestr(name, "example")
    buffer.seek(0)
    return buffer, "sha256:" + hashlib.sha256(buffer.getvalue()).hexdigest()


class MainBuildTests(unittest.TestCase):
    def test_absent_stale_wrong_or_failed_checks_block_publication(self):
        self.assertEqual(successful_run(REPOSITORY, SHA, [RUN]), RUN)
        with self.assertRaises(ValueError):
            successful_run(REPOSITORY, SHA, [])
        for change in ({"head_branch": "release/1.2.3"}, {"event": "pull_request"}, {"status": "queued"},
                       {"head_sha": "b" * 40}, {"conclusion": "failure"}, {"path": ".github/workflows/pages.yml"},
                       {"head_repository": {"full_name": "example/fork"}}):
            with self.subTest(change=change), self.assertRaises(ValueError):
                successful_run(REPOSITORY, SHA, [{**RUN, **change}])
        with self.assertRaises(ValueError):
            successful_run(REPOSITORY, SHA, [RUN, {**RUN, "id": 43, "conclusion": "failure"}])

    def test_require_unexpired_output_of_the_same_attempt(self):
        item = {"name": f"web-site-{SHA}-2", "expired": False}
        self.assertEqual(select_artifact(RUN, "site", [item]), item)
        for files in ([], [item, item], [{**item, "expired": True}], [{**item, "name": f"web-site-{SHA}-1"}]):
            with self.assertRaises(ValueError):
                select_artifact(RUN, "site", files)
        with self.assertRaises(ValueError):
            select_artifact(RUN, "packages", [item])

    def test_output_digest_package_coverage_and_destination(self):
        with tempfile.TemporaryDirectory() as directory, contextlib.chdir(directory):
            site, digest = archive(["index.html"])
            with self.assertRaises(ValueError):
                restore(site, "site", "sha256:invalid")
            site.seek(0)
            restore(site, "site", digest)
            self.assertEqual(Path("preview/doc_build/index.html").read_text(), "example")
            for paths in ([".github/workflows/pages.yml"], ["icons/dist/../../config"], ["icons/dist/only.js"]):
                contents, digest = archive(paths)
                with self.assertRaises(ValueError):
                    restore(contents, "packages", digest)
            contents, digest = archive(f"{name}/dist/index.js" for name in PACKAGES if name != "preview")
            restore(contents, "packages", digest)
            self.assertEqual(Path("icons/dist/index.js").read_text(), "example")
