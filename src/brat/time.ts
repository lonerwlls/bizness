// Время глав 3–8: src — секунды в общей записи voice_full, паузы вставлены для звуков
export const FPS = 30, SRC0 = 84.45, SRC1 = 331.1;
// паузы: [после какой секунды записи, длина]
export const CUTS: [number, number][] = [[108.1, 0.5], [109.3, 0.35], [140.95, 0.5], [172.75, 0.5], [195.1, 1.9], [245.25, 0.3], [327.95, 0.3], [330.98, 0]];
export const at = (s: number) => Math.round((s - SRC0 + CUTS.reduce((a, [t, d]) => a + (s > t ? d : 0), 0)) * FPS);
export const VOICE_END = at(SRC1), TOTAL3 = VOICE_END + 235; // в конце — зов и темнота
export const CALL_AT = VOICE_END + 8;
