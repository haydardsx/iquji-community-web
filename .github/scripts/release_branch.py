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
        # 已合入主线的版本分支只用于追溯。
        owner = repository.split("/")[0]
        pulls = api("pulls?state=closed&base=main&head=" + owner + ":" + base["ref"] + "&per_page=100", pages=True)
        if any(pr.get("merged_at") and (pr["head"].get("repo") or {}).get("full_name") == repository
               and pr["head"]["ref"] == base["ref"] for pr in pulls):
            raise ValueError("The release branch is already merged.")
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
