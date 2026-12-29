import React, { useEffect, useRef, useState } from 'react';
import { MARKYT_CONTACT } from '../data/content';

interface PersonalBrandingSectionProps {
  onOpenQuestionnaire?: () => void;
}

const ROTATING_ROLES = [
  { label: 'Chefs', color: '#C2341A', delay: '0s' },
  { label: 'Founders', color: '#3B46C4', delay: '2s' },
  { label: 'Doctors', color: '#0E7A50', delay: '4s' },
  { label: 'Authors', color: '#C2341A', delay: '6s' },
  { label: 'Architects', color: '#3B46C4', delay: '8s' },
  { label: 'Coaches', color: '#0E7A50', delay: '10s' },
  { label: 'Musicians', color: '#C2341A', delay: '12s' },
  { label: 'Artists', color: '#3B46C4', delay: '14s' },
  { label: 'Journalists', color: '#0E7A50', delay: '16s' },
  { label: 'Consultants', color: '#C2341A', delay: '18s' },
];

const HOW_IT_GOES_STEPS = [
  {
    titlePrefix: 'We find your',
    titleAccent: 'angle',
    accentColor: '#3B4FD9',
    desc: 'A chat about what you know and what people keep asking you.',
    bg: 'linear-gradient(155deg, #BDC6FC 0%, #D9E0FF 100%)',
    pulseClass: 'pb-circle-pulse-0',
    renderArtwork: () => (
      <svg viewBox="0 0 72 72" className="w-[72px] h-[72px]" fill="none" aria-hidden="true">
        {/* Back Dark Chat Bubble (stays solid & static) */}
        <path
          d="M11 19 C11 14.5 14.5 11 19 11 H43 C47.5 11 51 14.5 51 19 V34 C51 38.5 47.5 42 43 42 H24 L15 48 L17 42 C13.5 41 11 38 11 34 Z"
          fill="#0A0F22"
        />
        {/* White Reply Bubble (pops 80% -> 100%, never fades out) */}
        <g className="pb-chat-reply">
          <path
            d="M27 36 C27 31.8 30.4 28.5 34.5 28.5 H53.5 C57.6 28.5 61 31.8 61 36 V49 C61 53.2 57.6 56.5 53.5 56.5 H51 L55.5 61.5 L45.5 56.5 H34.5 C30.4 56.5 27 53.2 27 49 Z"
            fill="#FFFFFF"
          />
          <circle cx="37" cy="42.5" r="2.4" fill="#0A0F22" className="pb-chat-dot pb-chat-dot-1" />
          <circle cx="44" cy="42.5" r="2.4" fill="#0A0F22" className="pb-chat-dot pb-chat-dot-2" />
          <circle cx="51" cy="42.5" r="2.4" fill="#0A0F22" className="pb-chat-dot pb-chat-dot-3" />
        </g>
      </svg>
    ),
  },
  {
    titlePrefix: 'You shoot',
    titleAccent: 'in one go',
    accentColor: '#D94322',
    desc: 'Several videos in one sitting. We plan the lines and the B-roll.',
    bg: 'linear-gradient(155deg, #FAD6C7 0%, #FFE7DD 100%)',
    pulseClass: 'pb-circle-pulse-1',
    renderArtwork: () => (
      <svg viewBox="0 0 72 72" className="w-[72px] h-[72px]" fill="none" aria-hidden="true">
        {/* 4 White Focus Corners */}
        <path className="pb-cam-tl" d="M8 23 V15 H16" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <path className="pb-cam-tr" d="M56 15 H64 V23" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <path className="pb-cam-bl" d="M8 49 V57 H16" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <path className="pb-cam-br" d="M56 57 H64 V49" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />

        {/* Camera Body */}
        <rect x="13" y="23" width="32" height="26" rx="6" fill="#0A0F22" />
        {/* Recording Red Dot */}
        <circle cx="21.5" cy="31" r="3" fill="#FF3B14" className="pb-cam-rec" />
        {/* Lens Triangle */}
        <path className="pb-cam-lens" d="M46 29.5 L58.5 23 V49 L46 42.5 Z" fill="#0A0F22" />
      </svg>
    ),
  },
  {
    titlePrefix: 'We post',
    titleAccent: 'for you',
    accentColor: '#127D52',
    desc: 'Reels and posts go out on a calendar that we run.',
    bg: 'linear-gradient(155deg, #C4EEDD 0%, #DFF8ED 100%)',
    pulseClass: 'pb-circle-pulse-2',
    renderArtwork: () => (
      <svg viewBox="0 0 72 72" className="w-[72px] h-[72px]" fill="none" aria-hidden="true">
        {[0, 1, 2].map((row) =>
          [0, 1, 2, 3].map((col) => {
            const idx = row * 4 + col;
            const x = 13 + col * 11;
            const y = 21 + row * 11;
            return (
              <React.Fragment key={idx}>
                {/* Visible 25% Base Square */}
                <rect
                  x={x}
                  y={y}
                  width="8.5"
                  height="8.5"
                  rx="2.2"
                  fill="#0A0F22"
                  fillOpacity="0.25"
                />
                {/* Animated Solid #0A0F22 Fill (Sequential L-to-R, T-to-B) */}
                <rect
                  x={x}
                  y={y}
                  width="8.5"
                  height="8.5"
                  rx="2.2"
                  fill="#0A0F22"
                  className={`pb-cal-sq pb-cal-sq-${idx}`}
                />
              </React.Fragment>
            );
          })
        )}

        {/* Top-Right Green Tick Pop (holds 1s before reset) */}
        <g className="pb-cal-tick">
          <circle cx="57.5" cy="17.5" r="8" fill="#127D52" />
          <circle cx="57.5" cy="17.5" r="8" stroke="#FFFFFF" strokeWidth="2" />
          <path
            d="M54 17.5 L56.5 20 L61.2 15"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    ),
  },
  {
    titlePrefix: 'We keep',
    titleAccent: 'what works',
    accentColor: '#FF3B14',
    desc: 'We check the numbers, make more of the good ones and drop the rest.',
    bg: 'linear-gradient(155deg, #FCE79B 0%, #FFF3C4 100%)',
    pulseClass: 'pb-circle-pulse-3',
    renderArtwork: () => (
      <svg viewBox="0 0 72 72" className="w-[72px] h-[72px]" fill="none" aria-hidden="true">
        {/* Baseline */}
        <line x1="13" y1="56" x2="59" y2="56" stroke="#0A0F22" strokeOpacity="0.22" strokeWidth="1.6" strokeLinecap="round" />
        {/* 3 Growing Bars (50% -> 100% sequentially) */}
        <rect x="16" y="42" width="10" height="14" rx="3" fill="#0A0F22" className="pb-chart-bar pb-chart-bar-1" />
        <rect x="30.5" y="33" width="10" height="23" rx="3" fill="#0A0F22" className="pb-chart-bar pb-chart-bar-2" />
        <rect x="45" y="22" width="10" height="34" rx="3" fill="#FF3B14" className="pb-chart-bar pb-chart-bar-3" />
        {/* Small Rising Arrow above Tallest #FF3B14 Bar */}
        <g className="pb-chart-arrow">
          <path d="M50 17 V9.5" stroke="#FF3B14" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M46.5 13 L50 9.5 L53.5 13" stroke="#FF3B14" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    ),
  },
];

export const PersonalBrandingSection: React.FC<PersonalBrandingSectionProps> = () => {
  const [isInView, setIsInView] = useState(false);
  const [isHowInView, setIsHowInView] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const howItGoesRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => setIsInView(entries[0]?.isIntersecting ?? false),
      { threshold: 0.02, rootMargin: '120px 0px 120px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = howItGoesRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => setIsHowInView(entries[0]?.isIntersecting ?? false),
      { threshold: 0.02, rootMargin: '60px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const whatsappUrl = `https://wa.me/${MARKYT_CONTACT.whatsappNumber}?text=${encodeURIComponent(
    "Hi Markyt team! I've got something to say — let's build and film my personal brand."
  )}`;

  return (
    <section
      ref={sectionRef}
      id="personal-branding"
      className={`relative w-full py-14 sm:py-18 lg:py-20 bg-[#ECEEFE] text-[#0A0F22] overflow-hidden border-b border-slate-900/10 scroll-mt-[54px] select-none ${
        !isInView ? 'pb-offscreen' : ''
      }`}
    >
      <style>{`
        .font-pb-display {
          font-family: 'Bricolage Grotesque', 'Plus Jakarta Sans', sans-serif;
          font-weight: 700;
          letter-spacing: -0.025em;
        }
        .font-pb-serif-accent {
          font-family: 'Playfair Display', 'Instrument Serif', Georgia, serif;
          font-style: italic;
          font-weight: 600;
          letter-spacing: -0.02em;
        }
        .font-pb-role-word {
          font-family: 'Fraunces', 'Cormorant Garamond', Georgia, serif;
          font-style: normal;
          font-weight: 700;
          letter-spacing: -0.025em;
        }
        .font-pb-eyebrow {
          font-family: 'Space Grotesk', 'Plus Jakarta Sans', sans-serif;
          font-weight: 600;
          letter-spacing: 0.015em;
        }

        /* GPU-Only Flowing Pastel Multi-Stop Canvas Gradient (zero CPU repaint) */
        @keyframes pbGradGlide {
          0% { transform: translate3d(0%, 0%, 0); }
          100% { transform: translate3d(-26%, -26%, 0); }
        }
        .pb-grad-layer {
          background: linear-gradient(125deg, #C9CFFB 0%, #F1E7FA 25%, #FFE3D6 50%, #FFF3D4 68%, #DDF3EA 82%, #C9DDFF 100%);
          animation: pbGradGlide 16s cubic-bezier(0.45, 0, 0.55, 1) infinite alternate;
          will-change: transform;
        }

        /* Rotating "Made for" Serif Role Title (buttery continuous cross-glide) */
        .pb-names {
          display: grid;
          line-height: 1.24;
          padding-block: 6px;
        }
        @keyframes pbRoleCycle {
          0% { opacity: 0; transform: translate3d(0, 14px, 0); }
          2.6%, 7.4% { opacity: 1; transform: translate3d(0, 0, 0); }
          10%, 100% { opacity: 0; transform: translate3d(0, -14px, 0); }
        }
        .pb-names span {
          grid-area: 1 / 1;
          opacity: 0;
          animation: pbRoleCycle 20s cubic-bezier(0.37, 0, 0.63, 1) infinite;
          will-change: transform, opacity;
        }

        .pb-offscreen .pb-grad-layer,
        .pb-offscreen .pb-names span {
          animation-play-state: paused !important;
        }
        @media (prefers-reduced-motion: reduce) {
          .pb-grad-layer {
            animation: none !important;
            transform: none !important;
          }
          .pb-names span {
            animation: none !important;
            transform: none !important;
            opacity: 0 !important;
          }
          .pb-names span:first-child {
            opacity: 1 !important;
          }
        }

        /* ================= "HOW IT GOES" GPU-ONLY ANIMATIONS (transform, opacity, stroke-dashoffset) ================= */
        @keyframes pbDashFlow {
          from { stroke-dashoffset: 0; }
          to { stroke-dashoffset: -28; }
        }
        @keyframes pbTravelH {
          0% { transform: translate3d(0%, 0, 0); opacity: 0; }
          3% { transform: translate3d(0%, 0, 0); opacity: 1; }
          88% { transform: translate3d(100%, 0, 0); opacity: 1; }
          94% { transform: translate3d(100%, 0, 0); opacity: 0; }
          100% { transform: translate3d(0%, 0, 0); opacity: 0; }
        }
        @keyframes pbTravelV {
          0% { transform: translate3d(0, 0%, 0); opacity: 0; }
          3% { transform: translate3d(0, 0%, 0); opacity: 1; }
          88% { transform: translate3d(0, 100%, 0); opacity: 1; }
          94% { transform: translate3d(0, 100%, 0); opacity: 0; }
          100% { transform: translate3d(0, 0%, 0); opacity: 0; }
        }
        @keyframes pbPulse0 {
          0%, 100% { transform: scale(1); }
          5% { transform: scale(1.05); }
          13% { transform: scale(1); }
        }
        @keyframes pbPulse1 {
          0%, 26%, 100% { transform: scale(1); }
          31.5% { transform: scale(1.05); }
          39% { transform: scale(1); }
        }
        @keyframes pbPulse2 {
          0%, 54%, 100% { transform: scale(1); }
          60% { transform: scale(1.05); }
          68% { transform: scale(1); }
        }
        @keyframes pbPulse3 {
          0%, 82%, 100% { transform: scale(1); }
          88% { transform: scale(1.05); }
          96% { transform: scale(1); }
        }

        /* 1. Chat Bubbles (3s loop: dark stays put, white reply 80%->100%, smooth wave dots) */
        @keyframes pbChatReplyPop {
          0% { transform: scale(0.8); }
          20%, 82% { transform: scale(1); }
          98%, 100% { transform: scale(0.8); }
        }
        @keyframes pbChatDotBounce {
          0%, 22%, 74%, 100% { transform: translate3d(0, 0, 0); }
          42% { transform: translate3d(0, -4px, 0); }
        }

        /* 2. Video Camera (3s loop: smooth blink, 3px lens nudge, closing focus corners) */
        @keyframes pbCamRecBlink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.22; }
        }
        @keyframes pbCamLensNudge {
          0%, 24%, 64%, 100% { transform: translate3d(0, 0, 0); }
          42% { transform: translate3d(3px, 0, 0); }
        }
        @keyframes pbCornerTL {
          0%, 12%, 78%, 100% { transform: translate3d(-4px, -4px, 0); }
          34%, 60% { transform: translate3d(0, 0, 0); }
        }
        @keyframes pbCornerTR {
          0%, 12%, 78%, 100% { transform: translate3d(4px, -4px, 0); }
          34%, 60% { transform: translate3d(0, 0, 0); }
        }
        @keyframes pbCornerBL {
          0%, 12%, 78%, 100% { transform: translate3d(-4px, 4px, 0); }
          34%, 60% { transform: translate3d(0, 0, 0); }
        }
        @keyframes pbCornerBR {
          0%, 12%, 78%, 100% { transform: translate3d(4px, 4px, 0); }
          34%, 60% { transform: translate3d(0, 0, 0); }
        }

        /* 3. Calendar Grid (4s loop: sequential fill + green tick holds 1s then smooth reset) */
        ${Array.from({ length: 12 }, (_, idx) => {
          const start = 3 + idx * 4.2;
          const end = start + 5.5;
          return `
            @keyframes pbCalSq${idx} {
              0%, ${start}% { opacity: 0; }
              ${end}%, 88% { opacity: 1; }
              97%, 100% { opacity: 0; }
            }
            .pb-cal-sq-${idx} { animation: pbCalSq${idx} 4s cubic-bezier(0.37, 0, 0.63, 1) infinite; }
          `;
        }).join('')}
        @keyframes pbCalTickPop {
          0%, 54% { opacity: 0; transform: scale(0.55); }
          63%, 88% { opacity: 1; transform: scale(1); }
          97%, 100% { opacity: 0; transform: scale(0.65); }
        }

        /* 4. Bar Chart (3s loop: bars grow 50% -> 100% sequentially + small arrow rises smoothly) */
        @keyframes pbBarGrow1 {
          0%, 4% { transform: scaleY(0.5); }
          24%, 82% { transform: scaleY(1); }
          97%, 100% { transform: scaleY(0.5); }
        }
        @keyframes pbBarGrow2 {
          0%, 16% { transform: scaleY(0.5); }
          36%, 82% { transform: scaleY(1); }
          97%, 100% { transform: scaleY(0.5); }
        }
        @keyframes pbBarGrow3 {
          0%, 28% { transform: scaleY(0.5); }
          50%, 82% { transform: scaleY(1); }
          97%, 100% { transform: scaleY(0.5); }
        }
        @keyframes pbChartArrowRise {
          0%, 32% { transform: translate3d(0, 6px, 0); opacity: 0.55; }
          52%, 82% { transform: translate3d(0, 0, 0); opacity: 1; }
          97%, 100% { transform: translate3d(0, 6px, 0); opacity: 0.55; }
        }

        .pb-dash-flow { animation: pbDashFlow 1.4s linear infinite; will-change: stroke-dashoffset; }
        .pb-travel-h { animation: pbTravelH 8s linear infinite; will-change: transform, opacity; }
        .pb-travel-v { animation: pbTravelV 8s linear infinite; will-change: transform, opacity; }
        .pb-circle-pulse-0 { animation: pbPulse0 8s cubic-bezier(0.45, 0, 0.55, 1) infinite; will-change: transform; }
        .pb-circle-pulse-1 { animation: pbPulse1 8s cubic-bezier(0.45, 0, 0.55, 1) infinite; will-change: transform; }
        .pb-circle-pulse-2 { animation: pbPulse2 8s cubic-bezier(0.45, 0, 0.55, 1) infinite; will-change: transform; }
        .pb-circle-pulse-3 { animation: pbPulse3 8s cubic-bezier(0.45, 0, 0.55, 1) infinite; will-change: transform; }

        .pb-chat-reply {
          animation: pbChatReplyPop 3s cubic-bezier(0.22, 1, 0.36, 1) infinite;
          transform-box: fill-box;
          transform-origin: 75% 80%;
          will-change: transform;
        }
        .pb-chat-dot { animation: pbChatDotBounce 3s cubic-bezier(0.45, 0, 0.55, 1) infinite; will-change: transform; }
        .pb-chat-dot-1 { animation-delay: 0s; }
        .pb-chat-dot-2 { animation-delay: 0.16s; }
        .pb-chat-dot-3 { animation-delay: 0.32s; }

        .pb-cam-rec { animation: pbCamRecBlink 1.5s ease-in-out infinite; will-change: opacity; }
        .pb-cam-lens { animation: pbCamLensNudge 3s cubic-bezier(0.45, 0, 0.55, 1) infinite; will-change: transform; }
        .pb-cam-tl { animation: pbCornerTL 3s cubic-bezier(0.45, 0, 0.55, 1) infinite; will-change: transform; }
        .pb-cam-tr { animation: pbCornerTR 3s cubic-bezier(0.45, 0, 0.55, 1) infinite; will-change: transform; }
        .pb-cam-bl { animation: pbCornerBL 3s cubic-bezier(0.45, 0, 0.55, 1) infinite; will-change: transform; }
        .pb-cam-br { animation: pbCornerBR 3s cubic-bezier(0.45, 0, 0.55, 1) infinite; will-change: transform; }

        .pb-cal-sq {
          transform-box: fill-box;
          transform-origin: center;
          will-change: opacity;
        }
        .pb-cal-tick {
          animation: pbCalTickPop 4s cubic-bezier(0.22, 1, 0.36, 1) infinite;
          transform-box: fill-box;
          transform-origin: center;
          will-change: transform, opacity;
        }

        .pb-chart-bar {
          transform-box: fill-box;
          transform-origin: bottom center;
          will-change: transform;
        }
        .pb-chart-bar-1 { animation: pbBarGrow1 3s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
        .pb-chart-bar-2 { animation: pbBarGrow2 3s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
        .pb-chart-bar-3 { animation: pbBarGrow3 3s cubic-bezier(0.22, 1, 0.36, 1) infinite; }
        .pb-chart-arrow {
          animation: pbChartArrowRise 3s cubic-bezier(0.22, 1, 0.36, 1) infinite;
          will-change: transform, opacity;
        }

        /* Pause all "How it goes" animations when scrolled out of view */
        .pb-how-paused .pb-dash-flow,
        .pb-how-paused .pb-travel-h,
        .pb-how-paused .pb-travel-v,
        .pb-how-paused .pb-circle-pulse-0,
        .pb-how-paused .pb-circle-pulse-1,
        .pb-how-paused .pb-circle-pulse-2,
        .pb-how-paused .pb-circle-pulse-3,
        .pb-how-paused .pb-chat-reply,
        .pb-how-paused .pb-chat-dot,
        .pb-how-paused .pb-cam-rec,
        .pb-how-paused .pb-cam-lens,
        .pb-how-paused .pb-cam-tl,
        .pb-how-paused .pb-cam-tr,
        .pb-how-paused .pb-cam-bl,
        .pb-how-paused .pb-cam-br,
        .pb-how-paused .pb-cal-sq,
        .pb-how-paused .pb-cal-tick,
        .pb-how-paused .pb-chart-bar,
        .pb-how-paused .pb-chart-arrow {
          animation-play-state: paused !important;
        }

        /* Respect prefers-reduced-motion: show finished static icons cleanly */
        @media (prefers-reduced-motion: reduce) {
          .pb-dash-flow,
          .pb-travel-h,
          .pb-travel-v,
          .pb-circle-pulse-0,
          .pb-circle-pulse-1,
          .pb-circle-pulse-2,
          .pb-circle-pulse-3,
          .pb-chat-reply,
          .pb-chat-dot,
          .pb-cam-rec,
          .pb-cam-lens,
          .pb-cam-tl,
          .pb-cam-tr,
          .pb-cam-bl,
          .pb-cam-br,
          .pb-cal-sq,
          .pb-cal-tick,
          .pb-chart-bar,
          .pb-chart-arrow {
            animation: none !important;
            transform: none !important;
            opacity: 1 !important;
          }
          .pb-travel-h,
          .pb-travel-v {
            opacity: 0 !important;
          }
        }

      `}</style>

      {/* GPU-Composited Animated Gradient Canvas Layer (zero CPU repaints) */}
      <div aria-hidden="true" className="pb-grad-layer pointer-events-none absolute -top-[40%] -left-[40%] w-[180%] h-[180%] z-0" />

      <div className="max-w-[1140px] mx-auto px-5 sm:px-6 relative z-10 flex flex-col gap-14 sm:gap-16">
        {/* ========================================================
            1. TOP SPLIT HERO: HEADLINE LEFT + "MADE FOR" ROTATING SERIF RIGHT
           ======================================================== */}
        <div className="flex flex-wrap gap-10 lg:gap-12 items-center">
          {/* LEFT: Editorial Copy */}
          <div className="flex-1 basis-[340px] sm:basis-[420px] flex flex-col items-start text-left gap-6 sm:gap-7">
            <h2 className="font-pb-display text-[46px] sm:text-[62px] lg:text-[72px] leading-[1.02] tracking-[-0.03em] text-[#0A0F22] m-0">
              People trust a face they’ve{' '}
              <span className="font-pb-serif-accent text-[#D92D0A] font-normal">
                seen before.
              </span>
            </h2>

            <p className="text-[18.5px] sm:text-[21.5px] leading-[1.52] text-[#0A0F22] m-0 font-medium max-w-[505px]">
              Reach more people who need what you do. We help you do it and study the numbers to see what clicks.
            </p>

            <p className="font-pb-eyebrow text-[15.5px] sm:text-[17px] leading-[1.52] text-[#0A0F22] font-medium m-0 max-w-[520px] border-l-[2.5px] border-[#D92D0A]/65 pl-4">
              <span className="font-bold text-[#0A0F22]">Camera-shy? That’s fine.</span> We also build brand-only content for your business—though we still recommend personal branding, as your face builds equity that expands beyond any single business.
            </p>
          </div>

          {/* RIGHT: Centered "Made for [Rotating Role] and whatever it is you do" */}
          <div className="flex-1 basis-[320px] sm:basis-[400px] text-center flex flex-col items-center justify-center py-4 sm:py-6 gap-1.5">
            <div className="font-pb-eyebrow text-[20px] sm:text-[23px] text-[#0A0F22]">
              Made for
            </div>

            <div className="pb-names font-pb-role-word text-[56px] sm:text-[76px] lg:text-[88px] w-full">
              {ROTATING_ROLES.map((role) => (
                <span
                  key={role.label}
                  style={{ color: role.color, animationDelay: role.delay }}
                >
                  {role.label}
                </span>
              ))}
            </div>

            <div className="font-pb-eyebrow text-[19px] sm:text-[22px] text-[#0A0F22]">
              and whatever it is you do
            </div>
          </div>
        </div>

        {/* ========================================================
            2. "HOW IT GOES" — ALIGNED CONNECTED PASTEL MEDALLIONS
           ======================================================== */}
        <div
          ref={howItGoesRef}
          className={`flex flex-col gap-8 sm:gap-10 ${!isHowInView ? 'pb-how-paused' : ''}`}
        >
          <div className="flex items-center gap-4">
            <h3 className="font-pb-display text-2xl sm:text-[34px] leading-tight text-[#0A0F22] m-0 shrink-0">
              How it{' '}
              <span className="font-pb-serif-accent text-[1.12em] text-[#FF3B14]">goes</span>
            </h3>
            <div className="h-px flex-1 bg-gradient-to-r from-[#0A0F22]/20 to-transparent" aria-hidden="true" />
          </div>

          <div className="relative grid grid-cols-1 lg:grid-cols-4 gap-8 lg:gap-6">
            {/* Desktop Horizontal Flowing Dashed Connector & Travelling Dot */}
            <div
              aria-hidden="true"
              className="hidden lg:block pointer-events-none absolute top-[72px] left-[12.5%] right-[12.5%] h-3 -translate-y-1/2 z-0"
            >
              <svg className="w-full h-full overflow-visible" preserveAspectRatio="none">
                <line
                  x1="0"
                  y1="6"
                  x2="100%"
                  y2="6"
                  stroke="#0A0F22"
                  strokeOpacity="0.28"
                  strokeWidth="2"
                  strokeDasharray="4 10"
                  strokeLinecap="round"
                  className="pb-dash-flow"
                />
              </svg>
              <div className="pb-travel-h absolute inset-y-0 left-0 w-full flex items-center">
                <span className="w-2.5 h-2.5 -ml-[5px] rounded-full bg-[#FF3B14] shadow-[0_0_0_3px_rgba(255,255,255,0.9)]" />
              </div>
            </div>

            {/* Mobile Vertical Downward Flowing Dashed Connector & Travelling Dot */}
            <div
              aria-hidden="true"
              className="block lg:hidden pointer-events-none absolute top-[64px] bottom-[160px] sm:top-[72px] sm:bottom-[156px] left-1/2 -translate-x-1/2 w-3 z-0"
            >
              <svg className="w-full h-full overflow-visible" preserveAspectRatio="none">
                <line
                  x1="6"
                  y1="0"
                  x2="6"
                  y2="100%"
                  stroke="#0A0F22"
                  strokeOpacity="0.28"
                  strokeWidth="2"
                  strokeDasharray="4 10"
                  strokeLinecap="round"
                  className="pb-dash-flow"
                />
              </svg>
              <div className="pb-travel-v absolute inset-x-0 top-0 h-full flex justify-center">
                <span className="w-2.5 h-2.5 -mt-[5px] rounded-full bg-[#FF3B14] shadow-[0_0_0_3px_rgba(255,255,255,0.9)]" />
              </div>
            </div>

            {HOW_IT_GOES_STEPS.map((step) => (
              <div
                key={step.titleAccent}
                className="group relative z-10 flex flex-col items-center text-center gap-4"
              >
                {/* Hover wrapper lifts by 6px without colliding with pulse keyframes */}
                <div className="transition-transform duration-300 ease-out group-hover:-translate-y-[6px]">
                  <div
                    style={{ background: step.bg, boxShadow: '0 0 0 10px rgba(255,255,255,0.6)' }}
                    className={`${step.pulseClass} w-32 h-32 sm:w-36 sm:h-36 rounded-full flex items-center justify-center transition-transform duration-300`}
                  >
                    {step.renderArtwork()}
                  </div>
                </div>

                {/* Aligned Title & Description */}
                <div className="flex flex-col items-center gap-2 bg-white/85 lg:bg-transparent px-3 py-1 lg:p-0 rounded-xl w-full">
                  <h4 className="font-pb-display text-[19px] sm:text-[20.5px] leading-[1.15] text-[#0A0F22] m-0 whitespace-nowrap">
                    {step.titlePrefix}{' '}
                    <span
                      style={{ color: step.accentColor }}
                      className="font-pb-serif-accent text-[1.12em]"
                    >
                      {step.titleAccent}
                    </span>
                  </h4>
                  <p className="text-[13px] sm:text-[13.5px] leading-[1.52] text-[#0A0F22]/80 max-w-[252px] mx-auto m-0 font-normal [text-wrap:balance]">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ========================================================
            3. CLOSING PILL CTA BANNER
           ======================================================== */}
        <div className="rounded-[24px] sm:rounded-[32px] bg-[#B9C2FA] px-6 py-7 sm:px-10 sm:py-9 flex flex-col sm:flex-row items-center justify-between gap-5 shadow-[0_18px_46px_-18px_rgba(67,83,255,0.20)]">
          <h3 className="font-pb-display text-2xl sm:text-[32px] leading-snug text-[#0A0F22] text-center sm:text-left m-0">
            Got something to say? Let’s film it.
          </h3>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2.5 px-7 min-h-[52px] rounded-full bg-[#0A0F22] hover:bg-[#171f3d] text-white text-[16px] sm:text-[17px] font-semibold shadow-sm hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer shrink-0"
          >
            <svg viewBox="0 0 24 24" className="w-[18px] h-[18px] fill-white shrink-0" aria-hidden="true">
              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
            </svg>
            <span>Message us on WhatsApp</span>
          </a>
        </div>
      </div>
    </section>
  );
};
