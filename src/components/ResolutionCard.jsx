import React from 'react';
import { Check } from 'lucide-react';
import { FONTS, ASPECTS, resolveCardStyle } from '../themes';

export default function ResolutionCard({ card, aspectOverride, maxWidth = '100%' }) {
  const style = resolveCardStyle(card);
  const font = FONTS[card.font] || FONTS.editorial;
  const aspectKey = aspectOverride || card.aspect || '4:5';
  const aspectCfg = ASPECTS[aspectKey] || ASPECTS['4:5'];

  const hasCustomBg = Boolean(card.custom_bg);
  const textColor = hasCustomBg ? '#f5f2eb' : style.textColor;
  const mutedColor = hasCustomBg ? 'rgba(245, 242, 235, 0.78)' : style.mutedColor;
  const accentColor = hasCustomBg ? '#d4b475' : style.accentColor;
  const borderColor = hasCustomBg ? 'rgba(255, 255, 255, 0.22)' : style.borderColor;
  const surfaceTint = hasCustomBg ? 'rgba(255, 255, 255, 0.1)' : style.surfaceTint;

  const isWord = card.layout === 'word';
  const isChecklist =
    (card.layout === 'checklist' || card.layout === 'manifesto') &&
    Array.isArray(card.milestones) &&
    card.milestones.length > 0;
  const hasBars =
    (card.layout === 'bars' || card.layout === 'manifesto') &&
    Array.isArray(card.bars) &&
    card.bars.length > 0;

  return (
    <div
      style={{
        width: '100%',
        maxWidth,
        aspectRatio: aspectCfg.ratio,
        background: hasCustomBg ? '#09090b' : style.backgroundCss,
        color: textColor,
        borderRadius: style.radiusPx,
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: aspectKey === '9:16' ? '30px 24px' : '24px 24px',
        border: style.frame === 'none' ? 'none' : `1px solid ${borderColor}`,
        userSelect: 'none',
        textAlign: style.align,
      }}
    >
      {hasCustomBg && (
        <>
          <img
            src={card.custom_bg}
            alt="Custom backdrop"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              zIndex: 0,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(9,9,11,0.52) 0%, rgba(9,9,11,0.7) 55%, rgba(9,9,11,0.88) 100%)',
              zIndex: 0,
            }}
          />
        </>
      )}

      {/* Editorial Frame Overlay */}
      {(style.frame === 'hairline' || style.frame === 'double') && (
        <div
          style={{
            position: 'absolute',
            inset: '11px',
            borderRadius: `calc(${style.radiusPx} - 6px)`,
            border: `1px solid ${borderColor}`,
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />
      )}
      {style.frame === 'double' && (
        <div
          style={{
            position: 'absolute',
            inset: '16px',
            borderRadius: `calc(${style.radiusPx} - 9px)`,
            border: `1px solid ${borderColor}`,
            opacity: 0.65,
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />
      )}

      {/* Top Metadata Row */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
        }}
      >
        <span
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '0.66rem',
            fontWeight: 600,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            color: accentColor,
          }}
        >
          {card.badge || 'EDITION 2027'}
        </span>

        <span style={{ fontSize: '1.1rem', lineHeight: 1, color: accentColor }}>
          {card.accent_emoji || '✦'}
        </span>
      </div>

      {/* Center Content */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexDirection: 'column',
          gap: isWord ? '12px' : '10px',
          padding: '10px 0',
        }}
      >
        {card.category && (
          <div
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: '0.66rem',
              fontWeight: 600,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: mutedColor,
            }}
          >
            {card.category}
          </div>
        )}

        <h3
          style={{
            fontFamily: font.titleFont,
            fontSize: isWord
              ? 'clamp(1.9rem, 4vw, 2.5rem)'
              : card.font === 'script'
                ? '1.85rem'
                : card.font === 'mono'
                  ? '1.3rem'
                  : '1.52rem',
            lineHeight: 1.15,
            fontWeight: 700,
            letterSpacing: isWord ? '0.06em' : '-0.015em',
            wordBreak: 'break-word',
          }}
        >
          {card.title}
        </h3>

        <p
          style={{
            fontFamily: font.bodyFont,
            fontSize: '0.86rem',
            lineHeight: 1.55,
            color: mutedColor,
            whiteSpace: 'pre-wrap',
          }}
        >
          {card.body}
        </p>

        {/* Resolution Progress Bars */}
        {hasBars && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '9px', marginTop: '6px' }}>
            {card.bars.map((bar, idx) => (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '0.74rem',
                    fontWeight: 600,
                  }}
                >
                  <span>{bar.label}</span>
                  <span style={{ fontFamily: '"JetBrains Mono", monospace', color: accentColor }}>
                    {bar.target ? `${bar.target} · ` : ''}
                    {bar.progress}%
                  </span>
                </div>
                <div
                  style={{
                    height: '6px',
                    width: '100%',
                    borderRadius: '999px',
                    background: surfaceTint,
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${Math.max(4, Math.min(100, Number(bar.progress) || 0))}%`,
                      background: accentColor,
                      borderRadius: '999px',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Milestones Checklist */}
        {isChecklist && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '7px', marginTop: '6px' }}>
            {card.milestones.map((m, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '9px',
                  padding: '6px 10px',
                  borderRadius: '6px',
                  background: surfaceTint,
                  border: `1px solid ${borderColor}`,
                  fontSize: '0.78rem',
                  fontWeight: 500,
                  textAlign: 'left',
                }}
              >
                <span
                  style={{
                    width: '16px',
                    height: '16px',
                    borderRadius: '4px',
                    display: 'grid',
                    placeItems: 'center',
                    background: accentColor,
                    color: style.isLight && !hasCustomBg ? '#ffffff' : '#09090b',
                    flexShrink: 0,
                  }}
                >
                  <Check size={10} strokeWidth={3} />
                </span>
                <span>{m}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Signature */}
      <div
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: '10px',
          paddingTop: '12px',
          borderTop: `1px solid ${borderColor}`,
          textAlign: 'left',
        }}
      >
        <div>
          <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>
            {card.author?.trim() || 'Anonymous'}
          </div>
          {card.handle && (
            <div style={{ fontSize: '0.72rem', color: mutedColor }}>{card.handle}</div>
          )}
        </div>
        <div
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '0.64rem',
            letterSpacing: '0.1em',
            color: mutedColor,
            textTransform: 'uppercase',
          }}
        >
          2027 EDITION
        </div>
      </div>
    </div>
  );
}
