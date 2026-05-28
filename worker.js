export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Handle API routes → D1 database
    if (url.pathname.startsWith('/api/')) {
      return handleAPI(request, env, url);
    }

    // All other requests → serve static files from Assets
    return env.ASSETS.fetch(request);
  }
};

async function handleAPI(request, env, url) {
  const headers = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };

  if (request.method === 'OPTIONS') return new Response(null, { headers });

  try {
    const path = url.pathname;

    // ── POST /api/register ──────────────────────────
    if (path === '/api/register' && request.method === 'POST') {
      const { name, email, password, yearGroup, referredBy } = await request.json();

      const existing = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
      if (existing) return json({ ok: false, error: 'Email already registered.' }, headers);

      const nameTaken = await env.DB.prepare('SELECT id FROM users WHERE name = ?').bind(name).first();
      if (nameTaken) return json({ ok: false, error: 'Display name already taken.' }, headers);

      const id = generateId();
      const hash = await hashPassword(password);
      await env.DB.prepare(
        'INSERT INTO users (id, email, name, password_hash, plan, role, year_group, joined_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(id, email, name, hash, 'free', 'user', yearGroup || '', new Date().toISOString()).run();

      if (referredBy) {
        await env.DB.prepare(
          'INSERT OR IGNORE INTO referrals (code, user_id, ts) VALUES (?, ?, ?)'
        ).bind(referredBy, id, new Date().toISOString()).run();
      }

      return json({ ok: true, user: { id, name, email, plan: 'free', role: 'user' } }, headers);
    }

    // ── POST /api/login ─────────────────────────────
    if (path === '/api/login' && request.method === 'POST') {
      const { email, password } = await request.json();
      const user = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();

      if (!user) return json({ ok: false, error: 'No account with that email.' }, headers);
      if (user.locked) return json({ ok: false, error: 'locked', locked: true }, headers);

      const valid = await verifyPassword(password, user.password_hash);
      if (!valid) return json({ ok: false, error: 'Incorrect password.' }, headers);

      await env.DB.prepare(
        'UPDATE users SET last_login_at = ? WHERE id = ?'
      ).bind(new Date().toISOString(), user.id).run();

      return json({
        ok: true,
        user: {
          id: user.id, name: user.name, email: user.email,
          plan: user.plan, role: user.role,
          avatar: user.avatar_url, pin: user.pin_hash,
          yearGroup: user.year_group, joined: user.joined_at
        }
      }, headers);
    }

    // ── GET /api/users (staff only) ─────────────────
    if (path === '/api/users' && request.method === 'GET') {
      const result = await env.DB.prepare(
        'SELECT id, name, email, plan, role, year_group, joined_at, locked, flagged, flag_reason FROM users ORDER BY joined_at DESC'
      ).all();
      return json({ ok: true, users: result.results }, headers);
    }

    // ── POST /api/users/lock ────────────────────────
    if (path === '/api/users/lock' && request.method === 'POST') {
      const { userId, locked, reason } = await request.json();
      await env.DB.prepare(
        'UPDATE users SET locked = ?, flagged = ?, flag_reason = ? WHERE id = ?'
      ).bind(locked ? 1 : 0, locked ? 1 : 0, reason || '', userId).run();
      return json({ ok: true }, headers);
    }

    // ── POST /api/users/promote ─────────────────────
    if (path === '/api/users/promote' && request.method === 'POST') {
      const { userId, role } = await request.json();
      const plan = (role === 'staff' || role === 'admin') ? 'premium' : 'free';
      await env.DB.prepare(
        'UPDATE users SET role = ?, plan = ? WHERE id = ?'
      ).bind(role, plan, userId).run();
      return json({ ok: true }, headers);
    }

    // ── POST /api/users/update ──────────────────────
    if (path === '/api/users/update' && request.method === 'POST') {
      const { userId, name, yearGroup, avatar, pin } = await request.json();
      await env.DB.prepare(
        'UPDATE users SET name = ?, year_group = ?, avatar_url = ?, pin_hash = ?, updated_at = ? WHERE id = ?'
      ).bind(name, yearGroup, avatar || null, pin || null, new Date().toISOString(), userId).run();
      return json({ ok: true }, headers);
    }

    // ── POST /api/solve-image ───────────────────────
    if (path === '/api/solve-image' && request.method === 'POST') {
      const { imageBase64, mediaType } = await request.json();
      const resp = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01'
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [{
            role: 'user',
            content: [
              { type: 'image', source: { type: 'base64', media_type: mediaType, data: imageBase64 } },
              { type: 'text', text: 'Answer this question clearly and step by step. At the end write on separate lines: Subject: X, Type: Y, Difficulty: Easy/Medium/Hard' }
            ]
          }]
        })
      });
      const data = await resp.json();
      return json({ ok: true, answer: data.content?.[0]?.text || '' }, headers);
    }

    // ── POST /api/tickets ───────────────────────────
    if (path === '/api/tickets' && request.method === 'POST') {
      const { name, email, category, subject, message, userId } = await request.json();
      const id = 'TK-' + Math.random().toString(36).substr(2, 8).toUpperCase();
      await env.DB.prepare(
        'INSERT INTO support_tickets (id, user_id, name, email, category, subject, message) VALUES (?, ?, ?, ?, ?, ?, ?)'
      ).bind(id, userId || null, name, email, category, subject, message).run();
      return json({ ok: true, id }, headers);
    }

    // ── GET /api/tickets (staff only) ──────────────
    if (path === '/api/tickets' && request.method === 'GET') {
      const result = await env.DB.prepare(
        'SELECT * FROM support_tickets ORDER BY created_at DESC'
      ).all();
      return json({ ok: true, tickets: result.results }, headers);
    }

    // ── POST /api/history ───────────────────────────
    if (path === '/api/history' && request.method === 'POST') {
      const { userId, platform, status, questionsTotal, questionsDone, durationSeconds, fakeTimeUsed } = await request.json();
      const id = 'SLV-' + Math.random().toString(36).substr(2, 8).toUpperCase();
      await env.DB.prepare(
        'INSERT INTO solve_history (id, user_id, platform, status, questions_total, questions_done, duration_seconds, fake_time_used, started_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
      ).bind(id, userId, platform, status, questionsTotal || 0, questionsDone || 0, durationSeconds || 0, fakeTimeUsed ? 1 : 0, new Date().toISOString()).run();
      return json({ ok: true, id }, headers);
    }

    // ── GET /api/history ────────────────────────────
    if (path === '/api/history' && request.method === 'GET') {
      const userId = url.searchParams.get('userId');
      if (!userId) return json({ ok: false, error: 'userId required' }, headers);
      const result = await env.DB.prepare(
        'SELECT * FROM solve_history WHERE user_id = ? ORDER BY started_at DESC LIMIT 100'
      ).bind(userId).all();
      return json({ ok: true, history: result.results }, headers);
    }

    // ── POST /api/activity-log (staff only) ────────
    if (path === '/api/activity-log' && request.method === 'POST') {
      const { staffId, staffName, action, targetName, reason } = await request.json();
      // Store in update_log table for simplicity
      await env.DB.prepare(
        'INSERT INTO update_log (version, category, title, description, posted_by) VALUES (?, ?, ?, ?, ?)'
      ).bind('log', action, targetName || '', reason || '', staffId).run();
      return json({ ok: true }, headers);
    }

    return json({ ok: false, error: 'Unknown endpoint' }, headers, 404);

  } catch (err) {
    console.error('API error:', err);
    return json({ ok: false, error: err.message }, headers, 500);
  }
}

