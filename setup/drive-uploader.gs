// Google Apps Script web app behind faceless-shorts/tools/drive_up.py (runs in your own Google account).
// Services: Drive API. Deploy: Web app, execute as Me, access Anyone. Its address is a secret: never commit it. To revoke it: Deploy > Manage deployments > Archive.
const ROOT = 'PASTE_YOUR_DRIVE_FOLDER_ID'; // Faceless Shorts
function doPost(e) {
  const r = JSON.parse(e.postData.contents);
  let f = DriveApp.getFolderById(ROOT);
  r.path.forEach(n => {
    const s = f.getFoldersByName(n);
    f = s.hasNext() ? s.next() : f.createFolder(n);
  });
  const res = UrlFetchApp.fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable', {
      method: 'post', contentType: 'application/json',
      headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(),
                 'X-Upload-Content-Type': r.type },
      payload: JSON.stringify({ name: r.name, parents: [f.getId()] }) });
  const h = res.getHeaders();
  return ContentService.createTextOutput(h.Location || h.location);
}
