import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const VERSION_PATTERN = /^\d{14}$/;
const EMPTY_CELLS = new Set(["", "-", "--", "—", "–"]);

function splitTableCells(line) {
  const delimiter = line.includes("│") ? "│" : line.includes("|") ? "|" : null;
  return delimiter ? line.split(delimiter).map((cell) => cell.trim()) : [];
}

function assertUniqueVersions(versions, label) {
  const seen = new Set();
  const duplicates = new Set();
  for (const version of versions) {
    if (seen.has(version)) duplicates.add(version);
    seen.add(version);
  }
  if (duplicates.size > 0) {
    throw new Error(label + " contains duplicate migration timestamps: " + [...duplicates].sort().join(", "));
  }
}

export async function scanLocalMigrationVersions(migrationsDirectory) {
  const entries = await readdir(migrationsDirectory, { withFileTypes: true });
  const versions = [];

  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".sql")) continue;
    const match = /^(\d{14})_([^/\\\s]+)\.sql$/.exec(entry.name);
    if (!match) {
      throw new Error("Invalid Supabase migration filename: " + entry.name + ". Expected <14-digit-timestamp>_<name>.sql.");
    }
    versions.push(match[1]);
  }

  if (versions.length === 0) {
    throw new Error("No SQL migration files were found in " + migrationsDirectory + ".");
  }

  assertUniqueVersions(versions, "Local migration directory");
  return versions.sort();
}

export function parseSupabaseMigrationList(output, expectedProjectRef) {
  if (!/^[a-z0-9]{20}$/.test(expectedProjectRef ?? "")) {
    throw new Error("A verified 20-character Supabase project ref is required.");
  }

  const lines = String(output ?? "").split(/\r?\n/);
  const targetLine = lines.find((line) => /^\s*Target\s*:/i.test(line));
  if (!targetLine || !targetLine.includes(expectedProjectRef)) {
    throw new Error("BLOCKED: migration-list output does not prove the expected remote project ref " + expectedProjectRef + ". Do not use local-only output.");
  }

  const headerIndex = lines.findIndex((line) => {
    const cells = splitTableCells(line);
    return cells.length >= 2 && /^local$/i.test(cells[0]) && /^remote$/i.test(cells[1]);
  });
  if (headerIndex < 0) {
    throw new Error("BLOCKED: expected a Supabase migration list with LOCAL and REMOTE columns; local database output is not accepted.");
  }

  const localVersions = [];
  const remoteVersions = [];
  for (const line of lines.slice(headerIndex + 1)) {
    const cells = splitTableCells(line);
    if (cells.length < 2) continue;

    const localCell = cells[0] ?? "";
    const remoteCell = cells[1] ?? "";
    if (EMPTY_CELLS.has(localCell) && EMPTY_CELLS.has(remoteCell)) continue;

    if (!EMPTY_CELLS.has(localCell)) {
      if (!VERSION_PATTERN.test(localCell)) {
        throw new Error("Unrecognized LOCAL migration version cell: " + localCell);
      }
      localVersions.push(localCell);
    }

    if (!EMPTY_CELLS.has(remoteCell)) {
      if (!VERSION_PATTERN.test(remoteCell)) {
        throw new Error("Unrecognized REMOTE migration version cell: " + remoteCell);
      }
      remoteVersions.push(remoteCell);
    }
  }

  if (localVersions.length === 0 && remoteVersions.length === 0) {
    throw new Error("BLOCKED: no migration history rows were parsed from the remote listing.");
  }

  assertUniqueVersions(localVersions, "Supabase CLI LOCAL column");
  assertUniqueVersions(remoteVersions, "Supabase CLI REMOTE column");
  return {
    projectRef: expectedProjectRef,
    localVersions: localVersions.sort(),
    remoteVersions: remoteVersions.sort(),
  };
}

export function compareMigrationVersions(localVersions, remoteVersions) {
  const local = new Set(localVersions);
  const remote = new Set(remoteVersions);
  return {
    localOnly: [...local].filter((version) => !remote.has(version)).sort(),
    remoteOnly: [...remote].filter((version) => !local.has(version)).sort(),
  };
}

