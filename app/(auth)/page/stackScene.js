/**
 * The stack Masresha works on, drawn as hardware. Four metal layers (data, languages,
 * web, agents) share one copper bus, and signals climb it. The shadows are drawn only
 * while the layers settle into place.
 */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { COPPER, createStage, many, metals, spot } from "./stage";

const PLATE = 4.4;
const GAP = 1.28;

/** Copper tracks etched into a plate, as a colour map and a metalness/roughness map. */
function etching(seed) {
  const N = 1024;
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const make = () => {
    const c = document.createElement("canvas");
    c.width = c.height = N;
    return [c, c.getContext("2d")];
  };
  const [c1, color] = make();
  const [c2, rough] = make();
  color.fillStyle = "#4b535e";
  color.fillRect(0, 0, N, N);
  rough.fillStyle = "rgb(0,118,205)";
  rough.fillRect(0, 0, N, N);

  const step = N / 64;
  const line = (points, w) => {
    for (const [g, style] of [[color, COPPER], [rough, "rgb(0,70,255)"]]) {
      g.strokeStyle = style;
      g.fillStyle = style;
      g.lineWidth = w;
      g.beginPath();
      points.forEach(([x, y], i) => (i ? g.lineTo(x * step, y * step) : g.moveTo(x * step, y * step)));
      g.stroke();
      for (const [x, y] of [points[0], points[points.length - 1]]) {
        g.beginPath();
        g.arc(x * step, y * step, w * 1.5, 0, 7);
        g.fill();
      }
    }
  };
  // Buses leave the centre in parallel, then turn 45 degrees, like a real board.
  for (let side = 0; side < 4; side += 1) {
    for (let i = -7; i <= 7; i += 1) {
      if (rnd() < 0.18) continue;
      const out = 14 + Math.floor(rnd() * 5);
      const turn = Math.sign(i || 1) * Math.floor(3 + rnd() * 9);
      const end = Math.min(29, out + Math.abs(turn) + 2 + Math.floor(rnd() * 5));
      const path = [[8, i], [out, i], [out + Math.abs(turn), i + turn], [Math.max(end, out + Math.abs(turn)), i + turn]];
      line(path.map(([x, y]) => [[32 + x, 32 + y], [32 - x, 32 + y], [32 + y, 32 + x], [32 + y, 32 - x]][side]), 3.2);
    }
  }
  line([[2, 2], [62, 2], [62, 62], [2, 62], [2, 2]], 2.5);

  const map = new THREE.CanvasTexture(c1);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const pbr = new THREE.CanvasTexture(c2);
  pbr.anisotropy = 8;
  return { map, pbr };
}

export const create = (canvas, tags) =>
  createStage(canvas, { fov: 20, shadows: true, build: (stage) => build(stage, tags) });

