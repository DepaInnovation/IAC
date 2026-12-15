/**
 * 3D Moon Controller - Three.js Renderer for Moon.glb
 * - Ultra-soft, delicate lunar rim aura that fades gradually into deep space (zero hard circles)
 * - Spacecraft landing site landmarks based on exact lunar coordinates mapped to the 3D Moon
 */
class Moon3DViewer {
  constructor(canvasId, containerId) {
    this.canvas = document.getElementById(canvasId);
    this.container = document.getElementById(containerId);
    if (!this.canvas || !this.container) return;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.moonGroup = null;
    this.moonMesh = null;
    this.clock = new THREE.Clock();

    // Interaction state
    this.isDragging = false;
    this.prevMousePos = { x: 0, y: 0 };
    this.rotationVelocity = { x: 0, y: 0.0006 };
    // Align initial angle so Apollo landing sites & maria face front just like reference
    this.currentRotation = { x: 0.04, y: 0.12 };
    this.autoRotate = true;
    this.autoRotateSpeed = 0.0005;
    this.initStartTime = performance.now();
    this.mobileSpotlightIdx = -1;
    this.mobileSpotlightNextAt = 0;

    // Parallax
    this.parallax = { x: 0, y: 0, targetX: 0, targetY: 0 };

    // Zoom Limits (Strict boundaries to prevent clipping & overflow)
    this.targetZoomZ = 3.8;
    this.minZoomZ = 3.42; // Max Zoom-In (Leaves safe margins around viewport)
    this.maxZoomZ = 4.45; // Max Zoom-Out

    // Spacecraft Landing Sites & Lunar Landmarks with exact 3D coordinates & rich info
    this.landmarks = [
      {
        name: 'Apollo 11',
        year: '1969',
        agency: 'NASA • สหรัฐฯ',
        site: 'Mare Tranquillitatis',
        desc: 'มนุษย์คนแรกที่เหยียบดวงจันทร์ โดย นีล อาร์มสตรอง และ บัซซ์ อัลดริน พร้อมคำพูดก้องโลก "ก้าวเล็กๆ ของมนุษย์คนหนึ่ง แต่เป็นก้าวกระโดดที่ยิ่งใหญ่ของมนุษยชาติ"',
        image: 'assets/images/crafts/apollo11.jpg',
        x: -0.3914, y: -0.0000, z: 0.9202
      },
      {
        name: 'Apollo 12',
        year: '1969',
        agency: 'NASA • สหรัฐฯ',
        site: 'Oceanus Procellarum',
        desc: 'ลงจอดอย่างแม่นยำสูงใกล้กับยาน Surveyor 3 พร้อมนำชิ้นส่วนกล้องของยานกลับมาตรวจสอบวิเคราะห์บนโลก',
        image: 'assets/images/crafts/apollo12.jpg',
        x: -0.9159, y: -0.0956, z: 0.3897
      },
      {
        name: 'Apollo 14',
        year: '1971',
        agency: 'NASA • สหรัฐฯ',
        site: 'Fra Mauro Highlands',
        desc: 'นำโดย อลัน เชปพาร์ด ทำการทดลองทางวิทยาศาสตร์และเป็นคนแรกที่ตีกอล์ฟบนดวงจันทร์ เก็บตัวอย่างหินกลับมา 42 กก.',
        image: 'assets/images/crafts/apollo14.jpg',
        x: -0.8738, y: -0.0935, z: 0.4772
      },
      {
        name: 'Apollo 15',
        year: '1971',
        agency: 'NASA • สหรัฐฯ',
        site: 'Hadley-Apennine',
        desc: 'ภารกิจแรกที่นำรถสำรวจดวงจันทร์ (Lunar Roving Vehicle) มาขับสำรวจร่องลึกแฮดลีย์และเทือกเขาสูงตระหง่าน',
        image: 'assets/images/crafts/apollo15.jpg',
        x: -0.5954, y: 0.5394, z: 0.5954
      },
      {
        name: 'Apollo 16',
        year: '1972',
        agency: 'NASA • สหรัฐฯ',
        site: 'Descartes Highlands',
        desc: 'การลงจอดบนที่ราบสูงดวงจันทร์ครั้งแรก เพื่อศึกษาและเก็บตัวอย่างหินภูเขาไฟโบราณในยุคกำเนิดดวงจันทร์',
        image: 'assets/images/crafts/apollo16.jpg',
        x: -0.4715, y: -0.1855, z: 0.8621
      },
      {
        name: 'Apollo 17',
        year: '1972',
        agency: 'NASA • สหรัฐฯ',
        site: 'Taurus-Littrow',
        desc: 'ภารกิจอะพอลโลที่มีมนุษย์เดินทางครั้งสุดท้าย โดยมี แฮร์ริสัน ชมิตต์ นักธรณีวิทยาคนแรกที่ได้เดินสำรวจดวงจันทร์',
        image: 'assets/images/crafts/apollo17.jpg',
        x: -0.2752, y: 0.4624, z: 0.8429
      },
      {
        name: 'Luna 9',
        year: '1966',
        agency: 'สหภาพโซเวียต (USSR)',
        site: 'Oceanus Procellarum',
        desc: 'ยานลำแรกในประวัติศาสตร์มนุษยชาติที่ลงจอดบนดวงจันทร์อย่างนุ่มนวล (Soft Landing) และส่งภาพพาโนรามาผิวดวงจันทร์กลับมา',
        image: 'assets/images/crafts/luna9.jpg',
        x: -0.9360, y: 0.1942, z: -0.2936
      },
      {
        name: 'Luna 2',
        year: '1959',
        agency: 'สหภาพโซเวียต (USSR)',
        site: 'Palus Putredinis',
        desc: 'สิ่งประดิษฐ์ชิ้นแรกของมนุษยชาติที่เดินทางไปสัมผัสพื้นผิวดวงจันทร์ เปิดศักราชแห่งการสำรวจอวกาศ',
        image: 'assets/images/crafts/luna2.jpg',
        x: -0.5776, y: 0.5769, z: 0.5776
      },
      {
        name: 'Surveyor 1',
        year: '1966',
        agency: 'NASA • สหรัฐฯ',
        site: 'Flamsteed Crater',
        desc: 'ยานลำแรกของสหรัฐฯ ที่ลงจอดอย่างนุ่มนวลสำเร็จ ส่งภาพถ่ายความละเอียดสูงกว่า 11,000 ภาพกลับมายังโลก',
        image: 'assets/images/crafts/surveyor1.jpg',
        x: -0.9948, y: -0.1014, z: -0.0000
      },
      {
        name: "Chang'e 5",
        year: '2020',
        agency: 'CNSA • จีน',
        site: 'Mons Rümker',
        desc: 'ภารกิจเก็บตัวอย่างหินและดินดวงจันทร์กลับมายังโลกสำเร็จเป็นครั้งแรกในรอบ 44 ปี โดยนำตัวอย่างกลับมา 1,731 กรัม',
        image: 'assets/images/crafts/change5.png',
        x: -0.7047, y: 0.7038, z: -0.0899
      },
      {
        name: 'Copernicus',
        year: 'Crater (~800M yrs)',
        agency: 'หลุมอุกกาบาตเด่น',
        site: 'Oceanus Procellarum',
        desc: 'หลุมอุกกาบาตขนาดใหญ่ กว้าง 93 กม. ลึก 3.8 กม. มียอดเขาตรงกลางและแนวรังสีแผ่กระจายออกมารอบทิศทาง',
        image: 'assets/images/crafts/copernicus.jpg',
        x: -0.8820, y: 0.2814, z: 0.3780
      },
      {
        name: 'Tycho',
        year: 'Crater (~108M yrs)',
        agency: 'หลุมอุกกาบาตเด่น',
        site: 'Southern Highlands',
        desc: 'หลุมอุกกาบาตอายุน้อยที่มีแนวรัศมีสว่างแผ่กระจายไกลกว่า 1,500 กม. มองเห็นได้ชัดเจนจากโลกด้วยกล้องส่องทางไกล',
        image: 'assets/images/crafts/tycho.jpg',
        x: -0.6190, y: -0.6182, z: 0.4845
      },
      {
        name: 'Theophilus',
        year: 'Crater (Eratosthenian)',
        agency: 'หลุมอุกกาบาตเด่น',
        site: 'Sinus Asperitatis',
        desc: 'หลุมอุกกาบาตลึก 4.4 กม. กว้าง 100 กม. มียอดเขากลางหลุมสูงตระหง่าน 1,400 เมตร เป็นจุดสังเกตยอดนิยม',
        image: 'assets/images/crafts/theophilus.jpg',
        x: -0.3780, y: -0.2814, z: 0.8820
      }
    ];
    this.markerElements = [];

    this.init();
  }

