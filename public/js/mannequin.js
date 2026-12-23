(() => {
  'use strict';

  // ============================================================
  // CONFIGURATION
  // ============================================================
  const GARMENT_CONFIG = {
    shirt: {
      id: 'shirt',
      name: 'Shirt',
      options: [
        { id: 'white', name: 'White', model: '/models/white_mesh.glb', color: '#ffffff' },
        { id: 'light-blue', name: 'Light Blue', model: '/models/white_mesh.glb', color: '#a8c8e8' },
        { id: 'navy', name: 'Navy', model: '/models/white_mesh.glb', color: '#1a2a4a' },
        { id: 'black', name: 'Black', model: '/models/white_mesh.glb', color: '#1a1a1a' }
      ],
      default: 'white'
    },
    trousers: {
      id: 'trousers',
      name: 'Trousers',
      options: [
        { id: 'black', name: 'Black', model: '/models/textured_mesh.glb', color: '#1a1a1a' },
        { id: 'navy', name: 'Navy', model: '/models/textured_mesh.glb', color: '#1a2a4a' },
        { id: 'charcoal', name: 'Charcoal', model: '/models/textured_mesh.glb', color: '#3a3a3a' },
        { id: 'khaki', name: 'Khaki', model: '/models/textured_mesh.glb', color: '#c8b898' }
      ],
      default: 'black'
    },
    waistcoat: {
      id: 'waistcoat',
      name: 'Waistcoat',
      options: [
        { id: 'textured', name: 'Textured', model: '/models/textured_mesh%20weastcoat.glb', color: '#2a2a2a' },
        { id: 'navy', name: 'Navy', model: '/models/textured_mesh%20weastcoat.glb', color: '#1a2a4a' },
        { id: 'charcoal', name: 'Charcoal', model: '/models/textured_mesh%20weastcoat.glb', color: '#3a3a3a' }
      ],
      default: null
    },
    coat: {
      id: 'coat',
      name: 'Coat',
      options: [
        { id: 'formal', name: 'Formal', model: '/models/textured_meshcoat.glb', color: '#1a1a1a' },
        { id: 'navy', name: 'Navy', model: '/models/textured_meshcoat.glb', color: '#1a2a4a' },
        { id: 'camel', name: 'Camel', model: '/models/textured_meshcoat.glb', color: '#c8a878' }
      ],
      default: null
    }
  };

  // Avatar configuration - architecture ready for future 3D assets
  const AVATAR_CONFIG = {
    skinTones: [
      { id: 'light', name: 'Light', color: '#f5e0c8' },
      { id: 'medium-light', name: 'Medium Light', color: '#e8c8a0' },
      { id: 'medium', name: 'Medium', color: '#d4a878' },
      { id: 'medium-dark', name: 'Medium Dark', color: '#b88858' },
      { id: 'dark', name: 'Dark', color: '#886038' },
      { id: 'deep', name: 'Deep', color: '#5a3820' }
    ],
    hairStyles: [
      { id: 'none', name: 'None', model: null },
      { id: 'short', name: 'Short', model: null },
      { id: 'medium', name: 'Medium', model: null },
      { id: 'long', name: 'Long', model: null }
    ],
    bodyParams: {
      height: { min: 0.9, max: 1.1, default: 1.0, step: 0.02, label: 'Height' },
      build: { min: 0.85, max: 1.15, default: 1.0, step: 0.02, label: 'Build' },
      shoulderWidth: { min: 0.9, max: 1.1, default: 1.0, step: 0.02, label: 'Shoulders' },
      torsoLength: { min: 0.9, max: 1.1, default: 1.0, step: 0.02, label: 'Torso' },
      legLength: { min: 0.9, max: 1.1, default: 1.0, step: 0.02, label: 'Legs' }
    }
  };

  const STORAGE_KEY = 'shimpi_mannequin_state';
  const LOOK_STORAGE_KEY = 'shimpi_saved_looks';
  const MANNEQUIN_MODEL = '/models/textured_mesh.glb';

  // ============================================================
  // STATE ARCHITECTURE
  // ============================================================
  const loadSavedState = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          shirt: parsed.shirt !== undefined ? parsed.shirt : GARMENT_CONFIG.shirt.default,
          trousers: parsed.trousers !== undefined ? parsed.trousers : GARMENT_CONFIG.trousers.default,
          waistcoat: parsed.waistcoat !== undefined ? parsed.waistcoat : GARMENT_CONFIG.waistcoat.default,
          coat: parsed.coat !== undefined ? parsed.coat : GARMENT_CONFIG.coat.default
        };
      }
    } catch (e) {}
    return {
      shirt: GARMENT_CONFIG.shirt.default,
      trousers: GARMENT_CONFIG.trousers.default,
      waistcoat: GARMENT_CONFIG.waistcoat.default,
      coat: GARMENT_CONFIG.coat.default
    };
  };

  const loadAvatarState = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_avatar');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          skinTone: parsed.skinTone || AVATAR_CONFIG.skinTones[2].id,
          hairStyle: parsed.hairStyle || AVATAR_CONFIG.hairStyles[0].id,
          body: parsed.body || {
            height: 1.0,
            build: 1.0,
            shoulderWidth: 1.0,
            torsoLength: 1.0,
            legLength: 1.0
          }
        };
      }
    } catch (e) {}
    return {
      skinTone: AVATAR_CONFIG.skinTones[2].id,
      hairStyle: AVATAR_CONFIG.hairStyles[0].id,
      body: {
        height: 1.0,
        build: 1.0,
        shoulderWidth: 1.0,
        torsoLength: 1.0,
        legLength: 1.0
      }
    };
  };

  const loadGarmentCustomization = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY + '_custom');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {}
    return {};
  };

  // Core state objects - kept separate per architecture
  const garmentState = loadSavedState();
  const avatarState = loadAvatarState();
  const garmentCustomization = loadGarmentCustomization();
  const measurementState = null; // Populated from Firestore when authenticated

  // State listeners
  const garmentListeners = new Set();
  const avatarListeners = new Set();
  const customizationListeners = new Set();
  const uiListeners = new Set();

  const persistGarmentState = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(garmentState));
    } catch (e) {}
    garmentListeners.forEach(fn => fn({ ...garmentState }));
  };

  const persistAvatarState = () => {
    try {
      localStorage.setItem(STORAGE_KEY + '_avatar', JSON.stringify(avatarState));
    } catch (e) {}
    avatarListeners.forEach(fn => fn({ ...avatarState }));
  };

  const persistCustomization = () => {
    try {
      localStorage.setItem(STORAGE_KEY + '_custom', JSON.stringify(garmentCustomization));
    } catch (e) {}
    customizationListeners.forEach(fn => fn({ ...garmentCustomization }));
  };

  const notifyUI = (uiState) => {
    uiListeners.forEach(fn => fn(uiState));
  };

  const showToast = (msg) => {
    let toast = document.getElementById('shimpiToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'shimpiToast';
      toast.className = 'shimpi-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => toast.classList.remove('is-visible'), 2500);
  };

  const mapProductCategory = (catStr) => {
    if (!catStr) return null;
    const cat = catStr.toLowerCase().trim();
    if (cat.includes('shirt')) return { category: 'shirt', optionId: 'white' };
    if (cat.includes('waistcoat')) return { category: 'waistcoat', optionId: 'textured' };
    if (cat.includes('coat') || cat.includes('suit') || cat.includes('blazer') || cat.includes('jacket')) return { category: 'coat', optionId: 'formal' };
    if (cat.includes('trouser') || cat.includes('pant')) return { category: 'trousers', optionId: 'black' };
    if (cat.includes('formal wear')) return { category: 'shirt', optionId: 'white' };
    if (cat.includes('ethnic')) return { category: 'shirt', optionId: 'white' };
    if (cat.includes('modern formal') || cat.includes('modern')) return { category: 'coat', optionId: 'formal' };
    if (cat.includes('couture') || cat.includes('women') || cat.includes('blouse') || cat.includes('kurta') || cat.includes('saree')) return { category: 'shirt', optionId: 'white' };
    return null;
  };

  // Asset cache
  const assetCache = new Map();
  const assetPromises = new Map();

  let threePromise = null;
  const loadThreeModules = () => {
    if (!threePromise) {
      threePromise = Promise.all([
        import('/vendor/three/three.module.min.js'),
        import('/vendor/three/GLTFLoader.js'),
        import('/vendor/three/OrbitControls.js')
      ]);
    }
    return threePromise;
  };

  const loadModelWithLoader = (loader, url) => {
    console.log('[Mannequin] Loading model:', url);
    if (assetCache.has(url)) {
      console.log('[Mannequin] Model cached:', url);
      return Promise.resolve(assetCache.get(url));
    }
    if (assetPromises.has(url)) return assetPromises.get(url);

    const loadPromise = new Promise((resolve, reject) => {
      loader.load(url, (gltf) => {
        console.log('[Mannequin] Model loaded:', url);
        assetCache.set(url, gltf);
        assetPromises.delete(url);
        resolve(gltf);
      }, (xhr) => {
        if (xhr.lengthComputable) {
          console.log('[Mannequin] Loading progress:', url, Math.round((xhr.loaded / xhr.total) * 100) + '%');
        }
      }, (error) => {
        console.error('[Mannequin] Model load failed:', url, error);
        assetPromises.delete(url);
        reject(error);
      });
    });

    assetPromises.set(url, loadPromise);
    return loadPromise;
  };

  const MANNEQUIN_NORM_HEIGHT = 1.987;
  const GARMENT_Y_RANGES = {
    shirt: { yMin: -0.35, yMax: 0.75 },
    trousers: { yMin: -0.99, yMax: 0.12 },
    waistcoat: { yMin: -0.22, yMax: 0.74 },
    coat: { yMin: -0.28, yMax: 0.78 },
    mannequin: { yMin: -0.97, yMax: 0.99 }
  };
  let cachedMannequinScale = null;
  let cachedMannequinBox = null;
  let cachedMannequinCenter = null;

  const filterMeshArtifactsAndRegion = (garment) => {
    garment.traverse((child) => {
      if (!child.isMesh || !child.geometry) return;
      child.geometry = child.geometry.clone();
      const geom = child.geometry;
      const posAttr = geom.attributes.position;
      const idxAttr = geom.index;
      if (!posAttr || !idxAttr) return;
      const pos = posAttr.array;
      const idx = idxAttr.array;
      
      const newIdx = [];
      for (let i = 0; i < idx.length; i += 3) {
        const a = idx[i], b = idx[i + 1], c = idx[i + 2];
        const ia = a * 3, ib = b * 3, ic = c * 3;
        const yA = pos[ia + 1], yB = pos[ib + 1], yC = pos[ic + 1];
        const cy = (yA + yB + yC) / 3;

        // ground-plate artifact: horizontal triangle at very bottom (all verts y < -0.94)
        const maxY = Math.max(yA, yB, yC);
        if (maxY < -0.94 && cy < -0.96) {
          const ax = pos[ia], ay = yA, az = pos[ia + 2];
          const bx = pos[ib], by = yB, bz = pos[ib + 2];
          const cx = pos[ic], cy2 = yC, cz = pos[ic + 2];
          const e1x = bx - ax, e1y = by - ay, e1z = bz - az;
          const e2x = cx - ax, e2y = cy2 - ay, e2z = cz - az;
          const nx = e1y * e2z - e1z * e2y;
          const ny = e1z * e2x - e1x * e2z;
          const nz = e1x * e2y - e1y * e2x;
          const len = Math.hypot(nx, ny, nz) || 1;
          if (Math.abs(ny / len) > 0.80) continue;
        }

        newIdx.push(a, b, c);
      }
      if (newIdx.length > 0 && newIdx.length < idx.length) {
        geom.setIndex(newIdx);
        geom.computeBoundingBox();
        geom.computeBoundingSphere();
      } else if (newIdx.length === 0) {
        child.visible = false;
      }
    });
  };

  const alignGarment = (THREE, garment, category) => {
    filterMeshArtifactsAndRegion(garment);

    const originalBox = new THREE.Box3().setFromObject(garment);
    const originalSize = originalBox.getSize(new THREE.Vector3());
    const originalCenter = originalBox.getCenter(new THREE.Vector3());

    garment.position.sub(originalCenter);
    const targetHeight = 4.65;
    let scale;
    if (cachedMannequinScale) {
      scale = cachedMannequinScale;
    } else {
      scale = targetHeight / originalSize.y;
    }
    garment.scale.setScalar(scale);
    
    // Because the "garments" are actually full-body mannequins, we do not 
    // artificially shift them up to the shoulders or down to the waist.
    // They are centered exactly like the base mannequin.
  };

  // ============================================================
  // PUBLIC API - window.shimpiMannequin
  // ============================================================
  window.shimpiMannequin = {
    // Garment API
    selectGarment: (category, optionId) => {
      if (GARMENT_CONFIG[category]) {
        garmentState[category] = optionId;
        if (optionId) {
          const opt = GARMENT_CONFIG[category].options.find(o => o.id === optionId);
          if (opt && opt.color) {
            garmentCustomization[category] = { ...(garmentCustomization[category] || {}), color: opt.color };
            try { localStorage.setItem(STORAGE_KEY + '_custom', JSON.stringify(garmentCustomization)); } catch (e) {}
          }
        }
        persistGarmentState();
      }
    },
    getSelectedGarments: () => ({ ...garmentState }),
    getGarmentConfig: () => GARMENT_CONFIG,
    onGarmentChange: (fn) => {
      garmentListeners.add(fn);
      return () => garmentListeners.delete(fn);
    },

    // Avatar API
    setSkinTone: (skinToneId) => {
      if (AVATAR_CONFIG.skinTones.find(s => s.id === skinToneId)) {
        avatarState.skinTone = skinToneId;
        persistAvatarState();
      }
    },
    setHairStyle: (hairStyleId) => {
      if (AVATAR_CONFIG.hairStyles.find(h => h.id === hairStyleId)) {
        avatarState.hairStyle = hairStyleId;
        persistAvatarState();
      }
    },
    setBodyParam: (param, value) => {
      if (AVATAR_CONFIG.bodyParams[param]) {
        const config = AVATAR_CONFIG.bodyParams[param];
        const clamped = Math.max(config.min, Math.min(config.max, value));
        avatarState.body[param] = parseFloat(clamped.toFixed(2));
        persistAvatarState();
      }
    },
    getAvatarState: () => ({ ...avatarState, body: { ...avatarState.body } }),
    getAvatarConfig: () => AVATAR_CONFIG,
    onAvatarChange: (fn) => {
      avatarListeners.add(fn);
      return () => avatarListeners.delete(fn);
    },

    // Garment Customization API
    setGarmentColor: (category, color) => {
      if (GARMENT_CONFIG[category]) {
        garmentCustomization[category] = garmentCustomization[category] || {};
        garmentCustomization[category].color = color;
        persistCustomization();
      }
    },
    getGarmentCustomization: (category) => {
      return garmentCustomization[category] || {};
    },
    getAllCustomizations: () => ({ ...garmentCustomization }),
    onCustomizationChange: (fn) => {
      customizationListeners.add(fn);
      return () => customizationListeners.delete(fn);
    },

    // UI State API
    onUIChange: (fn) => {
      uiListeners.add(fn);
      return () => uiListeners.delete(fn);
    },

    // Measurement Integration - adapter for future connection
    setMeasurements: (measurements) => {
      measurementState = measurements;
      // Future: convert measurements to avatar body params
    },
    getMeasurements: () => measurementState,

    // Save/Load Looks
    saveLook: (name) => {
      const look = {
        id: 'look_' + Date.now(),
        name: name || 'My Look ' + new Date().toLocaleDateString(),
        createdAt: new Date().toISOString(),
        avatar: { ...avatarState, body: { ...avatarState.body } },
        garments: { ...garmentState },
        customization: { ...garmentCustomization }
      };
      try {
        const saved = JSON.parse(localStorage.getItem(LOOK_STORAGE_KEY) || '[]');
        saved.unshift(look);
        if (saved.length > 10) saved.length = 10;
        localStorage.setItem(LOOK_STORAGE_KEY, JSON.stringify(saved));
      } catch (e) {}
      showToast('Look saved');
      return look;
    },
    getSavedLooks: () => {
      try {
        return JSON.parse(localStorage.getItem(LOOK_STORAGE_KEY) || '[]');
      } catch (e) {
        return [];
      }
    },
    loadLook: (lookId) => {
      const looks = window.shimpiMannequin.getSavedLooks();
      const look = looks.find(l => l.id === lookId);
      if (look) {
        Object.assign(avatarState, look.avatar);
        Object.assign(garmentState, look.garments);
        Object.assign(garmentCustomization, look.customization);
        persistAvatarState();
        persistGarmentState();
        persistCustomization();
        showToast('Look loaded');
        return true;
      }
      return false;
    },
    deleteLook: (lookId) => {
      try {
        const saved = JSON.parse(localStorage.getItem(LOOK_STORAGE_KEY) || '[]');
        const filtered = saved.filter(l => l.id !== lookId);
        localStorage.setItem(LOOK_STORAGE_KEY, JSON.stringify(filtered));
        showToast('Look deleted');
      } catch (e) {}
    },

    // Cart Integration
    addLookToCart: async () => {
      const cart = window.shimpiCart;
      if (!cart) {
        showToast('Cart not available');
        return false;
      }

      const items = [];
      Object.entries(garmentState).forEach(([category, optionId]) => {
        if (!optionId) return;
        const config = GARMENT_CONFIG[category];
        const option = config.options.find(o => o.id === optionId);
        if (!option) return;

        const custom = garmentCustomization[category] || {};
        const productName = `${option.name} ${config.name}`;
        const basePrice = 2500; // Default price, could be fetched from product

        items.push({
          id: `avatar_${category}_${optionId}_${Date.now()}`,
          name: productName,
          price: basePrice,
          image: '',
          category: config.name,
          quantity: 1,
          customization: {
            ...custom,
            avatar: {
              skinTone: avatarState.skinTone,
              body: { ...avatarState.body }
            }
          },
          fromAvatar: true
        });
      });

      if (items.length === 0) {
        showToast('No garments in your look');
        return false;
      }

      items.forEach(item => cart.addToCart(item));
      showToast(`${items.length} item${items.length > 1 ? 's' : ''} added to cart`);
      return true;
    }
  };

  // ============================================================
  // GLOBAL EVENT HANDLERS
  // ============================================================
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-add-to-mannequin]');
    if (!btn) return;
    e.preventDefault();
    const rawCategory = btn.getAttribute('data-category');
    const mapped = mapProductCategory(rawCategory);
    if (mapped) {
      window.shimpiMannequin.selectGarment(mapped.category, mapped.optionId);

      const origText = btn.textContent;
      btn.classList.add('is-added');
      btn.textContent = 'ADDED TO YOUR LOOK ✓';
      clearTimeout(btn._resetTimeout);
      btn._resetTimeout = setTimeout(() => {
        btn.classList.remove('is-added');
        btn.textContent = origText;
      }, 2500);

      showToast(`ADDED TO YOUR LOOK ✓`);
    }
  });

  // ============================================================
  // VIEWER CLASS - Single Three.js renderer per viewer
  // ============================================================
  class MannequinViewer {
    constructor(container, options = {}) {
      this.container = container;
      this.options = {
        floating: options.floating || false,
        expanded: options.expanded || false,
        scrollSmoothing: options.scrollSmoothing !== false,
        ...options
      };

      this.initialized = false;
      this.initializing = false;
      this.disposed = false;
      this.isSuspended = false;

      // Three.js core
      this.scene = null;
      this.camera = null;
      this.renderer = null;
      this.controls = null;
      this.loader = null;
      this.THREE = null;
      this.OrbitControls = null;

      // Cached materials for avatar customization
      this.avatarMaterials = {
        body: null,
        head: null
      };
      this.garmentMeshes = {};

      // Animation
      this.frameId = 0;
      this.interacting = false;
      this.settlingFrames = 0;
      this.lastRenderTime = 0;

      // Scroll smoothing
      this.targetRotation = 0;
      this.currentRotation = 0;
      this.scrollTicking = false;

      // Garment objects
      this.garmentObjects = { mannequin: null, shirt: null, trousers: null, waistcoat: null, coat: null };
      this.updateVersion = 0;

      // Resize observer
      this.resizeObserver = null;

      // Bind methods
      this.render = this.render.bind(this);
      this.requestRender = this.requestRender.bind(this);
      this.handleResize = this.handleResize.bind(this);
      this.handleScroll = this.handleScroll.bind(this);
      this.handleControlsChange = this.handleControlsChange.bind(this);
      this.handleControlsStart = this.handleControlsStart.bind(this);
      this.handleControlsEnd = this.handleControlsEnd.bind(this);
      this.updateGarments = this.updateGarments.bind(this);
      this.updateAvatar = this.updateAvatar.bind(this);
      this.updateGarmentColors = this.updateGarmentColors.bind(this);
      this.start = this.start.bind(this);

      // State listeners
      this.garmentUnsubscribe = window.shimpiMannequin.onGarmentChange(this.updateGarments);
      this.avatarUnsubscribe = window.shimpiMannequin.onAvatarChange(this.updateAvatar);
      this.customUnsubscribe = window.shimpiMannequin.onCustomizationChange(this.updateGarmentColors);

      // For floating viewer, start immediately (fixed position, always in viewport)
      // For main viewer, use IntersectionObserver for lazy loading
      if (this.options.floating) {
        // Use setTimeout to ensure container has layout
        setTimeout(this.start, 0);
      } else {
        this.initObserver();
      }
    }

    initObserver() {
      if (!('IntersectionObserver' in window)) {
        this.start();
        return;
      }

      const rootMargin = this.options.floating ? '100px' : '350px';
      this.observer = new IntersectionObserver((entries) => {
        if (entries.some(e => e.isIntersecting)) {
          this.observer.disconnect();
          this.start();
        }
      }, { rootMargin: `${rootMargin} 0px` });
      this.observer.observe(this.container);
    }

    async start() {
      if (this.initialized || this.initializing || this.disposed) return;
      this.initializing = true;

      const statusEl = this.container.querySelector('.shimpi-floating-avatar__status span');
      if (statusEl) statusEl.textContent = 'INIT...';

      const rect = this.container.getBoundingClientRect();
      const width = rect.width > 0 ? rect.width : this.container.clientWidth || 320;
      const height = rect.height > 0 ? rect.height : this.container.clientHeight || 320;
      const aspect = width / height;

      try {
        if (!window.WebGLRenderingContext) throw new Error('WebGL unavailable');

        const [THREE, loaderModule, controlsModule] = await loadThreeModules();
        this.THREE = THREE;
        const { GLTFLoader } = loaderModule;
        const { OrbitControls } = controlsModule;
        this.OrbitControls = OrbitControls;

        this.loader = new GLTFLoader();
        this.scene = new THREE.Scene();

        this.camera = new THREE.PerspectiveCamera(this.options.floating ? 38 : 35, aspect, 0.1, this.options.floating ? 50 : 100);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
        this.setupRenderer();
        this.renderer.domElement.setAttribute('aria-hidden', 'true');
        this.container.prepend(this.renderer.domElement);

        this.setupControls();
        this.setupLights();
        this.setupResize();
        this.setupScrollHandler();

        await this.loadInitialAssets();
        await this.updateGarments();
        this.applyAvatarCustomization();
        this.initialized = true;
        this.initializing = false;
        this.container.classList.add('is-ready');
        this.container.setAttribute('aria-busy', 'false');
        if (statusEl) statusEl.textContent = 'READY';
        this.requestRender();

      } catch (err) {
        console.error('[MannequinViewer] Error:', err);
        if (statusEl) statusEl.textContent = 'ERROR';
        this.showFallback();
        this.initializing = false;
      }
    }

    setupRenderer() {
      const isMobile = window.matchMedia('(max-width: 767px)').matches;
      const maxPixelRatio = isMobile ? 1.5 : (this.options.expanded ? 2 : 1.5);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
      this.renderer.outputColorSpace = this.THREE.SRGBColorSpace;
      this.renderer.toneMapping = this.THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.05;
      this.renderer.setClearAlpha(0);
      const rect = this.container.getBoundingClientRect();
      const width = rect.width > 0 ? rect.width : this.container.clientWidth || 320;
      const height = rect.height > 0 ? rect.height : this.container.clientHeight || 320;
      if (width && height) this.renderer.setSize(width, height, false);
    }

    setupLights() {
      this.scene.add(new this.THREE.HemisphereLight(0xfffbf2, 0x7a6959, this.options.floating ? 2.0 : 1.9));
      const keyLight = new this.THREE.DirectionalLight(0xfff7e8, 3.2);
      keyLight.position.set(this.options.floating ? 4 : 4.5, 5.5, 6.5);
      this.scene.add(keyLight);
      const fillLight = new this.THREE.DirectionalLight(0xe7edf4, 1.5);
      fillLight.position.set(-4, 2.5, 4);
      this.scene.add(fillLight);
      if (!this.options.floating) {
        const rimLight = new this.THREE.DirectionalLight(0xe1bd82, 2.2);
        rimLight.position.set(-3.5, 4, -5);
        this.scene.add(rimLight);
      }
    }

    setupControls() {
      this.controls = new this.OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enablePan = false;
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.075;
      this.controls.rotateSpeed = 0.42;
      this.controls.zoomSpeed = 0.55;
      this.controls.minPolarAngle = Math.PI / 2 - 0.28;
      this.controls.maxPolarAngle = Math.PI / 2 + 0.28;
      this.controls.minAzimuthAngle = -Math.PI / 2;
      this.controls.maxAzimuthAngle = Math.PI / 2;
      if (this.options.floating) {
        this.controls.enableZoom = false;
      }

      this.controls.addEventListener('change', this.handleControlsChange);
      this.controls.addEventListener('start', this.handleControlsStart);
      this.controls.addEventListener('end', this.handleControlsEnd);
    }

    setupResize() {
      this.resizeObserver = new ResizeObserver(this.handleResize);
      this.resizeObserver.observe(this.container);
    }

    setupScrollHandler() {
      if (!this.options.scrollSmoothing) return;
      window.addEventListener('scroll', this.handleScroll, { passive: true });
    }

    handleResize() {
      if (this.disposed) return;
      if (!this.camera || !this.renderer) return;
      const { width, height } = this.container.getBoundingClientRect();
      if (!width || !height) return;
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height, false);
      if (this.garmentObjects.mannequin && this.THREE && this.initialized && !this.interacting) {
        const box = new this.THREE.Box3().setFromObject(this.garmentObjects.mannequin);
        const size = box.getSize(new this.THREE.Vector3());
        const fovRadians = this.THREE.MathUtils.degToRad(this.camera.fov);
        
        // Primary calculation based on height to achieve 85-92% fill
        const heightDist = (size.y / 2) / Math.tan(fovRadians / 2);
        
        // Secondary calculation for width to prevent clipping, but clamped
        // assuming standard human aspect ratio to ignore floating artifacts
        const effectiveWidth = Math.min(size.x, size.y * 0.55); 
        const widthDist = (effectiveWidth / 2) / Math.tan(fovRadians / 2) / (width / height);
        
        const baseDist = Math.max(heightDist, widthDist);
        const fillFactor = this.options.floating ? 1.12 : 1.18; // ~85-89% height fill
        const cameraDistance = baseDist * fillFactor;
        
        // Centering: use the precise center of the bounding box
        const center = box.getCenter(new this.THREE.Vector3());
        
        this.camera.position.set(0, center.y, cameraDistance);
        this.controls.target.set(0, center.y, 0);
        this.controls.minDistance = cameraDistance * 0.72;
        this.controls.maxDistance = cameraDistance * 1.16;
        this.controls.update();
      }
      this.requestRender();
    }

    handleScroll() {
      if (this.disposed || this.isSuspended) return;
      if (this.scrollTicking) return;
      this.scrollTicking = true;
      requestAnimationFrame(() => {
        this.scrollTicking = false;
        const rect = this.container.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        const progress = Math.max(0, Math.min(1, (viewportHeight - rect.top) / (rect.height + viewportHeight)));
        this.targetRotation = (progress - 0.5) * 0.15;
      });
    }

    handleControlsChange() { this.requestRender(); }
    handleControlsStart() { this.interacting = true; this.requestRender(); }
    handleControlsEnd() { this.interacting = false; this.settlingFrames = this.options.floating ? 30 : 42; this.requestRender(); }

    async loadInitialAssets() {
      try {
        console.log('[MannequinViewer] Loading base mannequin model:', MANNEQUIN_MODEL);
        const mannequinGltf = await loadModelWithLoader(this.loader, MANNEQUIN_MODEL);
        console.log('[MannequinViewer] Base mannequin loaded, scene children:', mannequinGltf.scene.children.length);
        if (this.disposed) return;
        const mannequin = mannequinGltf.scene.clone();
        // Clone geometries for mannequin so filtering does not mutate cache
        mannequin.traverse((child) => {
          if (child.isMesh && child.geometry) child.geometry = child.geometry.clone();
        });

        // Find and cache body/head materials for skin tone customization
        mannequin.traverse((child) => {
          if (child.isMesh) {
            const name = child.name.toLowerCase();
            if (name.includes('body') || name.includes('torso') || name.includes('arm') || name.includes('leg')) {
              if (!this.avatarMaterials.body) {
                this.avatarMaterials.body = child.material;
              }
            }
            if (name.includes('head') || name.includes('face') || name.includes('neck')) {
              if (!this.avatarMaterials.head) {
                this.avatarMaterials.head = child.material;
              }
            }
          }
        });
        console.log('[MannequinViewer] Avatar materials cached, body:', !!this.avatarMaterials.body, 'head:', !!this.avatarMaterials.head);

        const mannequinRange = GARMENT_Y_RANGES.mannequin;
        
        filterMeshArtifactsAndRegion(mannequin);

        const originalBox = new this.THREE.Box3().setFromObject(mannequin);
        const originalSize = originalBox.getSize(new this.THREE.Vector3());
        const originalCenter = originalBox.getCenter(new this.THREE.Vector3());
        
        if (!originalSize.y) { this.showFallback(); return; }
        mannequin.position.sub(originalCenter);
        const targetHeight = 4.65;
        const mannequinScale = targetHeight / originalSize.y;
        mannequin.scale.setScalar(mannequinScale);
        cachedMannequinScale = mannequinScale;
        cachedMannequinBox = originalBox.clone();
        cachedMannequinCenter = originalCenter.clone();
        this.scene.add(mannequin);
        this.garmentObjects.mannequin = mannequin;

        // Bounding-box based responsive fit – 85-90% canvas height, balanced margins
        const fitBox = new this.THREE.Box3().setFromObject(mannequin);
        const fitSize = fitBox.getSize(new this.THREE.Vector3());
        const fovRadians = this.THREE.MathUtils.degToRad(this.camera.fov);
        const aspect = Math.max(0.1, this.container.clientWidth / Math.max(1, this.container.clientHeight));
        
        const heightDist = (fitSize.y / 2) / Math.tan(fovRadians / 2);
        const effectiveWidth = Math.min(fitSize.x, fitSize.y * 0.55);
        const widthDist = (effectiveWidth / 2) / Math.tan(fovRadians / 2) / aspect;
        
        const baseDist = Math.max(heightDist, widthDist);
        const fillFactor = this.options.floating ? 1.12 : 1.18; // ~85-89% height fill
        const cameraDistance = baseDist * fillFactor;
        
        const center = fitBox.getCenter(new this.THREE.Vector3());
        this.camera.position.set(0, center.y, cameraDistance);
        this.controls.target.set(0, center.y, 0);
        this.controls.minDistance = cameraDistance * 0.72;
        this.controls.maxDistance = cameraDistance * 1.16;
        this.controls.update();
        
        this.handleResize();
      } catch (err) {
        console.error('Failed to load base mannequin:', err);
        this.showFallback();
      }
    }

    applyAvatarCustomization() {
      if (!this.garmentObjects.mannequin || !this.THREE) return;

      // Apply skin tone to body materials
      const skinTone = AVATAR_CONFIG.skinTones.find(s => s.id === avatarState.skinTone);
      if (skinTone && this.avatarMaterials.body) {
        const color = new this.THREE.Color(skinTone.color);
        if (Array.isArray(this.avatarMaterials.body)) {
          this.avatarMaterials.body.forEach(mat => { mat.color.copy(color); mat.needsUpdate = true; });
        } else {
          this.avatarMaterials.body.color.copy(color);
          this.avatarMaterials.body.needsUpdate = true;
        }
      }
      if (skinTone && this.avatarMaterials.head) {
        const color = new this.THREE.Color(skinTone.color);
        if (Array.isArray(this.avatarMaterials.head)) {
          this.avatarMaterials.head.forEach(mat => { mat.color.copy(color); mat.needsUpdate = true; });
        } else {
          this.avatarMaterials.head.color.copy(color);
          this.avatarMaterials.head.needsUpdate = true;
        }
      }

      // Apply proportional body scaling across mannequin and active garment
      const body = avatarState.body;
      const baseScale = cachedMannequinScale || 1.0;
      const scaleY = baseScale * (body.height * 0.6 + body.torsoLength * 0.2 + body.legLength * 0.2);
      const scaleXZ = baseScale * (body.build * 0.65 + body.shoulderWidth * 0.35);
      Object.values(this.garmentObjects).forEach((obj) => {
        if (obj) {
          obj.scale.set(scaleXZ, scaleY, scaleXZ);
        }
      });

      this.requestRender();
    }

    updateAvatar() {
      this.applyAvatarCustomization();
    }

    applyColorToGarment(garment, hexColor) {
      if (!garment || !hexColor || !this.THREE) return;
      const color = new this.THREE.Color(hexColor);
      garment.traverse((child) => {
        if (!child.isMesh) return;
        if (!child.material) {
          child.material = new this.THREE.MeshStandardMaterial({
            color: color.clone(),
            roughness: 0.72,
            metalness: 0.05
          });
          return;
        }
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        const newMats = mats.map((mat) => {
          const cloned = mat.clone();
          if (cloned.color) cloned.color.copy(color);
          cloned.needsUpdate = true;
          return cloned;
        });
        child.material = Array.isArray(child.material) ? newMats : newMats[0];
      });
    }

    updateGarmentColors() {
      if (!this.THREE) return;

      Object.entries(garmentCustomization).forEach(([category, custom]) => {
        const garment = this.garmentObjects[category];
        if (!garment || !custom || !custom.color) return;
        this.applyColorToGarment(garment, custom.color);
      });
      this.requestRender();
    }


    async applyGarment(category, optionId, version) {
      const config = GARMENT_CONFIG[category];
      if (!config) return;
      const option = config.options.find(opt => opt.id === optionId);
      if (!option) return;
      if (version !== this.updateVersion) return;
      if (option.model === MANNEQUIN_MODEL) {
        this.removeGarment(category);
        return;
      }
      try {
        const gltf = await loadModelWithLoader(this.loader, option.model);
        if (this.disposed || version !== this.updateVersion) return;
        const garment = gltf.scene.clone();
        garment.traverse((child) => {
          if (!child.isMesh) return;
          if (child.geometry) {
            child.geometry = child.geometry.clone();
            if (!child.geometry.attributes.normal) {
              child.geometry.computeVertexNormals();
            }
          }
          if (!child.material) {
            child.material = new this.THREE.MeshStandardMaterial({
              color: option.color || '#f4f4f4',
              roughness: 0.72,
              metalness: 0.05
            });
          }
        });

        const custom = garmentCustomization[category];
        const targetColor = (custom && custom.color) || (category === 'shirt' ? option.color : null);
        if (targetColor) {
          this.applyColorToGarment(garment, targetColor);
        }

        alignGarment(this.THREE, garment, category);
        this.removeGarment(category);
        this.scene.add(garment);
        this.garmentObjects[category] = garment;
        this.applyAvatarCustomization();
        this.requestRender();
      } catch (err) {
        console.error(`Failed to load ${category}:`, err);
      }
    }

    removeGarment(category) {
      const garment = this.garmentObjects[category];
      if (!garment) return;
      if (this.scene) this.scene.remove(garment);
      garment.traverse((node) => {
        if (!node.isMesh) return;
        node.geometry?.dispose();
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        mats.forEach((mat) => mat?.dispose?.());
      });
      this.garmentObjects[category] = null;
    }

    async updateGarments() {
      if (this.disposed || !this.THREE || !this.scene) return;
      const version = ++this.updateVersion;

      // Ensure mannequin is loaded
      if (!this.garmentObjects.mannequin) {
        await this.loadInitialAssets();
        if (this.disposed || !this.garmentObjects.mannequin || version !== this.updateVersion) return;
      }

      // Since all available GLB assets are actually full-body mannequins (not separate garments),
      // attempting to mathematically slice and layer them causes severe Z-fighting and destroyed geometry.
      // The technically correct behavior is to determine the outermost/dominant garment selected 
      // and display only that full-body model, avoiding fake compositing.
      
      let dominantCategory = null;
      if (garmentState.coat && GARMENT_CONFIG.coat.options.find(o => o.id === garmentState.coat)) dominantCategory = 'coat';
      else if (garmentState.waistcoat && GARMENT_CONFIG.waistcoat.options.find(o => o.id === garmentState.waistcoat)) dominantCategory = 'waistcoat';
      else if (garmentState.shirt && GARMENT_CONFIG.shirt.options.find(o => o.id === garmentState.shirt)) dominantCategory = 'shirt';
      else if (garmentState.trousers && GARMENT_CONFIG.trousers.options.find(o => o.id === garmentState.trousers)) dominantCategory = 'trousers';

      // Clean up previously overlaid garments to prevent overlapping
      this.removeGarment('shirt');
      this.removeGarment('trousers');
      this.removeGarment('waistcoat');
      this.removeGarment('coat');

      if (dominantCategory) {
        const option = GARMENT_CONFIG[dominantCategory].options.find(o => o.id === garmentState[dominantCategory]);
        if (option && option.model !== MANNEQUIN_MODEL) {
          // Hide base mannequin and apply the full-body garment model
          this.garmentObjects.mannequin.visible = false;
          await this.applyGarment(dominantCategory, garmentState[dominantCategory], version);
        } else {
          // Fallback to base mannequin
          this.garmentObjects.mannequin.visible = true;
        }
      } else {
        this.garmentObjects.mannequin.visible = true;
      }

      if (version !== this.updateVersion) return;
      this.applyAvatarCustomization();
      this.container.classList.add('is-ready');
      this.container.setAttribute('aria-busy', 'false');
      this.requestRender();
    }

    requestRender() {
      if (this.disposed || this.isSuspended) return;
      if (!this.frameId) this.frameId = requestAnimationFrame(this.render);
    }

    render() {
      this.frameId = 0;
      if (this.disposed || this.isSuspended) return;
      // Guard: only render after full initialization
      if (!this.initialized || !this.renderer || !this.scene || !this.camera || !this.controls) return;

      // Smooth rotation interpolation for scroll
      if (this.options.scrollSmoothing && !this.interacting) {
        this.currentRotation += (this.targetRotation - this.currentRotation) * 0.08;
        if (this.garmentObjects.mannequin) {
          this.garmentObjects.mannequin.rotation.y = this.currentRotation;
        }
        Object.values(this.garmentObjects).forEach(obj => {
          if (obj && obj !== this.garmentObjects.mannequin) {
            obj.rotation.y = this.currentRotation;
          }
        });
      }

      this.controls.update();
      this.renderer.render(this.scene, this.camera);

      if (this.interacting || this.settlingFrames > 0) {
        this.settlingFrames = Math.max(0, this.settlingFrames - 1);
        this.requestRender();
      } else {
        // Keep render loop alive
        this.requestRender();
      }
    }

    showFallback() {
      this.container.classList.add('is-fallback');
      this.container.setAttribute('aria-busy', 'false');
    }

    suspend() {
      this.isSuspended = true;
    }

    resume() {
      this.isSuspended = false;
      // Ensure canvas is properly sized when resuming
      this.handleResize();
      this.requestRender();
    }

    dispose() {
      this.disposed = true;
      this.isSuspended = true;

      if (this.observer) {
        this.observer.disconnect();
        this.observer = null;
      }
      if (this.resizeObserver) {
        this.resizeObserver.disconnect();
        this.resizeObserver = null;
      }
      window.removeEventListener('scroll', this.handleScroll, { passive: true });

      if (this.garmentUnsubscribe) {
        this.garmentUnsubscribe();
        this.garmentUnsubscribe = null;
      }
      if (this.avatarUnsubscribe) {
        this.avatarUnsubscribe();
        this.avatarUnsubscribe = null;
      }
      if (this.customUnsubscribe) {
        this.customUnsubscribe();
        this.customUnsubscribe = null;
      }

      if (this.controls) {
        this.controls.removeEventListener('change', this.handleControlsChange);
        this.controls.removeEventListener('start', this.handleControlsStart);
        this.controls.removeEventListener('end', this.handleControlsEnd);
        this.controls.dispose();
        this.controls = null;
      }

      if (this.frameId) {
        cancelAnimationFrame(this.frameId);
        this.frameId = 0;
      }

      // Dispose Three.js resources
      if (this.scene) {
        this.scene.traverse(obj => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) {
              obj.material.forEach(m => m.dispose());
            } else {
              obj.material.dispose();
            }
          }
        });
        this.scene = null;
      }
      if (this.renderer) {
        this.renderer.dispose();
        this.renderer.forceContextLoss();
        if (this.renderer.domElement && this.renderer.domElement.parentNode) {
          this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
        }
        this.renderer = null;
      }
      this.camera = null;
      this.loader = null;
      this.OrbitControls = null;
      this.garmentObjects = { mannequin: null, shirt: null, trousers: null, waistcoat: null, coat: null };
      this.avatarMaterials = { body: null, head: null };
    }
  }

  // ----------------------------------------------------
  // MAIN VIEWER (Homepage - removed from homepage, but keep for other pages)
  // ----------------------------------------------------
  const mainViewerContainer = document.querySelector('[data-mannequin-viewer]');
  if (mainViewerContainer) {
    window.mainMannequinViewer = new MannequinViewer(mainViewerContainer, {
      floating: false,
      scrollSmoothing: true
    });
  }

  // ----------------------------------------------------
  // FLOATING AVATAR VIEWER (Persistent across pages)
  // ----------------------------------------------------
  const floatingContainer = document.querySelector('[data-floating-avatar-viewer]');
  const floatingWidget = document.getElementById('shimpiFloatingAvatar');
  const avatarPillBtn = document.getElementById('shimpiAvatarPill');
  const avatarMinBtn = document.getElementById('shimpiAvatarMinBtn');
  const avatarCloseBtn = document.getElementById('shimpiAvatarCloseBtn');
  const avatarExpandBtn = document.getElementById('shimpiAvatarExpandBtn');
  const pillCountEl = document.getElementById('shimpiPillCount');
  const badgeEl = document.getElementById('shimpiAvatarLayerCount');
  const layerListEl = document.getElementById('shimpiAvatarLayerList');

  if (floatingContainer && floatingWidget) {
    // Minimize toggle
    if (avatarMinBtn) {
      avatarMinBtn.addEventListener('click', () => {
        floatingWidget.classList.add('is-minimized');
      });
    }

    // Restore from pill
    if (avatarPillBtn) {
      avatarPillBtn.addEventListener('click', () => {
        floatingWidget.classList.remove('is-minimized');
        floatingWidget.classList.remove('is-hidden');
      });
    }

    // Close/hide button (does NOT clear state)
    if (avatarCloseBtn) {
      avatarCloseBtn.addEventListener('click', () => {
        floatingWidget.classList.add('is-hidden');
      });
    }

    // Expand button for desktop
    if (avatarExpandBtn) {
      avatarExpandBtn.addEventListener('click', () => {
        floatingWidget.classList.toggle('is-expanded');
        const isExpanded = floatingWidget.classList.contains('is-expanded');
        avatarExpandBtn.setAttribute('aria-expanded', isExpanded);
        avatarExpandBtn.textContent = isExpanded ? '⛶' : '⛶';
      });
    }

    // Handle remove clicks inside floating summary list
    if (layerListEl) {
      layerListEl.addEventListener('click', (e) => {
        const removeBtn = e.target.closest('[data-remove-garment]');
        if (!removeBtn) return;
        const categoryToRemove = removeBtn.getAttribute('data-remove-garment');
        if (categoryToRemove) {
          window.shimpiMannequin.selectGarment(categoryToRemove, null);
          const catConfig = GARMENT_CONFIG[categoryToRemove];
          showToast(`Removed ${catConfig ? catConfig.name : categoryToRemove}`);
        }
      });
    }

    // ============================================================
    // CUSTOMIZATION UI EVENT HANDLERS
    // ============================================================
    const customizePanel = document.getElementById('shimpiAvatarCustomize');
    const tabButtons = customizePanel?.querySelectorAll('.shimpi-floating-avatar__tab');
    const panels = customizePanel?.querySelectorAll('.shimpi-floating-avatar__panel');

    // Tab switching
    tabButtons?.forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-tab');
        tabButtons.forEach(b => {
          b.classList.remove('is-active');
          b.setAttribute('aria-selected', 'false');
        });
        panels.forEach(p => {
          p.classList.remove('is-active');
          p.hidden = true;
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-selected', 'true');
        const panel = document.getElementById('panel-' + tab);
        if (panel) {
          panel.classList.add('is-active');
          panel.hidden = false;
        }
      });
    });

    // Skin Tone Swatches
    const skinToneContainer = document.getElementById('skinToneSwatches');
    if (skinToneContainer) {
      AVATAR_CONFIG.skinTones.forEach(tone => {
        const swatch = document.createElement('button');
        swatch.className = 'shimpi-floating-avatar__swatch' + (avatarState.skinTone === tone.id ? ' is-selected' : '');
        swatch.style.backgroundColor = tone.color;
        swatch.setAttribute('role', 'radio');
        swatch.setAttribute('aria-label', tone.name);
        swatch.setAttribute('aria-checked', avatarState.skinTone === tone.id);
        swatch.setAttribute('data-skin-tone', tone.id);
        swatch.addEventListener('click', () => {
          window.shimpiMannequin.setSkinTone(tone.id);
          skinToneContainer.querySelectorAll('.shimpi-floating-avatar__swatch').forEach(s => {
            s.classList.remove('is-selected');
            s.setAttribute('aria-checked', 'false');
          });
          swatch.classList.add('is-selected');
          swatch.setAttribute('aria-checked', 'true');
        });
        skinToneContainer.appendChild(swatch);
      });
    }

    // Body Sliders
    const bodySlidersContainer = document.getElementById('bodySliders');
    if (bodySlidersContainer) {
      Object.entries(AVATAR_CONFIG.bodyParams).forEach(([param, config]) => {
        const wrapper = document.createElement('div');
        wrapper.className = 'shimpi-floating-avatar__slider';
        wrapper.innerHTML = `
          <div class="shimpi-floating-avatar__slider-label">
            <span>${config.label}</span>
            <span class="shimpi-floating-avatar__slider-value" id="sliderVal-${param}">${avatarState.body[param].toFixed(2)}</span>
          </div>
          <input type="range" min="${config.min}" max="${config.max}" step="${config.step}" value="${avatarState.body[param]}" id="slider-${param}" aria-label="${config.label}">
        `;
        const input = wrapper.querySelector('input');
        const valueEl = wrapper.querySelector('.shimpi-floating-avatar__slider-value');
        input.addEventListener('input', () => {
          const val = parseFloat(input.value);
          window.shimpiMannequin.setBodyParam(param, val);
          valueEl.textContent = val.toFixed(2);
        });
        bodySlidersContainer.appendChild(wrapper);
      });
    }

    // Clothing Categories
    const clothingContainer = document.getElementById('clothingCategories');
    if (clothingContainer) {
      Object.values(GARMENT_CONFIG).forEach(category => {
        const catEl = document.createElement('div');
        catEl.className = 'shimpi-floating-avatar__clothing-category';

        const label = document.createElement('h5');
        label.className = 'shimpi-floating-avatar__clothing-category-label';
        label.textContent = category.name;
        catEl.appendChild(label);

        const optionsContainer = document.createElement('div');
        optionsContainer.className = 'shimpi-floating-avatar__clothing-options';

        // Add "None" option for optional categories
        if (category.default === null) {
          const noneBtn = document.createElement('button');
          noneBtn.type = 'button';
          noneBtn.className = 'shimpi-floating-avatar__clothing-option is-none' + (garmentState[category.id] === null ? ' is-selected' : '');
          noneBtn.textContent = 'None';
          noneBtn.setAttribute('data-category', category.id);
          noneBtn.setAttribute('data-option', 'none');
          noneBtn.addEventListener('click', () => {
            window.shimpiMannequin.selectGarment(category.id, null);
            optionsContainer.querySelectorAll('.shimpi-floating-avatar__clothing-option').forEach(b => b.classList.remove('is-selected'));
            noneBtn.classList.add('is-selected');
            // Clear color picker
            const colorPicker = catEl.querySelector('.shimpi-floating-avatar__color-picker');
            if (colorPicker) colorPicker.querySelectorAll('.shimpi-floating-avatar__color-swatch').forEach(s => s.classList.remove('is-selected'));
          });
          optionsContainer.appendChild(noneBtn);
        }

        // Add garment options
        category.options.forEach(option => {
          const optBtn = document.createElement('button');
          optBtn.type = 'button';
          optBtn.className = 'shimpi-floating-avatar__clothing-option' + (garmentState[category.id] === option.id ? ' is-selected' : '');
          optBtn.textContent = option.name;
          optBtn.setAttribute('data-category', category.id);
          optBtn.setAttribute('data-option', option.id);
          optBtn.addEventListener('click', () => {
            window.shimpiMannequin.selectGarment(category.id, option.id);
            optionsContainer.querySelectorAll('.shimpi-floating-avatar__clothing-option').forEach(b => b.classList.remove('is-selected'));
            optBtn.classList.add('is-selected');

            // Show color picker for this garment
            showColorPicker(category.id, option.color);
          });
          optionsContainer.appendChild(optBtn);
        });

        catEl.appendChild(optionsContainer);

        // Color picker container (initially hidden)
        const colorPickerContainer = document.createElement('div');
        colorPickerContainer.className = 'shimpi-floating-avatar__color-picker';
        colorPickerContainer.style.display = 'none';
        catEl.appendChild(colorPickerContainer);

        clothingContainer.appendChild(catEl);
      });
    }

    // Color picker logic
    function showColorPicker(categoryId, defaultColor) {
      const catEl = clothingContainer.querySelector(`[data-category="${categoryId}"]`).closest('.shimpi-floating-avatar__clothing-category');
      if (!catEl) return;
      const colorPicker = catEl.querySelector('.shimpi-floating-avatar__color-picker');
      if (!colorPicker) return;

      // Get available colors from garment options
      const config = GARMENT_CONFIG[categoryId];
      const colors = [...new Set(config.options.map(o => o.color))];

      const currentCustom = garmentCustomization[categoryId] || {};
      const selectedColor = currentCustom.color || defaultColor;

      colorPicker.innerHTML = '';
      colors.forEach(color => {
        const swatch = document.createElement('button');
        swatch.type = 'button';
        swatch.className = 'shimpi-floating-avatar__color-swatch' + (selectedColor === color ? ' is-selected' : '');
        swatch.style.backgroundColor = color;
        swatch.setAttribute('data-color', color);
        swatch.setAttribute('aria-label', color);
        swatch.addEventListener('click', () => {
          window.shimpiMannequin.setGarmentColor(categoryId, color);
          colorPicker.querySelectorAll('.shimpi-floating-avatar__color-swatch').forEach(s => s.classList.remove('is-selected'));
          swatch.classList.add('is-selected');
        });
        colorPicker.appendChild(swatch);
      });

      colorPicker.style.display = 'flex';

      // Hide color pickers for other categories
      clothingContainer.querySelectorAll('.shimpi-floating-avatar__clothing-category').forEach(c => {
        if (c !== catEl) {
          const cp = c.querySelector('.shimpi-floating-avatar__color-picker');
          if (cp) cp.style.display = 'none';
        }
      });
    }

    // Initialize color pickers for currently selected garments
    Object.entries(garmentState).forEach(([categoryId, optionId]) => {
      if (optionId) {
        const config = GARMENT_CONFIG[categoryId];
        const option = config.options.find(o => o.id === optionId);
        if (option) {
          showColorPicker(categoryId, option.color);
        }
      }
    });

    // Save Look button
    const saveLookBtn = document.getElementById('saveLookBtn');
    if (saveLookBtn) {
      saveLookBtn.addEventListener('click', () => {
        const name = prompt('Name your look:', 'My Look ' + new Date().toLocaleDateString());
        if (name) {
          window.shimpiMannequin.saveLook(name);
          renderSavedLooks();
        }
      });
    }

    // Add Look to Cart button
    const addLookToCartBtn = document.getElementById('addLookToCartBtn');
    if (addLookToCartBtn) {
      addLookToCartBtn.addEventListener('click', async () => {
        addLookToCartBtn.disabled = true;
        addLookToCartBtn.textContent = 'Adding...';
        await window.shimpiMannequin.addLookToCart();
        addLookToCartBtn.disabled = false;
        addLookToCartBtn.textContent = 'Add Look to Cart';
      });
    }

    // Create New Look button
    const createNewLookBtn = document.getElementById('createNewLookBtn');
    if (createNewLookBtn) {
      createNewLookBtn.addEventListener('click', () => {
        // Switch to avatar tab
        const avatarTab = document.getElementById('tab-avatar');
        if (avatarTab) avatarTab.click();
      });
    }

    // Saved Looks rendering
    const savedLooksList = document.getElementById('savedLooksList');
    function renderSavedLooks() {
      if (!savedLooksList) return;
      const looks = window.shimpiMannequin.getSavedLooks();
      if (looks.length === 0) {
        savedLooksList.innerHTML = '<div class="shimpi-floating-avatar__empty">No saved looks yet</div>';
        return;
      }
      savedLooksList.innerHTML = '';
      looks.forEach(look => {
        const el = document.createElement('div');
        el.className = 'shimpi-floating-avatar__saved-look';
        el.innerHTML = `
          <div class="shimpi-floating-avatar__saved-look-info">
            <span class="shimpi-floating-avatar__saved-look-name">${look.name}</span>
            <span class="shimpi-floating-avatar__saved-look-date">${new Date(look.createdAt).toLocaleDateString()}</span>
          </div>
          <div class="shimpi-floating-avatar__saved-look-actions">
            <button type="button" class="shimpi-floating-avatar__saved-look-btn load" data-look-id="${look.id}" aria-label="Load ${look.name}">Load</button>
            <button type="button" class="shimpi-floating-avatar__saved-look-btn delete" data-look-id="${look.id}" aria-label="Delete ${look.name}">×</button>
          </div>
        `;
        savedLooksList.appendChild(el);
      });

      // Load look buttons
      savedLooksList.querySelectorAll('.shimpi-floating-avatar__saved-look-btn.load').forEach(btn => {
        btn.addEventListener('click', () => {
          const lookId = btn.getAttribute('data-look-id');
          if (window.shimpiMannequin.loadLook(lookId)) {
            // Switch to clothing tab to show loaded look
            const clothingTab = document.getElementById('tab-clothing');
            if (clothingTab) clothingTab.click();
          }
        });
      });

      // Delete look buttons
      savedLooksList.querySelectorAll('.shimpi-floating-avatar__saved-look-btn.delete').forEach(btn => {
        btn.addEventListener('click', () => {
          const lookId = btn.getAttribute('data-look-id');
          if (confirm('Delete this look?')) {
            window.shimpiMannequin.deleteLook(lookId);
            renderSavedLooks();
          }
        });
      });
    }

    // Initial render of saved looks
    renderSavedLooks();

    // Update clothing option selection state when garment state changes
    window.shimpiMannequin.onGarmentChange(() => {
      if (!clothingContainer) return;
      Object.entries(garmentState).forEach(([categoryId, optionId]) => {
        const catEl = clothingContainer.querySelector(`[data-category="${categoryId}"]`);
        if (!catEl) return;
        const optionsContainer = catEl.closest('.shimpi-floating-avatar__clothing-category')?.querySelector('.shimpi-floating-avatar__clothing-options');
        if (!optionsContainer) return;
        optionsContainer.querySelectorAll('.shimpi-floating-avatar__clothing-option').forEach(btn => {
          const btnOption = btn.getAttribute('data-option');
          if ((optionId === null && btnOption === 'none') || (optionId === btnOption)) {
            btn.classList.add('is-selected');
          } else {
            btn.classList.remove('is-selected');
          }
        });
        // Show/hide color picker
        if (optionId) {
          const config = GARMENT_CONFIG[categoryId];
          const option = config.options.find(o => o.id === optionId);
          if (option) showColorPicker(categoryId, option.color);
        } else {
          const colorPicker = catEl.closest('.shimpi-floating-avatar__clothing-category')?.querySelector('.shimpi-floating-avatar__color-picker');
          if (colorPicker) colorPicker.style.display = 'none';
        }
      });
    });

    let floatingViewer = null;

    const startFloatingViewer = () => {
      if (floatingViewer) return;
      floatingViewer = new MannequinViewer(floatingContainer, {
        floating: true,
        scrollSmoothing: false
      });

      // Override updateGarments for floating summary
      const originalUpdateGarments = floatingViewer.updateGarments;
      floatingViewer.updateGarments = async () => {
        await originalUpdateGarments();
        if (floatingViewer.disposed) return;
        updateFloatingSummary();
      };
      window.shimpiMannequin.onGarmentChange(() => {
        if (!floatingViewer?.disposed) updateFloatingSummary();
      });
    };

    const updateFloatingSummary = () => {
      if (!layerListEl || !floatingViewer || floatingViewer.disposed) return;
      let count = 0;
      const activeItems = [];

      if (garmentState.shirt) { count++; activeItems.push({ id: 'shirt', name: 'Shirt', isOptional: false }); }
      if (garmentState.trousers) { count++; activeItems.push({ id: 'trousers', name: 'Trousers', isOptional: false }); }
      if (garmentState.waistcoat) { count++; activeItems.push({ id: 'waistcoat', name: 'Waistcoat', isOptional: true }); }
      if (garmentState.coat) { count++; activeItems.push({ id: 'coat', name: 'Coat', isOptional: true }); }

      if (badgeEl) badgeEl.textContent = `${count} layers active`;
      if (pillCountEl) pillCountEl.textContent = count;

      layerListEl.innerHTML = '';
      if (activeItems.length === 0) {
        layerListEl.innerHTML = '<li class="shimpi-floating-avatar__layer-item text-muted">No garments selected</li>';
        return;
      }
      activeItems.forEach(item => {
        const li = document.createElement('li');
        li.className = 'shimpi-floating-avatar__layer-item';
        if (item.isOptional) {
          li.innerHTML = `<span>${item.name}</span><button type="button" class="shimpi-floating-avatar__remove-btn" data-remove-garment="${item.id}" title="Remove ${item.name}" aria-label="Remove ${item.name}">×</button>`;
        } else {
          li.innerHTML = `<span>${item.name}</span>`;
        }
        layerListEl.appendChild(li);
      });
    };

    // Start floating viewer immediately (fixed position, always in viewport)
    startFloatingViewer();

    // Handle widget visibility changes (minimize, close, expand) to properly suspend/resume rendering
    const handleWidgetVisibilityChange = () => {
      if (!floatingViewer || !floatingViewer.initialized) return;
      const isHidden = floatingWidget.classList.contains('is-hidden') || floatingWidget.classList.contains('is-minimized');
      if (isHidden) {
        floatingViewer.suspend();
      } else {
        floatingViewer.resume();
        // Trigger resize to ensure canvas is properly sized after showing
        setTimeout(() => floatingViewer.handleResize(), 50);
      }
    };

    // Observe widget class changes for minimize/close/expand
    const widgetObserver = new MutationObserver(handleWidgetVisibilityChange);
    widgetObserver.observe(floatingWidget, { attributes: true, attributeFilter: ['class'] });

    // Intro scroll suspension logic - suspend avatar during cinematic story for performance
    // Only activate after initial load to allow mannequin to initialize first
    const storySection = document.querySelector('.cinematic-story');
    if (storySection) {
      let suspended = false;
      let suspensionActive = false;
      const checkIntroSuspension = () => {
        if (!floatingViewer || !floatingViewer.initialized) return;
        const rect = storySection.getBoundingClientRect();
        const inView = rect.bottom > 50 && rect.top < window.innerHeight;
        
        if (inView && !suspended) {
          suspended = true;
          floatingWidget.classList.add('is-hidden');
          floatingViewer.suspend();
        } else if (!inView && suspended) {
          suspended = false;
          floatingWidget.classList.remove('is-hidden');
          floatingViewer.resume();
        }
      };
      
      // Delay initial check to allow mannequin to initialize
      setTimeout(() => {
        suspensionActive = true;
        checkIntroSuspension();
        window.addEventListener('scroll', checkIntroSuspension, { passive: true });
      }, 2000);
    }

    // Expose for cleanup if needed
    window.shimpiFloatingViewer = floatingViewer;
  }
})();