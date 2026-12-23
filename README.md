# CamScanner Premium (SVIP) cho Shadowrocket

Mở khóa **CamScanner Premium/SVIP** trên iOS bằng Shadowrocket: giả response `purchase/cs/query_property` thành gói Premium còn hạn tới 2099.

## Bản v2.0 (khuyên dùng) — hỗ trợ endpoint mới `/queryProperty` + `/getPrivilegeItem` + `*.intsig.net` / `*.camscanner.com`

CamScanner bản mới dùng thêm các endpoint/field khác bản cũ:

- `/purchase/cs/query_property` (cũ) → `data.psnl_vip_property` + các ví (`fax_balance`, `points`, `pdfword_balance`, `bookmode_balance`, `ocr_balance`...).
- `/queryProperty` (mới) → `data.ar_property.psnl_vip_property`.
- `/getPrivilegeItem` (mới) → `data.data` gồm `document`, `transfer`, `other`, `scaner`, `pure` với `balance = -1` hoặc `99999`.
- Host có thể là `api-cs-cn.intsig.net`, host khác thuộc `*.intsig.net` hoặc `*.camscanner.com` — bản v1 chỉ MITM `api.intsig.net` / `api-cs.intsig.net` nên bỏ sót.

**Cài bản v2.0:**

```
https://raw.githubusercontent.com/tdzinz/CamScanner-Premium-Shadowrocket/refs/heads/main/CamScannerPremium-v2.module
```

Link cài trực tiếp:

```
shadowrocket://install?module=https://raw.githubusercontent.com/tdzinz/CamScanner-Premium-Shadowrocket/refs/heads/main/CamScannerPremium-v2.module
```

Conf riêng v2.0:

```
https://raw.githubusercontent.com/tdzinz/CamScanner-Premium-Shadowrocket/refs/heads/main/CamScannerPremium-v2.conf
```

Script remote:

```
https://raw.githubusercontent.com/tdzinz/CamScanner-Premium-Shadowrocket/refs/heads/main/scripts/camscanner-v2.js?v=2.0
```

**Lưu ý quan trọng khi test v2.0:**

1. Xoá/tắt module CamScanner v1 cũ (chỉ giữ một bản v2).
2. Bật HTTPS Decryption + CA tin cậy; Global Routing = Config.
3. **Tắt QUIC/HTTP3** (hoặc chặn UDP 443 cho `intsig.net`, `camscanner.com`) để app không đi QUIC vòng qua MITM.
4. Tắt hẳn CamScanner rồi mở lại; vào Tài khoản/Settings xem Premium/SVIP.

---

## Link dùng ngay (bản v1.0 cũ)

| Thứ | Link raw |
|---|---|
| **Module (chính)** | `https://raw.githubusercontent.com/tdzinz/CamScanner-Premium-Shadowrocket/refs/heads/main/CamScannerPremium.module` |
| **Config riêng** (không cần module) | `https://raw.githubusercontent.com/tdzinz/CamScanner-Premium-Shadowrocket/refs/heads/main/CamScannerPremium.conf` |

## Cách dùng module

1. Shadowrocket → **Module** → dấu **+** → dán link raw của `CamScannerPremium.module` → tải về → bật module.
2. Chắc chắn **config đang dùng** đã bật **HTTPS Decryption** và CA của config đó đã cài + tin cậy trong iOS.
3. Bật VPN → **tắt hẳn CamScanner** rồi mở lại → vào **Settings / Tài khoản**: phải hiện **Premium/SVIP**.

## Cách dùng config riêng

1. Shadowrocket → **Cấu hình (Config)** → dấu **+** → dán link raw của `CamScannerPremium.conf` → tải về → **Dùng cấu hình**.
2. Bấm `ⓘ` của config vừa dùng → **HTTPS Decryption** → bật → **Certificate** → **Generate new CA certificate** → **Install certificate**.
3. iOS **Cài đặt → Cài đặt chung → VPN & Quản lý thiết bị** → cài profile → **Cài đặt chung → Thông tin → Cài đặt tin cậy chứng chỉ** → bật tin cậy cho Shadowrocket CA.
4. Bật VPN → tắt hẳn CamScanner → mở lại.

Lưu ý:
- `CamScannerPremium.conf` sẽ **thay config đang dùng**. `[Rule]` là `FINAL,PROXY`; đổi thành `FINAL,DIRECT` nếu không muốn toàn bộ traffic qua proxy.
- File không chứa CA sẵn; phải tự tạo/cài/tin cậy CA như bước 2–3.
- Chặn QUIC (UDP 443) cho `intsig.net` để app không đi HTTP/3 vòng qua MITM.

## Script làm gì

Endpoint: `https://api-cs.intsig.net/purchase/cs/query_property` (và `api.intsig.net`).

Ghi đè `data.psnl_vip_property`:

```json
{
  "product_id": "com.intsig.camscanner.premiums.oneyear.autorenewable.plus",
  "initial_tm": 1704067200,
  "svip": 1,
  "auto_renewal": true,
  "nxt_renew_tm": 4102272000,
  "level_info": { "level": 9, "days": 1, "end_days": 30 },
  "group1_paid": 1,
  "renew_type": "year",
  "expiry": 4102358400,
  "grade": 2,
  "renew_method": "appstore",
  "last_payment_method": "appstore"
}
```

- `expiry` là timestamp **giây**: `4102358400` = 2099-12-31T00:00:00Z.
- Giữ nguyên các field khác trong response gốc; body không phải JSON vẫn trả cấu trúc hợp lệ.

## Giới hạn (nói thật)

Script chỉ mở khóa các tính năng app quyết định dựa trên `psnl_vip_property` (lưu không giới hạn, không watermark, OCR, xuất PDF...). Tính năng nào CamScanner kiểm tra quyền ở server hoặc đồng bộ tài khoản có thể vẫn bị giới hạn. Nếu app đổi endpoint/schema thì cần cập nhật script.

Nguồn tham khảo: `xiaomaoJT/QxScript` (bản XiaoMao 2023 trong BOBOLAOSHIV587/Rules), `NobyDa/Script`, `Alex0510`, `githubdulong`.

## Cấu trúc

```
CamScannerPremium.module  # module Shadowrocket (script remote) - bản chính
CamScannerPremium.conf    # config riêng, có [MITM] enable = true
scripts/camscanner.js     # script chính
build.js                  # sinh module + conf từ script
test.js                   # test logic + kiểm tra module/conf
```
