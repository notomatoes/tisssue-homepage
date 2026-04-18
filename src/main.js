import * as THREE from "three";
import "./style.css";

const sceneHost = document.getElementById("scene");
const pullHint = document.getElementById("pullHint");

const scene = new THREE.Scene();
scene.background = null;
scene.fog = new THREE.Fog(0xf1e8d8, 7, 18);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(sceneHost.clientWidth, sceneHost.clientHeight);
sceneHost.appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(
  37,
  sceneHost.clientWidth / sceneHost.clientHeight,
  0.1,
  100
);
camera.position.set(0, 2.1, 6.1);

const hemi = new THREE.HemisphereLight(0xfff4dd, 0x8d7f69, 1.18);
scene.add(hemi);

const key = new THREE.DirectionalLight(0xfffbef, 1.45);
key.position.set(3.5, 4.6, 3.6);
scene.add(key);

const rim = new THREE.DirectionalLight(0xfbe4d0, 0.42);
rim.position.set(-3.2, 1.8, -2.7);
scene.add(rim);

const floor = new THREE.Mesh(
  new THREE.CircleGeometry(4.8, 72),
  new THREE.MeshStandardMaterial({
    color: 0xdbcdb7,
    roughness: 0.97,
    metalness: 0.02
  })
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.31;
scene.add(floor);

const boxGroup = new THREE.Group();
scene.add(boxGroup);

const body = new THREE.Mesh(
  new THREE.BoxGeometry(3.4, 1.56, 2.28, 4, 2, 3),
  new THREE.MeshStandardMaterial({
    color: 0xe8d1af,
    roughness: 0.77,
    metalness: 0.05
  })
);
body.position.y = 0.47;
boxGroup.add(body);

const topPanel = new THREE.Mesh(
  new THREE.BoxGeometry(3.42, 0.16, 2.31),
  new THREE.MeshStandardMaterial({
    color: 0xf4e7d3,
    roughness: 0.73,
    metalness: 0.04
  })
);
topPanel.position.y = 1.31;
boxGroup.add(topPanel);

const slot = new THREE.Mesh(
  new THREE.BoxGeometry(1.03, 0.03, 0.24),
  new THREE.MeshStandardMaterial({
    color: 0x2c2620,
    roughness: 0.95,
    metalness: 0.02
  })
);
slot.position.set(0, 1.395, 0.04);
boxGroup.add(slot);

const policyTexture = createPolicyTexture();
policyTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();

const tissueGroup = new THREE.Group();
tissueGroup.position.set(0, 1.37, 0.1);
boxGroup.add(tissueGroup);

const tissueGeo = new THREE.PlaneGeometry(1.22, 2.62, 26, 120);
tissueGeo.translate(0, 1.31, 0);
const basePositions = new Float32Array(tissueGeo.attributes.position.array);

const tissue = new THREE.Mesh(
  tissueGeo,
  new THREE.MeshStandardMaterial({
    map: policyTexture,
    side: THREE.DoubleSide,
    color: 0xfffefb,
    roughness: 0.85,
    metalness: 0.01
  })
);
tissue.position.z = 0.12;
tissue.rotation.x = -0.13;
tissueGroup.add(tissue);

const nextTissue = new THREE.Mesh(
  new THREE.PlaneGeometry(0.94, 0.66, 4, 8),
  new THREE.MeshStandardMaterial({
    color: 0xfcf9f4,
    roughness: 0.9,
    metalness: 0.02,
    side: THREE.DoubleSide
  })
);
nextTissue.position.set(0, 0.18, 0.07);
nextTissue.rotation.x = -0.2;
tissueGroup.add(nextTissue);

const interaction = {
  dragging: false,
  pointerStartY: 0,
  pullAtDragStart: 0,
  targetPull: 0,
  visualPull: 0,
  movedDistance: 0
};

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const clock = new THREE.Clock();

let rafId = 0;

function createPolicyTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 2048;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bg.addColorStop(0, "#fffdf8");
  bg.addColorStop(1, "#f7f0e3");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#d6cdc0";
  for (let y = 70; y < canvas.height; y += 120) {
    ctx.fillRect(80, y, canvas.width - 160, 1);
  }

  ctx.fillStyle = "#1f1b16";
  ctx.font = "700 74px 'PingFang SC', 'Noto Sans CJK SC', sans-serif";
  ctx.fillText("TISSSUE", 92, 180);
  ctx.font = "700 58px 'PingFang SC', 'Noto Sans CJK SC', sans-serif";
  ctx.fillText("隐私政策摘要", 92, 264);

  ctx.font = "500 38px 'PingFang SC', 'Noto Sans CJK SC', sans-serif";
  ctx.fillStyle = "#403930";
  const lines = [
    "1. 我们仅收集提供服务所需的必要信息；",
    "2. 默认不开启个性化广告追踪；",
    "3. 你可在设置中申请导出或删除数据；",
    "4. 条款更新后会在站内明确通知。"
  ];
  let y = 420;
  for (const line of lines) {
    ctx.fillText(line, 92, y);
    y += 120;
  }

  ctx.font = "600 34px 'PingFang SC', 'Noto Sans CJK SC', sans-serif";
  ctx.fillStyle = "#2a2520";
  ctx.fillText("Terms • Privacy • Contact", 92, 1130);

  ctx.font = "500 42px 'SF Pro Display', 'PingFang SC', sans-serif";
  ctx.fillStyle = "#cf5a2f";
  ctx.fillText("privacy@tisssue.com", 92, 1248);

  ctx.font = "500 30px 'PingFang SC', 'Noto Sans CJK SC', sans-serif";
  ctx.fillStyle = "#5a5147";
  ctx.fillText("Pull to read full policy at tisssue.com/policy", 92, 1470);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function getClientPos(event) {
  if ("touches" in event && event.touches.length > 0) {
    return {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY
    };
  }
  if ("changedTouches" in event && event.changedTouches.length > 0) {
    return {
      x: event.changedTouches[0].clientX,
      y: event.changedTouches[0].clientY
    };
  }
  const mouseEvent = /** @type {MouseEvent} */ (event);
  return { x: mouseEvent.clientX, y: mouseEvent.clientY };
}

function setPointerNdc(x, y) {
  const rect = sceneHost.getBoundingClientRect();
  pointer.x = ((x - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((y - rect.top) / rect.height) * 2 + 1;
}

function setHint(text) {
  pullHint.textContent = text;
}

function handlePointerDown(event) {
  const pos = getClientPos(event);
  setPointerNdc(pos.x, pos.y);
  raycaster.setFromCamera(pointer, camera);

  const hits = raycaster.intersectObject(tissue, false);
  if (hits.length === 0) {
    return;
  }

  interaction.dragging = true;
  interaction.pointerStartY = pos.y;
  interaction.pullAtDragStart = interaction.targetPull;
  interaction.movedDistance = 0;
  setHint("继续上拉，抽出政策纸巾");
}

function handlePointerMove(event) {
  if (!interaction.dragging) {
    return;
  }
  const pos = getClientPos(event);
  const delta = interaction.pointerStartY - pos.y;
  interaction.movedDistance = Math.max(interaction.movedDistance, Math.abs(delta));
  interaction.targetPull = clamp(
    interaction.pullAtDragStart + (delta / window.innerHeight) * 2.6,
    0,
    1
  );
}

function handlePointerUp() {
  if (!interaction.dragging) {
    return;
  }

  const wasTap = interaction.movedDistance < 7;
  interaction.dragging = false;

  if (wasTap) {
    interaction.targetPull = interaction.targetPull > 0.65 ? 0 : 1;
  } else {
    interaction.targetPull = interaction.targetPull > 0.58 ? 1 : 0;
  }

  if (interaction.targetPull === 1) {
    setHint("已抽出，纸上可查看政策摘要");
  } else {
    setHint("拖拽纸巾向上抽出");
  }
}

function updatePaperGeometry(time, pullValue) {
  const positions = tissue.geometry.attributes.position;
  for (let i = 0; i < positions.count; i += 1) {
    const idx = i * 3;
    const baseX = basePositions[idx];
    const baseY = basePositions[idx + 1];
    const baseZ = basePositions[idx + 2];

    const yN = clamp(baseY / 2.62, 0, 1);
    const sway = Math.sin(time * 3 + yN * 8.5) * 0.01 * pullValue;
    const curl = Math.pow(yN, 1.75) * 0.17 * pullValue;
    const flutter = Math.sin(time * 8 + yN * 22) * 0.004 * pullValue;

    positions.array[idx] = baseX + sway;
    positions.array[idx + 1] = baseY;
    positions.array[idx + 2] = baseZ + curl + flutter;
  }
  positions.needsUpdate = true;
}

function animate() {
  rafId = requestAnimationFrame(animate);
  const elapsed = clock.getElapsedTime();

  interaction.visualPull += (interaction.targetPull - interaction.visualPull) * 0.12;
  const p = interaction.visualPull;

  tissueGroup.scale.y = 0.34 + p * 0.95;
  tissueGroup.position.y = 1.37 + p * 0.18;
  tissue.rotation.x = -0.13 - p * 0.28;
  tissue.position.z = 0.12 + p * 0.34;

  nextTissue.scale.y = 1 - p * 0.48;
  nextTissue.material.opacity = 1 - p * 0.55;
  nextTissue.material.transparent = true;

  updatePaperGeometry(elapsed, p);

  boxGroup.rotation.y = Math.sin(elapsed * 0.45) * 0.16;
  boxGroup.position.y = Math.sin(elapsed * 1.1) * 0.018;

  renderer.render(scene, camera);
}

function resize() {
  const width = sceneHost.clientWidth;
  const height = sceneHost.clientHeight;
  renderer.setSize(width, height);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}

sceneHost.addEventListener("mousedown", handlePointerDown);
sceneHost.addEventListener("mousemove", handlePointerMove);
window.addEventListener("mouseup", handlePointerUp);

sceneHost.addEventListener("touchstart", handlePointerDown, { passive: true });
sceneHost.addEventListener("touchmove", handlePointerMove, { passive: true });
window.addEventListener("touchend", handlePointerUp, { passive: true });
window.addEventListener("touchcancel", handlePointerUp, { passive: true });
window.addEventListener("resize", resize);

animate();
resize();

window.addEventListener("beforeunload", () => {
  cancelAnimationFrame(rafId);
  renderer.dispose();
});
