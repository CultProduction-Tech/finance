import assert from "node:assert/strict";
import { test } from "node:test";
import { isEmailAllowed } from "../src/lib/email-access.mjs";

test("local mailbox policy never consults Hub or the legacy fallback", async (t) => {
  const original = process.env;
  t.after(() => { process.env = original; });
  process.env = {
    AUTH_ALLOWED_DOMAINS: " Team.example, studio.example ",
    FINANCE_EXTERNAL_EMAILS: " One@outside.example, two@other.example ",
    AUTH_ALLOWED_EMAILS: "old@outside.example",
    HUB_URL: "https://hub.invalid",
    HUB_SERVICE_TOKEN: "unused",
  };
  const fetch = t.mock.method(globalThis, "fetch", () => { throw Error("Unexpected request"); });
  for (const email of ["USER@team.example", "a+b@studio.example", "one@outside.example", "TWO@other.example"])
    assert.equal(await isEmailAllowed(email), true, email);
  for (const email of ["old@outside.example", "other@outside.example", "one+alias@outside.example",
    "a@sub.team.example", "a@team.example.evil", "a@team.example@evil.example",
    "a@evil.example,b@team.example", "@team.example", "bad", ""])
    assert.equal(await isEmailAllowed(email), false, email);
  delete process.env.FINANCE_EXTERNAL_EMAILS;
  assert.equal(await isEmailAllowed("old@outside.example"), false);
  assert.equal(await isEmailAllowed("one@outside.example"), false);
  assert.equal(await isEmailAllowed("a@team.example"), true);
  delete process.env.AUTH_ALLOWED_DOMAINS;
  assert.equal(await isEmailAllowed("a@team.example"), false);
  assert.equal(fetch.mock.callCount(), 0);
});
