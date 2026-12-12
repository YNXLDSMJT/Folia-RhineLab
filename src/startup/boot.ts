// Folia-RhineLab four-act continuous opening choreography.
// Pure continuous quintic easing with zero hard cuts; ~5.8s before the 3D arrival wave handoff.
import { bootMarkContour } from "../scene/brand";

const ns = "http://www.w3.org/2000/svg";
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
const smoother = (p: number) => {
  p = clamp01(p);
  return p * p * p * (p * (p * 6 - 15) + 10);
};
const easeOutQuint = (p: number) => 1 - Math.pow(1 - clamp01(p), 5);
const easeOutCubic = (p: number) => 1 - Math.pow(1 - clamp01(p), 3);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

const arc = (r: number, start: number, sweep: number, x = 960, y = 540) => {
  if (sweep <= 0.002) return "";
  const point = (a: number) => `${(x + Math.cos(a) * r).toFixed(2)},${(y + Math.sin(a) * r).toFixed(2)}`;
  if (sweep >= Math.PI * 1.999)
    return `M${point(start)}A${r},${r} 0 1 1 ${point(start + Math.PI)}A${r},${r} 0 1 1 ${point(start + Math.PI * 2)}`;
  return `M${point(start)}A${r},${r} 0 ${sweep > Math.PI ? 1 : 0} 1 ${point(start + sweep)}`;
};

const EQ_BARS: readonly [number, number, number][] = [
  [117, 57, 30],
  [146, 40, 64],
  [175, 29, 86],
  [204, 56, 33],
];

export const BOOT_DURATION = 5.8;

export class BootSequence {
  private nodes: Map<string, HTMLElement> = new Map();
  private contour: SVGPathElement;
  private letters: SVGTextElement;
  private eqBars: SVGPathElement[];
  private scanGroup: SVGGElement;
  private ringOuter: SVGPathElement;
  private ringLight: SVGPathElement;
  private ringInnerA: SVGPathElement;
  private ringInnerB: SVGPathElement;
  private ringSideA: SVGPathElement;
  private ringSideB: SVGPathElement;
  private orbitDots: SVGCircleElement[];
  private core: SVGCircleElement;
  private satellites: SVGCircleElement[];

  constructor(private stage: HTMLElement) {
    [
      ".boot-logo",
      ".boot-sub",
      ".scan",
      ".scan-caption",
      ".welcome",
      ".welcome-heading",
      ".welcome-company",
      ".welcome-rule",
      ".welcome-database",
      ".welcome-media",
      ".welcome-logo",
      ".brand",
      ".powered",
    ].forEach((s) => this.nodes.set(s, stage.querySelector<HTMLElement>(s)!));

    const mark = stage.querySelector<SVGSVGElement>(".boot-logo svg")!;
    this.contour = mark.querySelector("path")!;
    this.contour.setAttribute("d", bootMarkContour);
    this.contour.setAttribute("pathLength", "1");
    this.contour.setAttribute("stroke-linecap", "round");
    this.contour.setAttribute("stroke-linejoin", "round");
    this.contour.setAttribute("stroke-width", "16.5");

    const symbols = mark.querySelector("path:not([pathLength])")!;
    this.eqBars = EQ_BARS.map(([x, y, h]) => {
      const bar = document.createElementNS(ns, "path");
      bar.setAttribute("d", `M${x} ${y}v${h}`);
      bar.setAttribute("stroke", "currentColor");
      bar.setAttribute("stroke-width", "14.5");
      bar.setAttribute("stroke-linecap", "round");
      mark.insertBefore(bar, symbols);
      return bar;
    });
    symbols.remove();

    this.letters = mark.querySelector("text")!;
    this.letters.setAttribute("text-anchor", "middle");
    this.letters.setAttribute("x", "155");

    this.scanGroup = stage.querySelector<SVGGElement>(".scan-group")!;
    this.ringOuter = stage.querySelector<SVGPathElement>(".ring-outer")!;
    this.ringLight = stage.querySelector<SVGPathElement>(".ring-light")!;
    this.ringInnerA = stage.querySelector<SVGPathElement>(".ring-inner-a")!;
    this.ringInnerB = stage.querySelector<SVGPathElement>(".ring-inner-b")!;
    this.ringSideA = stage.querySelector<SVGPathElement>(".ring-side-a")!;
    this.ringSideB = stage.querySelector<SVGPathElement>(".ring-side-b")!;
    this.orbitDots = Array.from(
      stage.querySelectorAll<SVGCircleElement>(".scan .orbit-dot"),
    );
    this.core = stage.querySelector(".scan .scan-core")!;

    this.satellites = Array.from({ length: 6 }, () => {
      const dot = document.createElementNS(ns, "circle");
      dot.setAttribute("fill", "var(--boot-ink)");
      dot.setAttribute("stroke", "none");
      this.core.parentElement!.insertBefore(dot, this.core);
      return dot;
    });
  }

