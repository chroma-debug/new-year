import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env if present (Node 24 built-in)
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  process.loadEnvFile(envPath);
}

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

const SUPABASE_URL = process.env.SUPABASE_URL?.replace(/\/$/, '');
const SUPABASE_KEY = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_ANON_KEY;
const useSupabase = Boolean(SUPABASE_URL && SUPABASE_KEY);

const dataDir = path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive: true });
const db = new DatabaseSync(path.join(dataDir, 'resolutions.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS resolutions (
    id TEXT PRIMARY KEY,
    edit_token TEXT DEFAULT '',
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    milestones TEXT DEFAULT '[]',
    bars TEXT DEFAULT '[]',
    author TEXT NOT NULL,
    handle TEXT DEFAULT '',
    category TEXT NOT NULL,
    theme TEXT NOT NULL,
    custom_style TEXT DEFAULT '{}',
    font TEXT NOT NULL,
    layout TEXT NOT NULL,
    badge TEXT DEFAULT '2027',
    aspect TEXT DEFAULT '4:5',
    accent_emoji TEXT DEFAULT '',
    custom_bg TEXT DEFAULT '',
    hearts INTEGER DEFAULT 0,
    sparkles INTEGER DEFAULT 0,
    fires INTEGER DEFAULT 0,
    downloads INTEGER DEFAULT 0,
    created_at TEXT NOT NULL
  );
`);

// Safe migrations for existing SQLite DBs
const cols = db.prepare('PRAGMA table_info(resolutions)').all().map((c) => c.name);
if (!cols.includes('edit_token')) db.exec("ALTER TABLE resolutions ADD COLUMN edit_token TEXT DEFAULT ''");
if (!cols.includes('bars')) db.exec("ALTER TABLE resolutions ADD COLUMN bars TEXT DEFAULT '[]'");
if (!cols.includes('custom_style')) db.exec("ALTER TABLE resolutions ADD COLUMN custom_style TEXT DEFAULT '{}'");

const SEED_RESOLUTIONS = [
  {
    id: 'seed-1',
    edit_token: '',
    title: 'Create More Than I Consume',
    body: 'Every morning starts with 45 minutes of pure making—writing, sketching, or building—before opening a single feed.',
    milestones: JSON.stringify(['Ship 12 independent projects', 'No social feeds before 10:00', 'Keep a daily studio notebook']),
    bars: JSON.stringify([
      { label: 'Projects Shipped', target: '12', progress: 25 },
      { label: 'Books Read', target: '24', progress: 15 },
    ]),
    author: 'Elena Vance',
    handle: '@elenacreates',
    category: 'Creativity',
    theme: 'obsidian-gold',
    custom_style: JSON.stringify({ bgMode: 'gradient', color1: '#0c0d10', color2: '#1b1916', textColor: '#f5f2eb', accentColor: '#d4b475', angle: 145, frame: 'hairline', align: 'left', radius: 'soft' }),
    font: 'editorial',
    layout: 'bars',
    badge: 'EDITION 2027',
    aspect: '4:5',
    accent_emoji: '✦',
    custom_bg: '',
    hearts: 142,
    sparkles: 89,
    fires: 64,
    downloads: 31,
    created_at: '2026-12-31T08:15:00.000Z',
  },
  {
    id: 'seed-2',
    edit_token: '',
    title: 'Run 1,000 Kilometers Before December',
    body: 'Consistency over intensity. Early morning miles, steady breath, and showing up even when the weather turns.',
    milestones: JSON.stringify([]),
    bars: JSON.stringify([
      { label: 'Distance Logged', target: '1,000 km', progress: 18 },
      { label: 'Half Marathons', target: '2 races', progress: 50 },
      { label: 'Mobility Sessions', target: '150 days', progress: 30 },
    ]),
    author: 'Marcus Chen',
    handle: '@marcus.moves',
    category: 'Health',
    theme: 'slate-cobalt',
    custom_style: JSON.stringify({ bgMode: 'gradient', color1: '#0c121e', color2: '#162844', textColor: '#f3f6fa', accentColor: '#7eb6ff', angle: 160, frame: 'minimal', align: 'left', radius: 'soft' }),
    font: 'geometric',
    layout: 'bars',
    badge: 'ATHLETICS • 2027',
    aspect: '9:16',
    accent_emoji: '↗',
    custom_bg: '',
    hearts: 98,
    sparkles: 52,
    fires: 117,
    downloads: 24,
    created_at: '2026-12-31T07:40:00.000Z',
  },
  {
    id: 'seed-3',
    edit_token: '',
    title: 'UNHURRIED',
    body: 'My word for 2027. Saying no to artificial urgency so I can say yes to craft, long dinners, and unfragmented attention.',
    milestones: JSON.stringify([]),
    bars: JSON.stringify([]),
    author: 'Sora Takahashi',
    handle: '@sora.studio',
    category: 'Mindfulness',
    theme: 'warm-paper',
    custom_style: JSON.stringify({ bgMode: 'solid', color1: '#f4f0e8', color2: '#eae3d5', textColor: '#181715', accentColor: '#8c5a2b', angle: 160, frame: 'double', align: 'center', radius: 'sharp' }),
    font: 'editorial',
    layout: 'word',
    badge: 'WORD OF THE YEAR',
    aspect: '1:1',
    accent_emoji: '◎',
    custom_bg: '',
    hearts: 215,
    sparkles: 134,
    fires: 41,
    downloads: 58,
    created_at: '2026-12-31T06:20:00.000Z',
  },
  {
    id: 'seed-4',
    edit_token: '',
    title: 'Two Passports Stamps, One Film Camera',
    body: 'Kyoto in spring, Patagonia in autumn. Leave space in the itinerary for conversations with strangers.',
    milestones: JSON.stringify(['Shoot 12 rolls of 35mm film', 'Learn conversational Japanese', 'Hike the W Trek']),
    bars: JSON.stringify([]),
    author: 'Camila Reyes',
    handle: '@camilawanders',
    category: 'Travel',
    theme: 'terracotta-dusk',
    custom_style: JSON.stringify({ bgMode: 'gradient', color1: '#1d100e', color2: '#461e17', textColor: '#fbf5f0', accentColor: '#e89b72', angle: 150, frame: 'hairline', align: 'left', radius: 'soft' }),
    font: 'bold',
    layout: 'checklist',
    badge: 'FIELD NOTES 2027',
    aspect: '4:5',
    accent_emoji: '✺',
    custom_bg: '',
    hearts: 176,
    sparkles: 91,
    fires: 88,
    downloads: 42,
    created_at: '2026-12-31T05:10:00.000Z',
  },
  {
    id: 'seed-5',
    edit_token: '',
    title: 'Build Calm, Profitable Software',
    body: 'Ship weekly, listen closely to real customers, and keep the product simple enough to explain in one sentence.',
    milestones: JSON.stringify(['Launch v1 in January', 'Reach 100 paying customers', 'Zero unnecessary meetings']),
    bars: JSON.stringify([
      { label: 'MRR Milestone', target: '$5,000', progress: 20 },
      { label: 'Customer Interviews', target: '50 calls', progress: 40 },
    ]),
    author: 'Devon Brooks',
    handle: '@devonships',
    category: 'Career',
    theme: 'forest-sage',
    custom_style: JSON.stringify({ bgMode: 'gradient', color1: '#0e1713', color2: '#1b2e24', textColor: '#f1f5f2', accentColor: '#9ec5ab', angle: 155, frame: 'minimal', align: 'left', radius: 'soft' }),
    font: 'mono',
    layout: 'manifesto',
    badge: 'BUILDER LOG',
    aspect: '1:1',
    accent_emoji: '◆',
    custom_bg: '',
    hearts: 129,
    sparkles: 74,
    fires: 153,
    downloads: 39,
    created_at: '2026-12-31T04:00:00.000Z',
  },
  {
    id: 'seed-6',
    edit_token: '',
    title: 'Sunday Dinners, Phones in a Basket',
    body: 'Host once a month. Cook from scratch, write down the recipes by hand, and make room around the table.',
    milestones: JSON.stringify(['Host 12 monthly dinners', 'Master handmade pasta', 'Print a year-end recipe zine']),
    bars: JSON.stringify([]),
    author: 'Nadia Al-Mansoor',
    handle: '@nadia.table',
    category: 'Relationships',
    theme: 'espresso-cream',
    custom_style: JSON.stringify({ bgMode: 'gradient', color1: '#181311', color2: '#2c221d', textColor: '#f7f1ea', accentColor: '#dfc3a3', angle: 140, frame: 'double', align: 'left', radius: 'soft' }),
    font: 'script',
    layout: 'quote',
    badge: '2027 TABLE',
    aspect: '4:5',
    accent_emoji: '❋',
    custom_bg: '',
    hearts: 184,
    sparkles: 112,
    fires: 59,
    downloads: 47,
    created_at: '2026-12-31T03:30:00.000Z',
  },
];

const existingCount = db.prepare('SELECT COUNT(*) as cnt FROM resolutions').get().cnt;
if (existingCount === 0) {
  const insert = db.prepare(`
    INSERT INTO resolutions (
      id, edit_token, title, body, milestones, bars, author, handle, category, theme,
      custom_style, font, layout, badge, aspect, accent_emoji, custom_bg,
      hearts, sparkles, fires, downloads, created_at
    ) VALUES (
      @id, @edit_token, @title, @body, @milestones, @bars, @author, @handle, @category, @theme,
      @custom_style, @font, @layout, @badge, @aspect, @accent_emoji, @custom_bg,
      @hearts, @sparkles, @fires, @downloads, @created_at
    )
  `);
  for (const row of SEED_RESOLUTIONS) {
    insert.run(row);
  }
}

function safeJson(val, fallback) {
  if (typeof val !== 'string') return val ?? fallback;
  try {
    return JSON.parse(val || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
}

function normalizeRow(row, includeToken = false) {
  const out = {
    ...row,
    milestones: safeJson(row.milestones, []),
    bars: safeJson(row.bars, []),
    custom_style: safeJson(row.custom_style, {}),
  };
  if (!includeToken) {
    delete out.edit_token;
  }
  return out;
}

async function supabaseFetch(endpoint, options = {}) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${endpoint}`, {
    ...options,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Supabase error ${res.status}: ${text}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

app.get('/api/health', (_req, res) => {
  const { cnt } = db.prepare('SELECT COUNT(*) as cnt FROM resolutions').get();
  res.json({ ok: true, count: cnt });
});

app.get('/api/resolutions', async (req, res) => {
  try {
    const { category, theme, sort = 'trending', q = '' } = req.query;

    if (useSupabase) {
      let data = await supabaseFetch('resolutions?select=*&order=created_at.desc');
      if (Array.isArray(data) && data.length === 0) {
        const seedRows = SEED_RESOLUTIONS.map((r) => ({
          ...r,
          milestones: safeJson(r.milestones, []),
          bars: safeJson(r.bars, []),
          custom_style: safeJson(r.custom_style, {}),
        }));
        await supabaseFetch('resolutions', {
          method: 'POST',
          headers: { Prefer: 'return=minimal' },
          body: JSON.stringify(seedRows),
        });
        data = seedRows;
      }
      let items = (data || []).map((r) => normalizeRow(r, false));
      if (category && category !== 'All') items = items.filter((r) => r.category === category);
      if (theme && theme !== 'All') items = items.filter((r) => r.theme === theme);
      if (q && String(q).trim()) {
        const needle = String(q).trim().toLowerCase();
        items = items.filter(
          (r) =>
            r.title.toLowerCase().includes(needle) ||
            r.body.toLowerCase().includes(needle) ||
            r.author.toLowerCase().includes(needle) ||
            (r.handle || '').toLowerCase().includes(needle)
        );
      }
      const sortScore = (r) => {
        if (sort === 'liked') return r.hearts || 0;
        if (sort === 'inspiring') return r.sparkles || 0;
        if (sort === 'fired') return r.fires || 0;
        if (sort === 'downloaded') return r.downloads || 0;
        return (r.hearts || 0) + (r.sparkles || 0) + (r.fires || 0) * 1.2 + (r.downloads || 0) * 1.5;
      };
      if (sort !== 'newest') {
        items.sort((a, b) => sortScore(b) - sortScore(a));
      }
      return res.json(items);
    }

    let sql = 'SELECT * FROM resolutions WHERE 1=1';
    const params = [];

    if (category && category !== 'All') {
      sql += ' AND category = ?';
      params.push(category);
    }
    if (theme && theme !== 'All') {
      sql += ' AND theme = ?';
      params.push(theme);
    }
    if (q && String(q).trim()) {
      sql += ' AND (LOWER(title) LIKE ? OR LOWER(body) LIKE ? OR LOWER(author) LIKE ? OR LOWER(handle) LIKE ?)';
      const like = `%${String(q).trim().toLowerCase()}%`;
      params.push(like, like, like, like);
    }

    if (sort === 'newest') {
      sql += ' ORDER BY created_at DESC';
    } else if (sort === 'liked') {
      sql += ' ORDER BY hearts DESC, created_at DESC';
    } else if (sort === 'inspiring') {
      sql += ' ORDER BY sparkles DESC, created_at DESC';
    } else if (sort === 'fired') {
      sql += ' ORDER BY fires DESC, created_at DESC';
    } else if (sort === 'downloaded') {
      sql += ' ORDER BY downloads DESC, created_at DESC';
    } else {
      sql += ' ORDER BY (hearts + sparkles + fires * 1.2 + downloads * 1.5) DESC, created_at DESC';
    }

    const rows = db.prepare(sql).all(...params);
    res.json(rows.map((r) => normalizeRow(r, false)));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to load resolutions' });
  }
});

function sanitizePayload(body = {}) {
  const cleanMilestones = Array.isArray(body.milestones)
    ? body.milestones.map((m) => String(m).trim()).filter(Boolean).slice(0, 5)
    : [];

  const cleanBars = Array.isArray(body.bars)
    ? body.bars
        .filter((b) => b && String(b.label || '').trim())
        .slice(0, 4)
        .map((b) => ({
          label: String(b.label).trim().slice(0, 40),
          target: String(b.target || '').trim().slice(0, 20),
          progress: Math.max(0, Math.min(100, Number(b.progress) || 0)),
        }))
    : [];

  const cs = body.custom_style && typeof body.custom_style === 'object' ? body.custom_style : {};
  const cleanStyle = {
    bgMode: ['solid', 'gradient', 'radial'].includes(cs.bgMode) ? cs.bgMode : 'gradient',
    color1: String(cs.color1 || '#0c0d10').slice(0, 20),
    color2: String(cs.color2 || '#1b1916').slice(0, 20),
    textColor: String(cs.textColor || '#f5f2eb').slice(0, 20),
    accentColor: String(cs.accentColor || '#d4b475').slice(0, 20),
    angle: Math.max(0, Math.min(360, Number(cs.angle) || 145)),
    frame: ['none', 'minimal', 'hairline', 'double'].includes(cs.frame) ? cs.frame : 'hairline',
    align: ['left', 'center'].includes(cs.align) ? cs.align : 'left',
    radius: ['sharp', 'soft', 'rounded'].includes(cs.radius) ? cs.radius : 'soft',
  };

  return {
    title: String(body.title || '').trim().slice(0, 120),
    body: String(body.body || '').trim().slice(0, 450),
    milestones: cleanMilestones,
    bars: cleanBars,
    author: String(body.author || '').trim().slice(0, 50) || 'Anonymous',
    handle: String(body.handle || '').trim().slice(0, 40),
    category: String(body.category || 'Personal').trim().slice(0, 30),
    theme: String(body.theme || 'custom').slice(0, 40),
    custom_style: cleanStyle,
    font: String(body.font || 'editorial').slice(0, 24),
    layout: String(body.layout || 'quote').slice(0, 24),
    badge: String(body.badge || '').trim().slice(0, 32) || 'EDITION 2027',
    aspect: ['9:16', '4:5', '1:1'].includes(body.aspect) ? body.aspect : '4:5',
    accent_emoji: String(body.accent_emoji || '✦').slice(0, 8),
    custom_bg: typeof body.custom_bg === 'string' && body.custom_bg.startsWith('data:image/') ? body.custom_bg : '',
  };
}

app.post('/api/resolutions', async (req, res) => {
  try {
    const clean = sanitizePayload(req.body);
    if (!clean.title || !clean.body) {
      return res.status(400).json({ error: 'Headline and resolution text are required.' });
    }

    const editToken = crypto.randomBytes(16).toString('hex');
    const record = {
      id: crypto.randomUUID(),
      edit_token: editToken,
      ...clean,
      milestones: JSON.stringify(clean.milestones),
      bars: JSON.stringify(clean.bars),
      custom_style: JSON.stringify(clean.custom_style),
      hearts: 1,
      sparkles: 1,
      fires: 0,
      downloads: 0,
      created_at: new Date().toISOString(),
    };

    if (useSupabase) {
      await supabaseFetch('resolutions', {
        method: 'POST',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({
          ...record,
          milestones: clean.milestones,
          bars: clean.bars,
          custom_style: clean.custom_style,
        }),
      });
      return res.status(201).json(normalizeRow(record, true));
    }

    db.prepare(`
      INSERT INTO resolutions (
        id, edit_token, title, body, milestones, bars, author, handle, category, theme,
        custom_style, font, layout, badge, aspect, accent_emoji, custom_bg,
        hearts, sparkles, fires, downloads, created_at
      ) VALUES (
        @id, @edit_token, @title, @body, @milestones, @bars, @author, @handle, @category, @theme,
        @custom_style, @font, @layout, @badge, @aspect, @accent_emoji, @custom_bg,
        @hearts, @sparkles, @fires, @downloads, @created_at
      )
    `).run(record);

    res.status(201).json(normalizeRow(record, true));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to publish resolution' });
  }
});

app.patch('/api/resolutions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const token = req.headers['x-edit-token'] || req.body?.edit_token;

    if (useSupabase) {
      const existing = await supabaseFetch(`resolutions?id=eq.${encodeURIComponent(id)}&select=*`);
      if (!existing?.length) return res.status(404).json({ error: 'Not found' });
      if (!existing[0].edit_token || existing[0].edit_token !== token) {
        return res.status(403).json({ error: 'Only the creator can edit this card.' });
      }
      const clean = sanitizePayload(req.body);
      if (!clean.title || !clean.body) {
        return res.status(400).json({ error: 'Headline and resolution text are required.' });
      }
      const updated = await supabaseFetch(`resolutions?id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify(clean),
      });
      return res.json(normalizeRow(updated[0], false));
    }

    const existing = db.prepare('SELECT * FROM resolutions WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'Not found' });
    if (!existing.edit_token || existing.edit_token !== token) {
      return res.status(403).json({ error: 'Only the creator can edit this card.' });
    }

    const clean = sanitizePayload(req.body);
    if (!clean.title || !clean.body) {
      return res.status(400).json({ error: 'Headline and resolution text are required.' });
    }

    db.prepare(`
      UPDATE resolutions SET
        title = @title,
        body = @body,
        milestones = @milestones,
        bars = @bars,
        author = @author,
        handle = @handle,
        category = @category,
        theme = @theme,
        custom_style = @custom_style,
        font = @font,
        layout = @layout,
        badge = @badge,
        aspect = @aspect,
        accent_emoji = @accent_emoji,
        custom_bg = @custom_bg
      WHERE id = @id
    `).run({
      id,
      ...clean,
      milestones: JSON.stringify(clean.milestones),
      bars: JSON.stringify(clean.bars),
      custom_style: JSON.stringify(clean.custom_style),
    });

    const updated = db.prepare('SELECT * FROM resolutions WHERE id = ?').get(id);
    res.json(normalizeRow(updated, false));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update resolution' });
  }
});

app.delete('/api/resolutions/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const token = req.headers['x-edit-token'];

    if (useSupabase) {
      const existing = await supabaseFetch(`resolutions?id=eq.${encodeURIComponent(id)}&select=id,edit_token`);
      if (!existing?.length) return res.status(404).json({ error: 'Not found' });
      if (!existing[0].edit_token || existing[0].edit_token !== token) {
        return res.status(403).json({ error: 'Only the creator can delete this card.' });
      }
      await supabaseFetch(`resolutions?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE' });
      return res.json({ ok: true });
    }

    const existing = db.prepare('SELECT * FROM resolutions WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'Not found' });
    if (!existing.edit_token || existing.edit_token !== token) {
      return res.status(403).json({ error: 'Only the creator can delete this card.' });
    }
    db.prepare('DELETE FROM resolutions WHERE id = ?').run(id);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete resolution' });
  }
});

app.post('/api/resolutions/:id/react', async (req, res) => {
  try {
    const { id } = req.params;
    const { type } = req.body || {};
    const allowed = ['hearts', 'sparkles', 'fires', 'downloads'];
    if (!allowed.includes(type)) {
      return res.status(400).json({ error: 'Invalid reaction type' });
    }

    if (useSupabase) {
      const existing = await supabaseFetch(`resolutions?id=eq.${encodeURIComponent(id)}&select=*`);
      if (!existing?.length) return res.status(404).json({ error: 'Not found' });
      const nextVal = (existing[0][type] || 0) + 1;
      const updated = await supabaseFetch(`resolutions?id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { Prefer: 'return=representation' },
        body: JSON.stringify({ [type]: nextVal }),
      });
      return res.json(normalizeRow(updated[0], false));
    }

    const row = db.prepare('SELECT * FROM resolutions WHERE id = ?').get(id);
    if (!row) return res.status(404).json({ error: 'Not found' });

    db.prepare(`UPDATE resolutions SET ${type} = ${type} + 1 WHERE id = ?`).run(id);
    const updated = db.prepare('SELECT * FROM resolutions WHERE id = ?').get(id);
    res.json(normalizeRow(updated, false));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update reaction' });
  }
});

const distDir = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Resolution Gallery API running on http://localhost:${PORT} (DB: ${useSupabase ? 'Supabase' : 'SQLite'})`);
});
