const SHEET_NAME = "Opiniones";
const HEADERS = ["ID", "Fecha", "Nombre", "Opinión", "Estado"];
const STATUS_PENDING = "PENDIENTE";
const STATUS_APPROVED = "APROBADA";

function doGet(event) {
  const sheet = getReviewsSheet_();
  const values = sheet.getDataRange().getDisplayValues();
  const reviews = values
    .slice(1)
    .filter((row) => normalizeStatus_(row[4]) === STATUS_APPROVED)
    .map((row) => ({
      id: row[0],
      createdAt: row[1],
      name: row[2],
      opinion: row[3],
    }));

  const payload = JSON.stringify({ ok: true, reviews: reviews });
  const callback = String((event && event.parameter && event.parameter.callback) || "");

  if (/^[A-Za-z_$][0-9A-Za-z_$]{0,80}$/.test(callback)) {
    return ContentService
      .createTextOutput(callback + "(" + payload + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }

  return ContentService
    .createTextOutput(payload)
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(event) {
  try {
    const data = JSON.parse((event && event.postData && event.postData.contents) || "{}");
    const name = cleanText_(data.name, 80);
    const opinion = cleanText_(data.opinion, 400);
    const website = cleanText_(data.website, 120);

    if (website) return json_({ ok: true });
    if (!data.consent) return json_({ ok: false, error: "CONSENT_REQUIRED" });
    if (name.length < 2 || opinion.length < 10) {
      return json_({ ok: false, error: "INVALID_REVIEW" });
    }

    const digest = Utilities.base64EncodeWebSafe(
      Utilities.computeDigest(
        Utilities.DigestAlgorithm.SHA_256,
        name.toLowerCase() + "|" + opinion.toLowerCase()
      )
    );
    const cache = CacheService.getScriptCache();
    if (cache.get(digest)) return json_({ ok: true, duplicate: true });

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      getReviewsSheet_().appendRow([
        Utilities.getUuid(),
        new Date(),
        safeCell_(name),
        safeCell_(opinion),
        STATUS_PENDING,
      ]);
      cache.put(digest, "1", 600);
    } finally {
      lock.releaseLock();
    }

    return json_({ ok: true });
  } catch (error) {
    console.error(error);
    return json_({ ok: false, error: "SERVER_ERROR" });
  }
}

function getReviewsSheet_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);

  if (!sheet) sheet = spreadsheet.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.setFrozenRows(1);
    sheet.getRange("A1:E1").setFontWeight("bold").setBackground("#123b5d").setFontColor("#ffffff");
    sheet.setColumnWidth(1, 250);
    sheet.setColumnWidth(2, 160);
    sheet.setColumnWidth(3, 220);
    sheet.setColumnWidth(4, 520);
    sheet.setColumnWidth(5, 130);
  }

  return sheet;
}

function cleanText_(value, maxLength) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, maxLength);
}

function safeCell_(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

function normalizeStatus_(value) {
  return String(value || "").trim().toUpperCase();
}

function json_(value) {
  return ContentService
    .createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
