import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const event = JSON.parse(readFileSync(0, "utf8"));
const patch = event.tool_input?.command ?? "";
const packages = new Set();

for (const match of patch.matchAll(/^\*\*\* (?:(?:Add|Update|Delete) File|Move to): (.+)$/gm)) {
  const path = relative(root, resolve(event.cwd, match[1])).replaceAll("\\", "/");
  const source = /^(frontend|backend)\/src\//.exec(path);
  if (source) packages.add(source[1]);
}

const failures = [];
for (const name of packages) {
  const lint = spawnSync("npm", ["run", "lint", "--prefix", name], {
    cwd: root,
    encoding: "utf8",
    shell: process.platform === "win32",
  });
  if (lint.status !== 0) {
    failures.push(`Lint (${name}): ${lint.error ?? lint.stderr ?? ""}\n${lint.stdout ?? ""}`);
  }
}

if (failures.length) {
  console.log(JSON.stringify({
    decision: "block",
    reason: failures.join("\n")
  }));
} else if (packages.size > 0) {
  console.log(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "PostToolUse",
      additionalContext: `Lint uspesen: ${[...packages].join(", ")}`
    }
  }));
}
