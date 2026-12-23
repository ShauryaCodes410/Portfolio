const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const hash = file => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const pending = [];
for (const {file, before, after} of require("./manifest.json")) {
  const source = path.join(__dirname, "before", file);
  const target = path.join(__dirname, "../frontend/src/game", file);
  if (hash(source) !== before) throw Error("Backup changed: " + file);
  const current = hash(target);
  if (current === before) continue;
  if (current !== after && !require("./previous-castle/manifest.json").some(item => item.file === file && item.before === current)) throw Error("Later edits detected. No files restored. Review " + file);
  pending.push({source, target});
}
if (process.argv.includes("--check")) {
  console.log("Verified backup and current files. Ready to restore", pending.length, "files.");
} else {
  for (const {source, target} of pending) fs.copyFileSync(source, target);
  console.log("Restored", pending.length, "files.");
}
