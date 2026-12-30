import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { HOTSPOTS, SECTIONS } from '../data/heritageData.js';

const BASE = import.meta.env.BASE_URL || './';

const MODEL_PLACEMENTS = {
  // Courtyard models (Section 2)
  okhli: {
    url: `${BASE}models/okhli_and_musal.glb`,
    group: 'courtyard',
    pos: [-3.05, 0.02, 2.25],
    rotY: 0.35,
    scale: 1,
  },
  quern: {
    url: `${BASE}models/hand_quern.glb`,
    group: 'courtyard',
    pos: [1.85, 0.02, 2.45],
    rotY: -0.4,
    scale: 1,
  },
  tulsi: {
    url: `${BASE}models/tulsi_planter.glb`,
    group: 'courtyard',
    pos: [2.95, 0.02, 1.95],
    rotY: -0.15,
    scale: 1,
  },
  // Interior models (Section 4)
  chulha: {
    url: `${BASE}models/chulha.glb`,
    group: 'inside',
    pos: [-0.85, 0.0, -0.55],
    rotY: 0.25,
    scale: 1,
  },
  household_set: {
    url: `${BASE}models/household_set.glb`,
    group: 'inside',
    pos: [0.95, 0.0, -0.4],
    rotY: -0.3,
    scale: 1,
  },
  // Village models (Section 5)
  cattle_shed: {
    url: `${BASE}models/cattle_shed.glb`,
    group: 'village',
    pos: [-7.6, -0.65, 3.8],
    rotY: 2.65,
    scale: 1,
  },
  naula: {
    url: `${BASE}models/naula.glb`,
    group: 'village',
    pos: [7.6, -0.65, 3.8],
    rotY: -2.65,
    scale: 1,
  },
  terraced_fields: {
    url: `${BASE}models/terraced_fields.glb`,
    group: 'village',
    pos: [0, -0.45, 7.2],
    rotY: Math.PI,
    scale: 1,
  },
};

// Palette overrides matching traditional Kumaoni blue woodwork & weathered pathal slate stone
const KUMAONI_BLUE_HEX = '#2a6aa5';
const PATHAL_SLATE_DARK_HEX = '#4c5158';
const PATHAL_SLATE_WARM_HEX = '#68645d';

export class HeritageStage {
  constructor({ canvas, hotspotLayer, onHotspotSelect, onLoadingChange }) {
    this.canvas = canvas;
    this.hotspotLayer = hotspotLayer;
    this.onHotspotSelect = onHotspotSelect;
    this.onLoadingChange = onLoadingChange;

    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.currentSection = 'arrival';
    this.activeHotspotId = null;
    this.timeMode = 'day';
    this.duskFactor = 0;
    this.targetDuskFactor = 0;

    this.loadedSections = new Set();
    this.loadedAssets = new Map();
    this.emissiveWindowMats = [];
    this.windowLights = [];
    this.insideFireLight = null;
    this.pinButtons = new Map();
    this.clickableObjects = [];

    this.cameraFlight = null;
    this.needsRender = true;
    this.shadowsDirty = true;
    this.lastCamSig = '';

    // Pre-allocated scratch objects to eliminate GC churn in the render loop
    this.raycaster = new THREE.Raycaster();
    this.pointerNdc = new THREE.Vector2();
    this.pointerDownPos = { x: 0, y: 0 };
    this._projVec = new THREE.Vector3();
    this._tmpColorA = new THREE.Color();
    this._tmpColorB = new THREE.Color();
    this._sunDayColor = new THREE.Color('#fff4df');
    this._sunEveColor = new THREE.Color('#ff8e53');
    this._hemiDayTop = new THREE.Color('#f5f7fa');
    this._hemiEveTop = new THREE.Color('#4d6999');
    this._hemiDayBot = new THREE.Color('#6e5c4a');
    this._hemiEveBot = new THREE.Color('#231d19');
    this._fillDayColor = new THREE.Color('#9abbd6');
    this._fillEveColor = new THREE.Color('#7494c4');

    this._initRendererAndScene();
    this._initLights();
    this._initHouseProxyColliders();
    this._initLoaders();
    this._createPinElements();
    this._bindEvents();
    this._animate();
  }

  _initRendererAndScene() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    // Cap DPR at 1.5 to keep the 188k-face house smooth on high-DPI laptops and mobile
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    // Static shadow map updates only when lighting or geometry changes (huge GPU speedup)
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;

