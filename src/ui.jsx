// src/ui.jsx
// ============ Shared UI Components ============
import React, { useState, useEffect, useRef } from 'react';
import { Star, Gift, Search } from 'lucide-react';
import { THEME } from './config';

export function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600;700;800&family=Manrope:wght@600;700;800;900&display=swap');
      .display-font { font-family: 'Prompt', 'Manrope', sans-serif; letter-spacing: -0.02em; }

      @keyframes starPop {
        0%   { transform: scale(0.3) rotate(-180deg); opacity: 0; }
        50%  { transform: scale(1.4) rotate(0deg); opacity: 1; }
        75%  { transform: scale(0.95); }
        100% { transform: scale(1); opacity: 1; }
      }
      @keyframes starGlow {
        0%, 100% { filter: drop-shadow(0 0 4px rgba(251, 191, 36, 0.4)); }
        50%      { filter: drop-shadow(0 0 14px rgba(251, 191, 36, 0.9)); }
      }
      @keyframes sparkleFly {
        0%   { transform: translate(0, 0) scale(0); opacity: 1; }
        50%  { opacity: 1; }
        100% { transform: translate(var(--tx), var(--ty)) scale(1.2); opacity: 0; }
      }
      @keyframes pulseRing {
        0%   { transform: scale(0.6); opacity: 0.8; }
        100% { transform: scale(2.4); opacity: 0; }
      }
      @keyframes fadeInUp {
        from { opacity: 0; transform: translateY(8px); }
        to   { opacity: 1; transform: translateY(0); }
      }
      @keyframes modalScaleIn {
        from { opacity: 0; transform: scale(0.94); }
        to   { opacity: 1; transform: scale(1); }
      }
      @keyframes backdropIn {
        from { opacity: 0; }
        to   { opacity: 1; }
      }
      @keyframes float {
        0%, 100% { transform: translateY(0px); }
        50%      { transform: translateY(-10px); }
      }
      @keyframes floatSlow {
        0%, 100% { transform: translate(0, 0) rotate(0deg); }
        33% { transform: translate(15px, -15px) rotate(2deg); }
        66% { transform: translate(-10px, 10px) rotate(-2deg); }
      }
      @keyframes blob {
        0%, 100% { transform: translate(0, 0) scale(1); }
        33% { transform: translate(20px, -30px) scale(1.1); }
        66% { transform: translate(-15px, 20px) scale(0.95); }
      }
      @keyframes spinSlow {
        from { transform: rotate(0deg); }
        to   { transform: rotate(360deg); }
      }
      @keyframes gradientShift {
        0%, 100% { background-position: 0% 50%; }
        50%      { background-position: 100% 50%; }
      }
      @keyframes bubblePop {
        0% { transform: translateX(-50%) scale(0.8); opacity: 0; }
        100% { transform: translateX(-50%) scale(1); opacity: 1; }
      }
      .star-filled {
        animation: starPop 0.6s cubic-bezier(0.34, 1.56, 0.64, 1) both, starGlow 2.5s ease-in-out 0.6s infinite;
      }
      .star-just-earned::after {
        content: '';
        position: absolute;
        inset: -8px;
        border-radius: 50%;
        border: 2px solid #FBBF24;
        animation: pulseRing 1.2s ease-out 3;
        pointer-events: none;
      }
      .sparkle {
        position: absolute;
        width: 6px; height: 6px;
        background: #FBBF24;
        border-radius: 50%;
        pointer-events: none;
        animation: sparkleFly 1s ease-out forwards;
      }
      .card-shadow {
        box-shadow: 0 1px 3px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.04);
      }
      .card-shadow-lg {
        box-shadow: 0 4px 16px rgba(0,0,0,0.06), 0 12px 40px rgba(0,0,0,0.08);
      }
      .card-shadow-xl {
        box-shadow: 0 8px 24px rgba(0,0,0,0.08), 0 24px 60px rgba(0,0,0,0.12);
      }
      .card-shadow-purple {
        box-shadow: 0 10px 30px rgba(124, 58, 237, 0.25), 0 4px 8px rgba(124, 58, 237, 0.15);
      }
      .fade-in { animation: fadeInUp 0.4s ease-out both; }
      .backdrop-in { animation: backdropIn 0.2s ease-out both; }
      .float-anim { animation: float 3s ease-in-out infinite; }
      .float-slow { animation: floatSlow 8s ease-in-out infinite; }
      .blob-anim { animation: blob 12s ease-in-out infinite; }
      .spin-slow { animation: spinSlow 30s linear infinite; }
      .gradient-shift {
        background-size: 200% 200%;
        animation: gradientShift 8s ease infinite;
      }
      .bubble-pop { animation: bubblePop 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) both; }

      .form-input {
        width: 100%;
        padding: 10px 12px;
        border-radius: 10px;
        border: 1px solid #E5E7EB;
        background: #FFFFFF;
        font-size: 14px;
        transition: all 0.15s;
        outline: none;
        font-family: inherit;
        color: #111827;
      }
      .form-input:focus {
        border-color: #111827;
        box-shadow: 0 0 0 3px rgba(17, 24, 39, 0.06);
      }
      .form-input::placeholder { color: #9CA3AF; }

      @media (max-width: 480px) {
        .hide-on-mobile { display: none !important; }
      }

      html, body {
        max-width: 100vw;
        overflow-x: hidden;
      }

      button, a, input, select {
        min-height: 36px;
      }

      /* ✨✨ Modal overlay - พื้นหลังดำโปร่งใส + blur สวยๆ ✨✨ */
      .modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 50;
        background-color: rgba(17, 24, 39, 0.65);
        backdrop-filter: blur(6px) saturate(180%);
        -webkit-backdrop-filter: blur(6px) saturate(180%);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 8px;
        animation: backdropIn 0.25s ease-out both;
      }

      /* Fallback - กันกรณี backdrop-filter ไม่ทำงาน */
      @supports not (backdrop-filter: blur(6px)) {
        .modal-overlay {
          background-color: rgba(17, 24, 39, 0.75);
        }
      }

      .modal-container {
        background: #fff;
        width: 100%;
        max-width: 26rem;
        max-height: 100vh;
        max-height: 100dvh;
        max-height: 100svh;
        max-height: calc(100dvh - 16px);
        display: flex;
        flex-direction: column;
        border-radius: 1.25rem;
        overflow: hidden;
        animation: modalScaleIn 0.25s cubic-bezier(0.34, 1.56, 0.64, 1) both;
        box-shadow: 0 8px 24px rgba(0,0,0,0.15), 0 24px 60px rgba(0,0,0,0.25);
      }

      @media (min-width: 640px) {
        .modal-overlay {
          padding: 1rem;
        }
        .modal-container {
          max-width: 28rem;
          max-height: calc(100dvh - 2rem);
          border-radius: 1.5rem;
        }
      }

      body.modal-open {
        overflow: hidden;
        position: fixed;
        width: 100%;
        height: 100%;
      }
    `}</style>
  );
}

export function StationNumberIcon({ number, color = THEME.purple, size = 32, variant = 'gradient' }) {
  const lightColor = color + '60';

  if (variant === 'gradient') {
    return (
      <span
        className="display-font font-extrabold leading-none select-none"
        style={{
          fontSize: `${size}px`,
          background: `linear-gradient(135deg, ${color} 0%, ${lightColor} 100%)`,
          backgroundClip: 'text',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          letterSpacing: '-0.05em',
          textShadow: `0 2px 8px ${color}30`,
          fontFamily: '"Manrope", "Prompt", sans-serif',
          fontWeight: 900
        }}>
        {number}
      </span>
    );
  }

  if (variant === 'solid') {
    return (
      <span
        className="display-font font-extrabold leading-none select-none"
        style={{
          fontSize: `${size}px`,
          color: color,
          letterSpacing: '-0.05em',
          fontFamily: '"Manrope", "Prompt", sans-serif',
          fontWeight: 900,
          textShadow: `0 2px 6px ${color}30`
        }}>
        {number}
      </span>
    );
  }

  return (
    <span
      className="display-font font-extrabold leading-none select-none"
      style={{
        fontSize: `${size}px`,
        color: 'transparent',
        WebkitTextStroke: `2px ${color}`,
        letterSpacing: '-0.05em',
        fontFamily: '"Manrope", "Prompt", sans-serif',
        fontWeight: 900
      }}>
      {number}
    </span>
  );
}

export function StarProgress({ count, total, dark }) {
  const [justEarned, setJustEarned] = useState(-1);
  const [sparkles, setSparkles] = useState([]);
  const prevCount = useRef(count);

  useEffect(() => {
    if (count > prevCount.current) {
      const newStarIndex = count - 1;
      setJustEarned(newStarIndex);

      const newSparkles = Array.from({ length: 8 }, (_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        return {
          id: Date.now() + i,
          starIndex: newStarIndex,
          tx: `${Math.cos(angle) * 40}px`,
          ty: `${Math.sin(angle) * 40}px`,
        };
      });
      setSparkles(newSparkles);

      const t1 = setTimeout(() => setSparkles([]), 1100);
      const t2 = setTimeout(() => setJustEarned(-1), 3600);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    }
    prevCount.current = count;
  }, [count]);

  return (
    <div className="flex justify-center items-center gap-1.5 sm:gap-4 py-3 relative flex-wrap">
      {Array.from({ length: total }).map((_, i) => {
        const filled = i < count;
        const isJustEarned = i === justEarned;
        return (
          <div key={i} className="relative">
            <div className={`relative ${isJustEarned ? 'star-just-earned' : ''}`} style={{ width: 36, height: 36 }}>
              <Star
                size={36}
                fill={filled ? THEME.amber : 'none'}
                stroke={filled ? THEME.amber : (dark ? 'rgba(255,255,255,0.3)' : '#D1D5DB')}
                strokeWidth={1.5}
                className={filled ? 'star-filled' : ''}
                style={!filled ? { opacity: dark ? 1 : 0.5 } : {}}
              />
            </div>
            {sparkles.filter(s => s.starIndex === i).map(s => (
              <span key={s.id} className="sparkle"
                style={{ left: '50%', top: '50%', '--tx': s.tx, '--ty': s.ty }} />
            ))}
          </div>
        );
      })}
    </div>
  );
}

export function FormSection({ number, title, children }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-1.5">
        <div className="w-1 h-3 rounded-full" style={{ background: THEME.charcoal }} />
        <div className="text-[10px] font-bold tracking-wider" style={{ color: THEME.charcoal }}>{title}</div>
      </div>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

export function FormField({ label, icon, error, required, children }) {
  return (
    <div>
      <label className="flex items-center gap-1 text-[11px] font-semibold mb-1" style={{ color: THEME.charcoal }}>
        <span style={{ color: THEME.slate }}>{icon}</span>
        {label}
        {required && <span style={{ color: THEME.red }}>*</span>}
      </label>
      {children}
      {error && <p className="text-[10px] mt-0.5 flex items-center gap-1" style={{ color: THEME.red }}>⚠ {error}</p>}
    </div>
  );
}

export function Autocomplete({ value, onChange, options, placeholder, dropUp = true }) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  const filtered = value.trim() === ''
    ? options.slice(0, 8)
    : options.filter(o => o.includes(value.trim())).slice(0, 8);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setHighlight(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleKeyDown = (e) => {
    if (!isOpen) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlight(prev => Math.min(prev + 1, filtered.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight(prev => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlight >= 0 && filtered[highlight]) {
        select(filtered[highlight]);
      } else if (filtered.length === 1) {
        select(filtered[0]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setHighlight(-1);
    }
  };

  const select = (option) => {
    onChange(option);
    setIsOpen(false);
    setHighlight(-1);
    inputRef.current?.blur();
  };

  const dropdownStyle = dropUp
    ? { bottom: '100%', marginBottom: '4px' }
    : { top: '100%', marginTop: '4px' };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={e => { onChange(e.target.value); setIsOpen(true); setHighlight(-1); }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          className="form-input"
          style={{ paddingRight: '32px' }}
          placeholder={placeholder}
          autoComplete="off"
        />
        <Search size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
          style={{ color: THEME.slate }} />
      </div>

      {isOpen && filtered.length > 0 && (
        <div className="absolute z-40 left-0 right-0 rounded-lg card-shadow-lg overflow-hidden max-h-40 overflow-y-auto"
          style={{
            background: THEME.surface,
            border: `1px solid ${THEME.border}`,
            ...dropdownStyle
          }}>
          {filtered.map((option, i) => (
            <button key={option} type="button"
              onClick={() => select(option)}
              onMouseEnter={() => setHighlight(i)}
              className="w-full text-left px-3 py-2 text-sm transition flex items-center justify-between"
              style={{
                background: highlight === i ? THEME.purpleBg : 'transparent',
                color: highlight === i ? THEME.purple : THEME.charcoal,
                fontWeight: highlight === i ? 600 : 400
              }}>
              <span>{option}</span>
              {highlight === i && <span className="text-xs">↵</span>}
            </button>
          ))}
        </div>
      )}

      {isOpen && filtered.length === 0 && value.trim() !== '' && (
        <div className="absolute z-40 left-0 right-0 rounded-lg card-shadow-lg p-2 text-center text-xs"
          style={{
            background: THEME.surface,
            border: `1px solid ${THEME.border}`,
            color: THEME.slate,
            ...dropdownStyle
          }}>
          ไม่พบจังหวัดที่ค้นหา
        </div>
      )}
    </div>
  );
}

export function ScoreBarWithBubble({ value, max = 5, color = THEME.purple, lightColor = THEME.purpleLight }) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100));
  const hasValue = value > 0;

  return (
    <div className="relative pt-7 pb-1">
      {hasValue && (
        <div className="absolute bubble-pop pointer-events-none z-10"
          style={{
            left: `${percent}%`,
            top: '0px',
            transform: 'translateX(-50%)'
          }}>
          <div className="relative px-2 py-0.5 rounded-md text-[11px] font-extrabold whitespace-nowrap"
            style={{
              background: color,
              color: '#fff',
              boxShadow: `0 4px 10px ${color}50`
            }}>
            {value.toFixed(2)}
            <div className="absolute left-1/2 -translate-x-1/2 top-full"
              style={{
                width: 0,
                height: 0,
                borderLeft: '4px solid transparent',
                borderRight: '4px solid transparent',
                borderTop: `5px solid ${color}`
              }} />
          </div>
        </div>
      )}
      <div className="h-2 rounded-full overflow-hidden" style={{ background: THEME.borderSoft }}>
        <div className="h-full transition-all rounded-full"
          style={{
            width: `${percent}%`,
            background: `linear-gradient(90deg, ${color}, ${lightColor})`
          }} />
      </div>
    </div>
  );
}

export function Info({ label, value }) {
  return (
    <div className="flex justify-between gap-3 items-start">
      <span className="text-xs" style={{ color: THEME.slate }}>{label}</span>
      <span className="font-medium text-right text-xs break-words">{value}</span>
    </div>
  );
}

export function Empty({ msg }) {
  return (
    <div className="text-center py-16 px-4" style={{ color: THEME.slate }}>
      <Gift size={40} className="mx-auto mb-3 opacity-30" />
      <p className="text-sm">{msg}</p>
    </div>
  );
}

export function useModalScrollLock(isOpen) {
  useEffect(() => {
    if (!isOpen) return;

    const scrollY = window.scrollY;
    document.body.style.top = `-${scrollY}px`;
    document.body.classList.add('modal-open');

    return () => {
      document.body.classList.remove('modal-open');
      document.body.style.top = '';
      window.scrollTo(0, scrollY);
    };
  }, [isOpen]);
}