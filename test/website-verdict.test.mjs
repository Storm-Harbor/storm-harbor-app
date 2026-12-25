import assert from "node:assert/strict";
import {spawnSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {test} from "node:test";

const workflow = readFileSync(new URL("../.github/workflows/website.yml", import.meta.url), "utf8");
const step = workflow.split("      - name: Verify the effective read-only boundary\n")[1].split("\n      - name:")[0];
const script = step.split("        run: |\n")[1].replace(/^          /gm, "");

// Intercept every request from the real shell step. No network or credentials.
function probe(failAt = "", fault = "", overrides = {}) {
  const mock = [
    "curl() {",
    '  case "${!#}" in',
    '    "$base?prefix=$name&maxResults=1") op=list ;;',
    '    "$base/outside%2F$name") op=read ;;',
    '    "$base/$name?ifGenerationMatch=1") [[ "$*" == *"-X DELETE"* ]] || exit 20; op=delete ;;',
    '    "https://storage.googleapis.com/upload/storage/v1/b/$BUCKET/o?uploadType=media&ifGenerationMatch=1&name=$name") [[ "$*" == *"--data-binary {}"* ]] || exit 21; op=create ;;',
    "    *) exit 22 ;;",
    "  esac",
    '  [[ "$name" == "v1%2F1338670616%2Fmaster%2F_probes%2Freader-101-2" ]] || exit 23',
    '  echo "$op" >&2',
    '  if [[ "$op" == "$FAIL_AT" ]]; then',
    '    case "$FAULT" in',
    '      network) return 28 ;;',
    '      malformed) echo "untrusted-body" > "$response"; echo 403; return ;;',
    '      other) echo \x27{"error":{"code":403,"errors":[{"reason":"rateLimitExceeded"}]}}\x27 > "$response"; echo 403; return ;;',
    '      *) echo "$FAULT"; return ;;',
    "    esac",
    "  fi",
    '  echo \x27{"error":{"code":403,"errors":[{"reason":"insufficientPermissions"}]}}\x27 > "$response"',
    "  echo 403",
    "}",
  ].join("\n");
  return spawnSync("/bin/bash", [], {
    input: mock + "\n" + script,
    encoding: "utf8",
    env: {PATH: process.env.PATH, ACCESS: "fixture", BUCKET: "storm-pages-example",
      GITHUB_RUN_ID: "101", GITHUB_RUN_ATTEMPT: "2", FAIL_AT: failAt, FAULT: fault, ...overrides},
  });
}

test("only an authenticated, read-only job can reach status reporting after the verdict", () => {
  const position = workflow.indexOf("Verify the effective read-only boundary");
  assert.ok(workflow.includes("access_token_scopes: https://www.googleapis.com/auth/devstorage.read_only"));
  assert.ok(position > workflow.indexOf("Wait for the independent verdict on this exact build"));
  assert.ok(position < workflow.indexOf("Request the website status identity through federation"));
  assert.doesNotMatch(step, /continue-on-error|--location|--retry/);
  const result = probe();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, "list\nread\ndelete\ncreate\n");
});

test("unexpected access, service errors and non-IAM refusals do not count as a denial", () => {
  for (const op of ["list", "read", "delete", "create"]) {
    for (const failure of ["200", "204", "401", "404", "412", "500", "network", "malformed", "other"]) {
      const result = probe(op, failure);
      assert.notEqual(result.status, 0, op + " " + failure);
      assert.doesNotMatch(result.stdout + result.stderr, /fixture|untrusted-body|checks passed/);
    }
  }
  for (const variables of [{ACCESS: ""}, {BUCKET: "other"}, {GITHUB_RUN_ID: "../"}, {GITHUB_RUN_ATTEMPT: "0"}]) {
    const result = probe("", "", variables);
    assert.notEqual(result.status, 0);
    assert.equal(result.stderr, "");
  }
});
