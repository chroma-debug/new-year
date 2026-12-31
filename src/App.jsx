import React, { useEffect, useState, useCallback } from 'react';
import {
  Sparkles,
  Plus,
  Search,
  Heart,
  Flame,
  Download,
  Share2,
  TrendingUp,
  Clock,
} from 'lucide-react';
import ResolutionCard from './components/ResolutionCard';
import CardStudioModal from './components/CardStudioModal';
import DetailModal from './components/DetailModal';
import { CATEGORIES, THEMES } from './themes';
import { downloadCardPng, shareCardNative } from './utils/exportCard';

const TOKENS_KEY = 'resolve_2027_edit_tokens';
const REACTIONS_KEY = 'resolve_2027_reactions';

function loadJsonStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || '{}');
  } catch {
    return {};
  }
}

export default function App() {
  const [resolutions, setResolutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [themeFilter, setThemeFilter] = useState('All');
  const [sort, setSort] = useState('trending');
  const [search, setSearch] = useState('');

  const [studioOpen, setStudioOpen] = useState(false);
  const [remixDraft, setRemixDraft] = useState(null);
  const [editingCard, setEditingCard] = useState(null);
  const [selectedCard, setSelectedCard] = useState(null);
  const [editTokens, setEditTokens] = useState(() => loadJsonStorage(TOKENS_KEY));
  const [toast, setToast] = useState('');
  const [reactedIds, setReactedIds] = useState(() => loadJsonStorage(REACTIONS_KEY));

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? '' : curr));
    }, 3200);
  }, []);

  const fetchResolutions = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (category !== 'All') params.set('category', category);
      if (themeFilter !== 'All') params.set('theme', themeFilter);
      params.set('sort', sort);
      if (search.trim()) params.set('q', search.trim());

      const res = await fetch(`/api/resolutions?${params.toString()}`);
      const data = await res.json();
      setResolutions(Array.isArray(data) ? data : []);
    } catch {
      showToast('Could not load gallery.');
    } finally {
      setLoading(false);
    }
  }, [category, themeFilter, sort, search, showToast]);

  useEffect(() => {
    fetchResolutions();
  }, [fetchResolutions]);

  const handleReact = async (id, type) => {
    const key = `${id}:${type}`;
    if (type !== 'downloads' && reactedIds[key]) return;

    if (type !== 'downloads') {
      setReactedIds((prev) => {
        const next = { ...prev, [key]: true };
        localStorage.setItem(REACTIONS_KEY, JSON.stringify(next));
        return next;
      });
    }
    setResolutions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [type]: (item[type] || 0) + 1 } : item))
    );
    if (selectedCard?.id === id) {
      setSelectedCard((prev) => (prev ? { ...prev, [type]: (prev[type] || 0) + 1 } : prev));
    }

    try {
      await fetch(`/api/resolutions/${id}/react`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type }),
      });
    } catch {
      // optimistic UI already updated
    }
  };

  const handlePublished = (created) => {
    if (created.edit_token) {
      const next = { ...editTokens, [created.id]: created.edit_token };
      setEditTokens(next);
      localStorage.setItem(TOKENS_KEY, JSON.stringify(next));
    }
    const clean = { ...created };
    delete clean.edit_token;
    setResolutions((prev) => [clean, ...prev]);
  };

  const handleUpdated = (updated) => {
    setResolutions((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
  };

  const handleDelete = async (id) => {
    const token = editTokens[id];
    if (!token) return;
    try {
      const res = await fetch(`/api/resolutions/${id}`, {
        method: 'DELETE',
        headers: { 'x-edit-token': token },
      });
      if (res.ok) {
        setResolutions((prev) => prev.filter((item) => item.id !== id));
        setSelectedCard(null);
        showToast('Card removed from gallery.');
      }
    } catch {
      showToast('Could not delete card.');
    }
  };

  const handleQuickDownload = async (e, card) => {
    e.stopPropagation();
    await downloadCardPng(card, card.aspect);
    handleReact(card.id, 'downloads');
    showToast('Downloaded high-res PNG!');
  };

  const handleQuickShare = async (e, card) => {
    e.stopPropagation();
    try {
      const res = await shareCardNative(card, '9:16');
      handleReact(card.id, 'downloads');
      showToast(
        res.method === 'native'
          ? 'Shared!'
          : 'Saved 9:16 IG Story PNG — ready to share!'
      );
    } catch {
      // cancelled
    }
  };

  const openRemix = (card) => {
    setEditingCard(null);
    setRemixDraft({
      theme: card.theme,
      custom_style: card.custom_style,
      font: card.font,
      layout: card.layout,
      category: card.category,
      accent_emoji: card.accent_emoji,
      aspect: card.aspect,
      badge: card.badge,
      bars: card.bars,
    });
    setStudioOpen(true);
  };

  const openEdit = (card) => {
    setRemixDraft(card);
    setEditingCard(card);
    setStudioOpen(true);
  };

  const totalCheers = resolutions.reduce(
    (sum, r) => sum + (r.hearts || 0) + (r.sparkles || 0) + (r.fires || 0),
    0
  );

  return (
    <>
      <div className="paper-grain" />

      <div className="app-shell">
        {/* Clean Editorial Masthead */}
        <header className="masthead">
          <div className="brand">
            <div className="brand-mark">2027</div>
            <div>
              <div className="brand-title">Resolve Gallery</div>
              <div className="brand-sub">Curated New Year&apos;s Editions</div>
            </div>
          </div>

          <div className="nav-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setEditingCard(null);
                setRemixDraft(null);
                setStudioOpen(true);
              }}
            >
              <Plus size={15} /> Create Edition
            </button>
          </div>
        </header>

        {/* Editorial Split Hero */}
        <section className="hero">
          <div>
            <div className="hero-kicker">ANNUAL ARCHIVE • 2027</div>
            <h1>Design Your 2027 Resolution. Publish or Export for Print &amp; Social.</h1>
          </div>

          <div className="hero-right">
            <p>
              Craft bespoke resolution cards with custom gradients, progress bars, and editorial
              typography. Share to the public archive or export crisp 9:16 &amp; 4:5 editions for
              Instagram Stories, Posts, and X.
            </p>
            <div className="hero-cta-row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setEditingCard(null);
                  setRemixDraft(null);
                  setStudioOpen(true);
                }}
              >
                <Sparkles size={16} /> Open Card Studio
              </button>
              <a className="btn btn-secondary" href="#gallery">
                Browse Archive ({resolutions.length})
              </a>
            </div>
            <div className="hero-metrics">
              <span>
                <strong>{resolutions.length}</strong> EDITIONS
              </span>
              <span>
                <strong>{totalCheers.toLocaleString()}</strong> CHEERS
              </span>
              <span>9:16 · 4:5 · 1:1 EXPORT</span>
            </div>
          </div>
        </section>

        {/* Filter Toolbar */}
        <section id="gallery" className="toolbar">
          <div className="toolbar-top">
            <div className="search-box">
              <Search size={16} />
              <input
                className="search-input"
                placeholder="Search resolutions, names, or @handles..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="sort-group" style={{ flexWrap: 'wrap' }}>
              {[
                { id: 'trending', label: 'Most Interacted', Icon: TrendingUp },
                { id: 'liked', label: 'Most Liked', Icon: Heart },
                { id: 'inspiring', label: 'Most Inspiring', Icon: Sparkles },
                { id: 'fired', label: 'Most Fired Up', Icon: Flame },
                { id: 'downloaded', label: 'Most Saved', Icon: Download },
                { id: 'newest', label: 'Latest', Icon: Clock },
              ].map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  className={`filter-pill ${sort === id ? 'active' : ''}`}
                  onClick={() => setSort(id)}
                >
                  <Icon size={12} style={{ marginRight: 5, verticalAlign: '-1px' }} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="pill-row">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-pill ${category === cat ? 'active' : ''}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="pill-row">
            <button
              type="button"
              className={`filter-pill ${themeFilter === 'All' ? 'active' : ''}`}
              onClick={() => setThemeFilter('All')}
            >
              All Palettes
            </button>
            {Object.values(THEMES).map((t) => (
              <button
                key={t.id}
                type="button"
                className={`filter-pill ${themeFilter === t.id ? 'active' : ''}`}
                onClick={() => setThemeFilter(t.id)}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
              >
                <span
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: '3px',
                    background:
                      t.bgMode === 'solid'
                        ? t.color1
                        : `linear-gradient(${t.angle}deg, ${t.color1}, ${t.color2})`,
                    display: 'inline-block',
                    border: '1px solid rgba(255,255,255,0.2)',
                  }}
                />
                {t.name}
              </button>
            ))}
          </div>
        </section>

        {/* Gallery Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '70px 0', color: 'var(--text-secondary)' }}>
            Loading archive...
          </div>
        ) : resolutions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '70px 0', color: 'var(--text-secondary)' }}>
            <p style={{ marginBottom: 16 }}>No editions match that filter.</p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setCategory('All');
                setThemeFilter('All');
                setSearch('');
              }}
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="gallery-grid">
            {resolutions.map((card) => (
              <article key={card.id} className="gallery-item">
                <div className="gallery-card-frame" onClick={() => setSelectedCard(card)}>
                  <ResolutionCard card={card} aspectOverride="4:5" />
                </div>

                <div className="card-footer-bar">
                  <div className="reaction-group">
                    <button
                      type="button"
                      className={`react-btn ${reactedIds[`${card.id}:hearts`] ? 'reacted' : ''}`}
                      onClick={() => handleReact(card.id, 'hearts')}
                      title="Love"
                    >
                      <Heart size={12} color="#fb7185" /> {card.hearts}
                    </button>
                    <button
                      type="button"
                      className={`react-btn ${reactedIds[`${card.id}:sparkles`] ? 'reacted' : ''}`}
                      onClick={() => handleReact(card.id, 'sparkles')}
                      title="Inspiring"
                    >
                      <Sparkles size={12} color="#d4b475" /> {card.sparkles}
                    </button>
                    <button
                      type="button"
                      className={`react-btn ${reactedIds[`${card.id}:fires`] ? 'reacted' : ''}`}
                      onClick={() => handleReact(card.id, 'fires')}
                      title="Fire"
                    >
                      <Flame size={12} color="#fb923c" /> {card.fires}
                    </button>
                  </div>

                  <div className="reaction-group">
                    <button
                      type="button"
                      className="react-btn"
                      onClick={(e) => handleQuickDownload(e, card)}
                      title="Download PNG"
                    >
                      <Download size={12} />
                    </button>
                    <button
                      type="button"
                      className="react-btn"
                      onClick={(e) => handleQuickShare(e, card)}
                      title="Share IG Story (9:16)"
                    >
                      <Share2 size={12} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Studio Modal */}
      {studioOpen && (
        <CardStudioModal
          initialDraft={remixDraft}
          editingId={editingCard?.id}
          editToken={editingCard ? editTokens[editingCard.id] : null}
          onClose={() => {
            setStudioOpen(false);
            setEditingCard(null);
          }}
          onPublished={handlePublished}
          onUpdated={handleUpdated}
          onToast={showToast}
        />
      )}

      {/* Detail / Share Modal */}
      {selectedCard && (
        <DetailModal
          card={selectedCard}
          editToken={editTokens[selectedCard.id]}
          onClose={() => setSelectedCard(null)}
          onReact={handleReact}
          onRemix={openRemix}
          onEdit={openEdit}
          onDelete={handleDelete}
          onToast={showToast}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
