export const demoClips = Array.from({ length: 13 }, (_, index) => ({
  _id: `demo-${index + 1}`,
  title: `Practice clip ${index + 1}`,
  player: index % 2 ? "TanVuu" : "Himass",
  tag: index % 2 ? "handcam" : "telemetry",
  fps: 60,
  videoUrl: `/videos/clip-${index % 3 + 1}.mp4`,
}));
