// Creates or resets the owner login. Generates a random password, stores only its
// salted hash in D1, and writes the login to a private file. Never prints it.
// Usage: node scripts/create-owner.mjs <username> <private-output-file> [--local]
import { execSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const [username, output, ...flags] = process.argv.slice(2);
if (!/^[a-z0-9-]{3,40}$/.test(username ?? "") || !output)
  throw new Error("Usage: node scripts/create-owner.mjs <username> <private-output-file> [--local]");
const target = flags.length ? flags.map((f) => `"${f}"`).join(" ") : "--remote";
const password = randomBytes(18).toString("base64url");
const salt = randomBytes(16).toString("hex");
const hash = createHash("sha256").update(`${salt}:${password}`).digest("hex");
const folder = fs.mkdtempSync(path.join(os.tmpdir(), "pink-owner-"));
const wrangler = (args) =>
  execSync(`npx --yes wrangler@latest d1 execute pinkpassion ${target} --yes ${args}`, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  });
try {
  // Save the file first, so the password is never live without a copy of it.
  fs.writeFileSync(
    output,
    `Pink Passion admin login\n\nPage:     https://pinkpassion.pages.dev/admin\nUsername: ${username}\nPassword: ${password}\n\nKeep this file private. Save the login in a password manager, then delete this file.\n`,
    { mode: 0o600 },
  );
  const sql = path.join(folder, "owner.sql");
  fs.writeFileSync(
    sql,
    `INSERT INTO admins (username, salt, password_hash) VALUES ('${username}', '${salt}', '${hash}')
     ON CONFLICT (username) DO UPDATE SET salt = excluded.salt, password_hash = excluded.password_hash;
     DELETE FROM sessions WHERE username = '${username}';`,
  );
  wrangler(`--file "${sql}"`);
  const stored = wrangler(`--json --command "SELECT password_hash FROM admins WHERE username = '${username}'"`);
  if (!stored.includes(hash)) throw new Error("The stored login does not match the saved file.");
  console.log(`Owner login "${username}" saved and verified. Details are in ${output}`);
} finally {
  fs.rmSync(folder, { recursive: true, force: true });
}
