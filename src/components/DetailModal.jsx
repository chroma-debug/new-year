import React, { useState, useEffect } from 'react';
import { X, Heart, Sparkles, Flame, Download, Copy, Smartphone, Wand2, Share2, Pencil, Trash2 } from 'lucide-react';
import ResolutionCard from './ResolutionCard';
import { ASPECTS } from '../themes';
import { downloadCardPng, copyCardImage, shareCardNative, getSocialShareUrls } from '../utils/exportCard';

export default function DetailModal({ card, editToken, onClose, onReact, onRemix, onEdit, onDelete, onToast }) {
  const [exportAspect, setExportAspect] = useState(card.aspect || '4:5');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const shareUrls = getSocialShareUrls(card);

  const handleDownload = async (aspectKey) => {
    setBusy(true);
    try {
      await downloadCardPng(card, aspectKey);
      onReact(card.id, 'downloads');
      onToast(`Downloaded ${ASPECTS[aspectKey].label} PNG!`);
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async () => {
    setBusy(true);
    try {
      const ok = await copyCardImage(card, exportAspect);
      onToast(ok ? 'Image copied to clipboard!' : 'Clipboard image copy unavailable — use Download PNG.');
    } catch {
      onToast('Could not copy image — use Download PNG.');
    } finally {
      setBusy(false);
    }
  };

  const handleIgShare = async (aspectKey) => {
    setBusy(true);
    try {
      const res = await shareCardNative(card, aspectKey);
      onReact(card.id, 'downloads');
      onToast(
        res.method === 'native'
          ? 'Shared!'
          : `Saved ${ASPECTS[aspectKey].label} PNG — ready to post to Instagram!`
      );
    } catch {
      // cancelled
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-panel" style={{ maxWidth: '880px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 style={{ fontFamily: '"Playfair Display", serif', fontSize: '1.45rem' }}>
              {card.author?.trim() || 'Anonymous'} — 2027 Edition
            </h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Download in any format, share to IG Stories, or remix this card style.
            </p>
          </div>
          <button type="button" className="btn btn-ghost" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="studio-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'center' }}>
              {Object.values(ASPECTS).map((a) => (
                <button
                  key={a.id}
                  type="button"
                  className={`filter-pill ${exportAspect === a.id ? 'active' : ''}`}
                  onClick={() => setExportAspect(a.id)}
                >
                  {a.label}
                </button>
              ))}
            </div>
            <ResolutionCard
              card={card}
              aspectOverride={exportAspect}
              maxWidth={exportAspect === '9:16' ? '260px' : '340px'}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div>
              <div className="field-label">Reactions</div>
              <div className="reaction-group">
                <button type="button" className="react-btn" onClick={() => onReact(card.id, 'hearts')}>
                  <Heart size={14} color="#fb7185" /> {card.hearts}
                </button>
                <button type="button" className="react-btn" onClick={() => onReact(card.id, 'sparkles')}>
                  <Sparkles size={14} color="#d4b475" /> {card.sparkles}
                </button>
                <button type="button" className="react-btn" onClick={() => onReact(card.id, 'fires')}>
                  <Flame size={14} color="#fb923c" /> {card.fires}
                </button>
              </div>
            </div>

            <div>
              <div className="field-label">Export &amp; Instagram</div>
              <div className="share-grid">
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  disabled={busy}
                  onClick={() => handleIgShare('9:16')}
                >
                  <Smartphone size={14} /> IG Story (9:16)
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={busy}
                  onClick={() => handleDownload('4:5')}
                >
                  <Download size={14} /> IG Post (4:5)
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={busy}
                  onClick={() => handleDownload('1:1')}
                >
                  <Download size={14} /> Square (1:1)
                </button>
                <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={handleCopy}>
                  <Copy size={14} /> Copy Image
                </button>
              </div>
            </div>

            <div>
              <div className="field-label">Share Elsewhere</div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <a className="btn btn-secondary btn-sm" href={shareUrls.x} target="_blank" rel="noreferrer">
                  <Share2 size={13} /> X / Twitter
                </a>
                <a className="btn btn-secondary btn-sm" href={shareUrls.threads} target="_blank" rel="noreferrer">
                  Threads
                </a>
                <a className="btn btn-secondary btn-sm" href={shareUrls.whatsapp} target="_blank" rel="noreferrer">
                  WhatsApp
                </a>
                <a className="btn btn-secondary btn-sm" href={shareUrls.linkedin} target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
              </div>
            </div>

            <div style={{ marginTop: 'auto', paddingTop: '12px', borderTop: '1px solid var(--border-hairline)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ width: '100%' }}
                onClick={() => {
                  onClose();
                  onRemix(card);
                }}
              >
                <Wand2 size={15} /> Remix This Style
              </button>

              {editToken && (
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => {
                      onClose();
                      onEdit(card);
                    }}
                  >
                    <Pencil size={13} /> Edit My Card
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: '#f87171' }}
                    onClick={() => onDelete(card.id)}
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
