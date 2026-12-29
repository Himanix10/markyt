import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { VIDEO_PORTFOLIO_WORKS } from '../data/content';
import { SectionContactBar } from './SectionContactBar';

interface CreativeProductionPageProps {
  onOpenQuestionnaire?: () => void;
  onBackToHome?: () => void;
}

export const CreativeProductionPage: React.FC<CreativeProductionPageProps> = () => {
  const [activeStudioIndex, setActiveStudioIndex] = useState<number>(0);
  const [isStudioPlaying, setIsStudioPlaying] = useState<boolean>(false);
  const [isMutedState, setIsMutedState] = useState<boolean>(true);

  // Responsive window width tracking for 3D stage calculations
  const [windowWidth, setWindowWidth] = useState<number>(
    typeof window !== 'undefined' ? window.innerWidth : 1024
  );

  useEffect(() => {
    let lastW = typeof window !== 'undefined' ? window.innerWidth : 0;
    const handleResize = () => {
      if (typeof window !== 'undefined' && window.innerWidth !== lastW) {
        lastW = window.innerWidth;
        setWindowWidth(window.innerWidth);
      }
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Video element refs mapped by index
  const videoRefs = useRef<{ [key: number]: HTMLVideoElement | null }>({});
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const activeStudioIndexRef = useRef<number>(activeStudioIndex);
  activeStudioIndexRef.current = activeStudioIndex;
  const [isStageInView, setIsStageInView] = useState<boolean>(true);

  // Playback & user audio intent tracking
  const hasUserInteracted = useRef<boolean>(false);
  const userPausedRef = useRef<boolean>(false);

  const totalWorks = VIDEO_PORTFOLIO_WORKS.length;

  // Global listener: unlock unmuted audio once user interacts anywhere
  useEffect(() => {
    const enableAudioOnGesture = () => {
      hasUserInteracted.current = true;
    };

    window.addEventListener('pointerdown', enableAudioOnGesture, { passive: true });
    window.addEventListener('touchstart', enableAudioOnGesture, { passive: true });
    window.addEventListener('click', enableAudioOnGesture, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', enableAudioOnGesture);
      window.removeEventListener('touchstart', enableAudioOnGesture);
      window.removeEventListener('click', enableAudioOnGesture);
    };
  }, []);

  // Play target video cleanly (tries unmuted after user interaction, falls back to muted seamlessly)
  const playVideoSafely = useCallback((video: HTMLVideoElement | null, preferUnmuted: boolean) => {
    if (!video || userPausedRef.current) {
      if (video && !video.paused) video.pause();
      setIsStudioPlaying(false);
      return;
    }

    if (video.ended) {
      video.currentTime = 0;
    }

    video.playsInline = true;
    video.loop = true;

    const shouldUnmute = preferUnmuted && hasUserInteracted.current;
    video.muted = !shouldUnmute;
    video.volume = shouldUnmute ? 1.0 : 0;
    setIsMutedState(!shouldUnmute);

    const attemptPlay = () => {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            setIsStudioPlaying(true);
            setIsMutedState(video.muted);
          })
          .catch((err) => {
            if (err?.name === 'AbortError') return;
            // Fallback to muted playback if browser blocks unmuted autoplay
            video.muted = true;
            setIsMutedState(true);
            video.play()
              .then(() => setIsStudioPlaying(true))
              .catch((e) => {
                if (e?.name !== 'AbortError') setIsStudioPlaying(false);
              });
          });
      }
    };

    if (video.readyState >= 2) {
      attemptPlay();
    } else {
      const onReady = () => {
        video.removeEventListener('canplay', onReady);
        if (!userPausedRef.current) {
          attemptPlay();
        }
      };
      video.addEventListener('canplay', onReady, { once: true });
      attemptPlay();
    }
  }, []);

  // Silence inactive videos and play active center card when visible
  useEffect(() => {
    Object.entries(videoRefs.current).forEach(([k, vid]) => {
      if (vid && Number(k) !== activeStudioIndex) {
        try {
          if (!vid.paused) vid.pause();
          vid.currentTime = 0;
          vid.muted = true;
        } catch {}
      }
    });

    const activeVideo = videoRefs.current[activeStudioIndex];
    if (activeVideo) {
      if (isStageInView && !userPausedRef.current) {
        playVideoSafely(activeVideo, hasUserInteracted.current);
      } else {
        if (!activeVideo.paused) activeVideo.pause();
        activeVideo.muted = true;
        setIsStudioPlaying(false);
      }
    }
  }, [activeStudioIndex, isStageInView, playVideoSafely]);

  // Observe outer flat section (never preserve-3d stage) to auto-play/pause on scroll
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const visible = entry.isIntersecting;
        setIsStageInView(visible);
        const currentVideo = videoRefs.current[activeStudioIndexRef.current];
        if (!visible && currentVideo) {
          currentVideo.pause();
          currentVideo.muted = true;
          setIsStudioPlaying(false);
        }
      },
      { threshold: 0.05, rootMargin: '80px 0px' }
    );

    observer.observe(el);

    const handleVisibilityChange = () => {
      const currentVideo = videoRefs.current[activeStudioIndexRef.current];
      if (document.hidden) {
        if (currentVideo && !currentVideo.paused) {
          currentVideo.pause();
          setIsStudioPlaying(false);
        }
      } else if (currentVideo && currentVideo.paused && !userPausedRef.current && isStageInView) {
        playVideoSafely(currentVideo, hasUserInteracted.current);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [playVideoSafely, isStageInView]);

  // Handle switching active work (useEffect plays newly focused card reliably after render)
  const handleSelectWork = useCallback((newIndex: number) => {
    if (newIndex === activeStudioIndex) return;
    hasUserInteracted.current = true;
    userPausedRef.current = false;
    setActiveStudioIndex(newIndex);
  }, [activeStudioIndex]);

  // Seamless Infinite Loop Navigation (Prev / Next)
  const handlePrevWork = useCallback(() => {
    const prevIndex = (activeStudioIndex - 1 + totalWorks) % totalWorks;
    handleSelectWork(prevIndex);
  }, [activeStudioIndex, totalWorks, handleSelectWork]);

  const handleNextWork = useCallback(() => {
    const nextIndex = (activeStudioIndex + 1) % totalWorks;
    handleSelectWork(nextIndex);
  }, [activeStudioIndex, totalWorks, handleSelectWork]);

  // Toggle Play / Unmute / Pause for the active center video
  const toggleStudioPlay = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    hasUserInteracted.current = true;

    const activeVideo = videoRefs.current[activeStudioIndex];
    if (!activeVideo) return;

    if (!activeVideo.paused && activeVideo.muted) {
      // Currently auto-playing muted -> tap unmutes immediately
      userPausedRef.current = false;
      activeVideo.muted = false;
      activeVideo.volume = 1.0;
      setIsMutedState(false);
      setIsStudioPlaying(true);
      activeVideo.play().catch(() => {});
    } else if (!activeVideo.paused) {
      // Currently playing with audio -> tap pauses
      userPausedRef.current = true;
      activeVideo.pause();
      setIsStudioPlaying(false);
    } else {
      // Currently paused -> tap plays with audio
      userPausedRef.current = false;
      setIsStageInView(true);
      playVideoSafely(activeVideo, true);
    }
  };

  // Touchpad / Trackpad horizontal scroll support (left to right & right to left)
  const lastWheelTime = useRef<number>(0);
  const accumulatedDeltaX = useRef<number>(0);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const handleWheel = (e: WheelEvent) => {
      // Only process when horizontal delta is strictly greater than vertical
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;

      // Prevent browser forward/back navigation gesture when swiping horizontally on trackpad
      if (Math.abs(e.deltaX) > 8) {
        e.preventDefault();
      }

      accumulatedDeltaX.current += e.deltaX;
      const now = Date.now();

      const WHEEL_THRESHOLD = 20;
      const WHEEL_COOLDOWN = 240;

      if (now - lastWheelTime.current > WHEEL_COOLDOWN) {
        if (accumulatedDeltaX.current > WHEEL_THRESHOLD) {
          handleNextWork();
          lastWheelTime.current = now;
          accumulatedDeltaX.current = 0;
        } else if (accumulatedDeltaX.current < -WHEEL_THRESHOLD) {
          handlePrevWork();
          lastWheelTime.current = now;
          accumulatedDeltaX.current = 0;
        }
      }
    };

    stage.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      stage.removeEventListener('wheel', handleWheel);
    };
  }, [handleNextWork, handlePrevWork]);

  // Touch Swipe & Drag detection for mobile/touch
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;

    // Only swipe if horizontal swipe is dominant over vertical scroll
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 25) {
      if (deltaX > 25) {
        handlePrevWork();
      } else if (deltaX < -25) {
        handleNextWork();
      }
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  // Calculate shortest circular offset for 3D amphitheater stage (-2 to +2)
  const getOffset = (index: number) => {
    let diff = index - activeStudioIndex;
    if (diff > totalWorks / 2) diff -= totalWorks;
    if (diff < -totalWorks / 2) diff += totalWorks;
    return diff;
  };

  // 3D Perspective Coverflow styling
  const getCardStyle = (offset: number) => {
    const absOffset = Math.abs(offset);
    const isMobile = windowWidth < 768;
    const isSmallMobile = windowWidth < 640;

    // On mobile phones (<640px), hide cards beyond +/- 1 to prevent lateral overflow or arrow collision
    // Use visibility: hidden instead of display: none to keep video memory buffered and prevent decoder teardown
    if ((isSmallMobile && absOffset > 1) || absOffset > 2) {
      return {
        visibility: 'hidden' as const,
        opacity: 0,
        pointerEvents: 'none' as const,
      };
    }

    const isCenter = offset === 0;

    // Stacking order
    const zIndex = isCenter ? 30 : absOffset === 1 ? 20 : 10;
    
    // Horizontal displacement calibrated for phone vs desktop (tight, elegant 3D coverflow with zero awkward dead space)
    const translateX = isSmallMobile 
      ? offset * 105 
      : isMobile 
        ? offset * 150 
        : offset * 195;
      
    // 3D Depth & Inward concave rotation
    const translateZ = isCenter ? 0 : absOffset === 1 ? -75 : -165;
    const rotateY = isCenter ? 0 : offset * (absOffset === 1 ? -20 : -28);
    const scale = isCenter ? 1 : absOffset === 1 ? (isSmallMobile ? 0.82 : 0.86) : 0.70;
    const opacity = isCenter ? 1 : absOffset === 1 ? 0.85 : 0.55;

    return {
      transform: `translate3d(-50%, -50%, ${translateZ}px) translateX(${translateX}px) rotateY(${rotateY}deg) scale(${scale})`,
      zIndex,
      opacity,
      visibility: isMobile && absOffset >= 2 ? 'hidden' : 'visible',
      willChange: 'transform, opacity',
      backfaceVisibility: 'hidden',
      WebkitBackfaceVisibility: 'hidden',
      transition: 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.5s ease',
    };
  };

  return (
    <div className="relative bg-white text-slate-900 selection:bg-[#FF3B14]/20 selection:text-slate-950">

      {/* Flagship Section: 3D Coverflow Reel Theater Showcase */}
      <section 
        ref={sectionRef}
        id="creative-production" 
        className="relative overflow-hidden bg-gradient-to-b from-[#B8C1FA] via-[#C8D1FD] to-white py-6 sm:py-16 md:py-20 px-3 sm:px-6 lg:px-8 scroll-mt-[54px] select-none"
      >


        {/* 1. Stage Key Light & Seamless Ambient Glow */}
        <div 
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse 70% 30% at 50% 80%, rgba(255, 59, 20, 0.08) 0%, rgba(255, 255, 255, 0) 70%)',
          }}
          aria-hidden="true"
        />

        {/* 2. Precision Motion Design & Camera Grid */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-[0.22]"
          style={{
            backgroundImage: `
              radial-gradient(rgba(15, 23, 42, 0.25) 1px, transparent 1px)
            `,
            backgroundSize: '32px 32px',
          }}
          aria-hidden="true"
        />

        {/* 6. Precision Viewfinder HUD Reticles (Corners) */}
        {/* Top-Left Viewfinder HUD */}
        <div className="absolute top-9 left-5 lg:left-8 pointer-events-none hidden sm:flex items-center gap-2 z-10 select-none">
          <div className="w-5 h-5 border-t-2 border-l-2 border-slate-900/40" />
        </div>

        {/* Top-Right Viewfinder HUD */}
        <div className="absolute top-9 right-5 lg:right-8 pointer-events-none hidden sm:flex items-center gap-2 z-10 select-none">
          <div className="w-5 h-5 border-t-2 border-r-2 border-slate-900/40" />
        </div>

        {/* Bottom-Left Viewfinder HUD */}
        <div className="absolute bottom-6 left-5 lg:left-8 pointer-events-none hidden sm:flex items-center gap-2 z-10 select-none">
          <div className="w-5 h-5 border-b-2 border-l-2 border-slate-900/40" />
        </div>

        {/* Bottom-Right Viewfinder HUD */}
        <div className="absolute bottom-6 right-5 lg:right-8 pointer-events-none hidden sm:flex items-center gap-2 z-10 select-none">
          <div className="w-5 h-5 border-b-2 border-r-2 border-slate-900/40" />
        </div>



        <div className="max-w-6xl mx-auto relative z-10 pt-2 sm:pt-4">
          
          {/* Section Header */}
          <div className="text-center max-w-2xl sm:max-w-3xl mx-auto mb-4 sm:mb-8">

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-heading font-black text-slate-950 tracking-tight leading-tight mb-3">
              Ad <span className="font-editorial-italic font-normal italic text-[#FF3B14]">Creatives</span>
            </h2>

            <p className="text-sm sm:text-base md:text-[17px] text-slate-700 leading-relaxed max-w-2xl sm:max-w-[700px] mx-auto font-normal [text-wrap:balance]">
              Some of the creatives from our portfolio are right here.{' '}
              <span className="hidden sm:inline"><br /></span>
              Ads, product shoots, animations, all made by our team for brands like yours.
            </p>
          </div>

          {/* 3D Coverflow Stage Container */}
          <div 
            ref={stageRef}
            className="relative w-full h-[390px] sm:h-[480px] md:h-[520px] flex items-center justify-center my-2 select-none overflow-hidden sm:overflow-visible touch-pan-y"
            style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {/* Left Edge Floating Arrow Button */}
            <button
              type="button"
              onClick={handlePrevWork}
              className="absolute left-1.5 sm:left-6 md:left-10 z-40 w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-white/95 hover:bg-white text-slate-950 border border-slate-200/80 shadow-xl flex items-center justify-center hover:scale-110 active:scale-95 transition-transform cursor-pointer"
              title="Previous Video"
              aria-label="Previous Video"
            >
              <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            {/* Right Edge Floating Arrow Button */}
            <button
              type="button"
              onClick={handleNextWork}
              className="absolute right-1.5 sm:right-6 md:right-10 z-40 w-9 h-9 sm:w-12 sm:h-12 rounded-full bg-white/95 hover:bg-white text-slate-950 border border-slate-200/80 shadow-xl flex items-center justify-center hover:scale-110 active:scale-95 transition-transform cursor-pointer"
              title="Next Video"
              aria-label="Next Video"
            >
              <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
            </button>

            {/* Render Active & Adjacent Cards */}
            {VIDEO_PORTFOLIO_WORKS.map((work, idx) => {
              const offset = getOffset(idx);
              const isCenter = offset === 0;
              const absOffset = Math.abs(offset);
              const cardStyle = getCardStyle(offset);
              const isMobile = windowWidth < 768;
              const shouldMountVideo = isMobile ? absOffset === 0 : absOffset <= 1;

              return (
                <div
                  key={work.id}
                  style={cardStyle}
                  onClick={() => {
                    if (!isCenter) handleSelectWork(idx);
                  }}
                  className={`absolute top-1/2 left-1/2 w-[205px] sm:w-[260px] md:w-[285px] h-[360px] sm:h-[455px] md:h-[495px] rounded-2xl sm:rounded-3xl overflow-hidden cursor-pointer select-none transition-shadow duration-300 ${
                    isCenter 
                      ? 'shadow-[0_20px_50px_-10px_rgba(255,59,20,0.35),0_10px_30px_-5px_rgba(0,0,0,0.3)] ring-1 ring-white/50' 
                      : 'shadow-xl hover:ring-1 hover:ring-white/40'
                  }`}
                >
                  {/* Guaranteed HD Poster Image (Always rendered at z-[1] so cards NEVER flash black) */}
                  {work.poster && (
                    <img
                      src={encodeURI(work.poster)}
                      alt={work.title}
                      className="absolute inset-0 w-full h-full object-cover pointer-events-none z-[1]"
                      loading={absOffset <= 2 ? 'eager' : 'lazy'}
                      decoding="async"
                    />
                  )}

                  {/* Clean Edge-to-Edge Video mounted at z-[2] on top of poster */}
                  {shouldMountVideo && (
                    <video
                      ref={(el) => {
                        if (el) {
                          el.defaultMuted = true;
                          videoRefs.current[idx] = el;
                        } else {
                          delete videoRefs.current[idx];
                        }
                      }}
                      src={encodeURI(work.videoSrc)}
                      poster={work.poster ? encodeURI(work.poster) : undefined}
                      className="absolute inset-0 w-full h-full object-cover bg-transparent cursor-pointer z-[2]"
                      loop
                      playsInline
                      disablePictureInPicture
                      preload={isCenter ? "auto" : "metadata"}
                      onPlay={() => {
                        if (isCenter) setIsStudioPlaying(true);
                      }}
                      onPlaying={() => {
                        if (isCenter) setIsStudioPlaying(true);
                      }}
                      onPause={() => {
                        if (isCenter) setIsStudioPlaying(false);
                      }}
                      onEnded={isCenter ? handleNextWork : undefined}
                    />
                  )}

                  {/* Frosted Glass Sheen Overlay */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/25 z-10" />
                  <div className="pointer-events-none absolute inset-0 rounded-2xl sm:rounded-3xl ring-1 ring-inset ring-white/20 z-10" />

                  {/* Active Center Video: Controls */}
                  {isCenter ? (
                    <>
                      {/* Center Play / Pause Overlay */}
                      <div 
                        onClick={toggleStudioPlay}
                        className="absolute inset-0 z-20 flex items-center justify-center cursor-pointer group/centerplay"
                      >
                        {!isStudioPlaying ? (
                          <div className="w-14 h-14 sm:w-18 sm:h-18 rounded-full bg-[#FF3B14]/95 hover:bg-[#FF3B14] text-white flex items-center justify-center shadow-[0_0_35px_rgba(255,59,20,0.6)] hover:scale-110 active:scale-95 transition-transform border border-white/30">
                            <Play className="w-6 h-6 sm:w-7 sm:h-7 fill-white ml-1 text-white" />
                          </div>
                        ) : (
                          <>
                            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-black/65 hover:bg-[#FF3B14] text-white flex items-center justify-center opacity-0 group-hover/centerplay:opacity-100 active:opacity-100 transition-opacity shadow-xl border border-white/20">
                              <Pause className="w-5 h-5 sm:w-6 sm:h-6 fill-white" />
                            </div>
                            {/* Subtle Tap-for-Sound / Audio badge in bottom-right */}
                            <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-black/75 text-white/95 text-[11px] font-medium inline-flex items-center gap-1.5 border border-white/15">
                              {isMutedState ? (
                                <>
                                  <VolumeX className="w-3.5 h-3.5 text-[#FF6B4A]" />
                                  <span>Tap for sound</span>
                                </>
                              ) : (
                                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </>
                  ) : (
                    /* Background Inactive Cards: Clean Frosted Depth without costly 3D backdrop-blur */
                    <div className="absolute inset-0 z-20 bg-slate-950/35 hover:bg-slate-950/20 transition-colors" />
                  )}
                </div>
              );
            })}
          </div>

          {/* Indicator Dots */}
          <div className="flex items-center justify-center gap-2 mt-2.5 sm:mt-4">
            {VIDEO_PORTFOLIO_WORKS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => handleSelectWork(idx)}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  activeStudioIndex === idx
                    ? 'w-7 h-1.5 bg-[#FF3B14]'
                    : 'w-2 h-1.5 bg-slate-950/20 hover:bg-slate-950/50'
                }`}
                title={`Jump to Work #${idx + 1}`}
              />
            ))}
          </div>

          {/* Fractional Pricing & Portfolio Rights Footnote */}
          <div className="mt-3.5 sm:mt-7 text-center px-4">
            <p className="text-[11px] sm:text-xs text-slate-500 font-mono leading-relaxed inline-flex items-center justify-center gap-1.5">
              <span className="text-[#FF3B14] font-bold shrink-0">*</span>
              <span>Our creative work is offered at a fractional cost in exchange for the right to showcase it in our portfolio and marketing.</span>
            </p>
          </div>

          {/* Section Contact Bar with Personalized WhatsApp Prompt */}
          <SectionContactBar
            sectionName="Ad Creatives & Video Production"
            helperText="Need in-house video production or creators?"
            prompt="Hi Markyt team! I'm interested in your in-house video production, ad creatives, and creator network. How can we get studio-quality video ads for my brand?"
          />

        </div>
      </section>

    </div>
  );
};
