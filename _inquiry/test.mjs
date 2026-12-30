import assert from 'node:assert/strict';
import worker from './worker.mjs';
const origin = 'https://acceleratorcommerce.com';
const payload = {client:'Agency',intent:'Project',email:'test@example.org',
  message:'Improve the checkout',fax:'',token:'test'};
let allow = true, valid = true, deliveries = 0, mailOK = true;
const env = {TURNSTILE_SECRET:'mock',RESEND_API_KEY:'mock',FROM:'test@example.org',
  INQUIRIES:{limit:async()=>({success:allow})}};
globalThis.fetch = async (url, options) => {
  if (url.includes('siteverify')) return Response.json({success:valid,
    hostname:'acceleratorcommerce.com',action:'inquiry'});
  assert.equal(url,'https://api.resend.com/emails');
  assert.deepEqual(JSON.parse(options.body).to,['help@acceleratorcommerce.com']);
  deliveries++;
  return new Response(null,{status:mailOK ? 200 : 500});
};
async function check(expected, overrides={}, source=origin) {
  const body = JSON.stringify({...payload,...overrides});
  const req = new Request(origin+'/api/inquiry',{method:'POST',body,headers:{
    Origin:source,'Content-Length':String(Buffer.byteLength(body)),
    'CF-Connecting-IP':'192.0.2.1','Content-Type':'application/json'}});
  assert.equal((await worker.fetch(req,env)).status,expected);
}
await check(403,{},'https://example.org');
await check(400,{email:'invalid'});
await check(400,{fax:'bot'});
await check(400,{message:'x'.repeat(1501)});
await check(413,{message:'x'.repeat(13000)});
await check(400,{token:''});
allow=false;
await check(429);
allow=true;
valid=false;
await check(403);
assert.equal(deliveries,0);
valid=true;
await check(204);
mailOK=false;
await check(502);
assert.equal(deliveries,2);
console.log('10 mocked inquiry checks passed');