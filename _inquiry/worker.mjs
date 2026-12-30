const origin = 'https://acceleratorcommerce.com';
const reply = status => new Response(null, {status, headers: {
  'Cache-Control': 'no-store', ...(status === 429 ? {'Retry-After':'60'} : {})
}});

export default {
  async fetch(request, env) {
    try {
      if (new URL(request.url).href !== origin + '/api/inquiry') return reply(404);
      if (request.method !== 'POST') return reply(405);
      const ip = request.headers.get('CF-Connecting-IP');
      if (!ip || request.headers.get('Origin') !== origin) return reply(403);
      if (!env.TURNSTILE_SECRET || !env.RESEND_API_KEY || !env.FROM) return reply(503);
      if (!(await env.INQUIRIES.limit({key:ip})).success) return reply(429);
      if (request.headers.get('Content-Type') !== 'application/json') return reply(415);
      const size = Number(request.headers.get('Content-Length'));
      if (!size || size > 12288) return reply(413);
      const data = await request.json().catch(() => null);
      if (!data || data.fax !== '' ||
          !['Brand','Agency','Other'].includes(data.client) ||
          !['Project','Introduction','Consultation'].includes(data.intent) ||
          typeof data.email !== 'string' || data.email.length > 254 ||
          !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(data.email) ||
          typeof data.message !== 'string' || data.message.trim().length < 10 ||
          data.message.length > 1500 || typeof data.token !== 'string' ||
          !data.token || data.token.length > 2048) return reply(400);

      const check = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
        method:'POST', body:new URLSearchParams({secret:env.TURNSTILE_SECRET,
          response:data.token, remoteip:ip}), signal:AbortSignal.timeout(8000)
      });
      if (!check.ok) return reply(503);
      const result = await check.json();
      if (!result.success || result.hostname !== 'acceleratorcommerce.com' ||
          result.action !== 'inquiry') return reply(403);

      const mail = await fetch('https://api.resend.com/emails', {
        method:'POST', headers:{Authorization:'Bearer ' + env.RESEND_API_KEY,
          'Content-Type':'application/json'}, signal:AbortSignal.timeout(10000),
        body:JSON.stringify({from:env.FROM, to:['help@acceleratorcommerce.com'],
          subject:'Website inquiry: ' + data.client + ' / ' + data.intent,
          text:'Contact: ' + data.email + '\n\n' + data.message.trim()})
      });
      return reply(mail.ok ? 204 : 502);
    } catch {
      return reply(503);
    }
  }
};
