#!/usr/bin/env node
// Test logic script CamScanner + kiểm tra module/conf sinh ra.
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");

const dir = __dirname;
const src = fs.readFileSync(path.join(dir, "camscanner.js"), "utf8");

function run(body) {
  let result = null;
  const ctx = {
    $response: body === undefined ? {} : { body },
    $done: (v) => { result = v; },
    console
  };
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return result === undefined || result === null ? result : JSON.parse(JSON.stringify(result));
}

let passed = 0;
function t(name, fn) {
  fn();
  passed++;
  console.log("ok - " + name);
}

t("ghi đè psnl_vip_property thành SVIP hạn 2099 (giây)", () => {
  const input = {
    data: {
      psnl_vip_property: { expiry: "1500000000", grade: 0, svip: 0 },
      other_key: "keep-me"
    },
    status: "ok"
  };
  const out = run(JSON.stringify(input));
  const obj = JSON.parse(out.body);
  const p = obj.data.psnl_vip_property;
  assert.strictEqual(p.svip, 1);
  assert.strictEqual(p.grade, 2);
  assert.strictEqual(p.expiry, 4102358400);
  assert.strictEqual(p.nxt_renew_tm, 4102272000);
  assert.strictEqual(p.auto_renewal, true);
  assert.strictEqual(p.renew_method, "appstore");
  assert.strictEqual(p.last_payment_method, "appstore");
  assert.strictEqual(p.product_id, "com.intsig.camscanner.premiums.oneyear.autorenewable.plus");
  assert.deepStrictEqual(p.level_info, { level: 9, days: 1, end_days: 30 });
  assert.strictEqual(new Date(p.expiry * 1000).toISOString(), "2099-12-31T00:00:00.000Z");
  assert.strictEqual(obj.data.other_key, "keep-me");
  assert.strictEqual(obj.status, "ok");
});

t("body rỗng / không phải JSON vẫn trả cấu trúc hợp lệ", () => {
  for (const b of ["", undefined, "<html>oops</html>", "[]", "null"]) {
    const obj = JSON.parse(run(b).body);
    assert.strictEqual(obj.data.psnl_vip_property.svip, 1);
    assert.strictEqual(obj.data.psnl_vip_property.expiry, 4102358400);
  }
});

t("data thiếu / data là mảng -> tạo lại object data", () => {
  let obj = JSON.parse(run(JSON.stringify({ code: 0 })).body);
  assert.strictEqual(obj.data.psnl_vip_property.grade, 2);
  assert.strictEqual(obj.code, 0);

  obj = JSON.parse(run(JSON.stringify({ data: [] })).body);
  assert.strictEqual(obj.data.psnl_vip_property.svip, 1);
  assert.ok(!Array.isArray(obj.data));
});

t("module: pattern, script remote, MITM %APPEND%", () => {
  const m = fs.readFileSync(path.join(dir, "CamScannerPremium.module"), "utf8");
  assert.ok(m.includes("pattern=^https?:\\/\\/(api|api-cs)\\.intsig\\.net\\/purchase\\/cs\\/query_prop"));
  assert.ok(m.includes("script-path=https://raw.githubusercontent.com/tdzinz/CamScanner-Premium-Shadowrocket/refs/heads/main/scripts/camscanner.js?v=1"));
  assert.ok(m.includes("requires-body=true"));
  assert.ok(m.includes("hostname = %APPEND% api.intsig.net, api-cs.intsig.net"));
});

t("conf: [MITM] enable = true, hostname không %APPEND%, chặn QUIC", () => {
  const c = fs.readFileSync(path.join(dir, "CamScannerPremium.conf"), "utf8");
  assert.ok(c.includes("[MITM]\nenable = true\nhostname = api.intsig.net, api-cs.intsig.net"));
  assert.ok(!c.includes("%APPEND%"));
  assert.ok(c.includes("AND,((DOMAIN-SUFFIX,intsig.net),(PROTOCOL,UDP),(DEST-PORT,443)),REJECT"));
  assert.ok(c.includes("scripts/camscanner.js?v=1"));
});

console.log(`\n${passed} tests passed`);
