/**
 * Ethio Agent: papers fly into the agent, and an Excel sheet fills up on the other side,
 * row by row. One unclear value is marked, and the finished sheet waits for a person's
 * approval.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { ADD, COPPER, createStage, glass, lattice, metals, spot } from "./stage";

const PAPERS = 5;
const ROWS = 7;
const COLS = 4;
const CYCLE = 11;
const SHEET_X = 2.55;
const UNCLEAR = 4 * COLS + 2;

/** An invoice: a title, lines, and a total. */
function invoice() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 336;
  const g = c.getContext("2d");
  g.fillStyle = "#ece8e1";
  g.fillRect(0, 0, 256, 336);
  g.fillStyle = "#3a4048";
  g.fillRect(24, 26, 104, 18);
  g.fillStyle = COPPER;
  g.fillRect(190, 24, 42, 42);
  g.fillStyle = "#a9adb2";
  for (let i = 0; i < 7; i += 1) {
    g.fillRect(24, 98 + i * 24, 96 + ((i * 37) % 50), 8);
    g.fillRect(188, 98 + i * 24, 44, 8);
  }
  g.fillStyle = "#3a4048";
  g.fillRect(150, 286, 82, 16);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export const create = (canvas, tags) => createStage(canvas, { fov: 24, build: (stage) => build(stage, tags) });