export function assertRemoteSourceCoverage(localVersions, remoteVersions) {
  const differences = compareMigrationVersions(localVersions, remoteVersions);
  if (differences.remoteOnly.length > 0) {
    throw new Error(
      "BLOCKED: applied remote migration versions are missing source files in this checkout: " +
      differences.remoteOnly.join(", "),
    );
  }
  return differences;
}

function sameVersions(left, right) {
  return left.length === right.length && left.every((version, index) => version === right[index]);
}

function readArguments(argv) {
  const options = {};
  for (let index = 0; index < argv.length; index += 1) {
    const value = argv[index];
    if (value === "--check-local" || value === "--help") {
      options[value.slice(2)] = true;
      continue;
    }
    if (["--input", "--expected-project-ref", "--migration-dir"].includes(value)) {
      const next = argv[index + 1];
      if (!next || next.startsWith("--")) throw new Error(value + " requires a value.");
      options[value.slice(2)] = next;
      index += 1;
      continue;
    }
    throw new Error("Unknown argument: " + value);
  }
  return options;
}

function usage() {
  return [
    "Supabase migration history source-parity guard (read-only; never repairs or applies migrations).",
    "",
    "Check local timestamp filenames only:",
    "  node scripts/check-supabase-migration-history.mjs --check-local",
    "",
    "Compare a saved output from 'supabase migration list --remote=<verified-ref>':",
    "  node scripts/check-supabase-migration-history.mjs --input /path/to/migration-list.txt --expected-project-ref <20-char-ref>",
    "",
    "The saved output must contain a Target line naming the expected project and LOCAL/REMOTE columns.",
    "Applied REMOTE versions missing from this checkout block source coverage. LOCAL-only versions are pending migrations (not yet applied) and are reported, not treated as failure. No remote connection or write is performed by this script.",
  ].join("\n");
}

async function main() {
  const options = readArguments(process.argv.slice(2));
  if (options.help) {
    process.stdout.write(usage() + "\n");
    return;
  }

  const migrationsDirectory = path.resolve(process.cwd(), options["migration-dir"] ?? "supabase/migrations");
  const localVersions = await scanLocalMigrationVersions(migrationsDirectory);

  if (options["check-local"]) {
    process.stdout.write("PASS local migration filename integrity: " + localVersions.length + " SQL files, unique 14-digit timestamps.\n");
    return;
  }

  if (!options.input || !options["expected-project-ref"]) {
    throw new Error("Both --input and --expected-project-ref are required.\n\n" + usage());
  }

  const listing = await readFile(path.resolve(process.cwd(), options.input), "utf8");
  const parsed = parseSupabaseMigrationList(listing, options["expected-project-ref"]);
  if (!sameVersions(localVersions, parsed.localVersions)) {
    const listed = new Set(parsed.localVersions);
    const disk = new Set(localVersions);
    const missingFromCli = localVersions.filter((version) => !listed.has(version));
    const absentFromCheckout = parsed.localVersions.filter((version) => !disk.has(version));
    throw new Error([
      "BLOCKED: Supabase CLI LOCAL timestamps do not match this checkout.",
      "Missing from CLI listing: " + (missingFromCli.join(", ") || "none"),
      "Missing from checkout: " + (absentFromCheckout.join(", ") || "none"),
      "Refresh the listing and inspect the exact repository SHA before any migration operation.",
    ].join("\n"));
  }

  let differences;
  try {
    differences = assertRemoteSourceCoverage(localVersions, parsed.remoteVersions);
  } catch (error) {
    process.stderr.write(String(error?.message ?? error) + "\\n");
    process.exitCode = 1;
    return;
  }

  if (differences.localOnly.length > 0) {
    process.stdout.write("Pending local-only migrations (not yet applied remotely): " + differences.localOnly.length + "\\n");
  }
  process.stdout.write(
    "PASS migration history source coverage: " + parsed.remoteVersions.length +
    " applied remote versions have source files; " + differences.localOnly.length +
    " local-only versions remain unapplied for " + parsed.projectRef + ".\\n",
  );
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : "";
if (invokedPath === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    process.stderr.write(String(error?.stack ?? error) + "\n");
    process.exitCode = 1;
  });
}
