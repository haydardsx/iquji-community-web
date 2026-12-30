"""核对拉取请求的目标分支和发布提交的来源。"""
import argparse
import json
import os
import re
import subprocess
from pathlib import Path


VERSION = r"(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)\.(?:0|[1-9][0-9]*)"
PURPOSE = r"(?:feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)/[a-z0-9]+(?:-[a-z0-9]+)*"
PACKAGES = ("appearance", "component", "editor", "i18n", "icons", "motion", "network",
            "preview", "query", "terminal", "theme")


def release_version(branch):
    match = re.fullmatch("release/(" + VERSION + ")", branch)
    return match[1] if match else None


def development(branch):
    return len(branch) <= 64 and re.fullmatch(PURPOSE, branch) is not None


def verify_package_changes(base, head):
    """Allow dependencies to change in ordinary contributions, keeping package identities locked."""
    files = ["package.json", *(f"{directory}/package.json" for directory in PACKAGES)]
    merge_base = subprocess.check_output(["git", "merge-base", base, head]).decode().strip()
    changed = subprocess.check_output([
        "git", "diff", "--name-only", "-z", merge_base, head, "--", *files,
    ]).split(b"\0")
    for filename in filter(None, changed):
        path = filename.decode("utf-8")
        for_revision = []
        for sha in (merge_base, head):
            raw = subprocess.check_output(["git", "show", sha + ":" + path])
            manifest = json.loads(raw)
            for_revision.append([manifest.get(key) for key in ("name", "version", "private", "publishConfig")])
        if for_revision[0] != for_revision[1]:
            raise ValueError("Package identity and version changes require the release process.")


def api(path, pages=False):
    args = ["gh", "api"]
    if pages:
        args += ["--paginate", "--slurp"]
    data = json.loads(subprocess.check_output([*args, "repos/" + os.environ["GITHUB_REPOSITORY"] + "/" + path]))
    return [item for page in data for item in page] if pages else data


def merged_release(revision, version):
    if not re.fullmatch("[a-f0-9]{40}", revision) or not re.fullmatch(VERSION, version):
        raise ValueError("Invalid release revision or version.")
    repository = os.environ["GITHUB_REPOSITORY"]
    branch = "release/" + version
    pulls = api("commits/" + revision + "/pulls?per_page=100", pages=True)
    matches = [pr for pr in pulls if pr.get("merged_at") and pr["merge_commit_sha"] == revision
               and pr["base"]["repo"]["full_name"] == repository and pr["base"]["ref"] == "main"
               and (pr["head"].get("repo") or {}).get("full_name") == repository and pr["head"]["ref"] == branch]
    if not matches:
        return False
    tip = api("git/ref/heads/" + branch)["object"]
    return len(matches) == 1 and tip["type"] == "commit" and tip["sha"] == matches[0]["head"]["sha"]


def latest_main_run(repository, revision, runs):
    """发布与恢复都只认同仓、同一主线提交的完整检查。"""
    if not re.fullmatch(r"[0-9a-f]{40}", revision):
        raise ValueError("Expected the exact main commit")
    matches = [run for run in runs if (
        run.get("head_sha") == revision and run.get("head_branch") == "main" and
        run.get("event") == "push" and run.get("path") == ".github/workflows/ci.yml" and
        (run.get("repository") or {}).get("full_name") == repository and
        (run.get("head_repository") or {}).get("full_name") == repository
    )]
    return max(matches, key=lambda run: run["id"], default={})


