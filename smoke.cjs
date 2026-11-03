const assert = require('node:assert/strict');
const mailPath = require.resolve('./api/services/nodemailer');
const sent = [];
require.cache[mailPath] = { id: mailPath, filename: mailPath, loaded: true, exports: async message => { sent.push(message); } };
const app = require('./api/index');
(async () => {
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.on('listening', resolve));
  const base = 'http://127.0.0.1:' + server.address().port;
  try {
    const response = await fetch(base + '/api/works');
    assert.equal(response.status, 200);
    const { works } = await response.json();
    assert.ok(works.length > 0);
    const one = await (await fetch(base + '/api/works/' + works[0].id)).json();
    assert.equal(one.work.id, works[0].id);
    const mail = await fetch(base + '/api/mail', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Smoke', surname: 'Test', email: 'smoke@example.invalid', area: 'Local test only' }) });
    assert.equal(mail.status, 200);
    assert.equal(sent.length, 1);
    assert.match(sent[0].subject, /smoke@example.invalid/);
    console.log('PASS works API and contact route with stub mail sender, no email sent');
  } finally { await new Promise(resolve => server.close(resolve)); }
})().catch(error => { console.error(error); process.exitCode = 1; });
