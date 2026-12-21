/* Simple, original spot illustrations in the site palette. All are decorative. */

type Props = { className?: string };

export function HeroIllustration({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 420 360" className={className} aria-hidden="true" fill="none">
      <circle cx="250" cy="150" r="120" fill="#FDEFC8" />
      <circle cx="330" cy="70" r="22" fill="#F5B83D" />
      {/* books stack */}
      <rect x="70" y="268" width="250" height="40" rx="8" fill="#1E4A2F" />
      <rect x="70" y="268" width="250" height="10" rx="5" fill="#2D6A43" />
      <rect x="92" y="228" width="220" height="40" rx="8" fill="#F5B83D" />
      <rect x="92" y="244" width="220" height="6" fill="#E3A22A" />
      <rect x="60" y="188" width="236" height="40" rx="8" fill="#2D6A43" />
      <rect x="76" y="200" width="70" height="6" rx="3" fill="#E4F1E6" />
      <rect x="76" y="212" width="44" height="6" rx="3" fill="#E4F1E6" />
      {/* open laptop with play */}
      <rect x="150" y="70" width="180" height="116" rx="12" fill="#1D2B21" />
      <rect x="160" y="80" width="160" height="96" rx="6" fill="#FFFFFF" />
      <circle cx="240" cy="128" r="26" fill="#2D6A43" />
      <path d="M233 115 L254 128 L233 141 Z" fill="#FFFFFF" />
      <rect x="130" y="184" width="220" height="8" rx="4" fill="#5A6357" />
      {/* pencil */}
      <g transform="rotate(-35 360 240)">
        <rect x="330" y="232" width="80" height="16" rx="3" fill="#F5B83D" />
        <rect x="330" y="232" width="14" height="16" fill="#E6DCCB" />
        <path d="M410 232 L428 240 L410 248 Z" fill="#1D2B21" />
      </g>
      {/* sparkles */}
      <path d="M70 90 l6 14 14 6 -14 6 -6 14 -6 -14 -14 -6 14 -6z" fill="#2D6A43" />
      <path d="M380 170 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4z" fill="#B4432A" />
      <circle cx="110" cy="150" r="5" fill="#F5B83D" />
      <circle cx="388" cy="118" r="4" fill="#2D6A43" />
    </svg>
  );
}

export function VideoSoonIllustration({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 240 160" className={className} aria-hidden="true" fill="none">
      <circle cx="120" cy="84" r="70" fill="#FDEFC8" />
      <rect x="54" y="50" width="132" height="86" rx="12" fill="#1E4A2F" />
      <path d="M54 62 h132 v-6 a12 12 0 0 0-12-12 H66 a12 12 0 0 0-12 12z" fill="#F5B83D" />
      <path d="M70 44 l14 18 M100 44 l14 18 M130 44 l14 18 M160 44 l14 18" stroke="#1D2B21" strokeWidth="5" />
      <circle cx="120" cy="100" r="22" fill="#FFFFFF" />
      <path d="M120 88 v13 l9 6" stroke="#2D6A43" strokeWidth="5" strokeLinecap="round" />
      <path d="M200 40 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4z" fill="#2D6A43" />
    </svg>
  );
}

export function QuizIllustration({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 200 160" className={className} aria-hidden="true" fill="none">
      <circle cx="100" cy="86" r="64" fill="#E4F1E6" />
      <rect x="52" y="40" width="96" height="104" rx="12" fill="#FFFFFF" stroke="#1D2B21" strokeWidth="4" />
      <rect x="78" y="30" width="44" height="18" rx="6" fill="#F5B83D" stroke="#1D2B21" strokeWidth="4" />
      <path d="M66 74 l8 8 14 -16" stroke="#2D6A43" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="96" y="70" width="38" height="8" rx="4" fill="#E6DCCB" />
      <path d="M66 108 l8 8 14 -16" stroke="#2D6A43" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="96" y="104" width="30" height="8" rx="4" fill="#E6DCCB" />
      <path d="M160 36 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4z" fill="#B4432A" />
    </svg>
  );
}

export function TrophyIllustration({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 200 180" className={className} aria-hidden="true" fill="none">
      <circle cx="100" cy="90" r="76" fill="#FDEFC8" />
      <path d="M64 40 h72 v34 a36 36 0 0 1-72 0z" fill="#F5B83D" stroke="#1D2B21" strokeWidth="4" />
      <path d="M64 50 h-16 a16 16 0 0 0 16 24 M136 50 h16 a16 16 0 0 1-16 24" stroke="#1D2B21" strokeWidth="4" />
      <rect x="90" y="108" width="20" height="22" fill="#E3A22A" stroke="#1D2B21" strokeWidth="4" />
      <rect x="70" y="128" width="60" height="16" rx="4" fill="#2D6A43" stroke="#1D2B21" strokeWidth="4" />
      <path d="M100 56 l5 10 11 2 -8 8 2 11 -10 -5 -10 5 2 -11 -8 -8 11 -2z" fill="#FFFFFF" />
      <path d="M30 60 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4z" fill="#2D6A43" />
      <path d="M168 110 l4 9 9 4 -9 4 -4 9 -4 -9 -9 -4 9 -4z" fill="#B4432A" />
    </svg>
  );
}

export function NotesIllustration({ className = "" }: Props) {
  return (
    <svg viewBox="0 0 200 160" className={className} aria-hidden="true" fill="none">
      <circle cx="100" cy="84" r="64" fill="#FDEFC8" />
      <path d="M40 50 q30 -14 60 0 v86 q-30 -14 -60 0z" fill="#FFFFFF" stroke="#1D2B21" strokeWidth="4" />
      <path d="M100 50 q30 -14 60 0 v86 q-30 -14 -60 0z" fill="#E4F1E6" stroke="#1D2B21" strokeWidth="4" />
      <path d="M52 70 h36 M52 84 h30 M52 98 h36 M112 70 h36 M112 84 h24" stroke="#2D6A43" strokeWidth="5" strokeLinecap="round" />
      <path d="M112 98 h36" stroke="#F5B83D" strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}
