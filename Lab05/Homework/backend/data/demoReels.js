const publication = {
  publishedDate: '2026-09-23',
  precision: 'day',
  url: 'https://pubg.com/zh-cn/news/11155',
}

export const demoReels = [
  ['himass-demo-1', 'Himass', 'Vòng bảng (demo)', 1],
  ['tanvuu-demo-1', 'TanVuu', 'Vòng bảng (demo)', 2],
  ['himass-demo-2', 'Himass', 'Chung kết (demo)', 3],
  ['tanvuu-demo-2', 'TanVuu', 'Chung kết (demo)', 'pacing'],
].map(([slug, player, stage, clip], index) => {
  const isPacingSample = clip === 'pacing'
  const videoUrl = isPacingSample ? '/videos/pacing-60fps.mp4' : '/videos/clip-' + clip + '.mp4'
  return {
    slug, player, stage, videoUrl,
    title: isPacingSample ? 'Mẫu 60 FPS · ' + player + ' (demo)' : player + ' · ' + stage,
    source: {
      kind: 'demo',
      reference: videoUrl,
      note: isPacingSample
        ? 'Mẫu video tổng hợp 60 FPS để đo playback. Nhãn, mẫu telemetry và baseline là dữ liệu mô phỏng.'
        : 'Video lấy từ Lab 5 Exercise để minh họa. Nhãn tuyển thủ, vòng đấu, mẫu telemetry và baseline là dữ liệu mô phỏng.',
    },
    publication,
    clip: { capturedAt: null, precision: 'relative', source: videoUrl },
    baselines: { A: 1.2, B: 1.6 },
    telemetry: [
      { atMs: 0, fps: 60, verticalRecoilDeg: 1.2 + index / 10, syncOffsetMs: 3, zone: 'A' },
      { atMs: 750, fps: 57.7, verticalRecoilDeg: 1.5, syncOffsetMs: 8, zone: 'A' },
      { atMs: 1600, fps: 54.9, verticalRecoilDeg: 1.9, syncOffsetMs: 17, zone: 'B' },
      { atMs: 2500, fps: 59.5, verticalRecoilDeg: 1.8, syncOffsetMs: 5, zone: 'B' },
    ],
  }
})
