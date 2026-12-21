import { Color, InstancedMesh, LatheGeometry, Object3D, ShaderMaterial, Vector2 } from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const turn = Math.PI * 2;

function helix(add) {
  for (let i = 0; i < 80; i++) {
    const angle = turn * i / 80;
    add([1.63 * Math.cos(angle), 1.63 * Math.sin(angle), 0],
      [0, angle * 0.75 + 0.23, angle, "ZYX"], i >= 48 && i <= 55);
  }
}

function tower(add) {
  for (let i = -14; i <= 14; i++) {
    add([0, i * 0.125, 0], [0, i * 0.062, 0], i >= 3 && i < 7);
  }
}

function disc() {
  const profile = [
    [0, -0.033], [0.976, -0.033], [0.994, -0.024], [1, 0],
    [0.994, 0.024], [0.976, 0.033], [0, 0.033],
  ];
  return new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), 96);
}

function orbit(add) {
  for (let i = -21; i <= 21; i++) {
    const y = i * 0.098;
    const radius = Math.sqrt(4.5 - y * y);
    add([0, y, 0], [0, i * 0.038, 0], i >= -6 && i <= -2, radius);
  }
}

const designs = [
  { build: helix, size: [1.42, 0.074, 1.42], rotation: [-0.54, 0.31, -0.2] },
  { build: tower, size: [2.62, 0.084, 2.62], rotation: [0.42, 0.2, -0.32] },
  { build: orbit, rotation: [0.26, 0.26, 0.57] },
];

// Broad studio lights reflected by the metal, with darker contact faces between fins.
export const vertexShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vLocal;
  varying vec3 vColor;

  void main() {
    mat4 modelView = modelViewMatrix * instanceMatrix;
    vec4 point = modelView * vec4(position, 1.);
    vPosition = point.xyz;
    vLocal = normal;
    vNormal = mat3(modelView) * (normal / vec3(
      dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz),
      dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz),
      dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz)));
    vColor = instanceColor;
    gl_Position = projectionMatrix * point;
  }
`;

export const fragmentShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vLocal;
  varying vec3 vColor;

  float softbox(float x, float width) {
    return exp(-x*x / (width*width));
  }

  void main() {
    vec3 n = normalize(vNormal);
    vec3 r = reflect(vec3(0.,0.,-1.), n);
    float key = dot(n, normalize(vec3(-.5, .82, .35)));
    float sky = .137 + .60 * smoothstep(-.5, 1., key);
    float strip = softbox(r.x + .46*r.y + .2, .28);
    float edge = softbox(r.y - .4*r.x - .45, .16);
    float rim = pow(1. - abs(n.z), 3.);
    float shine = .46 * strip + .58 * edge + .38 * rim;
    float occlusion = 1. - .90 * pow(abs(vLocal.y), 4.);
    float light = (sky + shine) * occlusion;
    light *= clamp(.94 + vPosition.y * .075 + (vPosition.z + 8.) * .12, .5, 1.15);
    vec3 metal = vec3(.96,.985,1.) * light;
    vec3 enamel = vec3(1.,.32,.048)*(.65 + .79*light)*sqrt(occlusion)
      + vec3(.03,.16,.13)*pow(shine, 2.)*occlusion;
    vec3 color = mix(metal, enamel, vColor.r);
    float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00583))));
    gl_FragColor = vec4(color + (grain-.5)*.043, 1.);
  }
`;

export function sculpture(index) {
  const { build, size, rotation } = designs[index];
  const geometry = size ? new RoundedBoxGeometry(...size, 2, size[1] * 0.46) : disc();
  const material = new ShaderMaterial({ vertexShader, fragmentShader });
  const mesh = new InstancedMesh(geometry, material, 80);
  mesh.count = 0;
  const fin = new Object3D();
  build((position, angles, orange, scale = 1) => {
    fin.position.fromArray(position);
    fin.rotation.fromArray(angles);
    fin.scale.set(scale, 1, scale);
    fin.updateMatrix();
    mesh.setMatrixAt(mesh.count, fin.matrix);
    mesh.setColorAt(mesh.count, new Color(orange ? 0xff0000 : 0));
    mesh.count++;
  });
  mesh.rotation.fromArray(rotation);
  return mesh;
}