  init() {
    this.setupScene();
    this.setupLights();
    this.setupSoftAura();
    this.setupEvents();
    this.loadMoonModel();
    this.setupLandmarksUI();
    this.animate();
  }

  setupScene() {
    const width = this.container.clientWidth || window.innerWidth * 0.55;
    const height = this.container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 1000);
    this.camera.position.set(0, 0, 3.8);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.outputEncoding = THREE.sRGBEncoding;

    this.moonGroup = new THREE.Group();
    this.scene.add(this.moonGroup);
  }

  getLunarPhaseInfo(date = new Date()) {
    const synodicMonth = 29.53058867;
    const knownNewMoon = Date.UTC(2000, 0, 6, 18, 14, 0);
    const daysSince = (date.getTime() - knownNewMoon) / 86400000;
    const ageDays = ((daysSince % synodicMonth) + synodicMonth) % synodicMonth;
    const phase = ageDays / synodicMonth;
    const illumination = Math.round(((1 - Math.cos(phase * Math.PI * 2)) / 2) * 100);

    let nameTh = 'ข้างแรมแก่ (Waning Crescent)';
    if (phase < 0.03 || phase >= 0.97) nameTh = 'จันทร์ดับ (New Moon)';
    else if (phase < 0.22) nameTh = 'ข้างขึ้นอ่อน (Waxing Crescent)';
    else if (phase < 0.28) nameTh = 'ข้างขึ้น 8 ค่ำ (First Quarter)';
    else if (phase < 0.47) nameTh = 'ข้างขึ้นแก่ (Waxing Gibbous)';
    else if (phase < 0.53) nameTh = 'จันทร์เพ็ญ (Full Moon)';
    else if (phase < 0.72) nameTh = 'ข้างแรมอ่อน (Waning Gibbous)';
    else if (phase < 0.78) nameTh = 'ข้างแรม 8 ค่ำ (Last Quarter)';

    return { phase, ageDays, illumination, nameTh };
  }

  setupLights() {
    this.lunarPhaseInfo = this.getLunarPhaseInfo();
    const theta = this.lunarPhaseInfo.phase * Math.PI * 2;

    this.normalLightTarget = {
      sunPos: { x: 4, y: 2.2, z: 3.5 },
      sunIntensity: 2.3,
      ambientIntensity: 0.45,
      rimIntensity: 1.2,
      fillIntensity: 0.3
    };

    this.realLightTarget = {
      sunPos: {
        x: Math.sin(theta) * 5.2,
        y: 0.55,
        z: -Math.cos(theta) * 5.2
      },
      sunIntensity: 2.6,
      ambientIntensity: 0.08,
      rimIntensity: 0.14,
      fillIntensity: 0.04
    };

    this.targetLighting = this.realLightTarget;

    this.ambientLight = new THREE.AmbientLight(0xffffff, this.realLightTarget.ambientIntensity);
    this.scene.add(this.ambientLight);

    // Primary direct sunlight (starts at real lunar phase for today)
    this.sunLight = new THREE.DirectionalLight(0xfffdfa, this.realLightTarget.sunIntensity);
    this.sunLight.position.set(
      this.realLightTarget.sunPos.x,
      this.realLightTarget.sunPos.y,
      this.realLightTarget.sunPos.z
    );
    this.scene.add(this.sunLight);

    // Subtle edge rim light
    this.rimLight = new THREE.DirectionalLight(0xf2f7ff, this.realLightTarget.rimIntensity);
    this.rimLight.position.set(-3.5, -1.2, -2.2);
    this.scene.add(this.rimLight);

    // Soft front fill
    this.fillLight = new THREE.DirectionalLight(0xeef4ff, this.realLightTarget.fillIntensity);
    this.fillLight.position.set(0, 0, 4);
    this.scene.add(this.fillLight);
  }

  setFocusLighting(isFocus) {
    if (!this.normalLightTarget || !this.realLightTarget) return;
    if (!isFocus) {
      this.lunarPhaseInfo = this.getLunarPhaseInfo();
      const theta = this.lunarPhaseInfo.phase * Math.PI * 2;
      this.realLightTarget.sunPos.x = Math.sin(theta) * 5.2;
      this.realLightTarget.sunPos.z = -Math.cos(theta) * 5.2;
    }
    this.targetLighting = isFocus ? this.normalLightTarget : this.realLightTarget;
  }

  /**
   * Ultra-soft, delicate lunar aura that hugs the limb of the moon
   * and fades smoothly into deep space without ANY circular hard edges or dark bands.
   */
  setupSoftAura() {
    // 1. Inner Limb Glow (right along the contour of the moon)
    const innerRimGeo = new THREE.SphereGeometry(1.012, 64, 64);
    const innerRimMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vec3 viewDir = normalize(vViewPosition);
          float dotNV = max(0.0, dot(vNormal, viewDir));
          // Gentle rim falloff
          float rim = 1.0 - dotNV;
          float intensity = pow(rim, 3.4) * 0.32;
          gl_FragColor = vec4(0.94, 0.96, 1.0, 1.0) * intensity;
        }
      `,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false
    });
    const innerRimMesh = new THREE.Mesh(innerRimGeo, innerRimMat);
    this.moonGroup.add(innerRimMesh);

    // 2. Delicate Outer Scatter Haze (extends softly just 4% beyond radius and fades into pure black)
    const outerHazeGeo = new THREE.SphereGeometry(1.045, 64, 64);
    const outerHazeMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          vViewPosition = -mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        varying vec3 vViewPosition;
        void main() {
          vec3 viewDir = normalize(vViewPosition);
          float dotNV = dot(vNormal, viewDir);
          // Very gentle exponential fade into space
          float intensity = pow(max(0.0, 0.72 - dotNV), 3.0) * 0.22;
          gl_FragColor = vec4(0.92, 0.95, 1.0, 1.0) * intensity;
        }
      `,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false
    });
    const outerHazeMesh = new THREE.Mesh(outerHazeGeo, outerHazeMat);
    this.moonGroup.add(outerHazeMesh);
  }

  loadMoonModel() {
    const loader = new THREE.GLTFLoader();

    const onModelLoaded = (gltf) => {
      const model = gltf.scene;

      const box = new THREE.Box3().setFromObject(model);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());

      const maxDim = Math.max(size.x, size.y, size.z);
      const scale = 2.0 / maxDim; // Normalize radius to ~1.0

      model.position.sub(center.multiplyScalar(scale));
      model.scale.multiplyScalar(scale);

      model.traverse((child) => {
        if (child.isMesh) {
          this.moonMesh = child;
          if (child.material) {
            child.material.roughness = 0.92;
            child.material.metalness = 0.0;
            if (child.material.map) {
              child.material.map.encoding = THREE.sRGBEncoding;
              child.material.map.anisotropy = 8;
            }
          }
        }
      });

      this.moonGroup.add(model);
      this.hideLoadingScreen();
    };

    const parseFromBase64 = () => {
      if (window.MOON_GLB_BASE64) {
        try {
          const binaryString = atob(window.MOON_GLB_BASE64);
          const bytes = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }
          loader.parse(bytes.buffer, '', onModelLoaded, () => this.createProceduralMoon());
          return true;
        } catch (e) {
          console.warn('Base64 decode failed:', e);
        }
      }
      return false;
    };

    if (window.location.protocol === 'file:' || !window.location.protocol) {
      if (parseFromBase64()) return;
    }

    const paths = ['/assets/models/moon.glb', 'assets/models/moon.glb'];
    let currentPathIndex = 0;

    const tryNext = () => {
      if (currentPathIndex >= paths.length) {
        if (!parseFromBase64()) this.createProceduralMoon();
        return;
      }
      const url = paths[currentPathIndex++];
      loader.load(url, onModelLoaded, undefined, () => tryNext());
    };

    tryNext();
  }

  createProceduralMoon() {
    const geometry = new THREE.SphereGeometry(1.0, 64, 64);
    const textureLoader = new THREE.TextureLoader();
    const texture = textureLoader.load('assets/models/moon-texture.jpg');
    texture.encoding = THREE.sRGBEncoding;

    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.9,
      metalness: 0.0
    });

    const mesh = new THREE.Mesh(geometry, material);
    this.moonGroup.add(mesh);
    this.moonMesh = mesh;

    this.hideLoadingScreen();
  }

  hideLoadingScreen() {
    const loaderEl = document.getElementById('loading-screen');
    if (!loaderEl) return;
    const elapsed = performance.now() - (this.initStartTime || 0);
    const waitMs = Math.max(0, 3850 - elapsed);
    setTimeout(() => {
      loaderEl.classList.add('hidden');
    }, waitMs);
  }

  /**
   * Spacecraft Landing Site Landmarks UI
   */
  setupLandmarksUI() {
    const overlay = document.getElementById('moon-markers-overlay');
    if (!overlay) return;
    overlay.innerHTML = '';
    this.markerElements = [];

    this.landmarks.forEach((lm) => {
      const el = document.createElement('div');
      el.className = 'moon-marker';
      el.innerHTML = `
        <span class="marker-pin"></span>
        <span class="marker-label">${lm.name}</span>
        <div class="marker-tooltip-card">
          <div class="card-img-wrap">
            <img src="${lm.image}" alt="${lm.name}" class="card-img" loading="lazy" />
            <span class="card-badge">${lm.year}</span>
          </div>
          <div class="card-body">
            <div class="card-title-row">
              <h4 class="card-title">${lm.name}</h4>
              <span class="card-agency">${lm.agency}</span>
            </div>
            <div class="card-site">
              <svg class="site-icon" viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                <circle cx="12" cy="10" r="3"></circle>
              </svg>
              <span>${lm.site}</span>
            </div>
            <p class="card-desc">${lm.desc}</p>
          </div>
        </div>
      `;
      overlay.appendChild(el);

      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const wasPinned = el.classList.contains('is-pinned');
        this.markerElements.forEach(m => m.element.classList.remove('is-pinned'));
        if (!wasPinned) {
          el.classList.add('is-pinned');
        }
      });

      // Scale position slightly above surface (1.008)
      const radius = 1.008;
      const localPos = new THREE.Vector3(
        lm.x * radius,
        lm.y * radius,
        lm.z * radius
      );

      this.markerElements.push({
        element: el,
        position: localPos,
        data: lm
      });
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest || !e.target.closest('.moon-marker')) {
        this.markerElements.forEach(m => m.element.classList.remove('is-pinned'));
      }
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.markerElements.forEach(m => m.element.classList.remove('is-pinned'));
      }
    });
  }

  updateLandmarks() {
    if (!this.moonGroup || this.markerElements.length === 0) return;

    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    const worldPos = new THREE.Vector3();
    const worldNormal = new THREE.Vector3();
    const viewDir = new THREE.Vector3();

    const isMobileView = window.innerWidth <= 768;

    this.markerElements.forEach((m) => {
      if (isMobileView) {
        m.element.classList.remove('visible');
        m.element.style.opacity = '0';
        return;
      }

      worldPos.copy(m.position);
      this.moonGroup.localToWorld(worldPos);

      worldNormal.copy(worldPos).sub(this.moonGroup.position).normalize();
      viewDir.copy(this.camera.position).sub(worldPos).normalize();
      const dot = worldNormal.dot(viewDir);

      // On PC, show all front-facing landmarks cleanly
      if (dot > 0.05) {
        const screenPos = worldPos.clone().project(this.camera);
        const x = (screenPos.x * 0.5 + 0.5) * width;
        const y = (-(screenPos.y * 0.5) + 0.5) * height;

        m.element.style.left = `${x}px`;
        m.element.style.top = `${y}px`;

        // Smart edge flipping so hover card is never cut off by viewport
        if (y < 230) {
          m.element.classList.add('flip-down');
        } else {
          m.element.classList.remove('flip-down');
        }

        if (x < 150) {
          m.element.classList.add('align-left');
          m.element.classList.remove('align-right');
        } else if (x > width - 150) {
          m.element.classList.add('align-right');
          m.element.classList.remove('align-left');
        } else {
          m.element.classList.remove('align-left');
          m.element.classList.remove('align-right');
        }

        const opacity = Math.min(1, (dot - 0.05) * 4.0);
        m.element.style.opacity = opacity.toFixed(2);
        m.element.classList.add('visible');
      } else {
        m.element.classList.remove('visible');
        m.element.style.opacity = '0';
      }
    });
  }

  setupEvents() {
    window.addEventListener('resize', () => this.onResize());

    const onPointerDown = (e) => {
      if (window.innerWidth <= 768 && e.touches) return;
      if (e.target && e.target.closest && (e.target.closest('.moon-marker') || e.target.closest('.moon-footer-label'))) return;
      this.isDragging = true;
      this.autoRotate = false;
      const clientX = e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
      const clientY = e.clientY !== undefined ? e.clientY : (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
      this.prevMousePos = { x: clientX, y: clientY };
      this.rotationVelocity = { x: 0, y: 0 };
    };

    const onPointerMove = (e) => {
      if (window.innerWidth <= 768 && e.touches) return;
      if (e.touches && e.touches.length > 1) return;
      const clientX = e.clientX !== undefined ? e.clientX : (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
      const clientY = e.clientY !== undefined ? e.clientY : (e.touches && e.touches[0] ? e.touches[0].clientY : 0);

      if (!e.touches) {
        this.parallax.targetX = (clientX - window.innerWidth / 2) * 0.00012;
        this.parallax.targetY = (clientY - window.innerHeight / 2) * 0.00012;
      }

      if (!this.isDragging) return;
      if (e.touches && e.cancelable) e.preventDefault();

      const deltaX = clientX - this.prevMousePos.x;
      const deltaY = clientY - this.prevMousePos.y;

      const rotSpeed = 0.0055;
      this.rotationVelocity = {
        x: deltaY * rotSpeed,
        y: deltaX * rotSpeed
      };

      this.currentRotation.x += this.rotationVelocity.x;
      this.currentRotation.y += this.rotationVelocity.y;

      // Clamp vertical pitch
      this.currentRotation.x = Math.max(-Math.PI * 0.45, Math.min(Math.PI * 0.45, this.currentRotation.x));

      this.prevMousePos = { x: clientX, y: clientY };
    };

    const onPointerUp = () => {
      if (this.isDragging) {
        this.isDragging = false;
        clearTimeout(this.idleTimeout);
        this.idleTimeout = setTimeout(() => {
          this.autoRotate = true;
        }, 4000);
      }
    };

    // Listen on canvas only (prevents duplicate touchstart + lets page scroll outside Moon)
    if (this.canvas) {
      this.canvas.addEventListener('mousedown', onPointerDown);
      this.canvas.addEventListener('touchstart', onPointerDown, { passive: true });
    }

    window.addEventListener('mousemove', onPointerMove);
    window.addEventListener('mouseup', onPointerUp);
    window.addEventListener('touchmove', onPointerMove, { passive: false });
    window.addEventListener('touchend', onPointerUp);
    window.addEventListener('touchcancel', onPointerUp);

    const onWheel = (e) => {
      // Allow normal wheel/two-finger scroll to scroll the webpage;
      // zoom the 3D Moon on trackpad pinch (ctrlKey) or Ctrl/Cmd + wheel.
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const zoomDelta = e.deltaY * 0.0025;
      this.zoomBy(zoomDelta);
    };

    if (this.container) this.container.addEventListener('wheel', onWheel, { passive: false });

    const zoomInBtn = document.getElementById('moon-zoom-in-btn');
    if (zoomInBtn) {
      zoomInBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.zoomBy(-0.22);
      });
    }

    const zoomOutBtn = document.getElementById('moon-zoom-out-btn');
    if (zoomOutBtn) {
      zoomOutBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.zoomBy(0.22);
      });
    }
  }

  zoomBy(delta) {
    this.targetZoomZ = Math.max(this.minZoomZ, Math.min(this.maxZoomZ, this.targetZoomZ + delta));
  }

  onResize() {
    if (!this.container || !this.renderer || !this.camera) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    // Smooth bounded zoom transition
    if (this.camera) {
      this.camera.position.z += (this.targetZoomZ - this.camera.position.z) * 0.12;
    }

    // Smooth lighting transition between real lunar phase (Hero) and normal bright lighting (Focus Mode)
    if (this.targetLighting && this.sunLight) {
      const t = this.targetLighting;
      const lerp = 0.08;
      this.sunLight.position.x += (t.sunPos.x - this.sunLight.position.x) * lerp;
      this.sunLight.position.y += (t.sunPos.y - this.sunLight.position.y) * lerp;
      this.sunLight.position.z += (t.sunPos.z - this.sunLight.position.z) * lerp;
      this.sunLight.intensity += (t.sunIntensity - this.sunLight.intensity) * lerp;
      if (this.ambientLight) this.ambientLight.intensity += (t.ambientIntensity - this.ambientLight.intensity) * lerp;
      if (this.rimLight) this.rimLight.intensity += (t.rimIntensity - this.rimLight.intensity) * lerp;
      if (this.fillLight) this.fillLight.intensity += (t.fillIntensity - this.fillLight.intensity) * lerp;
    }

    if (this.autoRotate) {
      const spin = window.innerWidth <= 768 ? 0.0018 : this.autoRotateSpeed;
      this.currentRotation.y += spin;
    } else if (!this.isDragging) {
      this.rotationVelocity.x *= 0.94;
      this.rotationVelocity.y *= 0.94;
      this.currentRotation.x += this.rotationVelocity.x;
      this.currentRotation.y += this.rotationVelocity.y;
    }

    this.parallax.x += (this.parallax.targetX - this.parallax.x) * 0.05;
    this.parallax.y += (this.parallax.targetY - this.parallax.y) * 0.05;

    if (this.moonGroup) {
      this.moonGroup.rotation.x = this.currentRotation.x + this.parallax.y;
      this.moonGroup.rotation.y = this.currentRotation.y + this.parallax.x;
    }

    this.updateLandmarks();
    this.renderer.render(this.scene, this.camera);
  }
}

window.Moon3DViewer = Moon3DViewer;
