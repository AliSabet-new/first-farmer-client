#!/usr/bin/env node
/**
 * Verifies Digital Asset Links for the TWA / Android package.
 * Usage: node scripts/verify-twa-assetlinks.mjs [origin]
 */
const origin = (process.argv[2] || "https://avalkeshavarz.ir").replace(/\/$/, "");
const packageName = "ir.avalkeshavarz.application";

const fingerprints = [
  "A3:98:04:6D:91:F1:2F:1B:38:80:3A:45:9F:87:82:AE:A0:80:57:AF:44:60:2C:66:48:C3:85:0D:DB:58:AF:A6",
  "A9:3C:36:08:2E:E6:AA:05:0C:28:89:AB:82:16:53:68:E4:87:6C:58:11:CF:E1:EF:22:42:40:99:A8:6B:5B:90",
  "CA:EE:1B:4F:74:D2:F8:F4:A8:DA:3A:52:20:E1:CF:AD:D1:B3:34:B4:7E:32:40:7F:CC:04:D2:FF:A0:A4:BC:CE",
];

async function main() {
  const assetUrl = `${origin}/.well-known/assetlinks.json`;
  console.log(`Fetching ${assetUrl}`);
  const res = await fetch(assetUrl, { redirect: "manual" });
  console.log(`Status: ${res.status}`);
  console.log(`Content-Type: ${res.headers.get("content-type")}`);
  console.log(`Cache-Control: ${res.headers.get("cache-control")}`);

  if (res.status !== 200) {
    console.error("FAIL: assetlinks must return HTTP 200 with no redirect.");
    process.exit(1);
  }

  const body = await res.json();
  const app = body.find(
    (row) => row?.target?.package_name === packageName,
  );
  if (!app) {
    console.error(`FAIL: missing package ${packageName}`);
    process.exit(1);
  }

  const listed = new Set(app.target.sha256_cert_fingerprints ?? []);
  for (const fp of fingerprints) {
    console.log(`${listed.has(fp) ? "OK" : "MISSING"} ${fp}`);
  }

  for (const fp of fingerprints) {
    const checkUrl = new URL(
      "https://digitalassetlinks.googleapis.com/v1/assetlinks:check",
    );
    checkUrl.searchParams.set("source.android_app.package_name", packageName);
    checkUrl.searchParams.set(
      "source.android_app.certificate.sha256_fingerprint",
      fp,
    );
    checkUrl.searchParams.set(
      "relation",
      "delegate_permission/common.handle_all_urls",
    );
    checkUrl.searchParams.set("target.web.site", origin);
    const check = await fetch(checkUrl);
    const json = await check.json();
    console.log(
      `Google check ${fp.slice(0, 8)}… → linked=${json.linked ?? "(omitted)"}`,
      json.debugString ? `debug=${json.debugString}` : "",
    );
  }

  console.log("\nNotes:");
  console.log("- TWA hostUrl must be exactly this origin (not www).");
  console.log("- www.avalkeshavarz.ir currently has a broken TLS cert.");
  console.log(
    "- A brief URL-bar flash on cold start can be Chrome async verification; permanent URL bar means fingerprint mismatch.",
  );
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