def verify_recovery(repository, base, head, merged):
    """每次失败仅允许从未变动的版本分支发起一次修复。"""
    previous = max(merged, key=lambda pr: (pr["merged_at"], pr.get("number", 0)))
    revision = previous.get("merge_commit_sha", "")
    if (not head["ref"].startswith("fix/") or previous["head"]["sha"] != base["sha"]
            or previous["base"]["ref"] != "main" or previous["base"]["repo"]["full_name"] != repository
            or not re.fullmatch("[a-f0-9]{40}", revision)):
        raise ValueError("The release branch is already merged.")
    tag = "v" + release_version(base["ref"])
    if any(ref["ref"] == "refs/tags/" + tag for ref in api("git/matching-refs/tags/" + tag)):
        raise ValueError("Tagged releases cannot be reopened.")
    if any(item["tag_name"] == tag for item in api("releases?per_page=100", pages=True)):
        raise ValueError("A release record already exists.")
    runs = api(f"actions/workflows/ci.yml/runs?branch=main&event=push&head_sha={revision}&per_page=100")
    latest = latest_main_run(repository, revision, runs["workflow_runs"])
    if latest.get("status") != "completed" or latest.get("conclusion") != "failure":
        raise ValueError("Recovery requires a failed full check on the exact main merge.")
    # 拒绝脱离原版本的修复以及主线上已有其他产品改动的旧版本。
    subprocess.run(["git", "merge-base", "--is-ancestor", base["sha"], head["sha"]], check=True)
    subprocess.run(["git", "merge-base", "--is-ancestor", revision, "origin/main"], check=True)
    subprocess.run(["git", "diff", "--quiet", revision, "origin/main", "--", ".",
                    ":(exclude).github", ":(exclude)CONTRIBUTING.md"], check=True)
    verify_package_changes(base["sha"], head["sha"])
    check_version(tag[1:])


def validate_pull(pull, repository):
    head, base = pull["head"], pull["base"]
    source = (head.get("repo") or {}).get("full_name")
    if not source or base["repo"]["full_name"] != repository:
        raise ValueError("Invalid pull request repository.")
    protected = release_version(base["ref"]) or release_version(head["ref"])
    if protected and (source != repository or pull.get("author_association") not in {"OWNER", "MEMBER", "COLLABORATOR"}):
        raise ValueError("Release changes require a maintainer branch.")
    if not all(re.fullmatch("[a-f0-9]{40}", ref["sha"]) for ref in (base, head)):
        raise ValueError("Invalid pull request revision.")
    version = release_version(head["ref"])
    if version and base["ref"] == "main":
        check_version(version)
        return
    if not development(head["ref"]):
        raise ValueError("Use a development branch or a versioned release branch.")
    if release_version(base["ref"]):
        owner = repository.split("/")[0]
        pulls = api("pulls?state=closed&base=main&head=" + owner + ":" + base["ref"] + "&per_page=100", pages=True)
        merged = [pr for pr in pulls if pr.get("merged_at")
                  and (pr["head"].get("repo") or {}).get("full_name") == repository
                  and pr["head"]["ref"] == base["ref"]]
        if merged:
            verify_recovery(repository, base, head, merged)
        return
    if base["ref"] != "main":
        raise ValueError("Contributions must target main.")
    verify_package_changes(base["sha"], head["sha"])


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("operation", choices=["pull", "verify"])
    parser.add_argument("tag", nargs="?")
    parser.add_argument("revision", nargs="?")
    args = parser.parse_args()
    if args.operation == "pull":
        pull = json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_bytes())["pull_request"]
        validate_pull(pull, os.environ["GITHUB_REPOSITORY"])
    elif not args.tag or not args.tag.startswith("v") or not merged_release(args.revision or "", args.tag[1:]):
        raise SystemExit("The tag requires the exact merge of the matching release branch.")


def check_version(version):
    names = json.loads(subprocess.check_output(["node", "--input-type=module", "-e",
        'import {packages} from "./scripts/package.mjs"; console.log(JSON.stringify(packages))']))
    suffixes = {"appearance": "theme-appearance"}
    for name in names:
        package = json.loads((Path(name) / "package.json").read_bytes())
        if package.get("private") or package["version"] != version or package["name"] != "@iquji-community/web-" + suffixes.get(name, name):
            raise ValueError("Web package identities and versions must match the release branch.")


if __name__ == "__main__":
    main()
