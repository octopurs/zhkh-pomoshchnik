import { CheckCircle2, FileCheck2, Scale } from 'lucide-react';

export function HeroArt() {
  return (
    <div className="hero-art" aria-hidden="true">
      <svg viewBox="0 0 480 360" className="hero-svg">
        <defs>
          <linearGradient id="heroGlow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2d6a5d" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#173f38" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="paperGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fffdf6" />
            <stop offset="100%" stopColor="#efeadc" />
          </linearGradient>
          <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="16" stdDeviation="16" floodColor="#081f1b" floodOpacity="0.35" />
          </filter>
        </defs>

        <circle cx="302" cy="164" r="148" fill="url(#heroGlow)" />
        <circle cx="302" cy="164" r="118" fill="none" stroke="#bfe0d5" strokeOpacity="0.18" strokeDasharray="2 10" />
        <circle cx="410" cy="72" r="34" fill="#e8a06a" fillOpacity="0.18" />

        <g opacity="0.95">
          <rect x="272" y="102" width="136" height="218" rx="12" fill="#23584e" />
          <rect x="288" y="122" width="104" height="18" rx="6" fill="#4f8c7e" fillOpacity="0.65" />
          <g fill="#8dc2b2" fillOpacity="0.55">
            <rect x="290" y="160" width="22" height="26" rx="3" />
            <rect x="326" y="160" width="22" height="26" rx="3" />
            <rect x="362" y="160" width="22" height="26" rx="3" />
            <rect x="290" y="202" width="22" height="26" rx="3" />
            <rect x="326" y="202" width="22" height="26" rx="3" />
            <rect x="362" y="202" width="22" height="26" rx="3" />
            <rect x="290" y="244" width="22" height="26" rx="3" />
            <rect x="326" y="244" width="22" height="26" rx="3" />
            <rect x="362" y="244" width="22" height="26" rx="3" />
          </g>
          <rect x="324" y="286" width="34" height="34" rx="4" fill="#103b34" />
        </g>

        <g filter="url(#softShadow)" transform="rotate(-5 205 188)">
          <rect x="112" y="70" width="190" height="252" rx="14" fill="url(#paperGrad)" />
          <rect x="136" y="98" width="72" height="9" rx="4.5" fill="#d3a04a" />
          <rect x="136" y="124" width="140" height="7" rx="3.5" fill="#9ca9a3" />
          <rect x="136" y="142" width="120" height="7" rx="3.5" fill="#c2cbc6" />
          <rect x="136" y="160" width="140" height="7" rx="3.5" fill="#c2cbc6" />
          <rect x="136" y="188" width="140" height="7" rx="3.5" fill="#9ca9a3" />
          <rect x="136" y="206" width="102" height="7" rx="3.5" fill="#c2cbc6" />
          <rect x="136" y="224" width="130" height="7" rx="3.5" fill="#c2cbc6" />
          <rect x="136" y="242" width="80" height="7" rx="3.5" fill="#c2cbc6" />
          <rect x="136" y="285" width="78" height="11" rx="5.5" fill="#245a50" />
          <circle cx="268" cy="288" r="20" fill="#e7f3ec" stroke="#2c7566" strokeWidth="2" />
          <path d="M258 288l7 7 13-15" fill="none" stroke="#236456" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>

        <g transform="translate(345 45) rotate(8)" filter="url(#softShadow)">
          <rect x="0" y="0" width="82" height="82" rx="22" fill="#f6efe0" />
          <g transform="translate(22 21) scale(1.55)" fill="none" stroke="#1e554b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v18" />
            <path d="M5 7h14" />
            <path d="M7 7l-3 7a3.5 3.5 0 007 0L8 7" />
            <path d="M17 7l-3 7a3.5 3.5 0 007 0l-3-7" />
            <path d="M8 21h8" />
          </g>
        </g>

        <g opacity="0.65">
          <circle cx="86" cy="78" r="4" fill="#85ced1" />
          <circle cx="448" cy="246" r="6" fill="#7bb8a7" />
          <circle cx="66" cy="280" r="7" fill="none" stroke="#bfe0d5" strokeOpacity="0.5" />
          <path d="M430 158h16M438 150v16" stroke="#85ced1" strokeWidth="2" strokeLinecap="round" />
        </g>
      </svg>

      <div className="float-card float-card-one">
        <span className="float-icon mint">
          <Scale size={17} />
        </span>
        <div>
          <strong>Перерасчёт проверен</strong>
          <small>по Правилам № 354</small>
        </div>
      </div>
      <div className="float-card float-card-two">
        <span className="float-icon gold">
          <FileCheck2 size={17} />
        </span>
        <div>
          <strong>Обращение готово</strong>
          <small>осталось подписать</small>
        </div>
        <CheckCircle2 size={18} className="float-check" />
      </div>
    </div>
  );
}
