import { CheckCircle2, FileCheck2, Scale } from 'lucide-react';

export function HeroArt() {
  return (
    <div className="hero-art" aria-hidden="true">
      <svg viewBox="0 0 480 360" className="hero-svg">
        <defs>
          <linearGradient id="heroGlow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2f8f93" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#103f43" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="paperGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fffdf6" />
            <stop offset="100%" stopColor="#e8f1ef" />
          </linearGradient>
          <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="16" stdDeviation="16" floodColor="#062325" floodOpacity="0.35" />
          </filter>
        </defs>

        <circle cx="302" cy="164" r="148" fill="url(#heroGlow)" />
        <circle cx="302" cy="164" r="118" fill="none" stroke="#bfe8ea" strokeOpacity="0.18" strokeDasharray="2 10" />
        <circle cx="410" cy="72" r="34" fill="#85ced1" fillOpacity="0.18" />

        <g opacity="0.95">
          <rect x="272" y="102" width="136" height="218" rx="12" fill="#1c5a5e" />
          <rect x="288" y="122" width="104" height="18" rx="6" fill="#4f9a9e" fillOpacity="0.65" />
          <g fill="#8fd3d6" fillOpacity="0.55">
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
          <rect x="324" y="286" width="34" height="34" rx="4" fill="#0c3a3d" />
        </g>

        <g filter="url(#softShadow)" transform="rotate(-5 205 188)">
          <rect x="112" y="70" width="190" height="252" rx="14" fill="url(#paperGrad)" />
          <rect x="136" y="98" width="72" height="9" rx="4.5" fill="#85ced1" />
          <rect x="136" y="124" width="140" height="7" rx="3.5" fill="#8fb0b4" />
          <rect x="136" y="142" width="120" height="7" rx="3.5" fill="#b7d5d8" />
          <rect x="136" y="160" width="140" height="7" rx="3.5" fill="#b7d5d8" />
          <rect x="136" y="188" width="140" height="7" rx="3.5" fill="#8fb0b4" />
          <rect x="136" y="206" width="102" height="7" rx="3.5" fill="#b7d5d8" />
          <rect x="136" y="224" width="130" height="7" rx="3.5" fill="#b7d5d8" />
          <rect x="136" y="242" width="80" height="7" rx="3.5" fill="#b7d5d8" />
          <rect x="136" y="285" width="78" height="11" rx="5.5" fill="#1e5f63" />
          <circle cx="268" cy="288" r="20" fill="#e7f7f8" stroke="#2f8f93" strokeWidth="2" />
          <path d="M258 288l7 7 13-15" fill="none" stroke="#236c70" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>

        <g transform="translate(345 45) rotate(8)" filter="url(#softShadow)">
          <rect x="0" y="0" width="82" height="82" rx="22" fill="#eaf5f4" />
          <g transform="translate(22 21) scale(1.55)" fill="none" stroke="#1e5a5e" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v18" />
            <path d="M5 7h14" />
            <path d="M7 7l-3 7a3.5 3.5 0 007 0L8 7" />
            <path d="M17 7l-3 7a3.5 3.5 0 007 0l-3-7" />
            <path d="M8 21h8" />
          </g>
        </g>

        <g opacity="0.65">
          <circle cx="86" cy="78" r="4" fill="#85ced1" />
          <circle cx="448" cy="246" r="6" fill="#7cc3c6" />
          <circle cx="66" cy="280" r="7" fill="none" stroke="#bfe8ea" strokeOpacity="0.5" />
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
