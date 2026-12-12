// Hàm dựng mốc thời gian dùng chung cho mọi video sách
export type Line = {scene: number; file: string; sub: string; duration: number; start: number};
export type TimingCfg = {lead: number; gapLine: number; gapScene: number; tail: number; fps?: number};

export const makeTiming = (timeline: Omit<Line, 'start'>[], cfg: TimingCfg) => {
  const fps = cfg.fps ?? 30;
  const lines: Line[] = [];
  let t = cfg.lead;
  let prev = timeline[0]?.scene;
  for (const it of timeline) {
    if (it.scene !== prev) {
      t += cfg.gapScene - cfg.gapLine;
      prev = it.scene;
    }
    lines.push({...it, start: t});
    t += it.duration + cfg.gapLine;
  }
  const TOTAL = t - cfg.gapLine + cfg.tail;
  const ids = [...new Set(lines.map((l) => l.scene))];
  const scenes = ids.map((id, i) => {
    const first = lines.find((l) => l.scene === id)!;
    const start = i === 0 ? 0 : first.start - 0.3;
    const nextFirst = lines.find((l) => l.scene === ids[i + 1]);
    const end = nextFirst ? nextFirst.start - 0.3 : TOTAL;
    return {id, start, end, lines: lines.filter((l) => l.scene === id)};
  });
  const sceneById = (id: number) => scenes.find((s) => s.id === id)!;
  const f = (sec: number) => Math.round(sec * fps);
  /** frame (cục bộ trong cảnh) lúc bắt đầu câu thứ i của cảnh */
  const lineAt = (sceneId: number, i: number) => {
    const s = sceneById(sceneId);
    return f(s.lines[i].start - s.start);
  };
  return {lines, TOTAL, scenes, sceneById, f, lineAt};
};
