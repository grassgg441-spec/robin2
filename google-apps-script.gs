/**
 * ROBIN WL — Google Apps Script Web App
 * Receives whitelist submissions from the site and appends them to a sheet.
 *
 * Setup: see SETUP-GOOGLE-SHEETS.md
 *   1. Open your Google Sheet -> Extensions -> Apps Script
 *   2. Delete any sample code, paste ALL of this file, Save
 *   3. Deploy -> New deployment -> type "Web app"
 *        - Execute as: Me
 *        - Who has access: Anyone
 *   4. Copy the Web app URL and paste it into tasks.js (SHEET_ENDPOINT)
 */

const SHEET_NAME = 'Whitelist';

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000); // avoid two submissions writing the same row

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(SHEET_NAME);
    if (!sheet) sheet = ss.insertSheet(SHEET_NAME);

    // add a header row the first time
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(['Timestamp', 'X Username', 'Retweet Link', 'Comment Link', 'Wallet']);
    }

    const p = (e && e.parameter) ? e.parameter : {};
    sheet.appendRow([
      new Date(),
      p.username || '',
      p.retweet || '',
      p.proof || '',
      p.wallet || ''
    ]);

    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// so visiting the URL in a browser shows it's alive
function doGet() {
  return json({ ok: true, message: 'Robin WL endpoint is live.' });
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
