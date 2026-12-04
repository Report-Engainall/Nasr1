// Restores the canonical Supabase connection files if the sandbox reset wiped them.
// Values are the project's public publishable key — safe for the browser by design.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const CANONICAL_URL = "https://tfdwtuwkdddnzgyhcoyy.supabase.co";
const CANONICAL_REF = "tfdwtuwkdddnzgyhcoyy";
// Public publishable key (anon). Never place a service-role or secret key here.
const CANONICAL_PUBLISHABLE_KEY = "sb_publishable_3W_zYat_hn34NmibRYz36Q_utyruHfb";

const envContent = [
  "VITE_SUPABASE_URL=" + CANONICAL_URL,
  "VITE_SUPABASE_PUBLISHABLE_KEY=" + CANONICAL_PUBLISHABLE_KEY,
  "VITE_SUPABASE_ANON_KEY=" + CANONICAL_PUBLISHABLE_KEY,
  "SUPABASE_URL=" + CANONICAL_URL,
  "SUPABASE_PUBLISHABLE_KEY=" + CANONICAL_PUBLISHABLE_KEY,
  "SUPABASE_ANON_KEY=" + CANONICAL_PUBLISHABLE_KEY,
  "",
].join("\n");

function parseEnv(text) {
  const values = new Map();
  for (const line of text.split("\n")) {
    const match = /^[A-Z0-9_]+=(.*)$/.exec(line.trim());
    if (match) values.set(match[0], match[1]);
  }
  return values;
}

function verifyContent(text) {
  const values = parseEnv(text);
  const url = values.get("VITE_SUPABASE_URL") ?? "";
  const key = values.get("VITE_SUPABASE_PUBLISHABLE_KEY")
    ?? values.get("VITE_SUPABASE_ANON_KEY") ?? "";
  const serverUrl = values.get("SUPABASE_URL") ?? "";
  const serverKey = values.get("SUPABASE_PUBLISHABLE_KEY")
    ?? values.get("SUPABASE_ANON_KEY") ?? "";
  const urlOk = url === CANONICAL_URL && serverUrl === CANONICAL_URL;
  const keyOk = key.startsWith("sb_publishable_") && key.length > 20 && serverKey === key;
  if (!urlOk || !keyOk) {
    throw new Error(
      "env_guard_mismatch: refused stale or wrong Supabase configuration for project " + CANONICAL_REF,
    );
  }
}

function ensureFile(name) {
  const path = join(root, name);
  if (existsSync(path)) {
    try {
      verifyContent(readFileSync(path, "utf8"));
      return "ok";
    } catch (cause) {
      // Stale or wrong values must never silently replace the canonical project.
      console.error("[ensure-env] verify failed for " + name + ":", cause instanceof Error ? cause.message : cause);
      writeFileSync(path, envContent);
      return "repaired";
    }
  }
  writeFileSync(path, envContent);
  return "created";
}

const results = {};
for (const name of [".env", ".env.local"]) {
  results[name] = ensureFile(name);
}
console.log("[ensure-env] " + JSON.stringify(results));
