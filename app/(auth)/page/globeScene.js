/**
 * The HSIL Hackathon on a globe: the real hub cities, joined to the lab in Boston, with a
 * number one medal over Addis Ababa, the hub Masresha's team won.
 */
import * as THREE from "three";
import { COPPER, ADD, between, createStage, glass, metals, spot } from "./stage";
import { LAND } from "./landMask";

const R = 1.7;
const BOSTON = [42.36, -71.06];
const ADDIS = [9.03, 38.74];
/** Hubs named on the event's own poster (latitude, longitude). */
const HUBS = [
  [-34.6, -58.4], [-23.6, -46.6], [43.3, -79.9], [-33.4, -70.7], [39.9, 116.4], [4.7, -74.1], [25.7, -100.3], [1.35, 103.8],
  [41, 29], [21, 105.8], [23.8, 90.4], [45.5, 9.2], [-6.9, 107.6], [5.6, -0.2], [7.2, 3.4], [-33.9, 18.4], [-26.2, 28],
  [21.5, 39.2], [24.7, 46.7], [33.7, 73], [-33.9, 151.2], [51.5, -0.1], [3.1, 101.7], [-1.9, 30.1], [30, 31.2], [-17.8, 31],
  [27.7, 85.3], [25.6, 85.1], [13.8, 100.5], [33.9, 35.5], [38.7, -9.1],
];

const on = ([lat, lon], r = R) => {
  const a = THREE.MathUtils.degToRad(lat);
  const o = THREE.MathUtils.degToRad(lon);
  return new THREE.Vector3(Math.cos(a) * Math.sin(o) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(o) * r);
};

/** A path over the surface, higher the further it goes. */
const arc = (from, to) => {
  const a = on(from);
  const b = on(to);
  const lift = 1 + a.distanceTo(b) * 0.13;
  const p = a.clone().lerp(b, 0.25).setLength(R * lift);
  const q = a.clone().lerp(b, 0.75).setLength(R * lift);
  return new THREE.CubicBezierCurve3(a, p, q, b);
};

function medalFace() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d");
  const fill = g.createRadialGradient(200, 170, 30, 256, 256, 300);
  fill.addColorStop(0, "#fff0b8");
  fill.addColorStop(0.5, "#e8b93f");
  fill.addColorStop(1, "#a3741a");
  g.fillStyle = fill;
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(78,52,6,0.6)";
  g.lineWidth = 7;
  g.beginPath();
  g.arc(256, 256, 212, 0, 7);
  g.stroke();
  // Laurel leaves up both sides.
  g.fillStyle = "rgba(92,62,8,0.8)";
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i += 1) {
      const a = Math.PI / 2 - s * (0.35 + i * 0.27);
      g.save();
      g.translate(256 + Math.cos(a) * 166, 256 + Math.sin(a) * 166);
      g.rotate(a + s * -0.75);
      g.beginPath();
      g.ellipse(0, 0, 13, 31, 0, 0, 7);
      g.fill();
      g.restore();
    }
  }
  g.fillStyle = "#4a3105";
  g.font = "700 250px system-ui, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("1", 256, 270);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return map;
}

export const create = (canvas, tags) => createStage(canvas, { fov: 24, build: (stage) => build(stage, tags) });

