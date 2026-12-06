import { execFileSync } from "node:child_process";
import { readFileSync, rmSync, mkdirSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const LINE = "WARNING: Owner plugs me in at 1% every night, unplugs me at 100% every morning, and still says I am the needy one.";
let failures = 0;
function check(name, ok, extra = "") {
  console.log((ok ? "PASS" : "FAIL") + " " + name + (extra ? " — " + extra : ""));
  if (!ok) failures++;
}

// 1. main.ts exists
check("main.ts exists", existsSync("main.ts"));

// 2. run twice, byte-identical, correct content
const outs = [];
for (const dir of ["/tmp/wl-a", "/tmp/wl-b"]) {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  execFileSync("node", ["main.ts"], { env: { ...process.env, MAKEFUN_OUTPUT_DIR: dir }, stdio: "pipe" });
  outs.push(readFileSync(dir + "/entry.txt", "utf8"));
}
check("deterministic: two runs byte-identical", outs[0] === outs[1]);
check("entry.txt equals winning line + newline", outs[0] === LINE + "\n", JSON.stringify(outs[0]));

// 3. kit gate: 1-200 chars, single line, not only whitespace
const body = outs[0].replace(/\n$/, "");
check("gate: 1-200 chars", body.length >= 1 && body.length <= 200, body.length + " chars");
check("gate: single line", !body.includes("\n"));
check("gate: not only whitespace", body.trim().length > 0);
check("gate: no em dash", !body.includes("—"));
check("no make.fun/bounty/entry meta words in line", !/make\.fun|bounty|entry|grading|fee/i.test(body));

// 4. sha256 recorded
console.log("sha256(entry.txt) " + createHash("sha256").update(outs[0]).digest("hex"));
console.log(failures === 0 ? "ALL TESTS GREEN" : failures + " FAILURES");
process.exit(failures === 0 ? 0 : 1);
