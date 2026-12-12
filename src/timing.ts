// Dựng mốc thời gian từ thời lượng thật của từng câu giọng đọc (public/vo/timeline.json)
import timeline from '../public/vo/timeline.json';

export const FPS = 30;
const LEAD = 1.1; // tiếng đục đá trước câu đầu
const GAP_LINE = 0.25;
const GAP_SCENE = 0.6;
const TAIL = 2.0;

export type Line = {scene: number; file: string; sub: string; duration: number; start: number};
export const lines: Line[] = [];
let t = LEAD;
let prev = 1;
for (const it of timeline as Omit<Line, 'start'>[]) {
  if (it.scene !== prev) {
    t += GAP_SCENE - GAP_LINE;
    prev = it.scene;
  }
  lines.push({...it, start: t});
  t += it.duration + GAP_LINE;
}
export const TOTAL = t - GAP_LINE + TAIL;

const sceneIds = [...new Set(lines.map((l) => l.scene))];
export const scenes = sceneIds.map((id, i) => {
  const first = lines.find((l) => l.scene === id)!;
  const start = i === 0 ? 0 : first.start - 0.3;
  const nextFirst = lines.find((l) => l.scene === sceneIds[i + 1]);
  const end = nextFirst ? nextFirst.start - 0.3 : TOTAL;
  return {id, start, end, lines: lines.filter((l) => l.scene === id)};
});
export const sceneById = (id: number) => scenes.find((s) => s.id === id)!;
export const f = (sec: number) => Math.round(sec * FPS);
