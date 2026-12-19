// Run locally from a private terminal. Never use real credentials in build steps.
import { randomBytes, pbkdf2Sync, createHash } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";

if (!process.stdin.isTTY || !process.stdout.isTTY)
  throw new Error("Run from an interactive terminal.");
const silent = new Writable({
  write(_chunk, _enc, done) {
    done();
  },
});
const prompt = createInterface({ input: process.stdin, output: silent, terminal: true });
async function read(label) {
  process.stdout.write(label);
  const value = await prompt.question("");
  process.stdout.write("\n");
  return value;
}
try {
  const email = (await read("Owner email (hidden) > ")).trim().toLowerCase();
  const password = await read("New password (hidden) > ");
  if (!email.includes("@") || !password || password !== (await read("Repeat password (hidden) > ")))
    throw new Error("Check email and matching passwords.");
  const salt = randomBytes(16).toString("hex");
  const proof = pbkdf2Sync(password, salt + ":" + email, 600000, 32, "sha256").toString("hex");
  console.log("Store only in RY_OWNER_VERIFIER");
  console.log(salt + ":" + createHash("sha256").update(proof).digest("hex"));
} finally {
  prompt.close();
}
