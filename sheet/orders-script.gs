// Paste in the "Lens cup orders" sheet: Extensions > Apps Script, then Deploy > New deployment > Web app
// Execute as: Me. Who has access: Anyone.
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const o = JSON.parse(e.postData.contents);
    const text = v => "'" + String(v == null ? '' : v).slice(0, 120); // keeps the 0 in phones, blocks formulas
    if (!/^0[567]\d{8}$/.test(o.phone) || !o.name) return reply({ ok: false });
    SpreadsheetApp.getActiveSpreadsheet().getSheets()[0].appendRow([
      new Date(), text(o.name), text(o.phone), text(o.wilaya), text(o.commune), text(o.model),
      Number(o.qty) || 1, o.ship === 'desk' ? 'Office' : 'Home', Number(o.total) || 0, text(o.page), 'New'
    ]);
    return reply({ ok: true });
  } catch (err) {
    return reply({ ok: false });
  } finally {
    lock.releaseLock();
  }
}
function reply(x) {
  return ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON);
}
