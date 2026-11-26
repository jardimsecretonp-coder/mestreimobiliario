import { useRef, useEffect, useState } from 'react';

interface ScrollVideoBackgroundProps {
  videoUrl?: string;
}

export function ScrollVideoBackground({ videoUrl }: ScrollVideoBackgroundProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Ensure all iOS WebKit muted & playsinline attributes are explicitly set on the DOM
    video.muted = true;
    video.defaultMuted = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', 'true');
    video.setAttribute('webkit-playsinline', 'true');
    video.setAttribute('x5-playsinline', 'true');
    video.setAttribute('controlsList', 'nodownload nofullscreen noremoteplayback noplaybackrate');
    video.disablePictureInPicture = true;

    // Force load for mobile compatibility
    video.load();

    const handleLoadedMetadata = () => {
      setIsVideoLoaded(true);
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);

    // Fallback if metadata is already loaded (cached video)
    if (video.readyState >= 1) {
      handleLoadedMetadata();
    }

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
    };
  }, [videoUrl]);

  useEffect(() => {
    if (!isVideoLoaded) return;

    const video = videoRef.current;
    if (!video) return;

    let animationFrameId: number;
    let isSeeking = false;
    
    // Use lerp for smooth scroll feeling
    let currentScroll = window.scrollY;
    let targetScroll = window.scrollY;

    const handleScroll = () => {
      targetScroll = window.scrollY;
    };

    const handleSeeked = () => {
      isSeeking = false;
    };

    video.addEventListener('seeked', handleSeeked);
    window.addEventListener('scroll', handleScroll, { passive: true });

    const updateVideoTime = () => {
      if (!video.duration) {
        animationFrameId = requestAnimationFrame(updateVideoTime);
        return;
      }

      // Lerp current scroll towards target scroll (10% per frame) for smoothness
      currentScroll += (targetScroll - currentScroll) * 0.1;

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollPercentage = Math.min(Math.max(currentScroll / maxScroll, 0), 1);
      
      const targetTime = scrollPercentage * video.duration;

      // Only trigger a new seek if the previous one finished, and we actually moved.
      // This prevents "seek thrashing" which causes freezing on backwards scroll and mobile.
      if (!isSeeking && Math.abs(video.currentTime - targetTime) > 0.05) {
        isSeeking = true;
        video.currentTime = targetTime;
      }

      animationFrameId = requestAnimationFrame(updateVideoTime);
    };
    
    // Initial call
    handleScroll();
    animationFrameId = requestAnimationFrame(updateVideoTime);

    return () => {
      video.removeEventListener('seeked', handleSeeked);
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(animationFrameId);
    };
  }, [isVideoLoaded]);

  if (!videoUrl) return null;

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 w-full h-full z-[-1] pointer-events-none bg-zinc-950 overflow-hidden"
    >
      <video
        ref={videoRef}
        src={videoUrl}
        className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-screen pointer-events-none no-controls bg-video"
        muted
        playsInline
        controls={false}
        disablePictureInPicture
        disableRemotePlayback
        autoPlay
        preload="auto"
        style={{ willChange: 'transform' }} // hint to browser for hardware accel
      />
      {/* Optional gradient overlay to ensure text readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/90 via-zinc-950/60 to-zinc-950/95" />
    </div>
  );
}
