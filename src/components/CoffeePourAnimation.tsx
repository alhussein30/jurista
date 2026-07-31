import { useEffect, useRef } from 'react';

const CALLIGRAPHY_LINES = [
  'صِياغَةُ الإِحْسَاس',
  'إِرْثٌ عِطْرِيٌّ يَسْمُو',
  'لِكُلِّ ذِكْرَى حِكَايَة',
  'مَذَاقٌ فَاخِرٌ',
  'عَبَقُ التُّرَاث',
  'حَصَادٌ يَدَوِيٌّ',
  'سُلَالَاتٌ نَادِرَة',
  'تَحْمِيصٌ بَطِيء',
];

export default function CoffeePourAnimation() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const createStreamParticle = () => {
      const particle = document.createElement('span');
      const text = CALLIGRAPHY_LINES[Math.floor(Math.random() * CALLIGRAPHY_LINES.length)];
      particle.textContent = text;
      particle.className = 'pour-particle';

      const xOffset = (Math.random() - 0.5) * 30;
      particle.style.setProperty('--x-offset', `${xOffset}px`);
      particle.style.setProperty('--fall-duration', `${2.2 + Math.random() * 1.2}s`);
      particle.style.setProperty('--fade-delay', `${Math.random() * 0.3}s`);
      particle.style.setProperty('--rotate', `${(Math.random() - 0.5) * 20}deg`);
      particle.style.fontSize = `${10 + Math.random() * 6}px`;
      particle.style.opacity = `${0.3 + Math.random() * 0.5}`;

      const stream = container.querySelector('.pour-stream');
      if (stream) {
        stream.appendChild(particle);
        setTimeout(() => particle.remove(), 3800);
      }
    };

    const interval = setInterval(createStreamParticle, 280);
    return () => clearInterval(interval);
  }, []);

  return (
    <div ref={containerRef} className="coffee-pour-wrapper" aria-hidden="true">
      <style>{`
        .coffee-pour-wrapper {
          position: relative;
          width: 320px;
          height: 420px;
          display: flex;
          flex-direction: column;
          align-items: center;
          pointer-events: none;
          user-select: none;
        }

        @media (max-width: 640px) {
          .coffee-pour-wrapper {
            width: 240px;
            height: 320px;
            transform: scale(0.85);
          }
        }

        .pour-stream {
          position: absolute;
          top: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 60px;
          height: 65%;
          overflow: hidden;
          mask-image: linear-gradient(to bottom, transparent 0%, black 8%, black 85%, transparent 100%);
          -webkit-mask-image: linear-gradient(to bottom, transparent 0%, black 8%, black 85%, transparent 100%);
        }

        .pour-particle {
          position: absolute;
          top: -30px;
          left: 50%;
          transform: translateX(calc(-50% + var(--x-offset, 0px))) rotate(var(--rotate, 0deg));
          white-space: nowrap;
          font-family: "InkBrushArabic", "Amiri", serif;
          background: linear-gradient(180deg, #ebd9b4 0%, #C5A059 40%, #a88a3a 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: pour-fall var(--fall-duration, 2.8s) linear var(--fade-delay, 0s) forwards;
          filter: blur(0.3px);
          text-shadow: 0 0 20px rgba(197, 160, 89, 0.4);
        }

        @keyframes pour-fall {
          0% {
            top: -30px;
            opacity: 0;
            transform: translateX(calc(-50% + var(--x-offset, 0px))) rotate(var(--rotate, 0deg)) scale(0.7);
          }
          8% {
            opacity: 1;
            transform: translateX(calc(-50% + var(--x-offset, 0px))) rotate(var(--rotate, 0deg)) scale(1);
          }
          85% {
            opacity: 0.7;
          }
          100% {
            top: 100%;
            opacity: 0;
            transform: translateX(calc(-50% + var(--x-offset, 0px) * 0.3)) rotate(0deg) scale(0.5);
          }
        }

        .cup-body {
          position: absolute;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 180px;
          height: 160px;
        }

        @media (max-width: 640px) {
          .cup-body {
            width: 140px;
            height: 130px;
          }
        }

        .cup-glow {
          position: absolute;
          bottom: 20px;
          left: 50%;
          transform: translateX(-50%);
          width: 200px;
          height: 100px;
          background: radial-gradient(ellipse, rgba(197, 160, 89, 0.15) 0%, transparent 70%);
          border-radius: 50%;
          animation: glow-pulse 3s ease-in-out infinite;
        }

        @keyframes glow-pulse {
          0%, 100% { opacity: 0.5; transform: translateX(-50%) scale(1); }
          50% { opacity: 1; transform: translateX(-50%) scale(1.1); }
        }

        .steam-line {
          position: absolute;
          width: 2px;
          height: 40px;
          background: linear-gradient(to top, rgba(197, 160, 89, 0.3), transparent);
          border-radius: 2px;
          animation: steam-rise 2.5s ease-out infinite;
        }

        .steam-line:nth-child(1) { left: 35%; animation-delay: 0s; }
        .steam-line:nth-child(2) { left: 50%; animation-delay: 0.8s; height: 30px; }
        .steam-line:nth-child(3) { left: 65%; animation-delay: 1.6s; height: 35px; }

        @keyframes steam-rise {
          0% {
            opacity: 0;
            transform: translateY(0) scaleX(1);
          }
          30% {
            opacity: 0.6;
          }
          100% {
            opacity: 0;
            transform: translateY(-50px) scaleX(2);
          }
        }

        .liquid-surface {
          animation: liquid-wobble 3s ease-in-out infinite;
        }

        @keyframes liquid-wobble {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(1.05); }
        }

        .jurista-text {
          animation: text-shimmer 4s ease-in-out infinite;
        }

        @keyframes text-shimmer {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 0.9; }
        }
      `}</style>

      {/* Pouring stream of golden calligraphy */}
      <div className="pour-stream" />

      {/* Steam rising from cup */}
      <div className="cup-body">
        <div style={{ position: 'absolute', top: '-45px', width: '100%' }}>
          <div className="steam-line" />
          <div className="steam-line" />
          <div className="steam-line" />
        </div>

        {/* Cup SVG */}
        <svg viewBox="0 0 200 180" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          {/* Cup reflection/glow */}
          <defs>
            <linearGradient id="cupGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2a3f5a" />
              <stop offset="100%" stopColor="#1A2E44" />
            </linearGradient>
            <linearGradient id="coffeeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C5A059" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#8a6f2e" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="rimGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#C5A059" stopOpacity="0.3" />
              <stop offset="50%" stopColor="#ebd9b4" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#C5A059" stopOpacity="0.3" />
            </linearGradient>
          </defs>

          {/* Saucer */}
          <ellipse cx="100" cy="165" rx="85" ry="12" fill="#1A2E44" stroke="#C5A059" strokeOpacity="0.15" strokeWidth="1" />
          <ellipse cx="100" cy="163" rx="75" ry="8" fill="#152538" />

          {/* Cup body */}
          <path d="M 40 50 L 50 145 C 50 155 70 162 100 162 C 130 162 150 155 150 145 L 160 50 Z" fill="url(#cupGrad)" stroke="#C5A059" strokeOpacity="0.2" strokeWidth="1" />

          {/* Handle */}
          <path d="M 155 65 C 185 65 190 95 185 115 C 180 135 165 140 155 130" fill="none" stroke="#C5A059" strokeOpacity="0.25" strokeWidth="2.5" strokeLinecap="round" />

          {/* Coffee liquid surface */}
          <g className="liquid-surface">
            <ellipse cx="100" cy="55" rx="58" ry="14" fill="url(#coffeeGrad)" />
            <ellipse cx="100" cy="54" rx="45" ry="9" fill="#C5A059" fillOpacity="0.15" />
          </g>

          {/* Cup rim highlight */}
          <ellipse cx="100" cy="50" rx="60" ry="15" fill="none" stroke="url(#rimGrad)" strokeWidth="1.5" />

          {/* "Jurista" engraved text */}
          <text
            x="100"
            y="112"
            textAnchor="middle"
            className="jurista-text"
            fill="#C5A059"
            fillOpacity="0.5"
            fontFamily="'InkBrushArabic', serif"
            fontSize="16"
            letterSpacing="3"
          >
            Jurista
          </text>

          {/* Decorative line under text */}
          <line x1="75" y1="120" x2="125" y2="120" stroke="#C5A059" strokeOpacity="0.2" strokeWidth="0.5" />
        </svg>
      </div>

      {/* Ambient glow under cup */}
      <div className="cup-glow" />
    </div>
  );
}
