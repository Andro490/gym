import React, { useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import type { Lang } from '../data/coachingData';

interface IntroVideoProps {
  lang: Lang;
}

const YOUTUBE_ID = 'xpM5KOgGhok';

export const IntroVideo: React.FC<IntroVideoProps> = ({ lang }) => {
  const [muted, setMuted] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const toggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);

    // Control YouTube iframe audio instantly without reloading the video
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({
        event: 'command',
        func: nextMuted ? 'mute' : 'unMute',
        args: [],
      }),
      '*'
    );

    if (!nextMuted) {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({
          event: 'command',
          func: 'playVideo',
          args: [],
        }),
        '*'
      );
    }
  };

  return (
    <section className="py-16 sm:py-24 bg-[#111315] relative">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <div className="relative w-full aspect-[9/16] md:aspect-video rounded-2xl overflow-hidden border border-[#D6FF3F]/40 bg-[#191C1F] shadow-[0_25px_90px_rgba(0,0,0,0.85)]">
          {/* Autoplay muted YouTube embed controlled via postMessage */}
          <iframe
            ref={iframeRef}
            src={`https://www.youtube.com/embed/${YOUTUBE_ID}?autoplay=1&mute=1&loop=1&playlist=${YOUTUBE_ID}&enablejsapi=1&rel=0&modestbranding=1&playsinline=1`}
            title={lang === 'ar' ? 'فيديو تعريفي — فؤاد كوتشينج' : 'Intro Video — Fouad Coaching'}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="w-full h-full border-0"
          />

          {/* Floating Unmute / Mute Pill Button (top corner like reference) */}
          <button
            type="button"
            onClick={toggleMute}
            className="absolute top-4 end-4 z-20 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#111315]/85 backdrop-blur-md border border-[#D6FF3F]/60 text-[#F5F3EF] text-xs sm:text-sm font-bold hover:bg-[#D6FF3F] hover:text-[#111315] transition-all duration-200 cursor-pointer shadow-[0_8px_28px_rgba(0,0,0,0.55)]"
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-[#D6FF3F] group-hover:text-[#111315]" />
            ) : (
              <Volume2 className="w-4 h-4" />
            )}
            <span>
              {muted
                ? lang === 'ar' ? 'تشغيل الصوت' : 'Unmute'
                : lang === 'ar' ? 'كتم الصوت' : 'Mute'}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
};
