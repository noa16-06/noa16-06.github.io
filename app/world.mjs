import {
  DoubleSide, Group, Matrix4, Mesh, PerspectiveCamera, PlaneGeometry, Scene,
  ShaderMaterial, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget,
} from "three";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";
import { buildLab } from "./lab.mjs";
import { sculpture } from "./sculptures.mjs";
import { background, objectVertex, objectFragment, places, post, screenVertex } from "./landscape.mjs";

const clamp = x => Math.max(0, Math.min(1, x));
const smooth = x => x * x * (3 - 2 * x);
const palettes = places.map(({ inks }) => inks.map(hex => {
  const value = Number.parseInt(hex.slice(1), 16);
  return new Vector3(value >> 16, (value >> 8) & 255, value & 255).divideScalar(255);
}));

export function cameraState() {
  const camera = new PerspectiveCamera(52, 1, .2, 900);
  const target = new Vector3();
  const projected = new Vector3();
  const uniforms = {
    eye: { value: camera.position }, worldRay: { value: new Matrix4() },
    light: { value: new Vector3() }, beacon: { value: new Vector2() },
    place: { value: 0 }, seconds: { value: 0 }, power: { value: 0 }, angle: { value: 0 },
    strength: { value: 0 },
    fromInk: { value: palettes[0] }, toInk: { value: palettes[1] }, blend: { value: 0 },
  };
  function update(aspect, place, seconds, power, angle) {
    const index = Math.floor(place);
    const end = Math.min(places.length - 1, index + 1);
    const fraction = place - index;
    const mix = smooth(fraction);
    const portrait = aspect < .85;
    const z = -90 * (index + mix);
    const side = places[index].side + (places[end].side - places[index].side) * mix;
    const arc = Math.sin(fraction * Math.PI);
    camera.position.set(19 * arc * arc, 23 + 6 * arc + .4 * Math.sin(seconds*.4), z + 50);
    target.set(0, 18, z);
    uniforms.light.value.copy(target);
    camera.aspect = aspect;
    camera.fov = portrait ? 86 : Math.max(52, 72 - 14 * aspect);
    camera.setViewOffset(aspect, 1, portrait ? 0 : -.204 * aspect * side,
      portrait ? .21 : .045 - .075 * Math.min(1, index + mix), aspect, 1);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    uniforms.worldRay.value.extractRotation(camera.matrixWorld).multiply(camera.projectionMatrixInverse);
    projected.copy(uniforms.light.value).project(camera);
    const inView = projected.z < 1 && projected.z > -1;
    const edge = Math.max(Math.abs(projected.x), Math.abs(projected.y));
    uniforms.beacon.value.set(inView ? projected.x * .5 + .5 : .5, inView ? projected.y * .5 + .5 : .5);
    uniforms.strength.value = inView ? clamp((1.3 - edge) * 2) * (.44 + power) : 0;
    uniforms.seconds.value = seconds;
    uniforms.angle.value = angle;
    uniforms.place.value = place;
    uniforms.power.value = power;
    uniforms.fromInk.value = palettes[index];
    uniforms.toInk.value = palettes[end];
    uniforms.blend.value = smooth(clamp((fraction - .25) * 2));
  }
  return { camera, uniforms, update };
}

export function createWorld(canvas, context) {
  const renderer = new WebGLRenderer({ canvas, context });
  const scene = new Scene();
  const { camera, uniforms, update } = cameraState();
  const target = new WebGLRenderTarget(1, 1);
  const sky = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    vertexShader: screenVertex, fragmentShader: background, uniforms, depthTest: false, depthWrite: false,
  }));
  sky.frustumCulled = false;
  sky.renderOrder = -1;
  const lab = new Mesh(buildLab(), new ShaderMaterial({
    vertexShader: objectVertex, fragmentShader: objectFragment, uniforms, side: DoubleSide, transparent: true, forceSinglePass: true,
  }));
  scene.add(sky, lab, camera);
  const pass = new FullScreenQuad(new ShaderMaterial({
    vertexShader: screenVertex, fragmentShader: post, depthTest: false, depthWrite: false,
    uniforms: { ...uniforms, source: { value: target.texture } },
  }));
  const pivot = new Group();
  camera.add(pivot);
  const models = new Map();
  let aspect = 1;

  function positionSculpture(art) {
    pivot.visible = Boolean(art);
    if (!art) return;
    if (!models.has(art.index)) models.set(art.index, sculpture(art.index));
    const selected = models.get(art.index);
    if (selected.parent !== pivot) {
      pivot.clear();
      pivot.add(selected);
    }
    // Project the gallery's drag area onto a plane in front of the camera.
    const height = 20 * Math.tan(camera.fov * Math.PI / 360);
    const projection = camera.projectionMatrix.elements;
    pivot.position.set((art.x + projection[8] / 2) * height * aspect, (art.y + projection[9] / 2) * height, -10);
    pivot.scale.setScalar(art.size * height / 5.65);
    pivot.rotation.set(art.pitch, art.yaw, art.spin);
  }

  return {
    resize(width, height) {
      const w = Math.max(1, Math.round(width / 3));
      const h = Math.max(1, Math.round(height / 3));
      aspect = width / height;
      renderer.setSize(w, h, false);
      target.setSize(w, h);
    },
    render(place, seconds, power, angle, art) {
      update(aspect, place, seconds, power, angle);
      positionSculpture(art);
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      pass.render(renderer);
    },
    dispose() {
      for (const mesh of [sky, lab, ...models.values()]) {
        mesh.geometry.dispose();
        mesh.material.dispose();
        if (mesh.isInstancedMesh) mesh.dispose();
      }
      target.dispose();
      pass.material.dispose();
      pass.dispose();
      renderer.dispose();
    },
  };
}
