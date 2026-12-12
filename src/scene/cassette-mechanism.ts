import * as THREE from "three";

// Measured directly from assets/archive-cassette.glb internal optical rings.
const MAIN_CENTER = { x: -0.425, y: 1.8 };
const SUB_CENTER = { x: 1.125, y: 2.455 };

/** Build a clean watchmaker-style spoked toothed ring as an extruded 3D gear. */
function buildGearGeometry(
  teeth: number,
  outerR: number,
  rootR: number,
  innerR: number,
  depth: number,
  spokes = 6,
  hubR = 0.14,
) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.78;
    const p0x = Math.cos(a0) * rootR,
      p0y = Math.sin(a0) * rootR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);
    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  // Hollow sectors between spokes for authentic watchmaking elegance.
  if (spokes > 0 && innerR > hubR + 0.04) {
    const spokeSpan = (Math.PI * 2) / spokes;
    const gapPad = Math.max(0.11, 0.055 / Math.max(0.2, hubR));
    for (let i = 0; i < spokes; i++) {
      const start = i * spokeSpan + gapPad * 0.55;
      const end = (i + 1) * spokeSpan - gapPad * 0.55;
      if (end <= start + 0.08) continue;
      const hole = new THREE.Path();
      const segs = 12;
      for (let s = 0; s <= segs; s++) {
        const a = start + ((end - start) * s) / segs;
        const x = Math.cos(a) * innerR,
          y = Math.sin(a) * innerR;
        if (s === 0) hole.moveTo(x, y);
        else hole.lineTo(x, y);
      }
      const inStart = start + 0.04;
      const inEnd = end - 0.04;
      for (let s = segs; s >= 0; s--) {
        const a = inStart + ((inEnd - inStart) * s) / segs;
        hole.lineTo(Math.cos(a) * hubR, Math.sin(a) * hubR);
      }
      hole.closePath();
      shape.holes.push(hole);
    }
    const axle = new THREE.Path();
    axle.absarc(0, 0, hubR * 0.44, 0, Math.PI * 2, true);
    shape.holes.push(axle);
  } else {
    const hole = new THREE.Path();
    hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: Math.min(0.004, depth * 0.2),
    bevelSize: Math.min(0.004, depth * 0.2),
    bevelSegments: 2,
    curveSegments: 12,
  });
  geom.translate(0, 0, -depth / 2);
  return geom;
}

/** Build a precision arc segment with rounded thickness for the optical scanner ring. */
function buildArcGeometry(
  innerR: number,
  outerR: number,
  startAngle: number,
  sweep: number,
  depth: number,
) {
  const shape = new THREE.Shape();
  const segs = 28;
  for (let i = 0; i <= segs; i++) {
    const a = startAngle + (sweep * i) / segs;
    const x = Math.cos(a) * outerR,
      y = Math.sin(a) * outerR;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  for (let i = segs; i >= 0; i--) {
    const a = startAngle + (sweep * i) / segs;
    shape.lineTo(Math.cos(a) * innerR, Math.sin(a) * innerR);
  }
  shape.closePath();
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
    curveSegments: 12,
  });
  geom.translate(0, 0, -depth / 2);
  return geom;
}

export interface MechanismState {
  active: boolean;
  playing: boolean;
  clarity: number;
  energy: number;
  dark: number;
  reduced: boolean;
  accentHex?: string;
}

export class CassetteMechanism {
  readonly root = new THREE.Group();
  private mainGear: THREE.Mesh;
  private innerGear: THREE.Mesh;
  private opticalRing = new THREE.Group();
  private tickRing = new THREE.Group();
  private subGear: THREE.Mesh;
  private subRing: THREE.Mesh;
  private centerJewel: THREE.Mesh;

  private matPrimary: THREE.MeshStandardMaterial;
  private matSecondary: THREE.MeshStandardMaterial;
  private matAccent: THREE.MeshStandardMaterial;
  private matTick: THREE.MeshBasicMaterial;

