/*
 * CamScanner Premium (SVIP) cho Shadowrocket / Surge / Loon / Quantumult X
 *
 * Endpoint:
 *   GET https://api-cs.intsig.net/purchase/cs/query_property?...
 *   GET https://api.intsig.net/purchase/cs/query_property?...
 *
 * App đọc quyền VIP từ data.psnl_vip_property trong response này. Script ghi
 * đè thành gói Premium/SVIP còn hạn tới 2099 (expiry là timestamp giây):
 *   svip = 1, grade = 2, product_id = ...premiums.oneyear.autorenewable.plus
 *   expiry = 4102358400 (2099-12-31), nxt_renew_tm = 4102272000
 *   level_info = { level: 9, days: 1, end_days: 30 }
 *
 * Giữ nguyên các field khác trong response gốc; body không phải JSON vẫn trả
 * về cấu trúc data.psnl_vip_property hợp lệ. URL khác -> pass-through.
 */
(function () {
  "use strict";

  var body = $response && $response.body;
  var obj = {};

  if (typeof body === "string" && body) {
    try {
      var parsed = JSON.parse(body);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        obj = parsed;
      }
    } catch (e) {}
  }

  if (!obj.data || typeof obj.data !== "object" || Array.isArray(obj.data)) {
    obj.data = {};
  }

  obj.data.psnl_vip_property = {
    product_id: "com.intsig.camscanner.premiums.oneyear.autorenewable.plus",
    initial_tm: 1704067200, // 2024-01-01T00:00:00Z
    svip: 1,
    auto_renewal: true,
    ms_first_pay: 0,
    pending: 0,
    group2_paid: 0,
    inherited_flag: 0,
    nxt_renew_tm: 4102272000, // 2099-12-30T00:00:00Z
    level_info: { level: 9, days: 1, end_days: 30 },
    group1_paid: 1,
    ys_first_pay: 0,
    renew_type: "year",
    expiry: 4102358400, // 2099-12-31T00:00:00Z (giây)
    grade: 2,
    renew_method: "appstore",
    last_payment_method: "appstore"
  };

  $done({ body: JSON.stringify(obj) });
})();
