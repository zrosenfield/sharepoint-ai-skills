const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { test } = require("node:test");

const repo = path.resolve(__dirname, "..", "..", "..", "..");
const kit = path.resolve(__dirname, "..", "..");
const source = fs.readFileSync(path.join(kit, "deploy", "deploy-obligation-hub.js"), "utf8");
const spec = JSON.parse(fs.readFileSync(path.join(kit, "deploy", "spec.json"), "utf8"));
const site = "https://contoso.sharepoint.com/sites/obligation-test";

async function preflight({ missing = [], existing = false, options = {} } = {}) {
  let script = source;
  for (const [key, value] of Object.entries(options)) {
    script = script.replace(new RegExp(`(${key}: )[^,\\n]+`), `$1${JSON.stringify(value)}`);
  }
  const requests = [];
  const confirmations = [];
  const errors = [];
  const reply = (body, status = 200) => ({
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => null },
    text: async () => Buffer.isBuffer(body) ? body.toString("utf8") : typeof body === "string" ? body : JSON.stringify(body),
    arrayBuffer: async () => body
  });
  const result = await vm.runInNewContext(script, {
    location: { origin: "https://contoso.sharepoint.com", pathname: "/sites/obligation-test/SitePages/Home.aspx" },
    window: { _spPageContextInfo: { webServerRelativeUrl: "/sites/obligation-test" } },
    console: { log() {}, warn() {}, table() {}, error: (...args) => errors.push(args.join(" ")) },
    confirm: (plan) => { confirmations.push(plan); return false; },
    prompt: () => { throw new Error("Unexpected prompt"); },
    setTimeout,
    fetch: async (url, init = {}) => {
      requests.push({ url, ...init });
      if (url.startsWith("https://raw.githubusercontent.com/")) {
        assert.equal(init.credentials, "omit");
        const relative = decodeURIComponent(url.split("/").slice(6).join("/"));
        if (missing.includes(relative)) return reply("Not found", 404);
        const filename = path.resolve(repo, ...relative.split("/"));
        assert.ok(filename.startsWith(repo + path.sep), relative);
        return reply(fs.readFileSync(filename));
      }
      assert.ok(url.startsWith(site + "/_api/"), url);
      if (url.endsWith("/contextinfo")) return reply({ WebFullUrl: site, FormDigestValue: "test-digest" });
      if (url.includes("/web?$select=")) return reply({ Title: "Test hub", ServerRelativeUrl: "/sites/obligation-test", WebTemplate: "SITEPAGEPUBLISHING" });
      if (url.includes("/currentuser?")) return reply({ Id: 1, Title: "Test owner", Email: "owner@example.com" });
      if (url.endsWith("/effectiveBasePermissions")) return reply({ Low: String(0x40000802) });
      if (url.includes("/GetList(")) {
        return existing
          ? reply({ Id: "11111111-1111-1111-1111-111111111111", ListItemEntityTypeFullName: "SP.Data.TestListItem" })
          : reply("Not found", 404);
      }
      throw new Error("Unexpected site request: " + url);
    }
  });
  assert.equal(requests.filter((r) => r.url.startsWith(site) && r.method !== "GET" && !r.url.endsWith("/contextinfo")).length, 0);
  return { result, confirmations, errors };
}

test("complete local kit reaches confirmation; cancellation creates nothing", async () => {
  const { result, confirmations, errors } = await preflight();
  assert.equal(result.cancelled, true);
  assert.equal(confirmations.length, 1);
  assert.match(confirmations[0], /Upload 9 skills/);
  assert.match(confirmations[0], /7 pages/);
  assert.equal(errors.length, 0);
});

const required = [
  "Skills/capture-obligations/SKILL.md",
  spec.agentAssets.siteContext.source,
  spec.agentAssets.settings.source,
  spec.pages[0].template,
  spec.sampleData.contracts.items[0].file,
  spec.sampleData.obligations.source,
  spec.sampleData.runLog.source
];
for (const asset of required) {
  test(`missing required asset refuses before confirmation: ${asset}`, async () => {
    const { result, confirmations } = await preflight({ missing: [asset] });
    assert.match(result.error, /Required kit files/);
    assert.ok(result.error.includes(asset));
    assert.equal(confirmations.length, 0);
    assert.equal(result.created.length, 0);
  });
}

test("embedded spec and formats remain usable when optional downloads fail", async () => {
  const missing = ["solutions/obligation-hub-for-sharepoint/deploy/spec.json", ...spec.formats.map((f) => f.file)];
  const { result, confirmations } = await preflight({ missing });
  assert.equal(result.cancelled, true);
  assert.equal(confirmations.length, 1);
});

test("explicit partial-install opt-in reaches a warning-bearing confirmation", async () => {
  const { result, confirmations } = await preflight({ missing: [required[0]], options: { allowPartialAssets: true } });
  assert.equal(result.cancelled, true);
  assert.match(confirmations[0], /kit files couldn't be fetched/);
});

test("existing hub lists refuse without resume", async () => {
  const { result, confirmations } = await preflight({ existing: true });
  assert.match(result.error, /Already on this site/);
  assert.equal(confirmations.length, 0);
});

test("pages-only install ignores unavailable skills and samples", async () => {
  const { result, confirmations } = await preflight({ existing: true, missing: required.filter((a) => a !== spec.pages[0].template), options: { pagesOnly: true } });
  assert.equal(result.cancelled, true);
  assert.match(confirmations[0], /upload 7 pages/);
});

test("pages-only install still refuses a missing selected page", async () => {
  const { result, confirmations } = await preflight({ existing: true, missing: [spec.pages[0].template], options: { pagesOnly: true } });
  assert.match(result.error, /Required kit files/);
  assert.equal(confirmations.length, 0);
});
