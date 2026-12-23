/*
 * CamScanner Premium (SVIP) cho Shadowrocket - v2.1
 * ---------------------------------------------------------------------------
 * Ap dung cho cac host *.intsig.net / *.camscanner.com:
 *
 * 1) /purchase/cs/query_property (endpoint cu):
 *      data.psnl_vip_property = goi Premium/SVIP het han 2099
 *      + tang cac vi so du: fax_balance, points, pdfword_balance,
 *        bookmode_balance, ocr_balance...
 *
 * 2) /queryProperty (endpoint moi):
 *      data.ar_property.psnl_vip_property = goi Premium/SVIP het han 2099
 *
 * 3) /getPrivilegeItem (danh sach quyen loi moi):
 *      data.data = { document, transfer, other, scaner, pure } voi balance
 *      -1 (khong gioi han) hoac 99999 cho cac tinh nang Premium.
 *
 * URL khac -> pass-through ($done({})).
 * Can HTTPS Decryption + CA tin cay; tat QUIC/HTTP3 cho intsig.net neu app di QUIC.
 */
(function () {
  "use strict";

  var url = ($request && $request.url) || "";
  var body = ($response && $response.body) || "";
  var obj = null;

  if (typeof body === "string" && body) {
    try {
      var parsed = JSON.parse(body);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) obj = parsed;
    } catch (e) {}
  }
  if (!obj) obj = {};
  if (!obj.data || typeof obj.data !== "object" || Array.isArray(obj.data)) obj.data = {};

  var EXPIRY = 4102358400;   // 2099-12-31T00:00:00Z (giay)
  var NEXT_RENEW = 4102272000; // 2099-12-30T00:00:00Z

  var vip = {
    product_id: "com.intsig.camscanner.premiums.oneyear.autorenewable.plus",
    initial_tm: 1704067200,
    svip: 1,
    auto_renewal: true,
    ms_first_pay: 0,
    pending: 0,
    group2_paid: 0,
    inherited_flag: 0,
    nxt_renew_tm: NEXT_RENEW,
    level_info: { level: 9, days: 1, end_days: 30 },
    group1_paid: 1,
    ys_first_pay: 0,
    renew_type: "year",
    expiry: EXPIRY,
    grade: 2,
    renew_method: "appstore",
    last_payment_method: "appstore",
    vip_type: "svip",
    in_trial: 1,
    members_page: 0,
    pc_vip: 1,
    vip_level_info: { score: 0, level: 0, next_score: 1, start_score: 0, create_time: 0 }
  };

  var privileges = {
    document: [
      { balance: -1, item: "CamScanner_Pic2pdf" },
      { balance: -1, item: "CamScanner_PdfCompress" },
      { balance: -1, item: "CamScanner_PdfEncrypt" },
      { balance: -1, item: "CamScanner_FileMerge" },
      { balance: -1, item: "CamScanner_PdfExtract" },
      { balance: -1, item: "CamScanner_PdfWatermark" },
      { balance: -1, item: "CamScanner_PdfSign" },
      { balance: 99999, item: "CamScanner_Intellect_Erase" }
    ],
    transfer: [
      { balance: -1, item: "CamScanner_ExcelRecoginze" },
      { balance: -1, item: "CamScanner_RoadMap" },
      { balance: -1, item: "CamScanner_Pdf2ppt" },
      { balance: 99999, item: "CamScanner_CloudOCR" }
    ],
    other: [
      { balance: 99999, item: "CamScanner_Translation" },
      { balance: -1, item: "CamScanner_DirNum" },
      { balance: -1, item: "CamScanner_IP_REMOVEAD" },
      { balance: -1, item: "CamScanner_PingTu" },
      { balance: 99999, item: "CamScanner_Points" },
      { balance: 99999, item: "CamScanner_Fax_Balance" }
    ],
    scaner: [
      { balance: 99999, item: "CamScanner_ImageRestore" },
      { balance: -1, item: "CamScanner_Patting" },
      { balance: 99999, item: "CamScanner_Profile_Card_Format" },
      { balance: -1, item: "CamScanner_BookMode" },
      { balance: -1, item: "CamScanner_CertMode" },
      { balance: -1, item: "CamScanner_HDScan" },
      { balance: 99999, item: "CamScanner_CloudOCR" }
    ],
    pure: [
      { balance: -1, item: "CamScanner_IP_REMOVEAD" }
    ]
  };

  // Quet cac field quota/balance kieu: balance, remain*, left*, free*, quota*,
  // credit*, point*, used*, use_*... tren response quota; so duong -> 99999, used -> 0.
  var QUOTA_LEFT_RE = /(balance|remain|left|free|quota|credit|point)/i;
  var QUOTA_USED_RE = /(used|use_|used_)/i;
  function boostQuota(node, depth) {
    if (!node || typeof node !== "object" || depth > 7) return 0;
    var changed = 0;
    if (Array.isArray(node)) {
      for (var i = 0; i < node.length; i++) changed += boostQuota(node[i], depth + 1);
      return changed;
    }
    var ks = Object.keys(node);
    for (var j = 0; j < ks.length; j++) {
      var k = ks[j], v = node[k];
      if (v && typeof v === "object") { changed += boostQuota(v, depth + 1); continue; }
      if (typeof v !== "number" || !isFinite(v)) continue;
      if (QUOTA_USED_RE.test(k) && v > 0) { node[k] = 0; changed++; }
      else if (QUOTA_LEFT_RE.test(k) && v >= 0 && v < 99999) { node[k] = 99999; changed++; }
    }
    return changed;
  }

  var lu = url.toLowerCase();
  var changed = false;

  if (lu.indexOf("/getprivilegeitem") >= 0) {
    obj.data.data = privileges;
    changed = true;
  } else if (lu.indexOf("/queryproperty") >= 0) {
    // Endpoint moi: /queryProperty -> data.ar_property.psnl_vip_property
    if (!obj.data.ar_property || typeof obj.data.ar_property !== "object" || Array.isArray(obj.data.ar_property)) {
      obj.data.ar_property = {};
    }
    obj.data.ar_property.psnl_vip_property = vip;
    changed = true;
  } else if (lu.indexOf("/query_property") >= 0) {
    // Endpoint cu: /purchase/cs/query_property -> data.psnl_vip_property + balances
    obj.data.psnl_vip_property = vip;
    obj.data.fax_balance = "99999";
    obj.data.used_points = "99999";
    obj.data.points = "99999";
    obj.data.pdfword_balance = "100010";
    obj.data.bookmode_balance = 100010;
    obj.data.immt_expy_points = "99999";
    obj.data.ocr_balance = 99999;
    obj.data.no_login_ocr_balance = "99999";
    obj.data.CamScanner_RoadMap = 100000;
    changed = true;
  }

  // Neu la response quota/privilege khac cung host, van tang cac field quota.
  var quotaPath = /privilege|property|balance|quota|limit|vip|user|account|purchase|point|ocr|benefit/i.test(lu);
  var qc = quotaPath ? boostQuota(obj.data, 0) : 0;
  if (!changed && qc === 0) { $done({}); return; }
  $done({ body: JSON.stringify(obj) });
})();
