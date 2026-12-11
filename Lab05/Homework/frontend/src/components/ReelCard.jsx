export default function ReelCard({ reel, active, playing, onToggle }) {
  return <article className="reel-card">
    <video src={reel.videoUrl} playsInline muted loop preload="metadata"
      aria-label={reel.title} data-reel-id={reel._id} />
    <div className="reel-caption">
      <h2>{reel.title}</h2>
      <p>{reel.source.note}</p>
      <button type="button" onClick={onToggle}>
        {active && playing ? 'Tạm dừng' : 'Phát'} <span className="sr-only">{reel.title}</span>
      </button>
    </div>
  </article>
}
