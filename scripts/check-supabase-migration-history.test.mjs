import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  assertRemoteSourceCoverage,
  compareMigrationVersions,
  parseSupabaseMigrationList,
  scanLocalMigrationVersions,
} from "./check-supabase-migration-history.mjs";

const projectRef = "abcdefghijklmnopqrst";

function cliOutput(rows, targetRef = projectRef, heading = "LOCAL      │     REMOTE     │     TIME (UTC)") {
  return [
    "Target: project Test (" + targetRef + ") · production",
    heading,
    "───────────────────┼───────────────────┼──────────────────────",
    ...rows,
  ].join("\n");
}

test("parses the Supabase CLI remote migration table", () => {
  const parsed = parseSupabaseMigrationList(cliOutput([
    "  20261128010300 │ 20261128010300 │ 2026-11-28 01:03:00",
    "  20261204200000 │ 20261204200000 │ 2026-12-04 20:00:00",
  ]), projectRef);

  assert.deepEqual(parsed.localVersions, ["20261128010300", "20261204200000"]);
  assert.deepEqual(parsed.remoteVersions, ["20261128010300", "20261204200000"]);
});

test("rejects output that does not prove the expected remote project", () => {
  assert.throws(
    () => parseSupabaseMigrationList(cliOutput(
      [" │ 20261204235732 │ 2026-12-04 23:57:32"],
      "zyxwvutsrqponmlkjihgf",
    ), projectRef),
    /does not prove the expected remote project ref/,
  );
});

test("rejects local database output instead of treating it as remote history", () => {
  assert.throws(
    () => parseSupabaseMigrationList(cliOutput(
      [],
      projectRef,
      "LOCAL      │     LOCAL DB     │     TIME (UTC)",
    ), projectRef),
    /LOCAL and REMOTE columns/,
  );
});

test("reports unmatched recorded history stamps as remote-only", () => {
  const local = ["20261204200000", "20261204210000", "20261205093000", "20261205100000"];
  const remote = ["20261204200000", "20261204210000", "20261204235732", "20261204235735", "20261204235739"];
  const result = compareMigrationVersions(local, remote);

  assert.deepEqual(result.localOnly, ["20261205093000", "20261205100000"]);
  assert.deepEqual(result.remoteOnly, ["20261204235732", "20261204235735", "20261204235739"]);
});

test("rejects duplicate timestamps even when migration filenames differ", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "migration-guard-"));
  try {
    await writeFile(path.join(directory, "20261208010101_first.sql"), "select 1;\n");
    await writeFile(path.join(directory, "20261208010101_second.sql"), "select 2;\n");
    await assert.rejects(() => scanLocalMigrationVersions(directory), /duplicate migration timestamps/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("accepts the repository's legacy UUID-suffixed migration names", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "migration-guard-"));
  try {
    await writeFile(path.join(directory, "20261006063522_d656e1d4-1ca3-4cd7-8542-504968bc356c.sql"), "select 1;\n");
    await writeFile(path.join(directory, "20261006063538_6fc84679-4301-4d43-b2a0-8f3e54bbb731.sql"), "select 1;\n");
    assert.deepEqual(await scanLocalMigrationVersions(directory), ["20261006063522", "20261006063538"]);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("fails closed for a malformed SQL migration filename", async () => {
  const directory = await mkdtemp(path.join(os.tmpdir(), "migration-guard-"));
  try {
    await writeFile(path.join(directory, "not-a-timestamp.sql"), "select 1;\n");
    await assert.rejects(() => scanLocalMigrationVersions(directory), /Invalid Supabase migration filename/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("does not accept a migration list without an identifiable project target", () => {
  const output = [
    "LOCAL      │     REMOTE     │     TIME (UTC)",
    "───────────┼────────────────┼──────────────────────",
    "           │ 20261204235732 │ 2026-12-04 23:57:32",
  ].join("\n");
  assert.throws(() => parseSupabaseMigrationList(output, projectRef), /does not prove the expected remote project ref/);
});
 
test("allows pending local-only migrations when every applied remote version has source", () => {
  const result = assertRemoteSourceCoverage(
    ["20261117230000", "20261207030000", "20261208010000"],
    ["20261117230000"],
  );
  assert.deepEqual(result.localOnly, ["20261207030000", "20261208010000"]);
  assert.deepEqual(result.remoteOnly, []);
});

test("blocks an applied remote migration that has no source file in this checkout", () => {
  assert.throws(
    () => assertRemoteSourceCoverage(
      ["20261117230000", "20261207030000"],
      ["20261117230000", "20261204235732"],
    ),
    /applied remote migration versions are missing source files.*20261204235732/,
  );
});