function build({ scene, camera, distance: reach, pin }, tags) {
  const light = new THREE.DirectionalLight("#fff4ea", 2);
  light.position.set(-3, 8, 6);
  scene.add(light);
  const { steel, dark, black, copper, lit } = metals();
  const add = (group, geometry, material, at = [0, 0, 0]) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...at);
    group.add(mesh);
    return mesh;
  };
  const block = (w, h, d, r = 0.04) => new RoundedBoxGeometry(w, h, d, 3, r);

  // The agent: a machined housing with a slot on each side and its mind under glass.
  const agent = new THREE.Group();
  add(agent, block(1.7, 0.5, 1.7, 0.08), dark, [0, -0.05, 0]);
  add(agent, block(1.76, 0.05, 1.76, 0.02), copper, [0, 0.14, 0]);
  add(agent, block(1.62, 0.16, 1.62, 0.06), steel, [0, 0.24, 0]);
  for (const s of [-1, 1]) {
    add(agent, block(0.03, 0.16, 1.26, 0.012), black, [s * 0.85, -0.08, 0]);
    add(agent, block(0.03, 0.025, 1.12, 0.01), lit, [s * 0.866, -0.08, 0]);
  }
  add(agent, new THREE.CylinderGeometry(0.64, 0.7, 0.1, 64), black, [0, 0.36, 0]);
  add(agent, new THREE.TorusGeometry(0.64, 0.025, 12, 80).rotateX(Math.PI / 2), copper, [0, 0.41, 0]);
  const mind = new THREE.Group();
  mind.position.y = 0.92;
  lattice(mind, new THREE.IcosahedronGeometry(0.44, 1), copper, steel, { strutSize: 0.008, nodeSize: 0.025 });
  const spark = add(mind, new THREE.SphereGeometry(0.11, 24, 16), lit);
  agent.add(mind);
  add(agent, new THREE.SphereGeometry(0.6, 48, 32), glass(), [0, 0.92, 0]).renderOrder = 3;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: spot([[0, "#8a4a27"], [0.3, "#3a1e10"], [1, "#000000"]]), ...ADD }));
  glow.position.y = 0.92;
  agent.add(glow);
  scene.add(agent);

  // Papers on their way in.
  const paper = new THREE.BoxGeometry(0.78, 1.02, 0.012);
  const plain = new THREE.MeshStandardMaterial({ color: "#d9d4cb", roughness: 0.7 });
  const printed = new THREE.MeshStandardMaterial({ map: invoice(), roughness: 0.7 });
  const papers = Array.from({ length: PAPERS }, () => add(scene, paper, [plain, plain, plain, plain, printed, plain]));

  // The sheet: a slab with a copper header row and cells that rise as they are filled.
  const sheet = new THREE.Group();
  sheet.position.set(SHEET_X, -0.22, 0);
  add(sheet, block(2.2, 0.1, 2.5), dark);
  const cell = { w: 0.48, d: 0.27 };
  const place = (c, r) => [(c - (COLS - 1) / 2) * 0.52, 0.06, (r - ROWS / 2) * 0.31];
  const matrix = new THREE.Matrix4();
  const header = new THREE.InstancedMesh(block(cell.w, 0.07, cell.d, 0.015), copper, COLS);
  const wells = new THREE.InstancedMesh(new THREE.BoxGeometry(cell.w, 0.012, cell.d), black, COLS * ROWS);
  const pearl = new THREE.MeshStandardMaterial({ color: "#e6e1d9", roughness: 0.34 });
  const cells = new THREE.InstancedMesh(block(cell.w - 0.04, 0.07, cell.d - 0.04, 0.015), pearl, COLS * ROWS);
  cells.frustumCulled = false;
  for (let c = 0; c < COLS; c += 1) {
    header.setMatrixAt(c, matrix.makeTranslation(...place(c, 0)));
    for (let r = 1; r <= ROWS; r += 1) {
      const [x, y, z] = place(c, r);
      wells.setMatrixAt((r - 1) * COLS + c, matrix.makeTranslation(x, y, z));
    }
  }
  const white = new THREE.Color("#ffffff");
  const mark = new THREE.Color("#ff9d3c");
  for (let i = 0; i < COLS * ROWS; i += 1) cells.setColorAt(i, i === UNCLEAR ? mark : white);
  sheet.add(header, wells, cells);
  scene.add(sheet);

  // The approval: a coin with a tick, over the finished sheet.
  const seal = new THREE.Group();
  add(seal, new THREE.CylinderGeometry(0.36, 0.36, 0.08, 56).rotateX(Math.PI / 2), black);
  add(seal, new THREE.TorusGeometry(0.36, 0.035, 14, 64), copper, [0, 0, 0.04]);
  const stroke = (length, x, y, turn) => {
    const m = add(seal, new THREE.CapsuleGeometry(0.03, length, 6, 12), lit, [x, y, 0.06]);
    m.rotation.z = turn;
  };
  stroke(0.13, -0.1, -0.055, Math.PI / 4);
  stroke(0.3, 0.065, 0.005, -Math.PI / 4.6);
  scene.add(seal);

  // Values on their way from the agent to the sheet.
  const values = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 12, 8), lit, 8);
  values.frustumCulled = false;
  scene.add(values);

  const look = new THREE.Vector3(0.2, 0.2, 0);
  const at = new THREE.Vector3();
  const ease = (t) => t * t * (3 - 2 * t);
  const clamp = THREE.MathUtils.clamp;
  let distance = 16;

  const frame = (time, pointer) => {
    const turn = 0.16 + Math.sin(time * 0.15) * 0.1 + pointer.x * 0.16;
    const tilt = 0.5 + pointer.y * 0.08;
    camera.position.set(Math.sin(turn) * Math.cos(tilt) * distance, Math.sin(tilt) * distance, Math.cos(turn) * Math.cos(tilt) * distance);
    camera.lookAt(look);
    camera.updateMatrixWorld();

    mind.rotation.set(time * 0.12, time * 0.5, 0);
    const beat = 1 + Math.sin(time * 3) * 0.12;
    spark.scale.setScalar(beat);
    glow.scale.setScalar(2.5 * beat);

    // Each paper drifts upright, then lies down and slides into the slot.
    papers.forEach((p, i) => {
      const t = (time * 0.13 + i / PAPERS) % 1;
      const flat = ease(clamp((t - 0.3) / 0.4, 0, 1));
      p.position.set(THREE.MathUtils.lerp(-4, -0.3, t), THREE.MathUtils.lerp(0.95 + Math.sin(time + i * 2) * 0.08, -0.08, flat), Math.sin(i * 2.4) * 0.5 * (1 - flat));
      p.rotation.set(THREE.MathUtils.lerp(-0.2, -Math.PI / 2, flat), (1 - flat) * 0.4, Math.sin(i * 5) * 0.12 * (1 - flat));
      p.scale.setScalar(clamp(t / 0.08, 0.001, 1));
    });

    // Fill, wait for approval, clear, and start again.
    const step = time % CYCLE;
    const clear = clamp((CYCLE - step) / 0.5, 0, 1);
    for (let i = 0; i < COLS * ROWS; i += 1) {
      const up = ease(clamp((step - 0.5 - i * 0.2) / 0.35, 0, 1)) * clear;
      const [x, y, z] = place(i % COLS, 1 + Math.floor(i / COLS));
      cells.setMatrixAt(i, matrix.makeScale(Math.max(up, 0.001), Math.max(up, 0.001), Math.max(up, 0.001)).setPosition(x, y + up * 0.03, z));
    }
    cells.instanceMatrix.needsUpdate = true;
    const done = clamp((step - 6.6) / 0.5, 0, 1);
    const shown = Math.max(ease(done) * clear, 0.001);
    seal.position.set(SHEET_X, 0.85 + (1 - done) * 0.35, 0);
    seal.scale.setScalar(shown);
    seal.quaternion.copy(camera.quaternion);

    const sending = step > 0.2 && step < 6.2;
    for (let i = 0; i < 8; i += 1) {
      const t = (time * 0.55 + i / 8) % 1;
      const s = sending ? Math.sin(t * Math.PI) : 0.001;
      values.setMatrixAt(i, matrix.makeScale(s, s, s).setPosition(0.8 + t * 1.1, -0.08 + Math.sin(t * Math.PI) * 0.28, Math.sin(i * 2.3) * 0.5));
    }
    values.instanceMatrix.needsUpdate = true;

    pin(tags[0], at.set(-2.6, -0.85, 0.9), 1, 46);
    pin(tags[1], at.set(0, -0.85, 0.9));
    pin(tags[2], at.set(SHEET_X, -0.85, 1.25), 1, 56);
  };
  return { fit: (w) => (distance = reach(w < 480 ? 7.3 : 7.7, 4.4)), frame };
}
