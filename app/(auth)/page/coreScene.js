/**
 * The hero: an AI core held in two gimbal rings, with the products Masresha has built
 * in orbit around it, each joined to the core by a line that carries signals.
 */
import * as THREE from "three";
import { ADD, COPPER, between, createStage, glass, lattice, metals, spot } from "./stage";

/** Orbits from the inside out: radius and how the ring leans. */
const ORBITS = [
  { r: 2.15, lean: [0.16, 0.3], size: 1.15 },
  { r: 2.68, lean: [0.4, -0.3], size: 1 },
  { r: 3.2, lean: [0.06, 0.14], size: 0.92 },
];
const SPEED = 0.1;
/**
 * Orbit and symbol, in the order of PRODUCTS in hero.jsx. They are spread evenly and all
 * move at one speed, so no product runs into another.
 */
const SATELLITES = [[0, "candles"], [1, "chat"], [0, "pulse"], [2, "mic"], [1, "mail"], [2, "cap"], [2, "people"]];

/** Line symbols on a 100-unit square. */
const SYMBOLS = {
  candles: "M28 30v44M28 38h0M50 22v40M72 34v42 M22 40h12v22h-12z M44 30h12v20h-12z M66 46h12v18h-12z",
  pulse: "M16 52h18l8-22 14 42 9-20h19",
  chat: "M22 28h56v36h-30l-14 12v-12h-12z M38 46h.1M50 46h.1M62 46h.1",
  mail: "M20 30h60v40h-60z M20 32l30 23 30-23",
  people: "M50 34m-11 0a11 11 0 1 0 22 0a11 11 0 1 0-22 0 M26 76c2-16 12-23 24-23s22 7 24 23",
  mic: "M41 24h18v30a9 9 0 0 1-18 0z M30 50c0 13 8 20 20 20s20-7 20-20M50 70v12",
  cap: "M50 26l36 16-36 16-36-16z M30 50v18c10 9 30 9 40 0v-18",
};

function coin(symbol) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  g.fillStyle = "#1f2328";
  g.fillRect(0, 0, 256, 256);
  g.translate(38, 38);
  g.scale(1.8, 1.8);
  g.strokeStyle = COPPER;
  g.lineWidth = 6;
  g.lineCap = g.lineJoin = "round";
  g.stroke(new Path2D(SYMBOLS[symbol]));
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export const create = (canvas, tags) => createStage(canvas, { fov: 24, build: (stage) => build(stage, tags) });

