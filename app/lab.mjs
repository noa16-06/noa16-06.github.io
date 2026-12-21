import {
  BoxGeometry, BufferGeometry, CylinderGeometry, Float32BufferAttribute,
  IcosahedronGeometry, Object3D, Vector3,
} from "three";

const turn = Math.PI * 2;
const up = new Vector3(0, 1, 0);

// Batch the exhibits into one mesh. The second surface attribute selects
// motion in the vertex shader, so moving parts need no per-frame uploads.
export function buildLab() {
  const positions = [];
  const surfaces = [];
  const box = new BoxGeometry().toNonIndexed();
  const ball = new IcosahedronGeometry(1, 1);
  const rod = new CylinderGeometry(1, 1, 1, 6).toNonIndexed();
  const transform = new Object3D();
  const vertex = new Vector3();
  const normal = new Vector3();
  const sun = new Vector3(-.6, 1, .55).normalize();

  function add(shape, center, size, shade, motion = 0, direction = up) {
    transform.position.fromArray(center);
    transform.scale.fromArray(size);
    transform.quaternion.setFromUnitVectors(up, direction);
    transform.updateMatrix();
    for (let i = 0; i < shape.attributes.position.count; i++) {
      vertex.fromBufferAttribute(shape.attributes.position, i).applyMatrix4(transform.matrix);
      normal.fromBufferAttribute(shape.attributes.normal, i).applyQuaternion(transform.quaternion);
      positions.push(vertex.x, vertex.y, vertex.z);
      const light = shade < 0 ? 1 : .55 + .45 * normal.dot(sun);
      surfaces.push(Math.abs(shade) * light, motion);
    }
  }

  function line(a, b, radius, shade, motion) {
    const axis = new Vector3().fromArray(b).sub(new Vector3().fromArray(a));
    const middle = a.map((v, i) => (v + b[i]) / 2);
    add(rod, middle, [radius, axis.length(), radius], shade, motion, axis.normalize());
  }
  function sphere(center, r, shade, motion) {
    add(ball, center, [r, r, r], shade, motion);
  }

  // Three elliptical tracks intersect above a socket with four banks of pins.
  for (let orbit = 0; orbit < 3; orbit++) {
    const tilt = orbit * turn / 6;
    function track(t) {
      const x = 14 * Math.cos(t), y = 4.7 * Math.sin(t);
      return [x * Math.cos(tilt) - y * Math.sin(tilt),
        18 + x * Math.sin(tilt) + y * Math.cos(tilt), 6 * Math.sin(t)];
    }
    for (let i = 0; i < 96; i++) {
      line(track(i * turn / 96), track((i + 1) * turn / 96), .122, -.8, 1);
    }
    sphere([0, 18, 0], .96, -1, 2 + orbit);
  }
  for (let i = 0; i < 15; i++) {
    const y = 1 - i / 7;
    const r = 2.45 * Math.sqrt(1 - y * y);
    sphere([r * Math.cos(2.4 * i), 18 + y * 2.45, r * Math.sin(2.4 * i)], 1.53, i % 2 ? 1.15 : .65, 1);
  }
  add(box, [0, 1, 0], [19, 2, 19], .39);
  add(box, [0, 2.1, 0], [16, .24, 16], -.64);
  add(box, [0, 2.6, 0], [15.7, .8, 15.7], .38);
  for (let j = -8; j <= 8; j++) {
    for (const side of [-11, 11]) {
      add(box, [side, .72, j], [3, .7, .44], .84);
      add(box, [j, .72, side], [.44, .7, 3], .84);
    }
  }

  // The helix turns as a unit, including its paired rungs.
  function strand(i, side) {
    return [side * 7 * Math.cos(i * .22), 18 + i * .61, -90 + side * 7 * Math.sin(i * .22)];
  }
  for (let i = -24; i <= 24; i++) {
    for (const side of [-1, 1]) {
      if (i < 24) line(strand(i, side), strand(i + 1, side), .5, .99, 5);
      if (i % 2 === 0) sphere(strand(i, side), .81, 1.4, 5);
    }
    if (i % 2 === 0) line(strand(i, -1), strand(i, 1), .16, -.57, 5);
  }

  // Branches of a binary tree light up from root to leaves.
  function branch(x, y, z, depth) {
    sphere([x, y, z], 1.55 - depth * .21, 1, 6);
    if (depth === 4) return;
    for (const side of [-1, 1]) {
      const child = [x + side * 9 / 2 ** depth, y - 6, z + 2.3];
      line([x, y, z], child, .15, -.48, 6);
      branch(...child, depth + 1);
    }
  }
  branch(0, 30, -184, 0);

  // A padlock with a bright face plate around its keyhole.
  add(box, [0, 11, -270], [20, 15, 7], .78, 11);
  for (const y of [4.2, 17.8]) add(box, [0, y, -270], [21, 1.4, 8], 1.2, 11);
  const disc = new CylinderGeometry(1, 1, 1, 16).toNonIndexed();
  const front = new Vector3(0, 0, 1);
  add(disc, [0, 11, -266.4], [4.7, .4, 4.7], -.95, 11, front);
  add(disc, [0, 12.2, -266.1], [1.6, .4, 1.6], -.04, 11, front);
  add(box, [0, 9.8, -266.1], [1.3, 4, .4], -.04, 11);
  const shackle = [[-6.5, 18, -270]];
  for (let i = 0; i <= 16; i++) {
    const a = Math.PI * (1 - i / 16);
    shackle.push([6.5 * Math.cos(a), 24 + 6.5 * Math.sin(a), -270]);
  }
  shackle.push([6.5, 18, -270]);
  for (let i = 1; i < shackle.length; i++) {
    line(shackle[i - 1], shackle[i], 1.35, 1.1, 11);
    sphere(shackle[i], 1.35, 1.1, 11);
  }

  for (let i = 0; i < 8; i++) {
    const y = 3 + 3.55 * i;
    add(box, [0, y, -360], [18, 3.15, 13], .57, 7);
    for (let j = 0; j < 20; j++) {
      add(box, [-7.8 + .51 * j, y, -353.42], [.26, 1.84, .25], .06, 7);
    }
    for (const x of [5, 6.4, 7.8]) add(box, [x, y, -353.4], [.72, .72, .25], -.95, 8);
  }

  // A receding coordinate cage surrounds the interactive sculptures.
  for (let i = 0; i < 18; i++) {
    const z = -449 - i * 2.8;
    for (let j = 0; j < 8; j++) {
      const point = a => [23 * Math.cos(a), 18 + 23 * Math.sin(a), z];
      const a = j * turn / 8 + i * .068;
      line(point(a), point(a + turn / 8), .11, -.48, 9);
    }
  }

  // Communications satellite with tiled solar arrays and a dish antenna.
  add(box, [0, 18, -540], [6, 7, 6], .95, 10);
  line([-17, 18, -540], [17, 18, -540], .37, .88, 10);
  for (const side of [-1, 1]) {
    add(box, [side * 11, 18, -540], [12.5, 8.5, .4], .92, 10);
    for (let x = 0; x < 6; x++) {
      for (let y = 0; y < 4; y++) {
        add(box, [side * (6 + x * 2), 15 + y * 2, -539.65], [1.84, 1.84, .3], .28, 10);
      }
    }
  }
  line([0, 20, -540], [0, 26, -540], .4, .8, 10);
  add(new CylinderGeometry(5, 1, 2.5, 18).toNonIndexed(), [0, 25, -540], [1, 1, 1], 1, 10);
  sphere([0, 27, -540], .65, -1, 10);
  add(box, [0, 18, -536.95], [3, 1.4, .2], -.9, 10);

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setAttribute("surface", new Float32BufferAttribute(surfaces, 2));
  return geometry;
}
