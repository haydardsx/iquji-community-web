import { execFileSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { packages, root } from "./package.mjs";

const run = (cmd, ...args) =>
  execFileSync(cmd, args, { cwd: root, stdio: "inherit" });
run("bun", "install", "--frozen-lockfile");
run(
  "python3",
  "-B",
  "-m",
  "unittest",
  "discover",
  "-s",
  ".github/scripts",
  "-p",
  "test_*.py",
);
run("bun", "run", "check:privacy");
const timeout = process.env.IQUJI_TEST_TIMEOUT_MS || "30000";
execFileSync(
  "python3",
  ["-B", "-m", "unittest", "discover", "-s", "scripts", "-p", "test_*.py"],
  { cwd: root, stdio: "inherit" },
);
const releaseTests = readdirSync(join(root, "scripts"))
  .filter((file) => file.endsWith(".test.mjs"))
  .sort();
execFileSync(
  "node",
  ["--test", ...releaseTests.map((file) => join(root, "scripts", file))],
  { cwd: root, stdio: "inherit" },
);
for (const directory of [...packages, "preview"]) {
  const cwd = join(root, directory);
  execFileSync("bun", ["install", "--frozen-lockfile"], {
    cwd,
    stdio: "inherit",
  });
  if (directory !== "preview")
    execFileSync("bun", ["run", "build"], { cwd, stdio: "inherit" });
  else execFileSync("bun", ["run", "lint"], { cwd, stdio: "inherit" });
  execFileSync("bun", ["run", "typecheck"], { cwd, stdio: "inherit" });
  execFileSync("bun", ["test", "--timeout", timeout, "./src"], {
    cwd,
    stdio: "inherit",
  });
  if (directory === "preview")
    execFileSync("bun", ["run", "build"], { cwd, stdio: "inherit" });
}
run("bun", "run", "check:architecture");
run("bun", "run", "check:api");
run(
  "python3",
  "-B",
  ".github/scripts/community_guard.py",
  "--worktree",
  "--site",
  join(root, "preview/doc_build"),
);
run("bun", "run", "test:consumer");
