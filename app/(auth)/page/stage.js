/**
 * Runs one 3D scene in one canvas: lighting, resizing, and when to draw.
 *
 * A scene is drawn only while it is on screen. On a slow device it first draws fewer
 * pixels, then every second frame, so that scrolling stays smooth. With reduced motion
 * it is a still picture.
 */
import * as THREE from "three";

export const COPPER = "#f0a878";
export const GLOW = "#ffbd85";

/** A photo studio: a dark room with strip lights, which is what makes metal look like metal. */
function studio(renderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color("#4a515b");
  const strip = (w, h, at, power, color = "#ffffff") => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(...at);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  strip(16, 10, [-3, 11, 1], 3.4);
  strip(5, 12, [-11, 4, 5], 3.2, "#dfe8f5");
  strip(3, 12, [10, 4, -7], 7);
  strip(14, 3, [5, 3, 12], 3, "#ffe6d0");
  const gen = new THREE.PMREMGenerator(renderer);
  const map = gen.fromScene(room, 0.03).texture;
  gen.dispose();
  return map;
}

/** The metals every scene is made of. */
export function metals() {
  return {
    steel: new THREE.MeshStandardMaterial({ color: "#c3cad3", metalness: 1, roughness: 0.3 }),
    dark: new THREE.MeshStandardMaterial({ color: "#59616d", metalness: 1, roughness: 0.34 }),
    black: new THREE.MeshStandardMaterial({ color: "#1a1e23", metalness: 0.2, roughness: 0.3 }),
    copper: new THREE.MeshStandardMaterial({ color: COPPER, metalness: 1, roughness: 0.26 }),
    lit: new THREE.MeshBasicMaterial({ color: GLOW }),
  };
}

/** Adds light to what is behind it and leaves the canvas see-through. */
export const ADD = {
  transparent: true,
  depthWrite: false,
  blending: THREE.CustomBlending,
  blendSrc: THREE.OneFactor,
  blendDst: THREE.OneFactor,
  blendSrcAlpha: THREE.ZeroFactor,
  blendDstAlpha: THREE.OneFactor,
};

/** Glass, drawn as its reflections only: cheap, and clear in the middle like the real thing. */
export const glass = () => new THREE.MeshStandardMaterial({ color: "#000000", metalness: 0, roughness: 0.06, envMapIntensity: 1.5, ...ADD });

/** A round spot fading to nothing, for glows and floor shadows. */
export function spot(stops) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  const fade = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  stops.forEach(([at, color]) => fade.addColorStop(at, color));
  g.fillStyle = fade;
  g.fillRect(0, 0, 256, 256);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

/** Many copies of one shape in a single draw; each spot is [x, y, z, heightScale, turn]. */
export function many(group, geometry, material, spots) {
  const mesh = new THREE.InstancedMesh(geometry, material, spots.length);
  const m = new THREE.Matrix4();
  const size = new THREE.Vector3();
  spots.forEach(([x, y, z, sy = 1, turn = 0], i) => {
    m.makeRotationY(turn);
    m.scale(size.set(1, sy, 1));
    m.setPosition(x, y, z);
    mesh.setMatrixAt(i, m);
  });
  mesh.castShadow = mesh.receiveShadow = true;
  group.add(mesh);
  return mesh;
}

const UP = new THREE.Vector3(0, 1, 0);
const along = new THREE.Vector3();
const turnTo = new THREE.Quaternion();
const middle = new THREE.Vector3();
const stretch = new THREE.Vector3();

/** The matrix that lays a 1-unit-tall shape from a to b. */
export function between(matrix, a, b) {
  along.subVectors(b, a);
  const length = along.length() || 1e-6;
  turnTo.setFromUnitVectors(UP, along.divideScalar(length));
  middle.addVectors(a, b).multiplyScalar(0.5);
  return matrix.compose(middle, turnTo, stretch.set(1, length, 1));
}

/** A lattice of copper struts and nodes over the points of a shape. */
export function lattice(group, geometry, strut, node, { strutSize = 0.009, nodeSize = 0.03 } = {}) {
  const at = geometry.attributes.position;
  const points = new Map();
  const edges = new Map();
  const key = (v) => `${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`;
  for (let i = 0; i < at.count; i += 3) {
    const corner = [0, 1, 2].map((k) => new THREE.Vector3().fromBufferAttribute(at, i + k));
    corner.forEach((v) => points.set(key(v), v));
    for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
      const id = [key(corner[a]), key(corner[b])].sort().join("|");
      edges.set(id, [corner[a], corner[b]]);
    }
  }
  geometry.dispose();
  const m = new THREE.Matrix4();
  const struts = new THREE.InstancedMesh(new THREE.CylinderGeometry(strutSize, strutSize, 1, 6, 1, true), strut, edges.size);
  [...edges.values()].forEach(([a, b], i) => struts.setMatrixAt(i, between(m, a, b)));
  const nodes = new THREE.InstancedMesh(new THREE.SphereGeometry(nodeSize, 12, 8), node, points.size);
  [...points.values()].forEach((v, i) => nodes.setMatrixAt(i, m.makeTranslation(v.x, v.y, v.z)));
  group.add(struts, nodes);
  return { edges: [...edges.values()], points: [...points.values()] };
}

