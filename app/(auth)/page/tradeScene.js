/**
 * TradeMind AI: the market as a moving row of metal candles. Each one passes through
 * the validator's gate before it counts, between two hard risk limits. The shapes are
 * illustrative; they are not market data.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ADD, createStage, glass, many, metals, spot } from "./stage";

const COUNT = 32;
const STEP = 0.36;
const SPAN = COUNT * STEP;
const GATE = 0.9;
const LIMIT = 1.5;

/** A closed walk, so the row repeats without a jump. */
const price = (i) => {
  const t = (i / COUNT) * Math.PI * 2;
  return Math.sin(t) * 0.45 + Math.sin(t * 3 + 1.1) * 0.5 + Math.sin(t * 8 + 0.4) * 0.26;
};

export const create = (canvas, tags) => createStage(canvas, { fov: 24, build: (stage) => build(stage, tags) });

function build({ scene, camera, distance: reach, pin }, tags) {
  const light = new THREE.DirectionalLight("#fff4ea", 2);
  light.position.set(-3, 8, 6);
  scene.add(light);
  const { steel, dark, black, copper, lit } = metals();
  const candles = Array.from({ length: COUNT }, (_, i) => {
    const open = price(i);
    const close = price(i + 1);
    const wick = 0.12 + ((i * 29) % 10) * 0.022;
    return { mid: (open + close) / 2, body: Math.max(Math.abs(close - open), 0.09), up: close > open, high: Math.max(open, close) + wick, low: Math.min(open, close) - wick };
  });
  const row = (geometry, material, list) => {
    const mesh = new THREE.InstancedMesh(geometry, material, list.length);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return { mesh, list };
  };
  const all = candles.map((c, i) => ({ ...c, i }));
  const body = () => new RoundedBoxGeometry(0.25, 1, 0.25, 2, 0.02);
  const rows = [row(body(), copper, all.filter((c) => c.up)), row(body(), steel, all.filter((c) => !c.up))];
  const wicks = row(new THREE.CylinderGeometry(0.016, 0.016, 1, 8), steel, all);
  // Checked candles carry a light.
  const marks = row(new THREE.SphereGeometry(0.045, 14, 10), lit, all);

  // The bed the row runs on.
  const bed = new THREE.Mesh(new RoundedBoxGeometry(SPAN + 0.5, 0.12, 1.5, 2, 0.04), dark);
  bed.position.y = -1.95;
  scene.add(bed);
  for (const z of [-0.5, 0.5]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(SPAN + 0.5, 0.03, 0.03), copper);
    rail.position.set(0, -1.875, z);
    scene.add(rail);
  }
  const ticks = [];
  for (let i = 0; i <= COUNT * 2; i += 1) ticks.push([-SPAN / 2 + (i * STEP) / 2, -1.885, 0.62, i % 4 ? 1 : 2]);
  many(scene, new THREE.BoxGeometry(0.012, 0.02, 0.07), steel, ticks);

  // Hard risk limits: a glass sheet above and below that nothing crosses.
  for (const s of [-1, 1]) {
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(SPAN + 0.3, 0.03, 0.95), glass());
    sheet.position.y = s * LIMIT;
    scene.add(sheet);
    for (const z of [-0.475, 0.475]) {
      const edge = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, SPAN + 0.3, 8), copper);
      edge.rotation.z = Math.PI / 2;
      edge.position.set(0, s * LIMIT, z);
      scene.add(edge);
    }
  }

  // The validator's gate.
  const gate = new THREE.Group();
  gate.position.x = GATE;
  const post = (w, h, x, y, z, d, material = black) => {
    const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.03), material);
    m.position.set(x, y, z);
    gate.add(m);
  };
  post(0.2, 4, 0, 0.05, -0.72, 0.16, steel);
  post(0.2, 4, 0, 0.05, 0.72, 0.16, steel);
  post(0.26, 0.2, 0, 2.08, 0, 1.64, dark);
  post(0.06, 3.7, 0, 0, -0.62, 0.03, lit);
  post(0.06, 3.7, 0, 0, 0.62, 0.03, lit);
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 3.8), new THREE.MeshBasicMaterial({ color: "#2b170c", side: THREE.DoubleSide, ...ADD }));
  beam.rotation.y = Math.PI / 2;
  gate.add(beam);
  const line = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 1.24), lit);
  gate.add(line);
  const flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: spot([[0, "#6b3a1e"], [0.4, "#26130a"], [1, "#000000"]]), ...ADD }));
  flare.scale.set(3.4, 4.6, 1);
  gate.add(flare);
  scene.add(gate);

  const matrix = new THREE.Matrix4();
  const look = new THREE.Vector3(0, 0, 0);
  const at = new THREE.Vector3();
  let distance = 16;

  const frame = (time, pointer) => {
    const turn = -0.5 + Math.sin(time * 0.15) * 0.1 + pointer.x * 0.16;
    const tilt = 0.2 + pointer.y * 0.06;
    camera.position.set(Math.sin(turn) * Math.cos(tilt) * distance, Math.sin(tilt) * distance, Math.cos(turn) * Math.cos(tilt) * distance);
    camera.lookAt(look);
    camera.updateMatrixWorld();

    // The row moves left for ever; a candle shrinks away at the ends.
    const spotOf = (i) => {
      const x = ((((i * STEP - time * 0.3) % SPAN) + SPAN) % SPAN) - SPAN / 2;
      return [x, THREE.MathUtils.clamp((SPAN / 2 - Math.abs(x)) / 0.4, 0.001, 1)];
    };
    for (const { mesh, list } of rows) {
      list.forEach((c, k) => {
        const [x, s] = spotOf(c.i);
        mesh.setMatrixAt(k, matrix.makeScale(s, c.body * s, s).setPosition(x, c.mid, 0));
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
    all.forEach((c, k) => {
      const [x, s] = spotOf(c.i);
      wicks.mesh.setMatrixAt(k, matrix.makeScale(s, (c.high - c.low) * s, s).setPosition(x, (c.high + c.low) / 2, 0));
      const checked = THREE.MathUtils.clamp((GATE - x) / 0.25, 0.001, 1) * s;
      marks.mesh.setMatrixAt(k, matrix.makeScale(checked, checked, checked).setPosition(x, -1.8, 0));
    });
    wicks.mesh.instanceMatrix.needsUpdate = marks.mesh.instanceMatrix.needsUpdate = true;
    line.position.y = Math.sin(time * 1.5) * 1.75;

    pin(tags[0], at.set(GATE, 2.5, 0));
    pin(tags[1], at.set(-2.2, LIMIT + 0.42, 0));
  };
  return { fit: (w) => (distance = reach(w < 480 ? 6 : 7.4, 5.3)), frame };
}
