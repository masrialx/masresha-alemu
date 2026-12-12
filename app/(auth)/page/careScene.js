/**
 * DoctorMind AI: a beating heart inside one day. The dial is the 24 hours between
 * waking and waking; a light goes round it, and each medicine lifts when its time comes.
 */
import * as THREE from "three";
import { ADD, createStage, lattice, metals, spot } from "./stage";

const R = 2.35;
const DOSES = [0.35, 1.75, 3.3, 4.9];

/** Moves the points of a ball onto the surface of a heart. */
function heartShape(geometry, size) {
  const at = geometry.attributes.position;
  const p = new THREE.Vector3();
  const f = (x, y, z) => (x * x + 2.25 * z * z + y * y - 1) ** 3 - x * x * y ** 3 - 0.1125 * z * z * y ** 3;
  for (let i = 0; i < at.count; i += 1) {
    p.fromBufferAttribute(at, i).normalize();
    let low = 0;
    let high = 2;
    for (let k = 0; k < 26; k += 1) {
      const t = (low + high) / 2;
      if (f(p.x * t, p.y * t, p.z * t) < 0) low = t;
      else high = t;
    }
    p.multiplyScalar(low * size);
    at.setXYZ(i, p.x, p.y, p.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export const create = (canvas, tags) => createStage(canvas, { fov: 24, build: (stage) => build(stage, tags) });

function build({ scene, camera, distance: reach, pin }, tags) {
  const light = new THREE.DirectionalLight("#fff4ea", 1.8);
  light.position.set(-4, 7, 6);
  scene.add(light);
  const { steel, dark, black, copper, lit } = metals();
  const add = (group, geometry, material) => {
    const mesh = new THREE.Mesh(geometry, material);
    group.add(mesh);
    return mesh;
  };

  const heart = new THREE.Group();
  heart.position.y = 0.6;
  const { edges } = lattice(heart, heartShape(new THREE.IcosahedronGeometry(1, 4), 1.05), copper, steel, { strutSize: 0.008, nodeSize: 0.021 });
  const solid = add(heart, heartShape(new THREE.IcosahedronGeometry(1, 5), 0.98), new THREE.MeshStandardMaterial({ color: "#241a17", metalness: 0.85, roughness: 0.42 }));
  solid.renderOrder = -1;
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: spot([[0, "#7a4022"], [0.35, "#34190d"], [1, "#000000"]]), ...ADD }));
  glow.position.y = 0.55;
  scene.add(heart, glow);
  const sparks = new THREE.InstancedMesh(new THREE.SphereGeometry(0.026, 10, 8), lit, 30);
  sparks.frustumCulled = false;
  heart.add(sparks);
  const route = Array.from({ length: 30 }, (_, i) => edges[(i * 89) % edges.length]);

  // The dial.
  const dial = new THREE.Group();
  dial.position.y = -0.95;
  const band = new THREE.LatheGeometry([[R - 0.34, -0.06], [R + 0.34, -0.06], [R + 0.36, 0], [R + 0.34, 0.06], [R - 0.34, 0.06], [R - 0.36, 0], [R - 0.34, -0.06]].map(([x, y]) => new THREE.Vector2(x, y)), 128);
  const flat = band.toNonIndexed();
  band.dispose();
  flat.computeVertexNormals();
  add(dial, flat, dark);
  for (const r of [R - 0.36, R + 0.36]) add(dial, new THREE.TorusGeometry(r, 0.018, 10, 160).rotateX(Math.PI / 2), copper);
  const matrix = new THREE.Matrix4();
  const marks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.02, 0.012, 1), steel, 96);
  for (let i = 0; i < 96; i += 1) {
    const a = (i / 96) * Math.PI * 2;
    const long = i % 4 ? 0.08 : 0.18;
    matrix.makeRotationY(a).multiply(new THREE.Matrix4().makeScale(1, 1, long));
    matrix.setPosition(Math.sin(a) * (R + 0.3 - long / 2), 0.065, Math.cos(a) * (R + 0.3 - long / 2));
    marks.setMatrixAt(i, matrix);
  }
  dial.add(marks);
  // A trail of light that goes round the day.
  const trail = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 14, 10), lit, 22);
  trail.frustumCulled = false;
  dial.add(trail);
  scene.add(dial);

  const pearl = new THREE.MeshStandardMaterial({ color: "#e9e4dc", metalness: 0, roughness: 0.28 });
  // The medicines of the day: copper and pearl capsules, each on its own stand.
  const half = (r) => {
    const profile = [];
    for (let i = 0; i <= 10; i += 1) profile.push(new THREE.Vector2(Math.sin((i / 10) * (Math.PI / 2)) * r, -0.2 - Math.cos((i / 10) * (Math.PI / 2)) * r));
    profile.push(new THREE.Vector2(r, 0));
    return new THREE.LatheGeometry(profile, 32);
  };
  const lower = half(0.178);
  const upper = half(0.17).rotateX(Math.PI);
  const doses = DOSES.map((a) => {
    const spotAt = new THREE.Group();
    spotAt.position.set(Math.sin(a) * R, 0.1, Math.cos(a) * R);
    const base = add(spotAt, new THREE.CylinderGeometry(0.2, 0.22, 0.07, 32), black);
    base.position.y = 0;
    const ring = add(spotAt, new THREE.TorusGeometry(0.2, 0.012, 8, 40).rotateX(Math.PI / 2), copper);
    ring.position.y = 0.035;
    const pill = new THREE.Group();
    add(pill, upper, pearl);
    add(pill, lower, copper);
    spotAt.add(pill);
    dial.add(spotAt);
    return { a, pill };
  });

  const look = new THREE.Vector3(0, -0.42, 0);
  const at = new THREE.Vector3();
  let distance = 16;

  const frame = (time, pointer) => {
    const turn = Math.sin(time * 0.17) * 0.2 + pointer.x * 0.2;
    const tilt = 0.4 + pointer.y * 0.08;
    camera.position.set(Math.sin(turn) * Math.cos(tilt) * distance, Math.sin(tilt) * distance, Math.cos(turn) * Math.cos(tilt) * distance);
    camera.lookAt(look);
    camera.updateMatrixWorld();

    // Two quick beats, then rest: about 58 a minute.
    const t = (time * 0.97) % 1;
    const beat = Math.exp(-(((t - 0.12) / 0.06) ** 2)) + 0.6 * Math.exp(-(((t - 0.34) / 0.07) ** 2));
    heart.scale.setScalar(1 + beat * 0.055);
    heart.rotation.y = Math.sin(time * 0.25) * 0.5;
    glow.scale.setScalar(4.4 + beat * 0.9);
    route.forEach(([from, to], i) => {
      at.lerpVectors(from, to, (time * 0.9 + i * 0.31) % 1);
      sparks.setMatrixAt(i, matrix.makeTranslation(at.x, at.y, at.z));
    });
    sparks.instanceMatrix.needsUpdate = true;

    const now = (time * 0.42) % (Math.PI * 2);
    for (let i = 0; i < 22; i += 1) {
      const a = now - i * 0.035;
      const s = 1 - i / 22;
      trail.setMatrixAt(i, matrix.makeScale(s, s, s).setPosition(Math.sin(a) * (R - 0.27), 0.09, Math.cos(a) * (R - 0.27)));
    }
    trail.instanceMatrix.needsUpdate = true;
    doses.forEach(({ a, pill }) => {
      let past = now - a;
      past = ((past % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      const due = Math.exp(-(((past - 0.35) / 0.4) ** 2));
      pill.position.y = 0.4 + due * 0.32;
      pill.rotation.set(0.5, time * 0.5 + a + due * 2, 0.5);
    });

    pin(tags[0], at.set(0, -1.3, R + 0.6));
  };
  return { fit: () => (distance = reach(6.2, 5.9)), frame };
}
