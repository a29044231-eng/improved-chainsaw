const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
});

const clean = (value, max = 5000) => String(value ?? '').trim().slice(0, max);
const now = () => new Date().toISOString();
const makeId = () => crypto.randomUUID().replaceAll('-', '');

async function findLetter(env, id) {
  return env.DB.prepare('SELECT * FROM letters WHERE id = ?').bind(id).first();
}

function safeSongUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href.slice(0, 500) : '';
  } catch {
    return '';
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);

    try {
      if (url.pathname === '/api/letters' && request.method === 'POST') {
        const body = await request.json();
        const recipient = clean(body.recipient, 70);
        const sender = clean(body.sender, 70) || 'Someone special';
        const message = clean(body.message, 5000);
        const songUrl = safeSongUrl(body.song_url);
        const opening = ['wax', 'cutter', 'classic'].includes(body.opening_style) ? body.opening_style : 'wax';
        const anonymous = body.anonymous ? 1 : 0;

        if (!recipient || !message || !songUrl) {
          return json({ error: 'Please enter the recipient, message and a valid song link.' }, 400);
        }

        const letterId = makeId();
        const createdAt = now();
        // The title column is retained for compatibility with the existing D1 table.
        const title = `A song for ${recipient}`;
        await env.DB.prepare(`INSERT INTO letters
          (id, sender, recipient, title, message, song_url, opening_style, visibility, anonymous, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, 'public', ?, ?)`)
          .bind(letterId, sender, recipient, title, message, songUrl, opening, anonymous, createdAt)
          .run();

        return json({ id: letterId, url: `${url.origin}/letter/${letterId}` }, 201);
      }

      if (url.pathname === '/api/letters' && request.method === 'GET') {
        const search = clean(url.searchParams.get('q'), 70);
        const pattern = `%${search}%`;
        const result = await env.DB.prepare(`SELECT id, recipient, message, created_at
          FROM letters
          WHERE visibility = 'public'
            AND (? = '%%' OR recipient LIKE ?)
          ORDER BY created_at DESC
          LIMIT 60`)
          .bind(pattern, pattern)
          .all();
        return json({ letters: result.results || [] });
      }

      const letterMatch = url.pathname.match(/^\/api\/letters\/([a-f0-9]+)$/i);
      if (letterMatch && request.method === 'GET') {
        const row = await findLetter(env, letterMatch[1]);
        if (!row) {
          return json({ error: 'This Songmail could not be found.' }, 404);
        }
        return json({
          letter: {
            id: row.id,
            sender: row.anonymous ? '' : row.sender,
            recipient: row.recipient,
            message: row.message,
            song_url: row.song_url,
            opening_style: row.opening_style || 'wax',
            anonymous: Boolean(row.anonymous),
            created_at: row.created_at
          }
        });
      }

      return json({ error: 'Not found.' }, 404);
    } catch (error) {
      return json({ error: error?.message || 'Something went wrong.' }, 500);
    }
  }
};
