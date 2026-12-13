/**
 * Optional unofficial fan-made preset: Arknights "Rhine Lab" emblem vector contour.
 *
 * COPYRIGHT & LICENSING NOTICE:
 * - Visual design copyright belongs to Hypergryph / Studio Montagne (《明日方舟》/ 莱茵生命).
 * - Vector path reconstruction adapted from LBEILC/RhineLabUI (commit 12cc5e40).
 * - NOT enabled by default and NOT covered by this repository's Apache-2.0 license.
 * - Isolated in this standalone module so it can be cleanly removed if requested by
 *   reviewers or rights holders: set `OFFICIAL_FAN_MARK = null` (or remove this file's
 *   data) and the app will automatically fall back to the default original emblem.
 */

export interface OfficialFanMarkAsset {
  readonly id: "original";
  readonly viewBox: string;
  readonly contour: string;
  readonly staticPaths: string;
  readonly plusPath: string;
  readonly minusPath: string;
  readonly strokeWidth: number;
  readonly symbolStrokeWidth: number;
  readonly attribution: string;
}

export const OFFICIAL_FAN_MARK: OfficialFanMarkAsset | null = {
  id: "original",
  viewBox: "0 0 310 145",
  contour:
    "M295 73C295 41 273 15 240 15C221 15 207 23 192 38C186 43 181 47 176 52C127 96 103 128 70 128C38 128 15 101 15 70C15 39 37 15 70 15C103 15 127 48 156 75C182 99 208 128 240 128C273 128 295 105 295 73Z",
  staticPaths:
    '<path d="M156 75C127 48 103 15 70 15C37 15 15 39 15 70S38 128 70 128C103 128 127 96 176 52M155 75C182 99 208 128 240 128C273 128 295 105 295 73S273 15 240 15C221 15 207 23 192 38" fill="none" stroke="currentColor" stroke-width="26"/><path d="M44 70h50M69 45v50M219 70h44" fill="none" stroke="currentColor" stroke-width="15"/>',
  plusPath: "M44 70h50M69 45v50",
  minusPath: "M219 70h44",
  strokeWidth: 26,
  symbolStrokeWidth: 15,
  attribution:
    "非官方同人可选预设 · 《明日方舟》莱茵生命标志版权归鹰角网络等权利方所有，不纳入 Apache-2.0 授权",
};