function build({ scene, camera, distance: reach, pin }, tags) {
  const light = new THREE.DirectionalLight("#fff4ea", 2.2);
  light.position.set(-3, 6, 7);
  scene.add(light);
  const { dark, black, copper, lit } = metals();
  const add = (group, geometry, material) => {
    const mesh = new THREE.Mesh(geometry, material);
    group.add(mesh);
    return mesh;
  };

  add(scene, new THREE.SphereGeometry(R * 0.985, 72, 48), new THREE.MeshStandardMaterial({ color: "#23282f", metalness: 0.7, roughness: 0.5 }));
  add(scene, new THREE.SphereGeometry(R * 1.035, 72, 48), Object.assign(glass(), { envMapIntensity: 0.7 })).renderOrder = 3;
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: spot([[0, "#5a2028"], [0.45, "#3a141a"], [0.75, "#14070a"], [1, "#000000"]]), ...ADD }));
  halo.scale.setScalar(4.9);
  halo.renderOrder = -1;
  scene.add(halo);

  // Land, as evenly spread dots.
  const bits = Uint8Array.from(atob(LAND), (ch) => ch.charCodeAt(0));
  const spots = [];
  const N = 9000;
  for (let i = 0; i < N; i += 1) {
    const y = 1 - (2 * (i + 0.5)) / N;
    const lat = THREE.MathUtils.radToDeg(Math.asin(y));
    const lon = ((i * 137.50776405) % 360) - 180;
    const cell = Math.min(89, Math.floor((90 - lat) / 2)) * 180 + Math.min(179, Math.floor((lon + 180) / 2));
    if (bits[cell >> 3] & (1 << (cell & 7))) spots.push([lat, lon]);
  }
  const land = new THREE.InstancedMesh(new THREE.CircleGeometry(0.017, 6), new THREE.MeshBasicMaterial({ color: "#a8b0bb" }), spots.length);
  const holder = new THREE.Object3D();
  spots.forEach((s, i) => {
    holder.position.copy(on(s, R));
    holder.lookAt(holder.position.x * 2, holder.position.y * 2, holder.position.z * 2);
    holder.updateMatrix();
    land.setMatrixAt(i, holder.matrix);
  });
  scene.add(land);

  // Every hub has a light and a thin line to the lab.
  const matrix = new THREE.Matrix4();
  const hubs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 12, 8), copper, HUBS.length);
  const thin = new THREE.MeshBasicMaterial({ color: "#8c5a3c" });
  const routes = HUBS.map((h, i) => {
    const p = on(h);
    hubs.setMatrixAt(i, matrix.makeTranslation(p.x, p.y, p.z));
    const path = arc(h, BOSTON);
    add(scene, new THREE.TubeGeometry(path, 36, 0.0045, 5), thin);
    return path;
  });
  scene.add(hubs);
  const signals = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 8, 6), lit, routes.length);
  signals.frustumCulled = false;
  scene.add(signals);

  // Addis Ababa to Boston.
  const crimson = new THREE.MeshBasicMaterial({ color: "#e0455a" });
  const main = arc(ADDIS, BOSTON);
  add(scene, new THREE.TubeGeometry(main, 80, 0.016, 10), crimson);
  const comet = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 14, 10), lit, 14);
  comet.frustumCulled = false;
  scene.add(comet);
  const boston = add(scene, new THREE.SphereGeometry(0.06, 20, 14), crimson);
  boston.position.copy(on(BOSTON));

  // The medal, on a beam over Addis Ababa.
  const foot = on(ADDIS);
  const top = on(ADDIS, R + 0.62);
  const beam = add(scene, new THREE.CylinderGeometry(0.012, 0.012, 1, 10), lit);
  beam.matrixAutoUpdate = false;
  between(beam.matrix, foot, top);
  const ripple = [0, 1].map(() => {
    const m = add(scene, new THREE.RingGeometry(0.93, 1, 48), new THREE.MeshBasicMaterial({ color: COPPER, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    m.position.copy(on(ADDIS, R * 1.012));
    m.lookAt(foot.clone().multiplyScalar(2));
    return m;
  });
  const gold = new THREE.MeshStandardMaterial({ color: "#f0c24e", metalness: 1, roughness: 0.24 });
  const medal = new THREE.Group();
  const rim = add(medal, new THREE.CylinderGeometry(0.42, 0.42, 0.09, 72).rotateX(Math.PI / 2), gold);
  add(medal, new THREE.TorusGeometry(0.42, 0.04, 16, 80), gold);
  const face = medalFace();
  const faceMaterial = new THREE.MeshStandardMaterial({ map: face, metalness: 0.35, roughness: 0.38 });
  for (const s of [1, -1]) {
    const m = add(medal, new THREE.CircleGeometry(0.4, 64), faceMaterial);
    m.position.z = s * 0.047;
    if (s < 0) m.rotation.y = Math.PI;
  }
  rim.renderOrder = 1;
  scene.add(medal);

  // The stand: a graduated ring.
  const stand = new THREE.Group();
  stand.rotation.set(0.12, 0, -0.16);
  add(stand, new THREE.TorusGeometry(2.12, 0.035, 14, 160).rotateX(Math.PI / 2), dark);
  add(stand, new THREE.TorusGeometry(2.2, 0.01, 8, 160).rotateX(Math.PI / 2), copper);
  const ticks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.01, 0.05, 0.05), black, 120);
  for (let i = 0; i < 120; i += 1) {
    const a = (i / 120) * Math.PI * 2;
    ticks.setMatrixAt(i, matrix.makeRotationY(-a).setPosition(Math.cos(a) * 2.16, 0, Math.sin(a) * 2.16));
  }
  stand.add(ticks);
  scene.add(stand);

  const look = new THREE.Vector3(0.1, 0.1, 0);
  const at = new THREE.Vector3();
  let distance = 14;
  const frame = (time, pointer) => {
    // Swings between Africa and America, so both ends of the main route are seen.
    const open = 1 - (1 - Math.min(time / 2, 1)) ** 3;
    const turn = 0.02 + (1 - open) * 1.4 + Math.sin(time * 0.2) * 0.26 + pointer.x * 0.2;
    const tilt = 0.36 + pointer.y * 0.08;
    camera.position.set(Math.sin(turn) * Math.cos(tilt) * distance, Math.sin(tilt) * distance, Math.cos(turn) * Math.cos(tilt) * distance);
    camera.lookAt(look);
    camera.updateMatrixWorld();

    routes.forEach((path, i) => {
      path.getPoint((time * 0.13 + i * 0.37) % 1, at);
      signals.setMatrixAt(i, matrix.makeTranslation(at.x, at.y, at.z));
    });
    signals.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 14; i += 1) {
      main.getPoint(Math.max(((time * 0.24) % 1.25) - i * 0.012, 0) % 1.0001, at);
      const s = (1 - i / 14) * ((time * 0.24) % 1.25 > 1 ? 0.001 : 1);
      comet.setMatrixAt(i, matrix.makeScale(s, s, s).setPosition(at));
    }
    comet.instanceMatrix.needsUpdate = true;
    ripple.forEach((m, i) => {
      const t = (time * 0.45 + i * 0.5) % 1;
      m.scale.setScalar(0.05 + t * 0.34);
      m.material.opacity = 1 - t;
    });

    medal.position.copy(top).addScaledVector(at.copy(top).normalize(), 0.42 + Math.sin(time * 1.1) * 0.03);
    medal.quaternion.copy(camera.quaternion);
    medal.rotateY(Math.sin(time * 0.8) * 0.5);
    stand.rotation.y = time * 0.05;

    pin(tags[0], at.set(0, -0.56, 0).applyQuaternion(camera.quaternion).add(medal.position), 1, 62);
    pin(tags[1], at.copy(boston.position).setLength(R * 1.05).add({ x: 0, y: 0.3, z: 0 }), 1, 60);
  };
  return { fit: () => (distance = reach(4.9, 4.7)), frame };
}
