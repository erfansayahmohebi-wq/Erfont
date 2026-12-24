/* ErfoNT pro — پروکسی هوش مصنوعی (Cloudflare Worker)
   کلید Anthropic فقط اینجا (به‌صورت Secret) نگه‌داری می‌شود و داخل برنامه ذخیره نمی‌شود.
   راه‌اندازی: Cloudflare → Workers → Create → این کد را بچسبانید → Settings → Variables → Secret با نام ANTHROPIC_API_KEY
   (اختیاری) متغیر ALLOWED_ORIGIN = آدرس سایت شما، مثل https://نام.github.io
   سپس آدرس Worker را در برنامه: AI ← ⚙️ ← «آدرس پروکسی» وارد کنید. */
export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const allow = env.ALLOWED_ORIGIN && origin !== env.ALLOWED_ORIGIN ? env.ALLOWED_ORIGIN : (env.ALLOWED_ORIGIN ? origin : '*');
    const cors = { 'access-control-allow-origin': allow, 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST, OPTIONS', 'vary': 'Origin' };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    if (req.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: cors });
    if (env.ALLOWED_ORIGIN && origin !== env.ALLOWED_ORIGIN) return new Response('Forbidden', { status: 403, headers: cors });
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: await req.text()
    });
    return new Response(r.body, { status: r.status, headers: { ...cors, 'content-type': 'application/json' } });
  }
};
