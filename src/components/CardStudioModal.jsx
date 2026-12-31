import React, { useState, useEffect } from 'react';
import { X, Sparkles, Download, Share2, Copy, Upload, Trash2, Smartphone, Send, Plus } from 'lucide-react';
import confetti from 'canvas-confetti';
import ResolutionCard from './ResolutionCard';
import { THEMES, FONTS, LAYOUTS, CATEGORIES, ASPECTS, ACCENT_MARKS } from '../themes';
import { downloadCardPng, copyCardImage, shareCardNative, getSocialShareUrls } from '../utils/exportCard';

export default function CardStudioModal({ initialDraft, editingId, editToken, onClose, onPublished, onUpdated, onToast }) {
  const defaultPreset = THEMES[initialDraft?.theme] || THEMES['obsidian-gold'];
  const [tab, setTab] = useState('content');

  const [draft, setDraft] = useState({
    title: initialDraft?.title || 'Build Things That Matter',
    body:
      initialDraft?.body ||
      'Less noise, deeper focus, and more moments worth remembering. Here is to a deliberate 2027.',
    milestones: initialDraft?.milestones?.length
      ? initialDraft.milestones
      : ['Start before feeling ready', 'Move 4x a week', 'Protect quiet mornings'],
    bars: initialDraft?.bars?.length
      ? initialDraft.bars
      : [
          { label: 'Books Read', target: '24', progress: 15 },
          { label: 'Deep Work Hours', target: '500h', progress: 20 },
        ],
    author: initialDraft?.author || '',
    handle: initialDraft?.handle || '',
    category: initialDraft?.category || 'Creativity',
    theme: initialDraft?.theme || 'obsidian-gold',
    custom_style: {
      bgMode: initialDraft?.custom_style?.bgMode || defaultPreset.bgMode,
      color1: initialDraft?.custom_style?.color1 || defaultPreset.color1,
      color2: initialDraft?.custom_style?.color2 || defaultPreset.color2,
      textColor: initialDraft?.custom_style?.textColor || defaultPreset.textColor,
      accentColor: initialDraft?.custom_style?.accentColor || defaultPreset.accentColor,
      angle: initialDraft?.custom_style?.angle ?? defaultPreset.angle,
      frame: initialDraft?.custom_style?.frame || 'hairline',
      align: initialDraft?.custom_style?.align || 'left',
      radius: initialDraft?.custom_style?.radius || 'soft',
    },
    font: initialDraft?.font || 'editorial',
    layout: initialDraft?.layout || 'bars',
    badge: initialDraft?.badge || 'EDITION 2027',
    aspect: initialDraft?.aspect || '4:5',
    accent_emoji: initialDraft?.accent_emoji || '✦',
    custom_bg: initialDraft?.custom_bg || '',
  });

  const [publishing, setPublishing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const update = (key, value) => setDraft((prev) => ({ ...prev, [key]: value }));

  const updateStyle = (key, value) =>
    setDraft((prev) => ({
      ...prev,
      custom_style: { ...prev.custom_style, [key]: value },
    }));

  const applyPreset = (preset) => {
    setDraft((prev) => ({
      ...prev,
      theme: preset.id,
      custom_style: {
        ...prev.custom_style,
        bgMode: preset.bgMode,
        color1: preset.color1,
        color2: preset.color2,
        textColor: preset.textColor,
        accentColor: preset.accentColor,
        angle: preset.angle,
      },
    }));
  };

  const handleMilestoneChange = (idx, val) => {
    const next = [...draft.milestones];
    next[idx] = val;
    update('milestones', next);
  };

  const addMilestone = () => {
    if (draft.milestones.length < 5) {
      update('milestones', [...draft.milestones, '']);
    }
  };

  const removeMilestone = (idx) => {
    update('milestones', draft.milestones.filter((_, i) => i !== idx));
  };

  const updateBar = (idx, field, val) => {
    const next = draft.bars.map((b, i) => (i === idx ? { ...b, [field]: val } : b));
    update('bars', next);
  };

  const addBar = () => {
    if (draft.bars.length < 4) {
      update('bars', [...draft.bars, { label: 'New Goal', target: '100%', progress: 10 }]);
    }
  };

  const removeBar = (idx) => {
    update('bars', draft.bars.filter((_, i) => i !== idx));
  };

  const handleBgUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      onToast('Please choose an image under 3 MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => update('custom_bg', reader.result);
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!draft.title.trim() || !draft.body.trim()) {
      setError('Please add your resolution headline and story.');
      return;
    }
    setError('');
    setPublishing(true);
    try {
      const payload = {
        ...draft,
        milestones: draft.milestones.map((m) => m.trim()).filter(Boolean),
        bars: draft.bars.filter((b) => b.label.trim()),
      };

      if (editingId && editToken) {
        const res = await fetch(`/api/resolutions/${editingId}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'x-edit-token': editToken,
          },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          const d = await res.json().catch(() => ({}));
          throw new Error(d.error || 'Could not update card');
        }
        const updated = await res.json();
        onUpdated(updated);
        onToast('Edition updated!');
        onClose();
        return;
      }

      const res = await fetch('/api/resolutions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Could not publish');
      }
      const created = await res.json();
      confetti({
        particleCount: 70,
        spread: 65,
        origin: { y: 0.6 },
        colors: ['#d4b475', '#f5f2eb', '#7eb6ff'],
      });
      onPublished(created);
      onToast('Published to the 2027 Gallery!');
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setPublishing(false);
    }
  };

  const handleExport = async (aspectKey) => {
    setExporting(true);
    try {
      await downloadCardPng(draft, aspectKey);
      onToast(`Downloaded ${ASPECTS[aspectKey].label} PNG`);
    } finally {
      setExporting(false);
    }
  };

  const handleCopy = async () => {
    setExporting(true);
    try {
      const ok = await copyCardImage(draft, draft.aspect);
      onToast(ok ? 'Card image copied to clipboard!' : 'Clipboard image copy unavailable — use Download PNG.');
    } catch {
      onToast('Could not copy image — use Download PNG.');
    } finally {
      setExporting(false);
    }
  };

  const handleNativeShare = async (aspectKey) => {
    setExporting(true);
    try {
      const result = await shareCardNative(draft, aspectKey);
      onToast(
        result.method === 'native'
          ? 'Shared!'
          : `Saved ${ASPECTS[aspectKey].label} PNG — ready to upload to Instagram!`
      );
    } catch {
      // cancelled
    } finally {
      setExporting(false);
    }
  };

  const shareUrls = getSocialShareUrls(draft);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 style={{ fontFamily: '"Playfair Display", serif', fontSize: '1.5rem' }}>
              {editingId ? 'Edit Your 2027 Edition' : '2027 Print & Card Studio'}
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Customize colors, gradients, resolution bars, and typography. Publish or export for social.
            </p>
          </div>
          <button type="button" className="btn btn-ghost" onClick={onClose} aria-label="Close studio">
            <X size={20} />
          </button>
        </div>

        <div className="studio-grid">
          {/* Left Column: Tabbed Controls */}
          <div>
            <div className="studio-tabs">
              <button
                type="button"
                className={`studio-tab ${tab === 'content' ? 'active' : ''}`}
                onClick={() => setTab('content')}
              >
                Content &amp; Bars
              </button>
              <button
                type="button"
                className={`studio-tab ${tab === 'style' ? 'active' : ''}`}
                onClick={() => setTab('style')}
              >
                Colors, Gradients &amp; Style
              </button>
            </div>

            {tab === 'content' ? (
              <div className="studio-controls">
                <div className="two-col">
                  <div>
                    <label className="field-label">Name or Alias (Optional)</label>
                    <input
                      className="input"
                      placeholder="Made-up name, alias, or leave blank"
                      value={draft.author}
                      onChange={(e) => update('author', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="field-label">Social Handle (Optional)</label>
                    <input
                      className="input"
                      placeholder="e.g. @alex.creates"
                      value={draft.handle}
                      onChange={(e) => update('handle', e.target.value)}
                    />
                  </div>
                </div>

                <div className="two-col">
                  <div>
                    <label className="field-label">Category</label>
                    <select
                      className="select"
                      value={draft.category}
                      onChange={(e) => update('category', e.target.value)}
                    >
                      {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="field-label">Layout Mode</label>
                    <select
                      className="select"
                      value={draft.layout}
                      onChange={(e) => update('layout', e.target.value)}
                    >
                      {LAYOUTS.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.name} — {l.desc}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="field-label">
                    {draft.layout === 'word' ? 'Word of 2027 *' : 'Resolution Headline *'}
                  </label>
                  <input
                    className="input"
                    maxLength={120}
                    value={draft.title}
                    onChange={(e) => update('title', e.target.value)}
                  />
                </div>

                <div>
                  <label className="field-label">Story / Intention *</label>
                  <textarea
                    className="textarea"
                    rows={3}
                    maxLength={450}
                    value={draft.body}
                    onChange={(e) => update('body', e.target.value)}
                  />
                </div>

                {(draft.layout === 'bars' || draft.layout === 'manifesto') && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <label className="field-label" style={{ marginBottom: 0 }}>
                        Resolution Progress Bars (up to 4)
                      </label>
                      {draft.bars.length < 4 && (
                        <button type="button" className="btn btn-ghost btn-sm" onClick={addBar}>
                          <Plus size={13} /> Add Bar
                        </button>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {draft.bars.map((bar, idx) => (
                        <div key={idx} className="bar-editor-row">
                          <input
                            className="input"
                            placeholder="Goal label (e.g. Books)"
                            value={bar.label}
                            onChange={(e) => updateBar(idx, 'label', e.target.value)}
                          />
                          <input
                            className="input"
                            placeholder="Target (e.g. 24)"
                            value={bar.target}
                            onChange={(e) => updateBar(idx, 'target', e.target.value)}
                          />
                          <input
                            type="range"
                            min={0}
                            max={100}
                            value={bar.progress}
                            onChange={(e) => updateBar(idx, 'progress', Number(e.target.value))}
                            title={`Progress: ${bar.progress}%`}
                          />
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ padding: 6 }}
                            onClick={() => removeBar(idx)}
                            aria-label="Remove bar"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {(draft.layout === 'checklist' || draft.layout === 'manifesto') && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <label className="field-label" style={{ marginBottom: 0 }}>
                        Milestones (up to 5)
                      </label>
                      {draft.milestones.length < 5 && (
                        <button type="button" className="btn btn-ghost btn-sm" onClick={addMilestone}>
                          <Plus size={13} /> Add Step
                        </button>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                      {draft.milestones.map((m, idx) => (
                        <div key={idx} style={{ display: 'flex', gap: 6 }}>
                          <input
                            className="input"
                            placeholder={`Milestone ${idx + 1}`}
                            value={m}
                            onChange={(e) => handleMilestoneChange(idx, e.target.value)}
                          />
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => removeMilestone(idx)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="studio-controls">
                <div>
                  <label className="field-label">Curated Editorial Presets</label>
                  <div className="swatch-grid">
                    {Object.values(THEMES).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        className={`swatch-btn ${draft.theme === t.id ? 'active' : ''}`}
                        onClick={() => applyPreset(t)}
                      >
                        <span
                          className="swatch-dot"
                          style={{
                            background:
                              t.bgMode === 'solid'
                                ? t.color1
                                : `linear-gradient(${t.angle}deg, ${t.color1}, ${t.color2})`,
                          }}
                        />
                        <span>{t.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="two-col">
                  <div>
                    <label className="field-label">Background Fill Mode</label>
                    <select
                      className="select"
                      value={draft.custom_style.bgMode}
                      onChange={(e) => updateStyle('bgMode', e.target.value)}
                    >
                      <option value="gradient">Linear Gradient</option>
                      <option value="radial">Radial Depth</option>
                      <option value="solid">Solid Matte</option>
                    </select>
                  </div>
                  <div>
                    <label className="field-label">
                      Gradient Angle ({draft.custom_style.angle}°)
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={360}
                      value={draft.custom_style.angle}
                      disabled={draft.custom_style.bgMode !== 'gradient'}
                      onChange={(e) => updateStyle('angle', Number(e.target.value))}
                      style={{ width: '100%', marginTop: 10 }}
                    />
                  </div>
                </div>

                <div>
                  <label className="field-label">Custom Palette Colors</label>
                  <div className="color-picker-row">
                    <label className="color-chip">
                      <span>Primary Bg</span>
                      <input
                        type="color"
                        value={draft.custom_style.color1}
                        onChange={(e) => updateStyle('color1', e.target.value)}
                      />
                    </label>
                    <label className="color-chip">
                      <span>Gradient 2</span>
                      <input
                        type="color"
                        value={draft.custom_style.color2}
                        onChange={(e) => updateStyle('color2', e.target.value)}
                      />
                    </label>
                    <label className="color-chip">
                      <span>Text</span>
                      <input
                        type="color"
                        value={draft.custom_style.textColor}
                        onChange={(e) => updateStyle('textColor', e.target.value)}
                      />
                    </label>
                    <label className="color-chip">
                      <span>Accent / Bars</span>
                      <input
                        type="color"
                        value={draft.custom_style.accentColor}
                        onChange={(e) => updateStyle('accentColor', e.target.value)}
                      />
                    </label>
                  </div>
                </div>

                <div className="two-col">
                  <div>
                    <label className="field-label">Typography</label>
                    <select
                      className="select"
                      value={draft.font}
                      onChange={(e) => update('font', e.target.value)}
                    >
                      {Object.values(FONTS).map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="field-label">Top Edition Label</label>
                    <input
                      className="input"
                      maxLength={32}
                      value={draft.badge}
                      onChange={(e) => update('badge', e.target.value)}
                    />
                  </div>
                </div>

                <div className="two-col">
                  <div>
                    <label className="field-label">Frame &amp; Alignment</label>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <select
                        className="select"
                        value={draft.custom_style.frame}
                        onChange={(e) => updateStyle('frame', e.target.value)}
                      >
                        <option value="hairline">Hairline Frame</option>
                        <option value="double">Double Print</option>
                        <option value="minimal">Minimal</option>
                        <option value="none">No Border</option>
                      </select>
                      <select
                        className="select"
                        value={draft.custom_style.align}
                        onChange={(e) => updateStyle('align', e.target.value)}
                      >
                        <option value="left">Align Left</option>
                        <option value="center">Center</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="field-label">Corner Radius</label>
                    <select
                      className="select"
                      value={draft.custom_style.radius}
                      onChange={(e) => updateStyle('radius', e.target.value)}
                    >
                      <option value="sharp">Sharp Print</option>
                      <option value="soft">Soft Editorial</option>
                      <option value="rounded">Rounded</option>
                    </select>
                  </div>
                </div>

                <div className="two-col">
                  <div>
                    <label className="field-label">Corner Mark</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                      {ACCENT_MARKS.map((em) => (
                        <button
                          key={em}
                          type="button"
                          className={`filter-pill ${draft.accent_emoji === em ? 'active' : ''}`}
                          style={{ padding: '5px 9px', fontSize: '0.9rem' }}
                          onClick={() => update('accent_emoji', em)}
                        >
                          {em}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="field-label">Photo Backdrop</label>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                      <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                        <Upload size={14} /> Upload Image
                        <input type="file" accept="image/*" hidden onChange={handleBgUpload} />
                      </label>
                      {draft.custom_bg && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() => update('custom_bg', '')}
                        >
                          <Trash2 size={14} /> Clear
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div style={{ color: '#f87171', fontSize: '0.86rem', marginTop: 12, fontWeight: 500 }}>
                {error}
              </div>
            )}
          </div>

          {/* Right Column: Live Preview & Export */}
          <div className="studio-preview-col">
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
              {Object.values(ASPECTS).map((a) => (
                <button
                  key={a.id}
                  type="button"
                  className={`filter-pill ${draft.aspect === a.id ? 'active' : ''}`}
                  onClick={() => update('aspect', a.id)}
                >
                  {a.label} ({a.id})
                </button>
              ))}
            </div>

            <div className="preview-stage">
              <ResolutionCard
                card={draft}
                maxWidth={draft.aspect === '9:16' ? '270px' : '345px'}
              />
            </div>

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: '100%', padding: '12px 20px', fontSize: '0.94rem' }}
              onClick={handleSave}
              disabled={publishing}
            >
              <Sparkles size={16} />
              {publishing
                ? 'Saving...'
                : editingId
                  ? 'Save Changes to Gallery'
                  : 'Publish to Public Gallery'}
            </button>

            <div className="share-grid">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={exporting}
                onClick={() => handleNativeShare('9:16')}
              >
                <Smartphone size={14} /> Share IG Story (9:16)
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={exporting}
                onClick={() => handleExport('4:5')}
              >
                <Download size={14} /> Download IG Post (4:5)
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={exporting}
                onClick={() => handleExport(draft.aspect)}
              >
                <Download size={14} /> Download ({draft.aspect})
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={exporting}
                onClick={handleCopy}
              >
                <Copy size={14} /> Copy Image
              </button>
            </div>

            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
              <a className="btn btn-ghost btn-sm" href={shareUrls.x} target="_blank" rel="noreferrer">
                <Share2 size={13} /> X / Twitter
              </a>
              <a className="btn btn-ghost btn-sm" href={shareUrls.threads} target="_blank" rel="noreferrer">
                <Send size={13} /> Threads
              </a>
              <a className="btn btn-ghost btn-sm" href={shareUrls.whatsapp} target="_blank" rel="noreferrer">
                WhatsApp
              </a>
              <a className="btn btn-ghost btn-sm" href={shareUrls.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