  private speed = 0;
  private phase = 0;
  private accentColor = new THREE.Color("#c9621d");
  private lightPrimary = new THREE.Color("#b89d7c");
  private darkPrimary = new THREE.Color("#c9b08e");
  private lightSecondary = new THREE.Color("#737974");
  private darkSecondary = new THREE.Color("#9ca69f");

  constructor() {
    this.root.name = "cassette-mechanism";
    this.root.userData.assemblyPart = "optical-core";
    this.root.userData.mechanismRoot = true;
    this.root.userData.keepColor = true;

    this.matPrimary = new THREE.MeshStandardMaterial({
      color: this.lightPrimary.clone(),
      metalness: 0.72,
      roughness: 0.3,
    });
    this.matSecondary = new THREE.MeshStandardMaterial({
      color: this.lightSecondary.clone(),
      metalness: 0.58,
      roughness: 0.38,
    });
    this.matAccent = new THREE.MeshStandardMaterial({
      color: this.accentColor.clone(),
      emissive: this.accentColor.clone(),
      emissiveIntensity: 0.35,
      metalness: 0.35,
      roughness: 0.25,
    });
    this.matTick = new THREE.MeshBasicMaterial({
      color: "#8e887c",
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    });

    // 1. Main 36-tooth champagne titanium gear seated cleanly inside left optical ring
    this.mainGear = new THREE.Mesh(
      buildGearGeometry(36, 0.585, 0.538, 0.44, 0.028, 6, 0.175),
      this.matPrimary,
    );
    this.mainGear.position.set(MAIN_CENTER.x, MAIN_CENTER.y, 0.048);
    this.mainGear.userData.assemblyPart = "optical-core";
    this.root.add(this.mainGear);

    // 2. Counter-rotating 24-tooth inner dark titanium wheel
    this.innerGear = new THREE.Mesh(
      buildGearGeometry(24, 0.38, 0.34, 0.27, 0.022, 3, 0.11),
      this.matSecondary,
    );
    this.innerGear.position.set(MAIN_CENTER.x, MAIN_CENTER.y, 0.078);
    this.innerGear.userData.assemblyPart = "optical-core";
    this.root.add(this.innerGear);

    // 3. Precision radial vernier ticks
    this.tickRing.position.set(MAIN_CENTER.x, MAIN_CENTER.y, 0.098);
    this.tickRing.userData.assemblyPart = "optical-core";
    const tickGeo = new THREE.PlaneGeometry(0.011, 0.045);
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI * 2) / 24;
      const tick = new THREE.Mesh(tickGeo, this.matTick);
      const r = i % 6 === 0 ? 0.478 : 0.486;
      tick.position.set(Math.cos(a) * r, Math.sin(a) * r, 0);
      tick.rotation.z = a - Math.PI / 2;
      if (i % 6 === 0) tick.scale.set(1.4, 1.35, 1);
      this.tickRing.add(tick);
    }
    this.root.add(this.tickRing);

    // 4. Sweeping optical accent arcs (follow AI mood color / per-song swatch)
    this.opticalRing.position.set(MAIN_CENTER.x, MAIN_CENTER.y, 0.106);
    this.opticalRing.userData.assemblyPart = "optical-core";
    const primaryArc = new THREE.Mesh(
      buildArcGeometry(0.415, 0.438, 0, Math.PI * 0.58, 0.014),
      this.matAccent,
    );
    const counterArc = new THREE.Mesh(
      buildArcGeometry(0.418, 0.435, Math.PI, Math.PI * 0.24, 0.014),
      this.matAccent,
    );
    const indexDot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.022, 0.022, 0.018, 16).rotateX(Math.PI / 2),
      this.matAccent,
    );
    indexDot.position.set(Math.cos(Math.PI * 0.58) * 0.427, Math.sin(Math.PI * 0.58) * 0.427, 0);
    this.opticalRing.add(primaryArc, counterArc, indexDot);
    this.root.add(this.opticalRing);

    // 5. Center precision bearing & luminous jewel core
    const hubRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.078, 0.014, 12, 32),
      this.matPrimary,
    );
    hubRing.position.set(MAIN_CENTER.x, MAIN_CENTER.y, 0.104);
    hubRing.userData.assemblyPart = "optical-core";
    this.root.add(hubRing);

    this.centerJewel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.036, 0.024, 24).rotateX(Math.PI / 2),
      this.matAccent,
    );
    this.centerJewel.position.set(MAIN_CENTER.x, MAIN_CENTER.y, 0.106);
    this.centerJewel.userData.assemblyPart = "optical-core";
    this.root.add(this.centerJewel);

    // 6. Coupled secondary 18-tooth pinion gear inside right optical ring (2:1 counter ratio)
    this.subGear = new THREE.Mesh(
      buildGearGeometry(18, 0.205, 0.172, 0.115, 0.028, 3, 0.055),
      this.matPrimary,
    );
    this.subGear.position.set(SUB_CENTER.x, SUB_CENTER.y, 0.056);
    this.subGear.userData.assemblyPart = "optical-core";
    this.root.add(this.subGear);

    this.subRing = new THREE.Mesh(
      buildArcGeometry(0.132, 0.15, 0.4, Math.PI * 1.1, 0.014),
      this.matAccent,
    );
    this.subRing.position.set(SUB_CENTER.x, SUB_CENTER.y, 0.094);
    this.subRing.userData.assemblyPart = "optical-core";
    this.root.add(this.subRing);
  }

  update(dt: number, state: MechanismState) {
    if (state.accentHex) {
      this.accentColor.set(state.accentHex);
      this.matAccent.color.copy(this.accentColor);
      this.matAccent.emissive.copy(this.accentColor);
    }

    const dark = THREE.MathUtils.clamp(state.dark, 0, 1);
    this.matPrimary.color.lerpColors(this.lightPrimary, this.darkPrimary, dark);
    this.matSecondary.color.lerpColors(this.lightSecondary, this.darkSecondary, dark);
    this.matTick.color.set(dark > 0.5 ? "#c8cfc6" : "#6f6a5f");

    const energy = THREE.MathUtils.clamp(state.energy, 0, 1);
    const wake = THREE.MathUtils.clamp(0.35 + state.clarity * 0.65, 0, 1);
    const targetSpeed =
      state.reduced || !state.active
        ? 0
        : (state.playing ? 0.48 + energy * 0.26 : 0.14) * wake;

    // Flywheel-like inertia: smooth spin-up and gentle coast-down.
    const rate = targetSpeed > this.speed ? 2.4 : 1.9;
    this.speed += (targetSpeed - this.speed) * (1 - Math.exp(-Math.min(dt, 0.08) * rate));
    if (Math.abs(this.speed) < 0.0005 && targetSpeed === 0) this.speed = 0;

    this.phase += this.speed * Math.min(dt, 0.08);

    // Harmonious watchmaking gear ratios (clockwise main, counter-clockwise inner & 2:1 pinion)
    this.mainGear.rotation.z = this.phase ? -this.phase : 0;
    this.innerGear.rotation.z = this.phase * 1.5;
    this.tickRing.rotation.z = this.phase * 0.22;
    this.opticalRing.rotation.z = this.phase ? -this.phase * 1.18 : 0;
    this.subGear.rotation.z = this.phase * 2.0;
    this.subRing.rotation.z = this.phase ? -this.phase * 1.65 : 0;

    // Gentle luminous breathing on the optical arcs and jewel core
    const pulse = state.active ? 0.28 + state.clarity * 0.42 + (state.playing ? energy * 0.55 : 0) : 0.12;
    this.matAccent.emissiveIntensity = pulse;
    const jewelScale = 1 + (state.playing && !state.reduced ? energy * 0.14 : 0);
    this.centerJewel.scale.set(jewelScale, jewelScale, 1);
  }
}
