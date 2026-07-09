# Connect Robin WL to Google Sheets

This makes every whitelist submission land as a new row in a Google Sheet you own.
Takes ~5 minutes. You only do it once.

---

## Step 1 — Make the Sheet
1. Go to https://sheets.google.com and create a **blank spreadsheet**.
2. Name it e.g. **Robin WL**. (You don't need to add any columns — the script does it.)

## Step 2 — Add the script
1. In that sheet: **Extensions → Apps Script**.
2. Delete whatever sample code is there.
3. Open `google-apps-script.gs` (in this folder), copy **everything**, and paste it in.
4. Click the **Save** icon (💾).

## Step 3 — Deploy it as a Web App
1. Top-right: **Deploy → New deployment**.
2. Click the gear ⚙ next to "Select type" → choose **Web app**.
3. Set:
   - **Description:** Robin WL (anything)
   - **Execute as:** **Me**
   - **Who has access:** **Anyone**   ← important
4. Click **Deploy**.
5. Google asks you to **Authorize access** → pick your account → if it warns
   "Google hasn't verified this app", click **Advanced → Go to (your project) → Allow**.
   (This is normal for your own scripts.)
6. Copy the **Web app URL**. It looks like:
   `https://script.google.com/macros/s/AKfycb....../exec`

## Step 4 — Paste the URL into the site
1. Open `tasks.js` in this folder.
2. Near the top find this line:
   ```js
   const SHEET_ENDPOINT = "PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE";
   ```
3. Replace the placeholder with your URL, keeping the quotes:
   ```js
   const SHEET_ENDPOINT = "https://script.google.com/macros/s/AKfycb....../exec";
   ```
4. Save. Done.

## Step 5 — Test
1. Open the site's **WL Tasks** page, complete the 4 tasks, hit **Submit**.
2. Check your Google Sheet — a new **Whitelist** tab appears with a row:
   `Timestamp | X Username | Retweet Link | Comment Link | Wallet`

---

### Notes
- The site still saves each entry in the visitor's browser too, so the confirmation
  screen works even if the sheet is briefly unreachable.
- Because of how Apps Script works, the browser can't read the script's reply
  (that's why we send it "fire-and-forget"). The row still gets written.
- If you ever change `google-apps-script.gs`, you must **Deploy → Manage deployments
  → edit (✏) → Version: New version → Deploy** for the change to go live. The URL
  stays the same.
- To see submissions live, just keep the Google Sheet open.