    this.scene = new THREE.Scene();
    this.daySkyColor = new THREE.Color('#d7e4ec');
    this.eveningSkyColor = new THREE.Color('#162135');
    this.scene.background = this.daySkyColor.clone();
    this.scene.fog = new THREE.FogExp2('#d7e4ec', 0.013);

    this.camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      150
    );
    const arrivalCam = SECTIONS[0].camera;
    this.camera.position.set(...arrivalCam.pos);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.target.set(...arrivalCam.target);
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.minDistance = 1.6;
    this.controls.maxDistance = 32;
    this.controls.autoRotate = !this.prefersReducedMotion;
    this.controls.autoRotateSpeed = 0.5;

    this.controls.addEventListener('change', () => {
      this.needsRender = true;
    });
    this.controls.addEventListener('start', () => {
      this.cameraFlight = null;
      this.needsRender = true;
    });

    this.exteriorGroup = new THREE.Group();
    this.exteriorGroup.name = 'exterior_world';
    this.courtyardGroup = new THREE.Group();
    this.courtyardGroup.name = 'courtyard_props';
    this.villageGroup = new THREE.Group();
    this.villageGroup.name = 'village_world';
    this.insideGroup = new THREE.Group();
    this.insideGroup.name = 'inside_room_world';
    this.insideGroup.visible = false;

    this.exteriorGroup.add(this.courtyardGroup);
    this.exteriorGroup.add(this.villageGroup);
    this.scene.add(this.exteriorGroup);
    this.scene.add(this.insideGroup);
  }

  _initLights() {
    this.hemiLight = new THREE.HemisphereLight('#f5f7fa', '#6e5c4a', 0.95);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight('#fff4df', 2.2);
    this.sunLight.position.set(14, 18, 12);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 55;
    const d = 15;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0006;
    this.scene.add(this.sunLight);

    this.fillLight = new THREE.DirectionalLight('#9abbd6', 0.55);
    this.fillLight.position.set(-10, 7, -9);
    this.scene.add(this.fillLight);

    // Warm window glow lights (activated at evening)
    const winPositions = [
      [-1.5, 3.15, -0.5],
      [0.0, 3.15, -0.5],
      [1.5, 3.15, -0.5],
      [0.0, 1.3, 0.5],
    ];
    for (const [x, y, z] of winPositions) {
      const pt = new THREE.PointLight('#ff9f43', 0, 7.5, 1.8);
      pt.position.set(x, y, z);
      this.exteriorGroup.add(pt);
      this.windowLights.push(pt);
    }
  }

  _initHouseProxyColliders() {
    // Lightweight invisible boxes avoid raycasting 417k triangles on every click
    const proxyMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
    const addProxy = (parent, hotspotId, size, pos, section) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), proxyMat);
      mesh.position.set(...pos);
      mesh.userData.hotspotId = hotspotId;
      mesh.userData.section = section;
      parent.add(mesh);
      this.clickableObjects.push(mesh);
    };

    addProxy(this.courtyardGroup, 'drying_grain', [0.95, 0.25, 0.95], [-2.05, 0.14, 2.65], 'courtyard');
    addProxy(this.exteriorGroup, 'roof', [9.4, 2.2, 6.2], [0, 5.2, -2.0], 'house');
    addProxy(this.exteriorGroup, 'tibari', [3.2, 1.6, 1.1], [-2.2, 3.25, -0.6], 'house');
    addProxy(this.exteriorGroup, 'tibari', [3.2, 1.6, 1.1], [2.2, 3.25, -0.6], 'house');
    addProxy(this.exteriorGroup, 'aipan_border', [2.0, 0.95, 1.2], [0, 0.45, 0.72], 'house');
    addProxy(this.exteriorGroup, 'walls', [8.8, 3.6, 5.4], [0, 2.1, -2.1], 'house');
  }

  _initLoaders() {
    const draco = new DRACOLoader();
    draco.setDecoderPath(`${BASE}draco/`);
    this.gltfLoader = new GLTFLoader();
    this.gltfLoader.setDRACOLoader(draco);
  }

  _restoreHousePalette(material) {
    const tex = material.map;
    if (!tex || !tex.image) return;

    const img = tex.image;
    const w = img.width || 128;
    const h = img.height || 4;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);

    // Repaint door/tibari woodwork swatch (x=39..43) to authentic Kumaoni blue
    ctx.fillStyle = KUMAONI_BLUE_HEX;
    ctx.fillRect(39, 0, 5, h);

    // Repaint roof slab swatch (x=104..108) to natural dark pathal slate stone
    ctx.fillStyle = PATHAL_SLATE_DARK_HEX;
    ctx.fillRect(104, 0, 5, h);

    // Dedicated warm weathered slate-stone swatch (x=114..119) for alternating roof slabs
    ctx.fillStyle = PATHAL_SLATE_WARM_HEX;
    ctx.fillRect(114, 0, 6, h);

    const patched = new THREE.CanvasTexture(canvas);
    patched.colorSpace = THREE.SRGBColorSpace;
    patched.magFilter = tex.magFilter;
    patched.minFilter = tex.minFilter;
    patched.wrapS = tex.wrapS;
    patched.wrapT = tex.wrapT;
    patched.flipY = tex.flipY;
    patched.needsUpdate = true;

    material.map = patched;
    material.needsUpdate = true;
  }

  _remapRoofStoneVariations(mesh) {
    const pos = mesh.geometry?.attributes?.position;
    const uv = mesh.geometry?.attributes?.uv;
    if (!pos || !uv) return;

    let changed = false;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const uCol = Math.round(uv.getX(i) * 128);
      // Only target alternating roof slabs above the eave frieze (keep lower lime walls untouched)
      if (y >= 4.62 && Math.abs(x) < 5.5 && z > -6.0 && z < 1.3 && uCol >= 92 && uCol <= 96) {
        uv.setX(i, 116.5 / 128);
        changed = true;
      }
    }
    if (changed) {
      uv.needsUpdate = true;
    }
  }

  async initBaseHouse() {
    this.onLoadingChange?.(true, 'Loading Kumaoni house…');
    try {
      const gltf = await this._loadGLB(`${BASE}models/kumaoni_house.glb`);
      if (gltf) {
        const houseRoot = gltf.scene;
        houseRoot.name = 'kumaoni_house_root';

        const patchedMaterials = new Set();
        houseRoot.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;

            if (child.name.includes('Almora_Copper_Gagri_And_Lota')) {
              this._remapRoofStoneVariations(child);
            }

            const mats = Array.isArray(child.material) ? child.material : [child.material];
            for (const mat of mats) {
              if (!mat || patchedMaterials.has(mat)) continue;
              patchedMaterials.add(mat);

              if (mat.name === 'PaletteMaterial001') {
                this._restoreHousePalette(mat);
              } else if (mat.name === 'PaletteMaterial002') {
                mat.emissive = new THREE.Color('#ffaa3b');
                mat.emissiveIntensity = 0.08;
                this.emissiveWindowMats.push(mat);
              }
            }
          }
        });

        this.exteriorGroup.add(houseRoot);
        this.houseRoot = houseRoot;
        this.shadowsDirty = true;
        this.needsRender = true;
      }
    } catch (err) {
      console.error('Failed to load kumaoni_house.glb:', err);
    } finally {
      this.onLoadingChange?.(false);
    }
  }

  async _loadGLB(url) {
    const res = await fetch(url);
    if (!res.ok) return null;
    const buffer = await res.arrayBuffer();
    if (buffer.byteLength < 12) return null;
    const magic = new TextDecoder().decode(buffer.slice(0, 4));
    if (magic !== 'glTF') return null;

    return new Promise((resolve, reject) => {
      this.gltfLoader.parse(buffer, '', resolve, reject);
    });
  }

  async ensureSectionAssets(sectionId) {
    if (sectionId === 'courtyard' && !this.loadedSections.has('courtyard')) {
      this.loadedSections.add('courtyard');
      await this._loadGroupModels('courtyard', 'Loading courtyard props…');
    } else if (sectionId === 'inside' && !this.loadedSections.has('inside')) {
      this.loadedSections.add('inside');
      this._buildInsideRoom();
      await this._loadGroupModels('inside', 'Loading hearth room…');
    } else if (sectionId === 'village' && !this.loadedSections.has('village')) {
      this.loadedSections.add('village');
      await this._loadGroupModels('village', 'Loading village landscape…');
    }
  }

  async _loadGroupModels(groupKey, message) {
    const entries = Object.entries(MODEL_PLACEMENTS).filter(([, cfg]) => cfg.group === groupKey);
    if (!entries.length) return;
    this.onLoadingChange?.(true, message);
    try {
      await Promise.all(
        entries.map(async ([hotspotId, cfg]) => {
          if (this.loadedAssets.has(hotspotId)) return;
          const gltf = await this._loadGLB(cfg.url);
          if (!gltf) return;
          const model = gltf.scene;
          model.name = hotspotId;
          model.position.set(...cfg.pos);
          model.rotation.y = cfg.rotY || 0;
          model.scale.setScalar(cfg.scale || 1);
          model.traverse((obj) => {
            if (obj.isMesh) {
              obj.castShadow = true;
              obj.receiveShadow = true;
              obj.userData.hotspotId = hotspotId;
              this.clickableObjects.push(obj);
            }
          });
          const targetParent =
            groupKey === 'courtyard'
              ? this.courtyardGroup
              : groupKey === 'inside'
                ? this.insideGroup
                : this.villageGroup;
          targetParent.add(model);

          if (groupKey === 'village' && (hotspotId === 'cattle_shed' || hotspotId === 'naula')) {
            const box = new THREE.Box3().setFromObject(model);
            const size = new THREE.Vector3();
            const center = new THREE.Vector3();
            box.getSize(size);
            box.getCenter(center);
            const skirt = new THREE.Mesh(
              new THREE.BoxGeometry(size.x * 0.96, 1.4, size.z * 0.96),
              new THREE.MeshStandardMaterial({ color: '#5c554c', roughness: 0.94 })
            );
            skirt.position.set(center.x, box.min.y - 0.68, center.z);
            skirt.receiveShadow = true;
            skirt.castShadow = true;
            targetParent.add(skirt);
          }

          this.loadedAssets.set(hotspotId, model);
        })
      );
      this.shadowsDirty = true;
      this.needsRender = true;
    } finally {
      this.onLoadingChange?.(false);
    }
  }

  _buildInsideRoom() {
    if (this.insideBuilt) return;
    this.insideBuilt = true;

    const floorGeo = new THREE.BoxGeometry(5.2, 0.16, 4.4);
    const floorMat = new THREE.MeshStandardMaterial({ color: '#6b4d35', roughness: 0.85 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.set(0, -0.08, 0);
    floor.receiveShadow = true;
    this.insideGroup.add(floor);

    const wallMat = new THREE.MeshStandardMaterial({ color: '#e6dfd1', roughness: 0.9 });
    const geruDadoMat = new THREE.MeshStandardMaterial({ color: '#8e3122', roughness: 0.88 });
    const beamMat = new THREE.MeshStandardMaterial({ color: '#4a3525', roughness: 0.78 });

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.7, 0.22), wallMat);
    backWall.position.set(0, 1.35, -2.1);
    backWall.receiveShadow = true;
    this.insideGroup.add(backWall);

    const backDado = new THREE.Mesh(new THREE.BoxGeometry(5.18, 0.45, 0.24), geruDadoMat);
    backDado.position.set(0, 0.225, -2.09);
    this.insideGroup.add(backDado);

    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.7, 4.4), wallMat);
    leftWall.position.set(-2.5, 1.35, 0);
    leftWall.receiveShadow = true;
    this.insideGroup.add(leftWall);

    const leftDado = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.45, 4.38), geruDadoMat);
    leftDado.position.set(-2.49, 0.225, 0);
    this.insideGroup.add(leftDado);

    for (let x = -2.0; x <= 2.0; x += 1.0) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 4.3), beamMat);
      beam.position.set(x, 2.58, 0);
      beam.castShadow = true;
      this.insideGroup.add(beam);
    }

    this.insideFireLight = new THREE.PointLight('#ff8f3a', 1.8, 7, 1.6);
    this.insideFireLight.position.set(-0.85, 0.55, -0.45);
    this.insideGroup.add(this.insideFireLight);

    const roomAmbient = new THREE.PointLight('#fff1dc', 0.9, 10, 1.2);
    roomAmbient.position.set(1.2, 2.1, 1.3);
    this.insideGroup.add(roomAmbient);
  }

  _createPinElements() {
    Object.values(HOTSPOTS).forEach((spot, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hotspot-pin';
      btn.hidden = true;
      btn.dataset.hotspotId = spot.id;
      btn.setAttribute('aria-label', `${spot.english} (${spot.devanagari})`);

      const dot = document.createElement('span');
      dot.className = 'hotspot-dot';
      dot.textContent = String(idx + 1);

      const label = document.createElement('span');
      label.textContent = spot.english.split('(')[0].trim();

      btn.append(dot, label);
      btn.addEventListener('click', () => {
        this.onHotspotSelect?.(spot.id);
      });
      this.hotspotLayer.appendChild(btn);
      this.pinButtons.set(spot.id, btn);
    });
  }

  _bindEvents() {
    window.addEventListener('resize', () => this._onResize());

    this.canvas.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });

    this.canvas.addEventListener('pointerup', (e) => {
      const moved = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (moved > 6) return;
      this._handleCanvasClick(e);
    });
  }

  _handleCanvasClick(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointerNdc.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);

    const activePool = this.clickableObjects.filter((obj) => {
      if (!this._isObjectVisible(obj)) return false;
      if (obj.userData.section && obj.userData.section !== this.currentSection) return false;
      return true;
    });
    const hits = this.raycaster.intersectObjects(activePool, false);
    if (!hits.length) return;

    const obj = hits[0].object;
    if (obj.userData.hotspotId) {
      const spot = HOTSPOTS[obj.userData.hotspotId];
      if (spot && spot.section === this.currentSection) {
        this.onHotspotSelect?.(spot.id);
      }
    }
  }

  _isObjectVisible(obj) {
    let curr = obj;
    while (curr) {
      if (!curr.visible) return false;
      curr = curr.parent;
    }
    return true;
  }

  _onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.lastCamSig = '';
    this.needsRender = true;
  }

  async setSection(sectionId) {
    this.currentSection = sectionId;
    this.activeHotspotId = null;

    await this.ensureSectionAssets(sectionId);

    const isInside = sectionId === 'inside';
    this.exteriorGroup.visible = !isInside;
    this.insideGroup.visible = isInside;
    this.villageGroup.visible = sectionId === 'village' || sectionId === 'closing';

    this.controls.autoRotate = sectionId === 'arrival' && !this.prefersReducedMotion;
    this.controls.maxDistance = sectionId === 'inside' ? 8 : sectionId === 'village' ? 38 : 28;
    this.controls.minDistance = sectionId === 'inside' ? 1.2 : 1.6;

    const section = SECTIONS.find((s) => s.id === sectionId);
    if (section) {
      this.flyTo(section.camera.pos, section.camera.target);
    }

    this._syncPinVisibility();
    this.shadowsDirty = true;
    this.lastCamSig = '';
    this.needsRender = true;
  }

  focusHotspot(hotspotId) {
    this.activeHotspotId = hotspotId;
    const spot = HOTSPOTS[hotspotId];
    if (spot) {
      this.flyTo(spot.camPos, spot.camTarget);
    }
    this._syncPinVisibility();
    this.needsRender = true;
  }

  clearHotspotFocus() {
    this.activeHotspotId = null;
    this._syncPinVisibility();
    this.needsRender = true;
  }

  setTimeMode(mode) {
    this.timeMode = mode;
    this.targetDuskFactor = mode === 'evening' ? 1 : 0;
    this.needsRender = true;
  }

  flyTo(pos, target) {
    if (this.prefersReducedMotion) {
      this.camera.position.set(...pos);
      this.controls.target.set(...target);
      this.controls.update();
      this.needsRender = true;
      return;
    }
    this.cameraFlight = {
      startPos: this.camera.position.clone(),
      endPos: new THREE.Vector3(...pos),
      startTarget: this.controls.target.clone(),
      endTarget: new THREE.Vector3(...target),
      progress: 0,
    };
    this.needsRender = true;
  }

  _syncPinVisibility() {
    for (const [id, btn] of this.pinButtons.entries()) {
      const spot = HOTSPOTS[id];
      const show = spot && spot.section === this.currentSection;
      btn.hidden = !show;
      btn.classList.toggle('is-active', id === this.activeHotspotId);
    }
    this.lastCamSig = '';
  }

  _updateProjectedPins() {
    const camSig = `${this.camera.position.x.toFixed(3)},${this.camera.position.y.toFixed(3)},${this.camera.position.z.toFixed(3)},${this.controls.target.x.toFixed(3)},${this.controls.target.y.toFixed(3)},${this.controls.target.z.toFixed(3)}`;
    if (camSig === this.lastCamSig) return;
    this.lastCamSig = camSig;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const v = this._projVec;

    for (const [id, btn] of this.pinButtons.entries()) {
      if (btn.hidden) continue;
      const spot = HOTSPOTS[id];
      v.set(...spot.worldPos);
      v.project(this.camera);

      if (v.z > 1) {
        btn.style.opacity = '0';
        btn.style.pointerEvents = 'none';
        continue;
      }

      const x = (v.x * 0.5 + 0.5) * w;
      const y = (-v.y * 0.5 + 0.5) * h;
      if (y < 68) {
        btn.style.opacity = '0';
        btn.style.pointerEvents = 'none';
        continue;
      }
      btn.style.opacity = '1';
      btn.style.pointerEvents = 'auto';
      btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
    }
  }

  _updateLighting(dt) {
    const diff = this.targetDuskFactor - this.duskFactor;
    const transitioning = Math.abs(diff) > 0.001;
    if (transitioning) {
      this.duskFactor += diff * Math.min(1, dt * 2.4);
      this.shadowsDirty = true;
      this.needsRender = true;
    } else if (this.duskFactor !== this.targetDuskFactor) {
      this.duskFactor = this.targetDuskFactor;
      this.shadowsDirty = true;
      this.needsRender = true;
    } else {
      return false;
    }

    const t = this.duskFactor;
    this._tmpColorA.copy(this.daySkyColor).lerp(this.eveningSkyColor, t);
    this.scene.background.copy(this._tmpColorA);
    this.scene.fog.color.copy(this._tmpColorA);

    this.sunLight.intensity = THREE.MathUtils.lerp(2.2, 0.35, t);
    this.sunLight.color.copy(this._sunDayColor).lerp(this._sunEveColor, t);
    this.sunLight.position.set(
      THREE.MathUtils.lerp(14, -12, t),
      THREE.MathUtils.lerp(18, 5.5, t),
      THREE.MathUtils.lerp(12, 8, t)
    );

    this.hemiLight.intensity = THREE.MathUtils.lerp(0.95, 0.45, t);
    this.hemiLight.color.copy(this._hemiDayTop).lerp(this._hemiEveTop, t);
    this.hemiLight.groundColor.copy(this._hemiDayBot).lerp(this._hemiEveBot, t);

    this.fillLight.intensity = THREE.MathUtils.lerp(0.55, 0.42, t);
    this.fillLight.color.copy(this._fillDayColor).lerp(this._fillEveColor, t);

    const winEmissive = THREE.MathUtils.lerp(0.08, 2.8, t);
    for (const mat of this.emissiveWindowMats) {
      mat.emissiveIntensity = winEmissive;
    }
    const ptIntensity = THREE.MathUtils.lerp(0, 2.2, t);
    for (const pt of this.windowLights) {
      pt.intensity = ptIntensity;
    }
    return true;
  }

  _animate() {
    let last = performance.now();
    const tick = (now) => {
      requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (this.cameraFlight) {
        this.cameraFlight.progress = Math.min(1, this.cameraFlight.progress + dt * 1.55);
        const k = 1 - Math.pow(1 - this.cameraFlight.progress, 3);
        this.camera.position.lerpVectors(this.cameraFlight.startPos, this.cameraFlight.endPos, k);
        this.controls.target.lerpVectors(
          this.cameraFlight.startTarget,
          this.cameraFlight.endTarget,
          k
        );
        if (this.cameraFlight.progress >= 1) {
          this.cameraFlight = null;
        }
        this.needsRender = true;
      }

      const lightingChanged = this._updateLighting(dt);
      const controlsMoved = this.controls.update();

      if (this.insideFireLight && this.insideGroup.visible) {
        this.insideFireLight.intensity = 1.65 + Math.sin(now * 0.006) * 0.16;
        this.needsRender = true;
      }

      if (this.needsRender || controlsMoved || lightingChanged || this.controls.autoRotate) {
        if (this.shadowsDirty) {
          this.renderer.shadowMap.needsUpdate = true;
          this.shadowsDirty = false;
        }
        this._updateProjectedPins();
        this.renderer.render(this.scene, this.camera);
        this.needsRender = false;
      }
    };
    requestAnimationFrame(tick);
  }
}
