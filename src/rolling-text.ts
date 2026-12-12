// Zero-dependency vertical rolling transition inspired by RhineLabUI's workbench-rolling.ts.
// Smoothly rolls numbers and titles during stepped navigation; snaps instantly during high-speed gliding or reduced motion.

const ROLL_DURATION_MS = 420;
const ROLL_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";

export class RollingText {
  private value = "";
  private activeOut: HTMLElement | null = null;
  private animIn: Animation | null = null;
  private animOut: Animation | null = null;

  constructor(private element: HTMLElement) {
    this.element.classList.add("roll-host");
  }

  get current() {
    return this.value;
  }

  setText(next: string, animated = true, direction = 1) {
    if (next === this.value) return;
    const prev = this.value;
    this.value = next;

    this.cancelAnimations();

    if (!animated || !prev || typeof this.element.animate !== "function") {
      this.element.textContent = next;
      return;
    }

    const dir = direction < 0 ? -1 : 1;
    const outEl = document.createElement("span");
    outEl.className = "roll-layer roll-layer-out";
    outEl.setAttribute("aria-hidden", "true");
    outEl.textContent = prev;

    const inEl = document.createElement("span");
    inEl.className = "roll-layer";
    inEl.textContent = next;

    this.element.replaceChildren(inEl, outEl);
    this.activeOut = outEl;

    const shift = dir * 105;
    this.animIn = inEl.animate(
      [
        { transform: `translate3d(0, ${shift}%, 0)`, opacity: 0.12 },
        { transform: "translate3d(0, 0, 0)", opacity: 1 },
      ],
      { duration: ROLL_DURATION_MS, easing: ROLL_EASING, fill: "none" },
    );
    this.animOut = outEl.animate(
      [
        { transform: "translate3d(0, 0, 0)", opacity: 1 },
        { transform: `translate3d(0, ${-shift}%, 0)`, opacity: 0 },
      ],
      { duration: ROLL_DURATION_MS, easing: ROLL_EASING, fill: "forwards" },
    );
    this.animOut.onfinish = () => {
      if (this.activeOut === outEl) {
        outEl.remove();
        this.activeOut = null;
        if (this.value === next) this.element.textContent = next;
      }
    };
  }

  private cancelAnimations() {
    this.animIn?.cancel();
    this.animOut?.cancel();
    this.animIn = null;
    this.animOut = null;
    if (this.activeOut) {
      this.activeOut.remove();
      this.activeOut = null;
    }
  }

  dispose() {
    this.cancelAnimations();
  }
}
