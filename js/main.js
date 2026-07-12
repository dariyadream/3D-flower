import * as THREE from "https://esm.sh/three@0.185.1";
import { GLTFLoader } from "https://esm.sh/three@0.185.1/examples/jsm/loaders/GLTFLoader.js";

// =========================
// Контейнер
// =========================

const container = document.querySelector("#scene");

// =========================
// Сцена
// =========================

const scene = new THREE.Scene();

// =========================
// Камера
// =========================

const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);

camera.position.set(0, 0, 5);

// =========================
// Renderer
// =========================

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true,
});

renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.outputColorSpace = THREE.SRGBColorSpace;

container.appendChild(renderer.domElement);

// Блокує контекстне меню у браузері:
// renderer.domElement.addEventListener("contextmenu", (e) => {
//   e.preventDefault();
// });

// =========================
// Освітлення
// =========================

scene.add(new THREE.AmbientLight(0xffffff, 0.8));

const mainLight = new THREE.DirectionalLight(0xffffff, 3);
mainLight.position.set(5, 8, 5);
scene.add(mainLight);

const leftLight = new THREE.DirectionalLight(0xbfd8ff, 1.2);
leftLight.position.set(-8, 2, 3);
scene.add(leftLight);

const rimLight = new THREE.DirectionalLight(0xffffff, 2);
rimLight.position.set(0, 5, -8);
scene.add(rimLight);

const topLight = new THREE.DirectionalLight(0xffffff, 1.5);
topLight.position.set(0, 10, 0);
scene.add(topLight);

// =========================
// Loader
// =========================

const loader = new GLTFLoader();

let model = null;

loader.load(
  "./models/Purple_Glass_Blossom.glb",

  (gltf) => {
    model = gltf.scene;

    model.scale.set(1, 1, 1);

    scene.add(model);
  },

  undefined,

  (error) => {
    console.error(error);
  }
);

// Перевіряємо, чи курсор над моделлю
renderer.domElement.addEventListener("pointermove", (event) => {
  if (!model) return;

  updateMouse(event);

  raycaster.setFromCamera(mouse, camera);

  const intersects = raycaster.intersectObject(model, true);

  isHovering = intersects.length > 0;

  renderer.domElement.style.cursor = isHovering ? "grab" : "default";
});

// =========================
// Raycaster
// =========================

const raycaster = new THREE.Raycaster();

const mouse = new THREE.Vector2();

// Координати миші відносно canvas
function updateMouse(event) {
  const rect = renderer.domElement.getBoundingClientRect();

  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
}

// =========================
// Стан
// =========================

let isHovering = false;
let isDragging = false;
let isRightDragging = false;

let previousMouse = {
  x: 0,
  y: 0,
};

// Швидкість обертання (для інерції)
let velocityX = 0;
let velocityY = 0;

// Через скільки мс починається автообертання
const AUTO_ROTATE_DELAY = 1000;

let lastInteraction = Date.now();

// =========================
// Animation
// =========================

function animate() {
  requestAnimationFrame(animate);

  if (model) {
    // Інерція
    model.rotation.y += velocityX;

    velocityX *= 0.95;

    // Швидкість автообертання
    if (Date.now() - lastInteraction > AUTO_ROTATE_DELAY) {
      model.rotation.y += 0.003;
    }
  }

  renderer.render(scene, camera);
}

animate();

renderer.domElement.addEventListener("pointerdown", (event) => {
  if (!isHovering) return;

  lastInteraction = Date.now();

  previousMouse.x = event.clientX;
  previousMouse.y = event.clientY;

  if (event.button === 0) {
    isDragging = true;

    renderer.domElement.style.cursor = "grabbing";
  }

  if (event.button === 2) {
    isRightDragging = true;
  }
});

window.addEventListener("pointerup", () => {
  isDragging = false;
  isRightDragging = false;

  if (isHovering) renderer.domElement.style.cursor = "grab";
});

window.addEventListener("pointermove", (event) => {
  if (!model) return;

  if (!isDragging && !isRightDragging) return;

  lastInteraction = Date.now();

  const dx = event.clientX - previousMouse.x;
  const dy = event.clientY - previousMouse.y;

  previousMouse.x = event.clientX;
  previousMouse.y = event.clientY;

  if (isDragging) model.rotation.y += dx * 0.01;

  velocityX = dx * 0.001;
});

if (isRightDragging) {
  model.position.x += dx * 0.003;
  model.position.y -= dy * 0.003;
}

const defaultState = {
  rotationY: 0,
  scale: 1,
  x: 0,
  y: 0,
};

function resetModel() {
  if (!model) return;

  model.rotation.y = defaultState.rotationY;

  model.position.x = defaultState.x;
  model.position.y = defaultState.y;

  model.scale.set(defaultState.scale, defaultState.scale, defaultState.scale);
}

renderer.domElement.addEventListener(
  "wheel",
  (event) => {
    if (!model) return;

    if (!isHovering) return;

    event.preventDefault();

    const direction = event.deltaY > 0 ? -1 : 1;

    const scaleSpeed = 0.08;

    let scale = model.scale.x;

    scale += direction * scaleSpeed;

    scale = Math.max(0.3, Math.min(3, scale));

    model.scale.set(scale, scale, scale);

    lastInteraction = Date.now();
  },
  { passive: false }
);

window.addEventListener("resize", () => {
  camera.aspect = container.clientWidth / container.clientHeight;

  camera.updateProjectionMatrix();

  renderer.setSize(container.clientWidth, container.clientHeight);
});