  setMedia(media?: { title: string; artist: string; coverUrl?: string }) {
    const box = this.el(".welcome-media");
    if (!media?.title) {
      box.dataset.active = "false";
      return;
    }
    box.dataset.active = "true";
    box.querySelector("strong")!.textContent = media.title;
    box.querySelector("em")!.textContent = media.artist || "RHINE LAB ARCHIVE";
    const img = box.querySelector<HTMLImageElement>("img")!;
    const fallback = box.querySelector<HTMLElement>(".welcome-media-cover span")!;
    if (media.coverUrl) {
      img.style.opacity = "0";
      img.hidden = false;
      fallback.hidden = false;
      img.onload = () => {
        img.style.opacity = "1";
        fallback.hidden = true;
      };
      img.onerror = () => {
        img.hidden = true;
        fallback.hidden = false;
      };
      img.src = media.coverUrl;
      if (img.complete && img.naturalWidth) {
        img.style.opacity = "1";
        fallback.hidden = true;
      }
    } else {
      img.hidden = true;
      img.removeAttribute("src");
      fallback.hidden = false;
    }
  }

  private el(selector: string) {
    return this.nodes.get(selector)!;
  }

  // elapsed: continuous seconds in [0, BOOT_DURATION]
  update(elapsed: number) {
    const t = Math.max(0, elapsed);

    // Subtle corner signatures: softly enter early, gently depart before main HUD arrives.
    const cornerIn = smoother(span(t, 0.25, 1.15));
    const cornerOut = 1 - smoother(span(t, 4.95, 5.65));
    const cornerAlpha = cornerIn * cornerOut;
    const brand = this.el(".brand");
    brand.style.opacity = String(cornerAlpha);
    brand.style.transform = `translateY(${((1 - cornerIn) * 8).toFixed(2)}px)`;
    const powered = this.el(".powered");
    powered.style.opacity = String(cornerAlpha);
    powered.style.transform = `translateY(${((1 - cornerIn) * 6).toFixed(2)}px)`;

    // -------------------------------------------------------------------------
    // ACT 1 (0.00s – 1.95s): Centered hexagon contour & breathing equalizer bars
    // -------------------------------------------------------------------------
    const logoIn = smoother(span(t, 0.05, 0.55));
    const logoOut = 1 - smoother(span(t, 1.45, 2.0));
    const logoAlpha = logoIn * logoOut;
    const drawP = easeOutCubic(span(t, 0.06, 1.12));

    const logoEl = this.el(".boot-logo");
    logoEl.style.opacity = String(logoAlpha);
    const logoScale = lerp(0.95, 1, easeOutCubic(span(t, 0.05, 0.9))) * lerp(1, 0.93, smoother(span(t, 1.45, 2.0)));
    const logoY = lerp(8, 0, easeOutCubic(span(t, 0.05, 0.9))) - smoother(span(t, 1.45, 2.0)) * 10;
    logoEl.style.transform = `translate(-50%, calc(-50% + ${logoY.toFixed(2)}px)) scale(${logoScale.toFixed(4)})`;

    this.contour.style.strokeDasharray = `${drawP.toFixed(4)} ${Math.max(0.0001, 1 - drawP).toFixed(4)}`;
    this.contour.style.strokeDashoffset = "0";

    const eqBase = span(t, 0.42, 1.32);
    this.eqBars.forEach((bar, i) => {
      const local = smoother(span(eqBase, i * 0.14, i * 0.14 + 0.52));
      const breath =
        local > 0.98
          ? 1 + 0.07 * Math.sin((t - 0.9) * 3.4 - i * 0.85) * logoOut
          : 1;
      const sy = Math.max(0.001, local * breath);
      const [x] = EQ_BARS[i];
      bar.style.opacity = String(local);
      bar.setAttribute("transform", `translate(${x} 72) scale(1 ${sy.toFixed(4)}) translate(${-x} -72)`);
    });

    const lettersIn = smoother(span(t, 0.65, 1.25));
    this.letters.style.opacity = String(lettersIn);
    this.letters.setAttribute("letter-spacing", lerp(28, 21, easeOutCubic(span(t, 0.65, 1.3))).toFixed(2));

    const subIn = smoother(span(t, 0.55, 1.15));
    const subOut = 1 - smoother(span(t, 1.4, 1.85));
    const subEl = this.el(".boot-sub");
    subEl.style.opacity = String(subIn * subOut);
    subEl.style.letterSpacing = `${lerp(0.46, 0.32, easeOutCubic(span(t, 0.55, 1.25))).toFixed(3)}em`;
    subEl.style.transform = `translate(-50%, ${lerp(10, 0, subIn).toFixed(2)}px)`;

    // -------------------------------------------------------------------------
    // ACT 2 (1.65s – 3.90s): Astrolabe concentric orbit rings & smooth lock-in
    // -------------------------------------------------------------------------
    const scanIn = smoother(span(t, 1.65, 2.25));
    const scanOut = 1 - smoother(span(t, 3.28, 3.92));
    const scanAlpha = scanIn * scanOut;
    const scanEl = this.el(".scan");
    scanEl.style.opacity = String(scanAlpha);

    if (scanAlpha > 0.001) {
      const p = easeOutQuint(span(t, 1.65, 3.55));
      const closeOut = smoother(span(t, 3.28, 3.92));
      const scale = lerp(1.06, 1, p) * lerp(1, 0.94, closeOut);
      this.scanGroup.setAttribute(
        "transform",
        `translate(960 540) scale(${scale.toFixed(4)}) translate(-960 -540)`,
      );

      // Outer ink ring & light inner arc sweeping smoothly into precision lock
      const outerR = lerp(420, 248, p);
      const outerSweep = lerp(0.55, Math.PI * 1.92, p);
      const outerStart = lerp(2.1, -Math.PI / 2, p);
      this.ringOuter.setAttribute("d", arc(outerR, outerStart, outerSweep));

      const lightR = lerp(340, 224, p);
      const lightSweep = lerp(0.4, Math.PI * 1.84, p);
      const lightStart = lerp(-1.8, Math.PI * 1.35, p);
      this.ringLight.setAttribute("d", arc(lightR, lightStart, lightSweep));

      // Dual inner counter-arcs
      const innerR = lerp(142, 92, p);
      const innerSweep = lerp(0.15, Math.PI * 0.68, easeOutCubic(span(t, 1.75, 3.2)));
      const innerStart = lerp(-0.5, 2.9, p);
      this.ringInnerA.setAttribute("d", arc(innerR, innerStart, innerSweep));
      this.ringInnerB.setAttribute("d", arc(innerR, innerStart + Math.PI, innerSweep));

      // Gentle symmetrical side arcs appearing mid-act
      const sideP = easeOutCubic(span(t, 2.25, 3.35));
      const sideSweep = sideP * Math.PI * 1.35;
      this.ringSideA.style.opacity = String(sideP * 0.72);
      this.ringSideB.style.opacity = String(sideP * 0.72);
      this.ringSideA.setAttribute("d", arc(38, -2.4 + sideP * 2.2, sideSweep, 822, 540));
      this.ringSideB.setAttribute("d", arc(38, 0.75 - sideP * 2.2, sideSweep, 1098, 540));

      // Two warm amber orbit dots decelerating gracefully
      const orbitR = lerp(240, 174, p);
      const orbitAngle = lerp(1.1, -3.55, p);
      const dotR = lerp(0, 6, easeOutCubic(span(t, 1.75, 2.4)));
      this.orbitDots.forEach((dot, i) => {
        const a = orbitAngle + i * Math.PI;
        dot.setAttribute("cx", (960 + Math.cos(a) * orbitR).toFixed(2));
        dot.setAttribute("cy", (540 + Math.sin(a) * orbitR).toFixed(2));
        dot.setAttribute("r", dotR.toFixed(2));
      });

      // Six subtle satellites blooming around the center near lock-in
      const satBase = span(t, 2.55, 3.35);
      const satDist = lerp(42, 54, easeOutCubic(satBase));
      const satAngle = lerp(-0.4, 0.35, easeOutCubic(satBase));
      this.satellites.forEach((dot, i) => {
        const sp = smoother(span(satBase, i * 0.08, i * 0.08 + 0.45));
        const a = satAngle + (i * Math.PI) / 3;
        dot.setAttribute("cx", (960 + Math.cos(a) * satDist).toFixed(2));
        dot.setAttribute("cy", (540 + Math.sin(a) * satDist).toFixed(2));
        dot.setAttribute("r", (sp * 2.6).toFixed(2));
        dot.style.opacity = String(sp * 0.68);
      });

      const coreP = smoother(span(t, 2.5, 3.05));
      this.core.style.opacity = String(coreP * 0.75);
      this.core.setAttribute("r", (coreP * 3.8).toFixed(2));

      // Center caption glides in with decelerating letter spacing, then softly fades before satellites peak
      const capIn = smoother(span(t, 1.85, 2.45));
      const capOut = 1 - smoother(span(t, 2.98, 3.45));
      const capEl = this.el(".scan-caption");
      capEl.style.opacity = String(capIn * capOut);
      capEl.style.letterSpacing = `${lerp(18, 5, easeOutQuint(span(t, 1.85, 3.0))).toFixed(2)}px`;
    }

    // -------------------------------------------------------------------------
    // ACT 3 (3.55s – 5.80s): Serene welcome typography & current archive preview
    // -------------------------------------------------------------------------
    const wIn = smoother(span(t, 3.55, 4.25));
    const welcomeEl = this.el(".welcome");
    welcomeEl.style.opacity = String(wIn);
    welcomeEl.style.transform = `translateY(${lerp(16, 0, easeOutCubic(span(t, 3.55, 4.35))).toFixed(2)}px)`;

    const hIn = smoother(span(t, 3.55, 4.15));
    const headEl = this.el(".welcome-heading");
    headEl.style.opacity = String(hIn);
    headEl.style.letterSpacing = `${lerp(0.58, 0.42, easeOutCubic(span(t, 3.55, 4.35))).toFixed(3)}em`;

    const cIn = smoother(span(t, 3.72, 4.42));
    const compEl = this.el(".welcome-company");
    compEl.style.opacity = String(cIn);
    compEl.style.transform = `translateY(${lerp(10, 0, easeOutCubic(span(t, 3.72, 4.48))).toFixed(2)}px)`;

    const ruleP = easeOutQuint(span(t, 3.9, 4.7));
    this.el(".welcome-rule").style.transform = `scaleX(${ruleP.toFixed(4)})`;

    const dbIn = smoother(span(t, 4.02, 4.62));
    const dbEl = this.el(".welcome-database");
    dbEl.style.opacity = String(dbIn);

    const wlIn = smoother(span(t, 4.12, 4.75));
    const wlEl = this.el(".welcome-logo");
    wlEl.style.opacity = String(wlIn);
    wlEl.style.transform = `scale(${lerp(0.94, 1, easeOutCubic(span(t, 4.12, 4.8))).toFixed(4)})`;

    const mediaIn = smoother(span(t, 4.28, 4.92));
    const mediaEl = this.el(".welcome-media");
    mediaEl.style.opacity = String(mediaIn);
    mediaEl.style.transform = `translateY(${lerp(14, 0, easeOutCubic(span(t, 4.28, 4.98))).toFixed(2)}px)`;
  }

  reset() {
    [".brand", ".powered"].forEach((key) =>
      this.el(key).removeAttribute("style"),
    );
  }
}
