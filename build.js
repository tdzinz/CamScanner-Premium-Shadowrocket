#!/usr/bin/env node
// Đóng gói script CamScanner thành module + conf cho Shadowrocket.
// Chạy: node build.js
const fs = require("fs");
const path = require("path");

const dir = __dirname;

// Bỏ comment thường (# ...) và dòng trống đầu file, giữ metadata #!...
// để dòng đầu tiên của module/conf luôn là #!name=...
function cleanOutput(text) {
  let lines = String(text).replace(/^\uFEFF/, "").split(/\r?\n/);
  lines = lines.filter(l => !/^\s*#(?!\!)/.test(l));
  while (lines.length && lines[0].trim() === "") lines.shift();
  const out = [];
  let blank = 0;
  for (const l of lines) {
    if (l.trim() === "") { if (blank >= 1) continue; blank++; out.push(""); }
    else { blank = 0; out.push(l); }
  }
  while (out.length && out[out.length - 1].trim() === "") out.pop();
  return out.join("\n") + "\n";
}

const js = fs.readFileSync(path.join(dir, "camscanner.js"), "utf8");

const RAW_BASE = "https://raw.githubusercontent.com/tdzinz/CamScanner-Premium-Shadowrocket/refs/heads/main";
const SCRIPT_URL = RAW_BASE + "/scripts/camscanner.js?v=1";
const PATTERN = "^https?:\\/\\/(api|api-cs)\\.intsig\\.net\\/purchase\\/cs\\/query_prop";
const HOSTS = "api.intsig.net, api-cs.intsig.net";

const scriptLine =
  `CamScanner Premium = type=http-response, pattern=${PATTERN}, requires-body=true, max-size=-1, timeout=60, script-path=${SCRIPT_URL}`;

const MODULE = `# =========================================================
# CamScanner Premium (SVIP) cho Shadowrocket - v1.0 (2026-12-23)
# Giả response /purchase/cs/query_property thành Premium/SVIP hạn 2099.
# Yêu cầu: config đang dùng có HTTPS Decryption BẬT + CA đã cài & tin cậy.
# =========================================================
#!name=CamScanner Premium
#!desc=Mở khóa CamScanner Premium/SVIP (svip=1, grade=2, hạn 2099, lưu không giới hạn, không watermark, OCR...). Cần HTTPS Decryption + tin cậy CA của config đang dùng.
#!author=tdzinz
#!version=1.0
#!date=2026-12-23

[Script]
${scriptLine}

[MITM]
hostname = %APPEND% ${HOSTS}
`;

const CONF = `# =========================================================
# CamScanner Premium (SVIP) cho Shadowrocket - config riêng (không cần module)
# CÁCH DÙNG: Cấu hình -> dấu + -> dán link raw của file này -> tải về -> Dùng cấu hình.
# Sau đó bấm ⓘ ở config vừa dùng -> HTTPS Decryption -> bật công tắc -> Certificate
# -> Generate new CA certificate -> Install certificate -> cài profile + bật tin cậy
# trong iOS (Cài đặt -> Cài đặt chung -> Thông tin -> Cài đặt tin cậy chứng chỉ).
# LƯU Ý: file này THAY config đang dùng. [Rule] đang là FINAL,PROXY.
# =========================================================
#!name=CamScanner Premium Config
#!desc=Config riêng mở khóa CamScanner Premium/SVIP. Có [MITM] enable = true; cần tự tạo/cài/tin cậy CA cho config này.
#!author=tdzinz
#!version=1.0
#!date=2026-12-23

[General]
bypass-system = true
skip-proxy = 127.0.0.1, 192.168.0.0/16, 10.0.0.0/8, 172.16.0.0/12, localhost, *.local
tun-excluded-routes = 10.0.0.0/8, 100.64.0.0/10, 127.0.0.0/8, 169.254.0.0/16, 172.16.0.0/12, 192.168.0.0/16, 198.18.0.0/15
dns-server = 1.1.1.1, 8.8.8.8
ipv6 = false

[Rule]
AND,((DOMAIN-SUFFIX,intsig.net),(PROTOCOL,UDP),(DEST-PORT,443)),REJECT
FINAL,PROXY

[Script]
${scriptLine}

[MITM]
enable = true
hostname = ${HOSTS}
`;

const MODULE_OUT = cleanOutput(MODULE);
const CONF_OUT = cleanOutput(CONF);
if (!MODULE_OUT.startsWith("#!name=") || !CONF_OUT.startsWith("#!name=")) throw new Error("First line must be #!name");
fs.writeFileSync(path.join(dir, "CamScannerPremium.module"), MODULE_OUT, "utf8");
fs.writeFileSync(path.join(dir, "CamScannerPremium.conf"), CONF_OUT, "utf8");

console.log(`OK: CamScannerPremium.module ${Buffer.byteLength(MODULE_OUT)} bytes`);
console.log(`OK: CamScannerPremium.conf ${Buffer.byteLength(CONF_OUT)} bytes`);
console.log(`camscanner.js ${js.length} chars`);
