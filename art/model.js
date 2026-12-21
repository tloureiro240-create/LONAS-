// Orthographic renders for low-power phones. One strip per material.
import * as T from "three";
const gl = new T.WebGLRenderer({
  alpha: true,
  antialias: true,
  preserveDrawingBuffer: true,
});
const camera = new T.OrthographicCamera(-4, 4, 4, -4, 0.1, 100);
camera.position.z = 20;
const scene = new T.Scene();
const sun = new T.DirectionalLight(0xfff4da, 2.4);
sun.position.set(-5, 7, 9);
scene.add(sun, new T.HemisphereLight(0xfffaff, 0x966044, 1.7));
const ball = new T.SphereGeometry(1, 32, 20);
function mesh(parent, geometry, material, x, y, z, sx = 1, sy = 1, sz = 1) {
  const obj = new T.Mesh(geometry, material);
  obj.position.set(x, y, z);
  obj.scale.set(sx, sy, sz);
  parent.add(obj);
  return obj;
}
function group(parent, x, y, z) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
function hand(root, k, skin) {
  root.position.y = -1.05 + k * 0.55;
  root.rotation.set(-0.25, 0.25, -0.22);
  mesh(root, ball, skin, 0, 0, 0, 1.83, 1.85, 0.68);
  mesh(root, ball, skin, -0.94, -0.3, 0.28, 0.85, 1.24, 0.5);
  for (let i = 0; i < 5; i++) {
    const thumb = i === 4;
    let joint = group(
      root,
      thumb ? -1.35 : (i - 1.5) * 0.8,
      thumb ? -0.35 : 1.04,
      thumb ? 0.5 : 0,
    );
    joint.rotation.z = thumb ? 1.05 - k * 1.7 : (1.5 - i) * 0.095;
    const w = [0.44, 0.45, 0.43, 0.38, 0.52][i];
    for (let j = 0; j < (thumb ? 2 : 3); j++) {
      const h = [1.29, 1.45, 1.33, 1.04, 1.35][i] * [1, 0.74, 0.62][j];
      joint.rotation.x =
        (thumb ? [0.66, -0.48] : [1.34, 1.68, 1.12])[j] * k + 0.04;
      mesh(joint, ball, skin, 0, h / 2, 0, w, h / 2 + 0.24, w * 0.93);
      joint = group(joint, 0, h, 0);
    }
  }
}
function coin(root, k, metal) {
  root.rotation.set(0.28, k * 3.14, -0.2);
  mesh(
    root,
    new T.CylinderGeometry(3, 3, 0.54, 80),
    metal,
    0,
    0,
    0,
  ).rotation.x = Math.PI / 2;
  for (const sign of [-1, 1]) {
    const face = group(root, 0, 0, sign * 0.28);
    if (sign < 0) face.rotation.y = Math.PI;
    mesh(face, new T.TorusGeometry(2.62, 0.13, 10, 64), metal, 0, 0, 0);
    for (const [x, y, w, h] of [
      [-0.65, 0, 0.49, 3],
      [0.22, -1.25, 1.72, 0.5],
    ])
      mesh(face, new T.BoxGeometry(w, h, 0.22), metal, x, y, 0);
  }
}
function rail(root, k, wood) {
  root.scale.y = 0.98;
  const path = new T.CatmullRomCurve3(
    Array.from({ length: 80 }, (_, i) => {
      const a = (Math.PI * i) / 40;
      return new T.Vector3(
        3.78 * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** k,
        3.78 * Math.sin(a),
        0,
      );
    }),
    true,
  );
  mesh(root, new T.TubeGeometry(path, 220, 0.19, 24, true), wood, 0, 0, 0);
  const brass = new T.MeshPhongMaterial({ color: 0xf4c26a });
  for (const f of [0.96, 1.034])
    mesh(
      root,
      new T.TubeGeometry(path, 220, 0.034, 12, true),
      brass,
      0,
      0,
      0.15,
      f,
      f,
      1,
    );
}
window.draw = (type, color) => {
  const size = type === "rail" ? 1024 : 180,
    n = type === "rail" ? 1 : 13;
  gl.setSize(size, size);
  const sheet = document.createElement("canvas");
  sheet.width = size * n;
  sheet.height = size;
  const material = new T.MeshPhongMaterial({
    color,
    shininess: type === "hand" ? 12 : 44,
    specular: type === "hand" ? 0x271712 : 0xddddbb,
  });
  for (let i = 0; i < n; i++) {
    const g = group(scene, 0, 0, 0);
    ({ hand, coin, rail })[type](g, n === 1 ? 0.64 : i / 12, material);
    gl.render(scene, camera);
    sheet.getContext("2d").drawImage(gl.domElement, i * size, 0);
    scene.remove(g);
  }
  return sheet.toDataURL("image/webp", 0.94).split(",")[1];
};
