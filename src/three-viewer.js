import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const palette = { shell: 0x456987, edge: 0x173e67, socket: 0x1c344b, contact: 0xb8c8d4, active: 0xf2aa4c, inactive: 0x8198a9, key: 0x8caac0 };

function pinLabel(number, active) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d');
  context.fillStyle = '#18334b';
  context.font = '700 74px Segoe UI, Arial, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(String(number), 64, 68);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: true, depthWrite: false }));
  sprite.scale.set(0.4, 0.4, 1);
  return { sprite, texture };
}

export function createConnectorViewer(element, options) {
  const { type, pins, active, selectable, back, rotation, onSelect } = options;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  element.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(back ? -0.6 : 0.6, 1.4, back ? -10.5 : 10.5);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.enableDamping = false;
  controls.minDistance = 5;
  controls.maxDistance = 18;
  controls.target.set(0, 0, 0);
  controls.update();

  scene.add(new THREE.AmbientLight(0xffffff, 2.2));
  const light = new THREE.DirectionalLight(0xffffff, 2.4);
  light.position.set(-3, 6, 8);
  scene.add(light);
  const rearLight = new THREE.DirectionalLight(0xa6d3ee, 1.8);
  rearLight.position.set(3, -2, -8);
  scene.add(rearLight);

  const model = new THREE.Group();
  model.rotation.z = THREE.MathUtils.degToRad(rotation);
  scene.add(model);
  const geometries = [], materials = [], textures = [], pickables = [];
  const addBox = (width, height, depth, color, x, y, z) => {
    const radius = Math.min(0.07, width / 5, height / 5, depth / 3);
    const geometry = new RoundedBoxGeometry(width, height, depth, 2, radius);
    const material = new THREE.MeshStandardMaterial({ color, metalness: 0.12, roughness: 0.65 });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    model.add(mesh);
    geometries.push(geometry);
    materials.push(material);
    return mesh;
  };

  const outlines = {
    sense: [[-3.45,-1.45],[3.45,-1.45],[3.55,-1.3],[3.55,1.38],[3.32,1.38],[3.32,1.68],[2.95,1.68],[2.95,1.35],[-2.95,1.35],[-2.95,1.68],[-3.32,1.68],[-3.32,1.38],[-3.55,1.38],[-3.55,-1.3]],
    power: [[-4.5,-1.65],[4.5,-1.65],[4.75,-1.45],[4.75,-0.7],[4.97,-0.7],[4.97,-0.1],[4.75,-0.1],[4.75,1.25],[4.4,1.6],[1.65,1.6],[1.65,1.3],[-1.65,1.3],[-1.65,1.6],[-4.4,1.6],[-4.75,1.25],[-4.75,-0.1],[-4.97,-0.1],[-4.97,-0.7],[-4.75,-0.7],[-4.75,-1.45]],
    mazda: [[-4.55,-1.6],[4.55,-1.6],[4.78,-1.38],[4.78,1.18],[4.55,1.48],[1.25,1.48],[1.25,0.97],[-1.25,0.97],[-1.25,1.48],[-4.55,1.48],[-4.78,1.18],[-4.78,-1.38]]
  };
  const shellWidth = type === 'sense' ? 7.1 : 9.7;
  const shellHeight = type === 'sense' ? 3.4 : 3.55;
  const outline = new THREE.Shape();
  outlines[type].forEach(([x,y],index) => index ? outline.lineTo(x,y) : outline.moveTo(x,y));
  outline.closePath();
  const shellGeometry = new THREE.ExtrudeGeometry(outline, { depth: 0.9, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 2, steps: 1 });
  shellGeometry.translate(0, 0, -0.45);
  const shellMaterial = new THREE.MeshStandardMaterial({ color: palette.shell, metalness: 0.04, roughness: 0.76 });
  const shell = new THREE.Mesh(shellGeometry, shellMaterial);
  model.add(shell);
  geometries.push(shellGeometry);
  materials.push(shellMaterial);
  for (const side of [1,-1]) {
    const faceHeight = type === 'sense' ? 2.25 : 2.4;
    addBox(shellWidth - 0.45, faceHeight, 0.04, 0x31536e, 0, -0.22, side * 0.48);
    addBox(shellWidth - 0.2, 0.14, 0.14, palette.edge, 0, type === 'sense' ? -1.39 : -1.55, side * 0.46);
    if (type === 'power') {
      addBox(2.35, 0.54, 0.18, palette.key, 0, 1.48, side * 0.52);
      const crossA = addBox(2.2, 0.075, 0.06, palette.edge, 0, 1.48, side * 0.64);
      const crossB = addBox(2.2, 0.075, 0.06, palette.edge, 0, 1.48, side * 0.64);
      crossA.rotation.z = 0.23;
      crossB.rotation.z = -0.23;
      for (const x of [-4.55,4.55]) addBox(0.25, 0.7, 0.22, palette.key, x, -0.3, side * 0.54);
    } else if (type === 'sense') {
      addBox(0.9, 0.23, 0.22, palette.key, 0, 1.43, side * 0.53);
      for (const x of [-3.34,3.34]) addBox(0.2, 2.35, 0.18, palette.key, x, -0.08, side * 0.53);
    } else {
      for (const x of [-2.85,2.85]) addBox(1.03, 0.2, 0.2, palette.key, x, 1.47, side * 0.53);
      for (const x of [-4.52,4.52]) addBox(0.22, 0.66, 0.2, palette.key, x, -0.98, side * 0.53);
      addBox(2.32, 0.11, 0.14, palette.edge, 0, 0.97, side * 0.5);
    }
  }

  const selectablePins = new Set(selectable);
  for (const pin of pins) {
    const x = (pin.x - 300) / 60;
    const y = (130 - pin.y) / 60;
    const width = Math.max(0.28, pin.w / 60 - 0.08);
    const height = Math.max(0.28, pin.h / 60 - 0.08);
    const color = pin.n === active ? palette.active : selectablePins.has(pin.n) ? palette.contact : palette.inactive;
    for (const side of [1, -1]) {
      addBox(width + 0.1, height + 0.1, 0.08, palette.socket, x, y, side * 0.51);
      const contact = addBox(width, height, 0.1, color, x, y, side * 0.59);
      contact.userData.pin = pin.n;
      if (selectablePins.has(pin.n)) pickables.push(contact);
      const label = pinLabel(pin.n, pin.n === active);
      label.sprite.position.set(x, y, side * 0.68);
      model.add(label.sprite);
      textures.push(label.texture);
      materials.push(label.sprite.material);
    }
  }

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDown = null, disposed = false, initialSize = true;
  function draw() { if (!disposed) renderer.render(scene, camera); }
  function resize() {
    if (disposed) return;
    const width = Math.max(1, element.clientWidth), height = Math.max(1, element.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (initialSize) {
      const distance = Math.max(10.5, shellWidth * 1.3 / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect));
      camera.position.z = back ? -distance : distance;
      controls.update();
      initialSize = false;
    }
    draw();
  }
  function onPointerDown(event) { pointerDown = { x: event.clientX, y: event.clientY }; }
  function onClick(event) {
    if (pointerDown && Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y) > 6) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(pickables)[0];
    if (hit) onSelect(hit.object.userData.pin);
  }
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('click', onClick);
  controls.addEventListener('change', draw);
  const observer = new ResizeObserver(resize);
  observer.observe(element);
  resize();

  return () => {
    disposed = true;
    observer.disconnect();
    controls.dispose();
    renderer.domElement.removeEventListener('pointerdown', onPointerDown);
    renderer.domElement.removeEventListener('click', onClick);
    geometries.forEach(geometry => geometry.dispose());
    materials.forEach(material => material.dispose());
    textures.forEach(texture => texture.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  };
}
