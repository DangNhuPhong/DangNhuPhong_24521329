import { useRef } from "react";
import "../styles/Reels.css";

function ReelCard({ clip, onEndorse, busy }) {
  const cardRef = useRef(null);
  return <article className="reel-card" ref={cardRef}>
    <video src={clip.videoUrl} muted playsInline loop preload="metadata" />
    <section className="reel-overlay" aria-label={clip.title}>
      <h2>{clip.title}</h2>
      {onEndorse && <button disabled={busy} onClick={() => onEndorse(clip._id)}>
        Endorse ({clip.endorsements})
      </button>}
    </section>
  </article>;
}

export default function Reels({ clips, onEndorse, pending }) {
  const feedRef = useRef(null);
  return <section ref={feedRef} className="reel-feed" aria-label="Vertical reels" tabIndex={0}>
    {clips.map((clip) => <ReelCard key={clip._id} clip={clip}
      onEndorse={onEndorse} busy={pending?.has(clip._id)} />)}
  </section>;
}
