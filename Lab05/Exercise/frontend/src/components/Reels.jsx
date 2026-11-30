import { useEffect, useRef, useState } from "react";
import "../styles/Reels.css";

function ReelCard({ clip, feedRef, onEndorse, busy }) {
  const cardRef = useRef(null);
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [pausedTicker, setPausedTicker] = useState(false);
  useEffect(() => {
    const video = videoRef.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= .75) void video.play().catch(() => {});
      else video.pause();
    }, { root: feedRef.current, threshold: .75 });
    observer.observe(cardRef.current);
    return () => { observer.disconnect(); video.pause(); };
  }, [feedRef]);

  function togglePlayback() {
    const video = videoRef.current;
    if (video.paused) void video.play().catch(() => {});
    else video.pause();
  }

  return <article className="reel-card" ref={cardRef}>
    <video ref={videoRef} src={clip.videoUrl} muted={muted} playsInline loop
      preload="metadata" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
    <section className="reel-overlay" aria-label={clip.title}>
      <h2>{clip.title}</h2>
      <p className="ticker"><span data-paused={pausedTicker}>{clip.tag} · {clip.fps} FPS</span></p>
      <button aria-pressed={pausedTicker} onClick={() => setPausedTicker((v) => !v)}>Pause ticker</button>
      <button aria-pressed={playing} onClick={togglePlayback}>Toggle playback</button>
      <button type="button" onClick={() => setMuted((value) => !value)}>
        {muted ? "Unmute" : "Mute"}
      </button>
      {onEndorse && <button disabled={busy} onClick={() => onEndorse(clip._id)}>
        Endorse ({clip.endorsements})
      </button>}
    </section>
  </article>;
}

export default function Reels({ clips, onEndorse, pending }) {
  const feedRef = useRef(null);
  return <section ref={feedRef} className="reel-feed" aria-label="Vertical reels" tabIndex={0}>
    {clips.map((clip) => <ReelCard key={clip._id} clip={clip} feedRef={feedRef}
      onEndorse={onEndorse} busy={pending?.has(clip._id)} />)}
  </section>;
}
