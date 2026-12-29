"""从本仓主线的完整检查恢复指定修订的站点或软件包。"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile
import zipfile

from release_branch import PACKAGES


def api(path):
    return json.loads(subprocess.check_output(["gh", "api", f"repos/{os.environ['GITHUB_REPOSITORY']}/{path}"]))


def successful_run(repository, revision, runs):
    if not re.fullmatch(r"[0-9a-f]{40}", revision):
        raise ValueError("Expected the exact main commit")
    matches = [run for run in runs if (
        run.get("head_sha") == revision and run.get("head_branch") == "main" and
        run.get("event") == "push" and run.get("path") == ".github/workflows/ci.yml" and
        (run.get("repository") or {}).get("full_name") == repository and
        (run.get("head_repository") or {}).get("full_name") == repository
    )]
    latest = max(matches, key=lambda run: run["id"], default={})
    if latest.get("status") != "completed" or latest.get("conclusion") != "success":
        raise ValueError("The exact main push has no successful full check")
    return latest


def select_artifact(run, kind, artifacts):
    name = f"web-{kind}-{run['head_sha']}-{run['run_attempt']}"
    matches = [item for item in artifacts if item["name"] == name and item["expired"] is False]
    if len(matches) != 1:
        raise ValueError("Missing or expired build. Re-run the original main CI or select rebuild on manual dispatch.")
    return matches[0]


def restore(archive, kind, digest):
    # 校验下载内容，且只允许恢复到该作业声明的输出目录。
    if digest != "sha256:" + hashlib.file_digest(archive, "sha256").hexdigest():
        raise ValueError("The artifact digest does not match the selected run")
    roots = {f"{name}/dist/" for name in PACKAGES if name != "preview"} if kind == "packages" else {"preview/doc_build/"}
    found = set()
    archive.seek(0)
    with zipfile.ZipFile(archive) as zip_file:
        for entry in zip_file.infolist():
            if entry.is_dir():
                continue
            name = entry.filename if kind == "packages" else "preview/doc_build/" + entry.filename
            root = next((prefix for prefix in roots if name.startswith(prefix)), None)
            if (not root or "\\" in name or any(part in ("", ".", "..") for part in name.split("/"))
                    or Path(name).resolve() != Path(name).absolute()):
                raise ValueError("Unexpected artifact path")
            found.add(root)
            destination = Path(name)
            destination.parent.mkdir(parents=True, exist_ok=True)
            with destination.open("xb") as output:
                output.write(zip_file.read(entry))
    if found != roots:
        raise ValueError("Incomplete build outputs")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("kind", choices=["site", "packages"])
    parser.add_argument("--verify-only", action="store_true")
    args = parser.parse_args()
    revision = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
    runs = api(f"actions/workflows/ci.yml/runs?branch=main&event=push&head_sha={revision}&per_page=100")
    run = successful_run(os.environ["GITHUB_REPOSITORY"], revision, runs["workflow_runs"])
    if args.verify_only:
        return
    items = api(f"actions/runs/{run['id']}/artifacts?per_page=100")
    artifact = select_artifact(run, args.kind, items["artifacts"])
    with tempfile.TemporaryFile("w+b") as archive:
        path = f"repos/{os.environ['GITHUB_REPOSITORY']}/actions/artifacts/{artifact['id']}/zip"
        subprocess.run(["gh", "api", path], stdout=archive, check=True)
        archive.seek(0)
        restore(archive, args.kind, artifact["digest"])


if __name__ == "__main__":
    main()
