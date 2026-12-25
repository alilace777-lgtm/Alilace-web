import React, { useId } from 'react';

export default function TextileSwatchSVG({
  category = 'Lace',
  color = '#1E3A63',
  className = 'w-full h-full',
}) {
  const reactId = useId();
  const safeId = reactId.replace(/:/g, '');
  const upper = (color || '').toUpperCase();
  const isLight = ['#EFF3F8', '#F6F8FB', '#FFFFFF', '#DCE6F1', '#BAC8D9', '#EBF0F6'].includes(upper);
  const bgTone = isLight ? '#162A47' : '#F4F7FB';
  const accent = isLight ? '#C9B693' : '#132540';

  return (
    <svg
      viewBox="0 0 320 180"
      className={className}
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`${category} lace swatch pattern`}
    >
      <rect width="320" height="180" fill={bgTone} />
      <defs>
        <pattern id={`sw-grid-${safeId}`} width="24" height="24" patternUnits="userSpaceOnUse">
          <path
            d="M 12 0 L 24 12 L 12 24 L 0 12 Z"
            fill="none"
            stroke={color}
            strokeWidth="0.45"
            opacity="0.18"
          />
        </pattern>
      </defs>
      <rect width="320" height="180" fill={`url(#sw-grid-${safeId})`} />

      {category === 'Tilla' && (
        <g>
          <rect x="0" y="54" width="320" height="72" fill={color} opacity="0.14" />
          <line x1="0" y1="54" x2="320" y2="54" stroke={color} strokeWidth="2.8" />
          <line x1="0" y1="126" x2="320" y2="126" stroke={color} strokeWidth="2.8" />
          {[0, 40, 80, 120, 160, 200, 240, 280].map((x) => (
            <g key={x} transform={`translate(${x}, 90)`}>
              <polygon points="20,-28 36,0 20,28 4,0" fill="none" stroke={color} strokeWidth="2.2" />
              <polygon points="20,-16 29,0 20,16 11,0" fill={color} opacity="0.72" />
              <circle cx="20" cy="0" r="3.5" fill={bgTone} />
            </g>
          ))}
        </g>
      )}

      {category === 'Lace' && (
        <g>
          <rect x="0" y="58" width="320" height="28" fill={color} opacity="0.92" />
          {[0, 32, 64, 96, 128, 160, 192, 224, 256, 288].map((x) => (
            <g key={x} transform={`translate(${x}, 86)`}>
              <path d="M0,0 Q16,46 32,0" fill={color} opacity="0.95" />
              <circle cx="16" cy="15" r="4.8" fill={bgTone} />
              <circle cx="8" cy="6" r="1.8" fill={bgTone} />
              <circle cx="24" cy="6" r="1.8" fill={bgTone} />
            </g>
          ))}
          <line
            x1="0"
            y1="68"
            x2="320"
            y2="68"
            stroke={bgTone}
            strokeWidth="1.4"
            strokeDasharray="4 4"
          />
        </g>
      )}

      {category === 'Gota' && (
        <g>
          <rect x="0" y="64" width="320" height="16" fill={color} opacity="0.92" />
          <line
            x1="0"
            y1="72"
            x2="320"
            y2="72"
            stroke={bgTone}
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          {[0, 28, 56, 84, 112, 140, 168, 196, 224, 252, 280, 308].map((x) => (
            <polygon
              key={x}
              points={`${x},80 ${x + 26},80 ${x + 13},124`}
              fill={color}
              stroke={accent}
              strokeWidth="0.7"
            />
          ))}
        </g>
      )}

      {category === 'Crochet' && (
        <g>
          <line
            x1="0"
            y1="52"
            x2="320"
            y2="52"
            stroke={color}
            strokeWidth="2.4"
            strokeDasharray="6 3"
          />
          {[0, 40, 80, 120, 160, 200, 240, 280].map((x) => (
            <g key={x} transform={`translate(${x}, 52)`}>
              <path d="M0,0 C0,34 40,34 40,0" fill="none" stroke={color} strokeWidth="2.3" />
              <path d="M6,0 C6,54 34,54 34,0" fill="none" stroke={color} strokeWidth="2" />
              <path d="M12,38 Q20,76 28,38" fill="none" stroke={color} strokeWidth="2.2" />
              <circle cx="20" cy="64" r="4" fill={color} />
              <circle cx="20" cy="24" r="3" fill={color} />
            </g>
          ))}
        </g>
      )}

      {category === 'Net' && (
        <g>
          <rect x="0" y="46" width="320" height="88" fill={color} opacity="0.12" />
          {[0, 24, 48, 72, 96, 120, 144, 168, 192, 216, 240, 264, 288].map((x) => (
            <line
              key={x}
              x1={x}
              y1="46"
              x2={x + 40}
              y2="134"
              stroke={color}
              strokeWidth="0.9"
              opacity="0.38"
            />
          ))}
          {[0, 64, 128, 192, 256].map((x) => (
            <g key={x} transform={`translate(${x + 32}, 90)`}>
              <path
                d="M-28,0 Q0,-34 28,0 Q0,34 -28,0 Z"
                fill="none"
                stroke={color}
                strokeWidth="2.2"
              />
              <circle cx="0" cy="0" r="7" fill={color} opacity="0.88" />
              <circle cx="-12" cy="0" r="3" fill={color} />
              <circle cx="12" cy="0" r="3" fill={color} />
            </g>
          ))}
        </g>
      )}

      {category === 'Motif' && (
        <g transform="translate(160, 90)">
          <path
            d="M0,-58 C34,-34 52,-12 52,0 C52,12 34,34 0,58 C-34,34 -52,12 -52,0 C-52,-12 -34,-34 0,-58 Z"
            fill={color}
            opacity="0.2"
            stroke={color}
            strokeWidth="2.5"
          />
          <path
            d="M0,-42 C24,-22 36,-8 36,0 C36,8 24,22 0,42 C-24,22 -36,8 -36,0 C-36,-8 -24,-22 0,-42 Z"
            fill={color}
            opacity="0.92"
          />
          <circle cx="0" cy="0" r="14" fill={bgTone} />
          <circle cx="0" cy="0" r="7" fill={color} />
          <circle cx="0" cy="-26" r="3.5" fill={bgTone} />
          <circle cx="0" cy="26" r="3.5" fill={bgTone} />
        </g>
      )}

      {category === 'Tassel' && (
        <g>
          {[95, 160, 225].map((x, idx) => (
            <g key={x} transform={`translate(${x}, ${idx === 1 ? 82 : 96})`}>
              <line x1="0" y1="-48" x2="0" y2="-18" stroke={color} strokeWidth="2.5" />
              <circle cx="0" cy="-16" r="7" fill={accent} stroke={color} strokeWidth="2" />
              <path d="M-9,-10 L9,-10 L14,42 L-14,42 Z" fill={color} />
              <line x1="-6" y1="-2" x2="-9" y2="40" stroke={bgTone} strokeWidth="1" opacity="0.5" />
              <line x1="0" y1="-2" x2="0" y2="40" stroke={bgTone} strokeWidth="1" opacity="0.5" />
              <line x1="6" y1="-2" x2="9" y2="40" stroke={bgTone} strokeWidth="1" opacity="0.5" />
            </g>
          ))}
        </g>
      )}

      {category === 'Button' && (
        <g>
          {[90, 160, 230].map((x) => (
            <g key={x} transform={`translate(${x}, 90)`}>
              <circle cx="0" cy="0" r="28" fill={color} stroke={accent} strokeWidth="2" />
              <circle
                cx="0"
                cy="0"
                r="22"
                fill="none"
                stroke={bgTone}
                strokeWidth="1.2"
                strokeDasharray="3 2"
              />
              <circle cx="-5" cy="-5" r="2.3" fill={bgTone} />
              <circle cx="5" cy="-5" r="2.3" fill={bgTone} />
              <circle cx="-5" cy="5" r="2.3" fill={bgTone} />
              <circle cx="5" cy="5" r="2.3" fill={bgTone} />
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}