function build({ renderer, scene, camera, still, distance: reach, pin }, tags) {
  const key = new THREE.DirectionalLight("#fff4ea", 2.6);
  key.position.set(-4, 9, 5);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 3;
  key.shadow.blurSamples = 12;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 6, bottom: -5, near: 1, far: 22 });
  scene.add(key);

  const { steel, dark, black, copper, lit } = metals();
  const part = (group, geometry, material, at) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...at);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const block = (w, h, d, r = 0.025) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, h / 2.01));
  const TOP = 0.07;

  const plateShape = block(PLATE, 0.14, PLATE, 0.05);
  const face = new THREE.PlaneGeometry(PLATE - 0.12, PLATE - 0.12);
  const layers = [0, 1, 2, 3].map((i) => {
    const group = new THREE.Group();
    part(group, plateShape, dark, [0, 0, 0]);
    const { map, pbr } = etching(11 + i * 97);
    const etched = new THREE.MeshStandardMaterial({ map, metalnessMap: pbr, roughnessMap: pbr, metalness: 1, roughness: 1 });
    const top = part(group, face, etched, [0, TOP + 0.002, 0]);
    top.rotation.x = -Math.PI / 2;
    top.castShadow = false;
    many(group, new THREE.CylinderGeometry(0.1, 0.1, 0.1, 24), steel, [[-2, TOP + 0.04, -2], [2, TOP + 0.04, -2], [-2, TOP + 0.04, 2], [2, TOP + 0.04, 2]]);
    scene.add(group);
    return group;
  });
  const [data, languages, web, agents] = layers;

  // Data: disk platters around the bus.
  const disks = [];
  for (const x of [-1.4, 0, 1.4]) for (const z of [-1.4, 0, 1.4]) if (x || z) disks.push([x, z]);
  for (const h of [0.08, 0.2, 0.32]) many(data, new THREE.CylinderGeometry(0.46, 0.46, 0.085, 48), steel, disks.map(([x, z]) => [x, TOP + h, z]));
  many(data, new THREE.CylinderGeometry(0.13, 0.13, 0.44, 32), copper, disks.map(([x, z]) => [x, TOP + 0.22, z]));

  // Languages: rows of memory modules, each a little different in height.
  const sticks = [];
  for (let i = 0; i < 8; i += 1) for (const side of [-1, 1]) sticks.push([side * 1.28, TOP + 0.19, -1.54 + i * 0.44, 0.75 + ((i * 7 + (side > 0 ? 3 : 0)) % 5) * 0.12]);
  many(languages, block(1.15, 0.38, 0.13), black, sticks);
  many(languages, block(1.17, 0.05, 0.15), copper, sticks.map(([x, , z]) => [x, TOP + 0.03, z]));

  // Web and backend: processors under finned heat sinks.
  const fins = [];
  const bases = [];
  for (const x of [-1.25, 1.25]) for (const z of [-1.25, 1.25]) {
    bases.push([x, TOP + 0.05, z]);
    for (let i = 0; i < 9; i += 1) fins.push([x - 0.48 + i * 0.12, TOP + 0.24, z]);
  }
  many(web, block(1.15, 0.1, 1.15), steel, bases);
  many(web, block(0.045, 0.32, 1.08, 0.01), steel, fins);
  const caps = [];
  for (let i = 0; i < 6; i += 1) for (const s of [-1, 1]) caps.push([s * 0.32, TOP + 0.1, -1.7 + i * 0.28], [s * 0.32, TOP + 0.1, 0.4 + i * 0.28]);
  many(web, new THREE.CylinderGeometry(0.07, 0.07, 0.2, 20), black, caps);

  // Agents: one orchestrator in the middle, eight agents around it.
  part(agents, block(1.5, 0.14, 1.5, 0.04), steel, [0, TOP + 0.07, 0]);
  part(agents, block(1.12, 0.1, 1.12, 0.03), black, [0, TOP + 0.18, 0]);
  part(agents, block(0.5, 0.03, 0.5, 0.01), copper, [0, TOP + 0.24, 0]);
  const around = disks.map(([x, z]) => [x * 1.06, z * 1.06]);
  many(agents, block(0.56, 0.14, 0.56, 0.03), black, around.map(([x, z]) => [x, TOP + 0.07, z]));
  many(agents, block(0.2, 0.02, 0.2, 0.01), lit, around.map(([x, z]) => [x, TOP + 0.15, z]));

  // The copper bus and the corner rods that hold the layers together.
  const height = GAP * 3;
  const wires = [];
  for (let i = -2; i <= 2; i += 1) wires.push([i * 0.11, height / 2, -0.12], [i * 0.11, height / 2, 0.12]);
  many(scene, new THREE.CylinderGeometry(0.022, 0.022, height, 10), copper, wires);
  many(scene, new THREE.CylinderGeometry(0.04, 0.04, height + 0.1, 16), steel, [[-2, height / 2, -2], [2, height / 2, -2], [-2, height / 2, 2], [2, height / 2, 2]]);

  const pulses = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.034, 0.16, 4, 10), lit, wires.length);
  pulses.frustumCulled = false;
  scene.add(pulses);

  // A soft pool of shadow under the system.
  const pool = spot([[0.12, "rgba(4,5,7,0.85)"], [0.55, "rgba(4,5,7,0.4)"], [1, "rgba(4,5,7,0)"]]);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9.5, 9.5), new THREE.MeshBasicMaterial({ map: pool, transparent: true, depthWrite: false }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.5;
  scene.add(floor);

  const look = new THREE.Vector3(0, height / 2 - 0.1, 0);
  const matrix = new THREE.Matrix4();
  const anchor = new THREE.Vector3();
  const corner = new THREE.Vector3();
  let distance = 20;
  let settled = false;

  const frame = (time, pointer) => {
    // Once, on arrival: the layers come down the rods into place.
    const arrive = still ? 1 : Math.min(time / 2, 1);
    layers.forEach((l, i) => {
      const t = THREE.MathUtils.clamp(arrive * 1.6 - i * 0.2, 0, 1);
      l.position.y = i * GAP + (1 - t) ** 3 * (0.25 + i * 0.2);
    });
    if (!settled) {
      renderer.shadowMap.needsUpdate = true;
      settled = arrive === 1;
      renderer.shadowMap.autoUpdate = false;
    }

    wires.forEach(([x, , z], i) => {
      const y = ((time * (0.5 + (i % 3) * 0.14) + i * 0.83) % (height + 0.8)) - 0.4;
      const shown = y > 0.1 && y < height - 0.1 ? 1 : 0;
      matrix.makeScale(shown, shown, shown).setPosition(x, y, z);
      pulses.setMatrixAt(i, matrix);
    });
    pulses.instanceMatrix.needsUpdate = true;

    const turn = 0.62 + Math.sin(time * 0.16) * 0.14 + pointer.x * 0.2;
    const tilt = 0.44 + pointer.y * 0.07;
    camera.position.set(Math.sin(turn) * Math.cos(tilt) * distance, look.y + Math.sin(tilt) * distance, Math.cos(turn) * Math.cos(tilt) * distance);
    camera.lookAt(look);
    camera.updateMatrixWorld();

    // Labels are page text; each follows the nearest right-hand corner of its layer.
    layers.forEach((l, i) => {
      let right = -Infinity;
      for (const [x, z] of [[2.2, 2.2], [2.2, -2.2], [-2.2, 2.2], [-2.2, -2.2]]) {
        const { x: across } = anchor.set(x, l.position.y, z).project(camera);
        if (across > right) {
          right = across;
          corner.set(x, l.position.y, z);
        }
      }
      pin(tags[3 - i], corner);
    });
  };

  const fit = (w, h) => {
    // Leave room beside the system for the labels when they are shown.
    const labelled = window.innerWidth >= 640;
    distance = reach(labelled ? 10.2 : 7.2, 7.6);
    if (labelled) camera.setViewOffset(w, h, w * 0.1, 0, w, h);
    else camera.clearViewOffset();
  };
  return { fit, frame };
}