function json(data, headers, status = 200) {
  return new Response(JSON.stringify(data), { status, headers });
}

function generateId() {
  const w1 = ['Blue','Red','Dark','Swift','Iron','Gold','Storm','Wild','Sage','Frost','Amber','Neon','Steel','Bright'];
  const w2 = ['Wolf','Eagle','Fox','Bear','Hawk','Tiger','Falcon','Lynx','Raven','Viper','Lion','Panther','Cobra','Heron'];
  return w1[Math.floor(Math.random()*w1.length)] + w2[Math.floor(Math.random()*w2.length)] + (Math.floor(Math.random()*9000)+1000);
}

async function hashPassword(password) {
  const enc = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256);
  const h = Array.from(new Uint8Array(bits)).map(b => b.toString(16).padStart(2, '0')).join('');
  const s = Array.from(salt).map(b => b.toString(16).padStart(2, '0')).join('');
  return `pbkdf2:${s}:${h}`;
}

async function verifyPassword(password, stored) {
  if (!stored) return false;
  // Plain text fallback for accounts created before backend was set up
  if (!stored.startsWith('pbkdf2:')) return stored === password;
  const [, saltHex, storedHash] = stored.split(':');
  const salt = new Uint8Array(saltHex.match(/.{2}/g).map(b => parseInt(b, 16)));
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 100000, hash: 'SHA-256' }, key, 256);
  const h = Array.from(new Uint8Array(bits)).map(b => b.toString(16).padStart(2, '0')).join('');
  return h === storedHash;
}