/**
 * build(stage) adds the scene and returns { fit(w, h), frame(time, pointer) }.
 * stage.pin(tag, point, opacity, margin) moves a page label onto a point of the scene,
 * at least `margin` pixels from the sides.
 */
export function createStage(canvas, { fov = 24, shadows = false, build }) {
  const box = canvas.parentElement;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  let sharpness = Math.min(window.devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(sharpness);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = shadows;
  // Blurred once when the shadows are drawn, so it costs almost nothing per frame.
  renderer.shadowMap.type = THREE.VSMShadowMap;

  const scene = new THREE.Scene();
  scene.environment = studio(renderer);
  const camera = new THREE.PerspectiveCamera(fov, 1, 1, 80);
  const size = { w: 1, h: 1 };
  const anchor = new THREE.Vector3();
  const stage = {
    renderer,
    scene,
    camera,
    still,
    /** How far back the camera stands to show an area this wide and this high. */
    distance(wide, high) {
      const perUnit = 2 * Math.tan(THREE.MathUtils.degToRad(fov / 2));
      return Math.max(high / perUnit, wide / perUnit / camera.aspect);
    },
    pin(tag, point, opacity = 1, margin = 0) {
      if (!tag) return;
      anchor.copy(point).project(camera);
      const x = THREE.MathUtils.clamp(((anchor.x + 1) / 2) * size.w, margin, size.w - margin);
      tag.style.transform = `translate(${x}px, ${((1 - anchor.y) / 2) * size.h}px)`;
      tag.style.opacity = opacity;
    },
  };
  const { fit, frame } = build(stage);

  const pointer = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };
  let clock = 0;
  const draw = () => {
    eased.x += (pointer.x - eased.x) * 0.05;
    eased.y += (pointer.y - eased.y) * 0.05;
    // A still picture shows the scene a few seconds in, when everything has arrived.
    frame(still ? 6 : clock, eased);
    renderer.render(scene, camera);
  };
  const resize = () => {
    size.w = box.clientWidth || 1;
    size.h = box.clientHeight || 1;
    renderer.setSize(size.w, size.h, false);
    camera.aspect = size.w / size.h;
    fit(size.w, size.h);
    camera.updateProjectionMatrix();
  };

  let frames = 0;
  let spent = 0;
  let skip = false;
  let odd = false;
  const keepSmooth = (ms) => {
    if (skip || clock < 2.5 || ms > 200) return;
    frames += 1;
    spent += ms;
    if (frames < 40) return;
    if (spent / frames > 21) {
      if (sharpness > 0.9) {
        sharpness = Math.max(0.9, sharpness * 0.85);
        renderer.setPixelRatio(sharpness);
        resize();
      } else skip = true;
    }
    frames = 0;
    spent = 0;
  };

  let request = 0;
  let visible = false;
  let last = 0;
  const loop = (now) => {
    request = requestAnimationFrame(loop);
    keepSmooth(now - last);
    clock += Math.min((now - last) / 1000, 0.05);
    last = now;
    odd = !odd;
    if (!skip || odd) draw();
  };
  const sync = () => {
    const run = visible && !document.hidden && !still;
    if (run && !request) {
      last = performance.now();
      request = requestAnimationFrame(loop);
    } else if (!run && request) {
      cancelAnimationFrame(request);
      request = 0;
    }
  };
  const onMove = (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  const sizes = new ResizeObserver(() => {
    resize();
    draw();
  });
  const seen = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    sync();
  });

  resize();
  draw();
  sizes.observe(box);
  seen.observe(box);
  document.addEventListener("visibilitychange", sync);
  if (!still && window.matchMedia("(pointer: fine)").matches) window.addEventListener("pointermove", onMove, { passive: true });

  return {
    dispose() {
      visible = false;
      sync();
      sizes.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", onMove);
      scene.traverse((o) => {
        o.geometry?.dispose();
        if (!o.material) return;
        for (const map of ["map", "metalnessMap"]) o.material[map]?.dispose();
        o.material.dispose();
      });
      scene.environment.dispose();
      renderer.dispose();
    },
  };
}