function build({ scene, camera, still, distance: reach, pin }, tags) {
  const light = new THREE.DirectionalLight("#fff4ea", 1.6);
  light.position.set(-4, 7, 6);
  scene.add(light);
  const { steel, dark, copper, lit } = metals();
  const add = (group, geometry, material) => {
    const mesh = new THREE.Mesh(geometry, material);
    group.add(mesh);
    return mesh;
  };

  // The core: a lattice inside a lattice, round a point of light, under glass.
  const outer = new THREE.Group();
  const inner = new THREE.Group();
  const { edges } = lattice(outer, new THREE.IcosahedronGeometry(1.06, 2), copper, steel, { strutSize: 0.008, nodeSize: 0.026 });
  lattice(inner, new THREE.IcosahedronGeometry(0.6, 1), steel, lit, { strutSize: 0.007, nodeSize: 0.022 });
  scene.add(outer, inner);
  const heart = add(scene, new THREE.SphereGeometry(0.2, 32, 20), lit);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: spot([[0, "#b9683a"], [0.25, "#5a2f19"], [0.6, "#1c0f08"], [1, "#000000"]]), ...ADD }));
  glow.scale.setScalar(4.6);
  scene.add(glow);
  const shell = add(scene, new THREE.SphereGeometry(1.34, 64, 40), glass());
  shell.renderOrder = 3;

  // Sparks that run along the struts.
  const sparks = new THREE.InstancedMesh(new THREE.SphereGeometry(0.024, 10, 8), lit, 26);
  sparks.frustumCulled = false;
  outer.add(sparks);
  const route = Array.from({ length: 26 }, (_, i) => edges[(i * 53) % edges.length]);

  // Gimbal rings: machined bands with graduation marks.
  const band = (radius, width, material) => {
    const half = width / 2;
    const profile = [[radius - 0.025, -half], [radius + 0.025, -half], [radius + 0.025, half], [radius - 0.025, half], [radius - 0.025, -half]];
    const flat = new THREE.LatheGeometry(profile.map(([x, y]) => new THREE.Vector2(x, y)), 160);
    const group = new THREE.Group();
    const geometry = flat.toNonIndexed();
    flat.dispose();
    geometry.computeVertexNormals();
    add(group, geometry, material);
    const marks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 1, 0.012), copper, 72);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 72; i += 1) {
      const a = (i / 72) * Math.PI * 2;
      m.makeScale(1, width * (i % 6 ? 0.35 : 0.8), 1).setPosition(Math.cos(a) * (radius + 0.027), 0, Math.sin(a) * (radius + 0.027));
      marks.setMatrixAt(i, m);
    }
    group.add(marks);
    scene.add(group);
    return group;
  };
  const gimbals = [band(1.5, 0.16, dark), band(1.72, 0.1, steel)];
  for (const [g, r] of [[gimbals[0], 1.6], [gimbals[1], 1.79]]) {
    for (const s of [-1, 1]) {
      const pin = add(g, new THREE.CylinderGeometry(0.06, 0.06, 0.16, 20), copper);
      pin.rotation.z = Math.PI / 2;
      pin.position.x = s * r;
    }
  }

  // Orbits and the products on them.
  const wire = new THREE.MeshBasicMaterial({ color: "#75675e" });
  ORBITS.forEach((o) => {
    const ring = add(scene, new THREE.TorusGeometry(o.r, 0.013, 8, 200), wire);
    ring.quaternion.setFromEuler(new THREE.Euler(o.lean[0], 0, o.lean[1])).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2));
    o.turn = new THREE.Euler(o.lean[0], 0, o.lean[1]);
  });
  const rim = new THREE.TorusGeometry(0.31, 0.035, 14, 56);
  const disc = new THREE.CylinderGeometry(0.31, 0.31, 0.09, 56).rotateX(Math.PI / 2);
  const front = new THREE.CircleGeometry(0.29, 48);
  const coat = (material) => Object.assign(material.clone(), { transparent: true });
  const satellites = SATELLITES.map(([orbit, symbol], i) => {
    const group = new THREE.Group();
    add(group, disc, coat(dark));
    add(group, rim, coat(orbit ? steel : copper)).position.z = 0.045;
    const face = add(group, front, new THREE.MeshBasicMaterial({ map: coin(symbol), transparent: true }));
    face.position.z = 0.047;
    group.scale.setScalar(ORBITS[orbit].size);
    scene.add(group);
    return { group, orbit: ORBITS[orbit], start: 0.45 + (i / SATELLITES.length) * Math.PI * 2, seen: new THREE.Vector3(), shown: 1 };
  });

  // Lines from the core to each product, and the signals on them.
  const links = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.006, 0.006, 1, 6, 1, true), copper, satellites.length);
  const signals = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 12, 8), lit, satellites.length * 2);
  links.frustumCulled = signals.frustumCulled = false;
  scene.add(links, signals);

  // A little dust gives the space its depth.
  const dust = new Float32Array(150 * 3);
  for (let i = 0; i < 150; i += 1) {
    const a = i * 2.39996;
    const r = 2.4 + ((i * 37) % 100) / 28;
    dust.set([Math.cos(a) * r, (((i * 61) % 100) / 100 - 0.5) * 6, Math.sin(a) * r], i * 3);
  }
  const cloud = new THREE.BufferGeometry();
  cloud.setAttribute("position", new THREE.BufferAttribute(dust, 3));
  const motes = new THREE.Points(cloud, new THREE.PointsMaterial({ color: "#8d7664", size: 0.022, transparent: true, depthWrite: false, opacity: 0.8 }));
  scene.add(motes);

  const matrix = new THREE.Matrix4();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const look = new THREE.Vector3();
  const flat = new THREE.Quaternion();
  let distance = 20;
  const drop = 0.46;

  const frame = (time, pointer) => {
    // Once, on arrival: the products swing out from the core to their orbits.
    const open = 1 - (1 - Math.min(time / 2.4, 1)) ** 4;
    const turn = Math.sin(time * 0.12) * 0.12 + pointer.x * 0.28;
    const tilt = 0.34 + pointer.y * 0.14;
    camera.position.set(Math.sin(turn) * Math.cos(tilt) * distance, Math.sin(tilt) * distance, Math.cos(turn) * Math.cos(tilt) * distance);
    camera.lookAt(look);
    camera.updateMatrixWorld();

    outer.rotation.set(time * 0.05, time * 0.16, 0);
    inner.rotation.set(0, -time * 0.3, time * 0.12);
    const beat = 1 + Math.sin(time * 1.7) * 0.07;
    heart.scale.setScalar(beat);
    glow.scale.setScalar(4.6 * beat);
    gimbals[0].rotation.set(1.15 + Math.sin(time * 0.21) * 0.5, 0, time * 0.14);
    gimbals[1].rotation.set(0.5 + time * 0.11, 0, 0.5 + Math.sin(time * 0.17) * 0.4);
    motes.rotation.y = time * 0.015;

    route.forEach(([from, to], i) => {
      const t = (time * 0.7 + i * 0.37) % 1;
      a.lerpVectors(from, to, i % 2 ? t : 1 - t);
      sparks.setMatrixAt(i, matrix.makeTranslation(a.x, a.y, a.z));
    });
    sparks.instanceMatrix.needsUpdate = true;

    satellites.forEach(({ group, orbit, start }, i) => {
      const at = start + time * SPEED - (1 - open) * 1.6;
      const r = THREE.MathUtils.lerp(1.3, orbit.r, open);
      group.position.set(Math.cos(at) * r, 0, Math.sin(at) * r).applyEuler(orbit.turn);
      group.quaternion.copy(camera.quaternion);
      a.copy(group.position).setLength(1.36);
      b.copy(group.position).setLength(Math.max(r - 0.2, 1.37));
      links.setMatrixAt(i, between(matrix, a, b));
      for (const k of [0, 1]) {
        const t = (time * 0.32 + i * 0.29 + k * 0.5) % 1;
        look.lerpVectors(a, b, k ? t : 1 - t);
        signals.setMatrixAt(i * 2 + k, matrix.makeTranslation(look.x, look.y, look.z));
      }
      look.set(0, 0, 0);
      // In front of the core a coin is drawn over everything, so no orbit line crosses it.
      const ahead = group.position.dot(camera.position) > 0;
      group.children.forEach((part, k) => {
        part.renderOrder = (ahead ? 4 : 1) + k * 0.1;
        part.material.depthTest = !ahead;
      });
    });
    // The name sits under its coin, and goes while the coin is behind the core or
    // while a nearer coin or name is in the same place.
    flat.copy(camera.quaternion).invert();
    satellites.forEach((s) => s.seen.copy(s.group.position).applyQuaternion(flat));
    satellites.forEach((s, i) => {
      const behind = s.seen.z < 0 && Math.hypot(s.seen.x, s.seen.y) < 1.7;
      const covered = satellites.some((o) => {
        if (o === s || o.seen.z < s.seen.z || Math.abs(o.seen.x - s.seen.x) > 0.95) return false;
        const gap = s.seen.y - drop - o.seen.y;
        return Math.abs(gap) < 0.42 || Math.abs(gap + drop) < 0.2;
      });
      s.shown += ((behind || covered ? 0 : 1) - s.shown) * (time < 2.4 || still ? 1 : 0.1);
      b.copy(s.group.position).addScaledVector(a.set(0, -1, 0).applyQuaternion(camera.quaternion), drop);
      pin(tags[i], b, s.shown * open, 54);
    });
    links.instanceMatrix.needsUpdate = true;
    signals.instanceMatrix.needsUpdate = true;
  };

  const fit = (w) => {
    distance = reach(w < 560 ? 7.6 : 7.8, 6.2);
  };
  return { fit, frame };
}
