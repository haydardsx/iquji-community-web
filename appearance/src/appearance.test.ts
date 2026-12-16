import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));

test("flat preset resets elevation, blur, and shape through semantic tokens", () => {
  const css = readFileSync(`${root}/src/flat.css`, "utf8");
  for (const token of [
    "--iquji-radius-control: 0px",
    "--iquji-radius-panel: 0px",
    "--iquji-shadow-surface: none",
    "--iquji-blur-md: none",
    "--iquji-appearance-surface: var(--iquji-color-surface)",
  ]) expect(css).toContain(token);
  expect(css).toContain(':root[data-appearance="flat"]');
});

test("frosted preset uses shared glass, elevation, and blur tokens", () => {
  const css = readFileSync(`${root}/src/frosted.css`, "utf8");
  for (const token of [
    "--iquji-radius-panel: var(--iquji-radius-lg)",
    "--iquji-appearance-surface:",
    "--iquji-shadow-surface:",
    "--iquji-blur-md: blur(",
    "--iquji-surface-backdrop-filter:",
  ]) expect(css).toContain(token);
  expect(css).toContain("prefers-reduced-transparency: reduce");
});
