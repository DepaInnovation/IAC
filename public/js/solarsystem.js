/**
 * Scientific 3D Solar System Simulator
 * Powered by Three.js & NASA / Solar System Scope 2K Textures.
 *
 * Features:
 * - Real authentic NASA planetary photographic textures (No procedural canvas distortions)
 * - Blazing Sun with corona radiance & central point illumination
 * - True concentric astronomical orbit paths (flat on ecliptic X-Z plane)
 * - High-precision OrbitControls with touch/drag camera angle rotation & zoom
 * - Generous invisible 3D hitboxes for instant responsive clicking on any planet
 * - Jitter-free 3D pinned planet labels (stable left/top positioning)
 * - Visual Scale vs Real Scale switcher (1:1 astronomical proportions)
 * - Sim-Dock toolbar with Play/Pause, Speed (0.1x - 50x), Real-Time mode, Toggles
 * - Liquid Glass bilingual HUD card (EN, TH, AR)
 * - STRICTLY ZERO EMOJIS (SVG icons only)
 */

class SolarSystem3D {
  constructor(canvasId, containerId) {
    this.canvas = document.getElementById(canvasId);
    this.container = document.getElementById(containerId);
    if (!this.canvas || !this.container) return;

    // Simulation states
    this.isPlaying = true;
    this.speedMultiplier = 1.0;
    this.isRealtime = false;
    this.scaleMode = 'visual'; // 'visual' | 'real'
    this.showOrbits = true;
    this.showLabels = true;
    this.showAsteroids = true;
    this.activePlanet = null; // null = overview
    this.cameraTransition = null;

    // Time tracking: Start at current real date
    this.simDate = new Date();
    this.lastFrameTime = performance.now();

    // Texture Loader
    this.textureLoader = new THREE.TextureLoader();

    // Celestial Bodies Data (NASA/JPL physical stats + Arabic astronomical nomenclature)
    this.celestialData = [
      {
        id: 'sun',
        name: 'The Sun',
        nameTh: 'ดวงอาทิตย์',
        nameAr: 'الشمس',
        type: 'Yellow Dwarf Star (G2V)',
        typeTh: 'ดาวฤกษ์ชนิดดาวยักษ์เหลือง',
        visualRadius: 5.5,
        realRadius: 3.2,
        visualDist: 0,
        realDist: 0,
        speed: 0,
        rotSpeed: 0.002,
        color: '#ffb703',
        texture: 'assets/images/planets/2k_sun.jpg',
        emissive: true,
        stats: {
          distKm: '0 km (ศูนย์กลางระบบสุริยะ)',
          orbitPeriod: '230 ล้านปี (รอบกาแล็กซี)',
          rotPeriod: '25 - 35 วัน',
          radiusKm: '696,340 km (109 เท่าของโลก)',
          temp: '5,500°C (แกนกลาง 15,000,000°C)',
          moons: '8 ดาวเคราะห์บริวาร + ดาวเคราะห์แคระ'
        },
        fact: 'ศูนย์กลางมวล 99.86% ของระบบสุริยะ แหล่งกำเนิดแสงสว่างและแรงโน้มถ่วงที่ตรึงดาวเคราะห์ทุกดวง ในอัลกุรอานเปรียบประดุจดวงประทีปอันเจิดจ้า (ซิรอจญ์) ที่หมุนรอบตนเองและโคจรไปตามวิถีที่กำหนด'
      },
      {
        id: 'mercury',
        name: 'Mercury',
        nameTh: 'ดาวพุธ',
        nameAr: 'عطارد',
        type: 'Terrestrial Planet',
        typeTh: 'ดาวเคราะห์หิน',
        visualRadius: 0.85,
        realRadius: 0.35,
        visualDist: 10.5,
        realDist: 15.0,
        speed: 4.15,
        rotSpeed: 0.004,
        color: '#a0a0a0',
        texture: 'assets/images/planets/2k_mercury.jpg',
        stats: {
          distKm: '57.9 ล้าน km (0.387 AU)',
          orbitPeriod: '87.97 วัน',
          rotPeriod: '58.6 วัน',
          radiusKm: '2,439.7 km',
          temp: '-180°C ถึง 430°C',
          moons: '0 ดวง'
        },
        fact: 'ดาวเคราะห์ที่เล็กที่สุดและอยู่ใกล้ดวงอาทิตย์ที่สุด ไม่มีชั้นบรรยากาศคอยรักษาอุณหภูมิ ทำให้กลางวันร้อนจัดและกลางคืนหนาวจัดสุดขั้ว'
      },
      {
        id: 'venus',
        name: 'Venus',
        nameTh: 'ดาวศุกร์',
        nameAr: 'الزهرة',
        type: 'Terrestrial Planet',
        typeTh: 'ดาวเคราะห์หิน',
        visualRadius: 1.3,
        realRadius: 0.45,
        visualDist: 16.5,
        realDist: 28.0,
        speed: 1.62,
        rotSpeed: -0.002, // Retrograde
        color: '#e2ba7a',
        texture: 'assets/images/planets/2k_venus_surface.jpg',
        stats: {
          distKm: '108.2 ล้าน km (0.723 AU)',
          orbitPeriod: '224.7 วัน',
          rotPeriod: '243 วัน (หมุนย้อนทิศ)',
          radiusKm: '6,051.8 km',
          temp: '465°C (ร้อนที่สุดในระบบสุริยะ)',
          moons: '0 ดวง'
        },
        fact: 'ฝาแฝดของโลกที่มีเรือนกระจกขั้นรุนแรง ปกคลุมด้วยเมฆกรดกำมะถันหนาทึบ หมุนรอบตัวเองตามเข็มนาฬิกา (ตรงข้ามกับดาวเคราะห์เกือบทุกดวง)'
      },
      {
        id: 'earth',
        name: 'Earth',
        nameTh: 'โลก',
        nameAr: 'الأرض',
        type: 'Terrestrial Planet',
        typeTh: 'ดาวเคราะห์หินมีชีวิต',
        visualRadius: 1.4,
        realRadius: 0.48,
        visualDist: 23.5,
        realDist: 38.0,
        speed: 1.0,
        rotSpeed: 0.015,
        color: '#38bdf8',
        texture: 'assets/images/planets/2k_earth_daymap.jpg',
        hasMoon: true,
        stats: {
          distKm: '149.6 ล้าน km (1.00 AU)',
          orbitPeriod: '365.25 วัน',
          rotPeriod: '23.93 ชั่วโมง',
          radiusKm: '6,371 km',
          temp: '15°C (เฉลี่ย)',
          moons: '1 ดวง (ดวงจันทร์ / อัล-เกาะมัร)'
        },
        fact: 'ดาวเคราะห์ดวงเดียวในจักรวาลที่ยืนยันว่ามีสิ่งมีชีวิต มีน้ำในสถานะของเหลวปกคลุม 71% และมีชั้นบรรยากาศที่ช่วยปกป้องชีวิต'
      },
      {
        id: 'mars',
        name: 'Mars',
        nameTh: 'ดาวอังคาร',
        nameAr: 'المريخ',
        type: 'Terrestrial Planet',
        typeTh: 'ดาวเคราะห์หินสีแดง',
        visualRadius: 0.95,
        realRadius: 0.38,
        visualDist: 31.0,
        realDist: 58.0,
        speed: 0.53,
        rotSpeed: 0.014,
        color: '#c44d2b',
        texture: 'assets/images/planets/2k_mars.jpg',
        stats: {
          distKm: '227.9 ล้าน km (1.524 AU)',
          orbitPeriod: '687 วัน (1.88 ปีโลก)',
          rotPeriod: '24.6 ชั่วโมง',
          radiusKm: '3,389.5 km',
          temp: '-63°C (เฉลี่ย)',
          moons: '2 ดวง (Phobos & Deimos)'
        },
        fact: 'ดาวเคราะห์สีแดงจากสนิมเหล็ก (Iron Oxide) บนพื้นผิว เป็นที่ตั้งของภูเขาไฟโอลิมปัส (Olympus Mons) ภูเขาไฟที่สูงที่สุดในระบบสุริยะ'
      },
      {
        id: 'jupiter',
        name: 'Jupiter',
        nameTh: 'ดาวพฤหัสบดี',
        nameAr: 'المشتري',
        type: 'Gas Giant',
        typeTh: 'ดาวเคราะห์ก๊าซยักษ์',
        visualRadius: 3.2,
        realRadius: 1.4,
        visualDist: 54.0,
        realDist: 130.0,
        speed: 0.084,
        rotSpeed: 0.035,
        color: '#c99052',
        texture: 'assets/images/planets/2k_jupiter.jpg',
        stats: {
          distKm: '778.5 ล้าน km (5.204 AU)',
          orbitPeriod: '11.86 ปีโลก',
          rotPeriod: '9.93 ชั่วโมง (หมุนเร็วที่สุด)',
          radiusKm: '69,911 km (11 เท่าของโลก)',
          temp: '-110°C',
          moons: '95 ดวง (รวม 4 ดวงจันทร์กาลิเลียน)'
        },
        fact: 'พี่เบิ้มแห่งระบบสุริยะ มีมวลมากกว่าดาวเคราะห์อื่นรวมกัน 2.5 เท่า มีพายุจุดแดงใหญ่ (Great Red Spot) ที่พัดกระหน่ำมาหลายร้อยปี'
      },
      {
        id: 'saturn',
        name: 'Saturn',
        nameTh: 'ดาวเสาร์',
        nameAr: 'زحل',
        type: 'Gas Giant',
        typeTh: 'ดาวเคราะห์ก๊าซมีวงแหวน',
        visualRadius: 2.6,
        realRadius: 1.15,
        visualDist: 72.0,
        realDist: 195.0,
        speed: 0.034,
        rotSpeed: 0.03,
        color: '#e4c382',
        texture: 'assets/images/planets/2k_saturn.jpg',
        hasRings: true,
        stats: {
          distKm: '1,434 ล้าน km (9.582 AU)',
          orbitPeriod: '29.45 ปีโลก',
          rotPeriod: '10.7 ชั่วโมง',
          radiusKm: '58,232 km',
          temp: '-140°C',
          moons: '146 ดวง (มากที่สุดในระบบสุริยะ)'
        },
        fact: 'อัญมณีแห่งระบบสุริยะด้วยระบบวงแหวนน้ำแข็งและเศษหินที่กว้างหลายแสนกิโลเมตรแต่หนาเพียงไม่กี่สิบเมตร และเป็นดาวเคราะห์ที่เบาจนลอยน้ำได้'
      },
      {
        id: 'uranus',
        name: 'Uranus',
        nameTh: 'ดาวยูเรนัส',
        nameAr: 'أورانوس',
        type: 'Ice Giant',
        typeTh: 'ดาวยักษ์น้ำแข็ง',
        visualRadius: 1.8,
        realRadius: 0.75,
        visualDist: 88.0,
        realDist: 275.0,
        speed: 0.012,
        rotSpeed: -0.02,
        color: '#65b2c6',
        texture: 'assets/images/planets/2k_uranus.jpg',
        stats: {
          distKm: '2,871 ล้าน km (19.2 AU)',
          orbitPeriod: '84.0 ปีโลก',
          rotPeriod: '17.2 ชั่วโมง (กลิ้งรอบดวงอาทิตย์)',
          radiusKm: '25,362 km',
          temp: '-195°C (หนาวที่สุด)',
          moons: '28 ดวง'
        },
        fact: 'ดาวยักษ์น้ำแข็งสีฟ้าอมเขียวที่แกนหมุนเอียงถึง 98 องศา ราวกับกำลังกลิ้งไปตามระนาบวงโคจรรอบดวงอาทิตย์'
      },
      {
        id: 'neptune',
        name: 'Neptune',
        nameTh: 'ดาวเนปจูน',
        nameAr: 'نبتون',
        type: 'Ice Giant',
        typeTh: 'ดาวยักษ์น้ำแข็งสีคราม',
        visualRadius: 1.7,
        realRadius: 0.72,
        visualDist: 102.0,
        realDist: 355.0,
        speed: 0.006,
        rotSpeed: 0.022,
        color: '#2e5ec4',
        texture: 'assets/images/planets/2k_neptune.jpg',
        stats: {
          distKm: '4,495 ล้าน km (30.05 AU)',
          orbitPeriod: '164.8 ปีโลก',
          rotPeriod: '16.1 ชั่วโมง',
          radiusKm: '24,622 km',
          temp: '-200°C',
          moons: '16 ดวง (รวม Triton)'
        },
        fact: 'ดาวเคราะห์ดวงนอกสุดของระบบสุริยะ สีครามเข้มจากก๊าซมีเทน มีกระแสลมพายุที่เร็วที่สุดในระบบสุริยะ สูงกว่า 2,100 กิโลเมตรต่อชั่วโมง'
      },
      {
        id: 'pluto',
        name: 'Pluto',
        nameTh: 'ดาวพลูโต',
        nameAr: 'بلوتو',
        type: 'Dwarf Planet',
        typeTh: 'ดาวเคราะห์แคระแถบไคเปอร์',
        visualRadius: 0.7,
        realRadius: 0.25,
        visualDist: 116.0,
        realDist: 435.0,
        speed: 0.004,
        rotSpeed: -0.003,
        color: '#bfa58a',
        texture: 'assets/images/planets/2k_pluto.jpg',
        stats: {
          distKm: '5,906 ล้าน km (39.5 AU)',
          orbitPeriod: '248.0 ปีโลก',
          rotPeriod: '6.39 วัน',
          radiusKm: '1,188.3 km (เล็กกว่าดวงจันทร์โลก)',
          temp: '-230°C',
          moons: '5 ดวง (Charon, Nix, Hydra...)'
        },
        fact: 'ดาวเคราะห์แคระชื่อดังในแถบไคเปอร์ (Kuiper Belt) ที่เคยถูกจัดเป็นดาวเคราะห์ลำดับที่ 9 จนถึงปี 2006 ก่อนถูกจัดหมวดหมู่ใหม่เป็นดาวเคราะห์แคระ'
      }
    ];

    this.planets = [];
    this.orbitLines = [];
    this.labels = [];

    this.init();
  }

  init() {
    // 1. Scene setup
    this.scene = new THREE.Scene();

    // 2. Camera setup
    const isPortraitView = window.innerWidth <= 768 || (window.innerWidth <= 1366 && window.innerHeight > window.innerWidth);
    const aspect = this.canvas.clientWidth / this.canvas.clientHeight || 16 / 9;
    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 4000);
    if (isPortraitView) {
      // High wide overview so all planets (Sun..Neptune/Pluto) fit inside narrow/portrait screens
      this.camera.position.set(0, 270, 300);
    } else {
      this.camera.position.set(0, 95, 175);
    }

    // 3. Renderer setup
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(this.canvas.clientWidth, this.canvas.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;

    // 4. OrbitControls setup
    if (window.THREE && window.THREE.OrbitControls) {
      this.controls = new THREE.OrbitControls(this.camera, this.canvas);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.06;
      this.controls.enableRotate = true;
      this.controls.enableZoom = true;
      this.controls.enablePan = true;
      this.controls.maxDistance = 2500;
      this.controls.minDistance = 2;
      this.controls.target.set(0, 0, 0);
      if (window.innerWidth <= 768) {
        this.controls.enabled = false;
      }

      // Cancel camera lerp animation whenever user manually drags or zooms
      this.controls.addEventListener('start', () => {
        this.cameraTransition = null;
        this.activePlanet = null;
      });
    }

    // 5. Lighting
    // Central PointLight at the Sun casting true sunlight
    this.sunLight = new THREE.PointLight(0xfff8ee, 3.2, 4000, 0.25);
    this.sunLight.position.set(0, 0, 0);
    this.scene.add(this.sunLight);

    // Soft cosmic ambient light for night sides
    const ambientLight = new THREE.AmbientLight(0x282c3f, 0.65);
    this.scene.add(ambientLight);

    // 6. Build Celestial System
    this.createSolarSystem();
    this.createAsteroidBelt();
    this.createLabelsDOM();

    // 7. Event Handlers & UI
    this.bindEvents();
    this.initUI();

    // 8. Start Render Loop
    this.animate();
  }

  createSolarSystem() {
    this.planetsGroup = new THREE.Group();
    this.scene.add(this.planetsGroup);

    this.celestialData.forEach((data) => {
      const radius = this.scaleMode === 'real' ? data.realRadius : data.visualRadius;
      const dist = this.scaleMode === 'real' ? data.realDist : data.visualDist;

      // Group that will revolve around the Sun in the ecliptic X-Z plane
      const orbitPivot = new THREE.Group();
      this.planetsGroup.add(orbitPivot);

      // Planet Mesh Geometry
      const geometry = new THREE.SphereGeometry(radius, 64, 64);
      let material;

      if (data.emissive) {
        // High-res real NASA Sun texture
        const sunTexture = this.textureLoader.load(data.texture);
        material = new THREE.MeshBasicMaterial({
          map: sunTexture,
          color: 0xffffff
        });

        // Blazing Coronal Outer Atmosphere Glow
        const coronaGeo = new THREE.SphereGeometry(radius * 1.25, 32, 32);
        const coronaMat = new THREE.MeshBasicMaterial({
          color: 0xffaa11,
          transparent: true,
          opacity: 0.22,
          side: THREE.BackSide
        });
        const coronaMesh = new THREE.Mesh(coronaGeo, coronaMat);
        orbitPivot.add(coronaMesh);
        this.coronaMesh = coronaMesh;
      } else {
        // Real NASA surface texture
        const planetTexture = this.textureLoader.load(data.texture);
        material = new THREE.MeshStandardMaterial({
          map: planetTexture,
          roughness: 0.72,
          metalness: 0.08
        });
      }

      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(dist, 0, 0);
      mesh.userData = { id: data.id, data: data };
      orbitPivot.add(mesh);

      // Generous invisible click hitbox for effortless touch & raycasting
      const hitboxRadius = Math.max(radius * 1.8, 3.8);
      const hitboxGeo = new THREE.SphereGeometry(hitboxRadius, 16, 16);
      const hitboxMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitboxMesh = new THREE.Mesh(hitboxGeo, hitboxMat);
      hitboxMesh.userData = { id: data.id, data: data };
      mesh.add(hitboxMesh);

      // Saturn Concentric Rings with Alpha Transparency
      let ringMesh = null;
      if (data.hasRings) {
        const innerR = radius * 1.35;
        const outerR = radius * 2.5;
        const ringGeo = new THREE.RingGeometry(innerR, outerR, 96);

        // Fix Ring UV coordinates radially
        const pos = ringGeo.attributes.position;
        const uv = ringGeo.attributes.uv;
        const v = new THREE.Vector3();
        for (let i = 0; i < pos.count; i++) {
          v.fromBufferAttribute(pos, i);
          const r = Math.sqrt(v.x * v.x + v.y * v.y);
          const u = (r - innerR) / (outerR - innerR);
          uv.setXY(i, u, 0.5);
        }
        uv.needsUpdate = true;

        const ringTex = this.textureLoader.load('assets/images/planets/2k_saturn_ring_alpha.png');
        const ringMat = new THREE.MeshBasicMaterial({
          map: ringTex,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.95
        });

        ringMesh = new THREE.Mesh(ringGeo, ringMat);
        ringMesh.rotation.x = Math.PI / 2.3;
        ringMesh.rotation.y = 0.12;
        mesh.add(ringMesh);
      }

      // Earth's Moon
      let moonMesh = null;
      let moonPivot = null;
      if (data.hasMoon) {
        moonPivot = new THREE.Group();
        mesh.add(moonPivot);

        const moonRadius = radius * 0.27;
        const moonGeo = new THREE.SphereGeometry(moonRadius, 32, 32);
        const moonTexture = this.textureLoader.load('assets/images/planets/2k_moon.jpg');
        const moonMat = new THREE.MeshStandardMaterial({
          map: moonTexture,
          roughness: 0.85
        });
        moonMesh = new THREE.Mesh(moonGeo, moonMat);
        const moonDist = this.scaleMode === 'real' ? radius * 3.5 : radius * 2.6;
        moonMesh.position.set(moonDist, 0, 0);
        moonPivot.add(moonMesh);
      }

      // True Concentric Orbital Path in the Ecliptic (X-Z) Plane
      let orbitLine = null;
      if (dist > 0) {
        const points = [];
        const segments = 180;
        for (let i = 0; i <= segments; i++) {
          const theta = (i / segments) * Math.PI * 2;
          points.push(new THREE.Vector3(Math.cos(theta) * dist, 0, Math.sin(theta) * dist));
        }
        const orbitGeo = new THREE.BufferGeometry().setFromPoints(points);
        const orbitMat = new THREE.LineBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.2
        });
        orbitLine = new THREE.LineLoop(orbitGeo, orbitMat);
        this.scene.add(orbitLine);
        this.orbitLines.push(orbitLine);
      }

      this.planets.push({
        id: data.id,
        data: data,
        mesh: mesh,
        hitbox: hitboxMesh,
        orbitPivot: orbitPivot,
        orbitLine: orbitLine,
        moonPivot: moonPivot,
        moonMesh: moonMesh,
        angle: Math.random() * Math.PI * 2,
        speed: data.speed,
        rotSpeed: data.rotSpeed,
        visualRadius: data.visualRadius,
        realRadius: data.realRadius,
        visualDist: data.visualDist,
        realDist: data.realDist
      });
    });
  }

  createAsteroidBelt() {
    this.asteroidGroup = new THREE.Group();
    const count = 750;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const minR = this.scaleMode === 'real' ? 75 : 39;
    const maxR = this.scaleMode === 'real' ? 105 : 46;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = minR + Math.random() * (maxR - minR);
      const y = (Math.random() - 0.5) * (this.scaleMode === 'real' ? 5.5 : 2.6);

      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(angle) * radius;

      const shade = 0.5 + Math.random() * 0.4;
      colors[i * 3] = shade * 0.9;
      colors[i * 3 + 1] = shade * 0.85;
      colors[i * 3 + 2] = shade * 0.8;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.55,
      vertexColors: true,
      transparent: true,
      opacity: 0.75
    });

    this.asteroidPoints = new THREE.Points(geometry, material);
    this.asteroidGroup.add(this.asteroidPoints);
    this.scene.add(this.asteroidGroup);
  }

  /**
   * DOM 3D-Pinned Planet Labels (Jitter-free left/top positioning)
   */
  createLabelsDOM() {
    this.labelsContainer = document.getElementById('solar-labels-container');
    if (!this.labelsContainer) return;
    this.labelsContainer.innerHTML = '';
    this.labels = [];

    this.planets.forEach(p => {
      const label = document.createElement('div');
      label.className = 'solar-planet-label';
      label.setAttribute('data-planet', p.id);
      label.innerHTML = `
        <span class="label-dot" style="background:${p.data.color};"></span>
        <span class="label-text">${p.data.name}</span>
      `;

      // Click on label directly flies camera to the planet
      label.addEventListener('click', (e) => {
        e.stopPropagation();
        this.focusPlanet(p.id);
      });

      this.labelsContainer.appendChild(label);
      this.labels.push({ id: p.id, planet: p, element: label });
    });
  }

  updateLabelsPosition() {
    if (!this.labelsContainer || !this.showLabels) {
      if (this.labelsContainer) this.labelsContainer.style.display = 'none';
      return;
    }
    this.labelsContainer.style.display = 'block';

    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    const wp = new THREE.Vector3();

    this.labels.forEach(item => {
      item.planet.mesh.getWorldPosition(wp);
      const curRadius = this.scaleMode === 'real' ? item.planet.realRadius : item.planet.visualRadius;
      wp.y += curRadius + 1.2;

      const screenPos = wp.clone().project(this.camera);

      // Check if inside camera view frustum (in front of camera)
      if (screenPos.z < 1.0 && Math.abs(screenPos.x) <= 1.08 && Math.abs(screenPos.y) <= 1.08) {
        const x = (screenPos.x * 0.5 + 0.5) * width;
        const y = (-screenPos.y * 0.5 + 0.5) * height;
        item.element.style.display = 'inline-flex';
        // Use left and top for rock-solid stability without CSS hover interference
        item.element.style.left = `${x}px`;
        item.element.style.top = `${y}px`;
      } else {
        item.element.style.display = 'none';
      }
    });
  }

  /**
   * Switch between Visual Scale and Real Scale
   */
  setScaleMode(mode) {
    if (this.scaleMode === mode) return;
    this.scaleMode = mode;

    // Update UI Badges & buttons
    const badge = document.getElementById('solar-scale-badge');
    if (badge) {
      badge.textContent = mode === 'real' ? 'Scale: Real 1:1' : 'Scale: Visual';
    }

    const visualBtn = document.getElementById('scale-visual-btn');
    const realBtn = document.getElementById('scale-real-btn');
    if (visualBtn && realBtn) {
      visualBtn.classList.toggle('active', mode === 'visual');
      realBtn.classList.toggle('active', mode === 'real');
    }

    // Scale planets and update orbit tracks
    this.planets.forEach(p => {
      const targetRadius = mode === 'real' ? p.realRadius : p.visualRadius;
      const targetDist = mode === 'real' ? p.realDist : p.visualDist;

      // Scale mesh
      const scaleFactor = targetRadius / p.visualRadius;
      p.mesh.scale.set(scaleFactor, scaleFactor, scaleFactor);

      // Update Orbit Line
      if (p.orbitLine && targetDist > 0) {
        const points = [];
        const segments = 180;
        for (let i = 0; i <= segments; i++) {
          const theta = (i / segments) * Math.PI * 2;
          points.push(new THREE.Vector3(Math.cos(theta) * targetDist, 0, Math.sin(theta) * targetDist));
        }
        p.orbitLine.geometry.dispose();
        p.orbitLine.geometry = new THREE.BufferGeometry().setFromPoints(points);
      }
    });

    // Adjust camera view for the new scale
    if (!this.activePlanet && this.controls) {
      const isPortraitView = window.innerWidth <= 768 || (window.innerWidth <= 1366 && window.innerHeight > window.innerWidth);
      const targetCamY = mode === 'real' ? (isPortraitView ? 320 : 160) : (isPortraitView ? 270 : 95);
      const targetCamZ = mode === 'real' ? (isPortraitView ? 420 : 320) : (isPortraitView ? 300 : 175);
      this.camera.position.set(0, targetCamY, targetCamZ);
      this.controls.maxDistance = mode === 'real' ? 3500 : 2500;
      this.controls.update();
    }
  }

  bindEvents() {
    window.addEventListener('resize', () => this.onResize());

    // Raycasting click selection on 3D canvas
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();

    this.canvas.addEventListener('click', (e) => this.onClick(e));

    // Normal wheel/trackpad scroll scrolls the page; pinch (ctrlKey) or Ctrl/Cmd+wheel zooms 3D
    this.canvas.addEventListener('wheel', (e) => {
      if (!e.ctrlKey && !e.metaKey) {
        e.stopPropagation();
      }
    }, { capture: true, passive: true });
  }

  zoomBy(factor) {
    if (!this.controls || !this.camera) return;
    this.cameraTransition = null;
    const offset = this.camera.position.clone().sub(this.controls.target);
    const currentDist = offset.length();
    const targetDist = THREE.MathUtils.clamp(
      currentDist * factor,
      this.controls.minDistance,
      this.controls.maxDistance
    );
    offset.setLength(targetDist);
    this.camera.position.copy(this.controls.target).add(offset);
    this.controls.update();
  }

  onResize() {
    if (!this.canvas || !this.renderer || !this.camera) return;
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  onClick(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    // Raycast against meshes and their hitboxes
    const targetObjects = [];
    this.planets.forEach(p => {
      targetObjects.push(p.mesh);
      if (p.hitbox) targetObjects.push(p.hitbox);
    });

    const intersects = this.raycaster.intersectObjects(targetObjects, true);

    if (intersects.length > 0) {
      let hit = intersects[0].object;
      while (hit && !hit.userData.id && hit.parent) {
        hit = hit.parent;
      }
      if (hit && hit.userData.id) {
        this.focusPlanet(hit.userData.id);
      }
    }
  }

  focusPlanet(planetId) {
    const p = this.planets.find(item => item.id === planetId);
    if (!p) return;

    this.activePlanet = p.mesh;

    // Update active state in top navigation bar
    const pills = document.querySelectorAll('.solar-nav-pill');
    pills.forEach(pill => {
      pill.classList.toggle('active', pill.getAttribute('data-planet') === planetId);
    });

    // Target camera fly-in position
    const worldPos = new THREE.Vector3();
    p.mesh.getWorldPosition(worldPos);

    const curRadius = this.scaleMode === 'real' ? p.realRadius : p.visualRadius;
    const isMobileView = window.innerWidth <= 768;
    const mult = isMobileView ? (planetId === 'saturn' ? 9.8 : 7.6) : 4.5;
    const minOff = isMobileView ? 12.5 : 6.5;
    const offsetDist = Math.max(curRadius * mult, minOff);
    this.activePlanetOffsetY = isMobileView ? -offsetDist * 0.24 : 0;

    const targetCamPos = new THREE.Vector3(
      worldPos.x + offsetDist * 0.75,
      worldPos.y + offsetDist * 0.45,
      worldPos.z + offsetDist
    );
    const targetLookAt = new THREE.Vector3(
      worldPos.x,
      worldPos.y + this.activePlanetOffsetY,
      worldPos.z
    );

    document.body.classList.add('solar-planet-focused');

    this.cameraTransition = {
      startTime: performance.now(),
      duration: 1100,
      startCamPos: this.camera.position.clone(),
      targetCamPos: targetCamPos,
      startTarget: this.controls.target.clone(),
      targetLookAt: targetLookAt,
      mesh: p.mesh
    };

    this.updateHUD(p.data);
  }

  resetToOverview() {
    this.activePlanet = null;
    this.activePlanetOffsetY = 0;
    document.body.classList.remove('solar-planet-focused');

    const pills = document.querySelectorAll('.solar-nav-pill');
    pills.forEach(pill => {
      pill.classList.toggle('active', pill.getAttribute('data-planet') === 'overview');
    });

    const isPortraitView = window.innerWidth <= 768 || (window.innerWidth <= 1366 && window.innerHeight > window.innerWidth);
    const targetCamY = isPortraitView ? (this.scaleMode === 'real' ? 320 : 270) : (this.scaleMode === 'real' ? 160 : 95);
    const targetCamZ = isPortraitView ? (this.scaleMode === 'real' ? 420 : 300) : (this.scaleMode === 'real' ? 320 : 175);

    this.cameraTransition = {
      startTime: performance.now(),
      duration: 1200,
      startCamPos: this.camera.position.clone(),
      targetCamPos: new THREE.Vector3(0, targetCamY, targetCamZ),
      startTarget: this.controls.target.clone(),
      targetLookAt: new THREE.Vector3(0, 0, 0),
      mesh: null
    };

    const hud = document.getElementById('solar-hud-card');
    if (hud) hud.classList.remove('active');
  }

  updateHUD(data) {
    const hud = document.getElementById('solar-hud-card');
    if (!hud) return;

    document.getElementById('hud-planet-en').textContent = data.name;
    document.getElementById('hud-planet-th').textContent = `• ${data.nameTh}`;
    document.getElementById('hud-planet-ar').textContent = data.nameAr;
    document.getElementById('hud-planet-type').textContent = `${data.type.toUpperCase()} • ${data.typeTh}`;
    document.getElementById('hud-planet-desc').textContent = data.fact;

    // Numerical Physical Stats
    document.getElementById('hud-stat-dist').textContent = data.stats.distKm;
    document.getElementById('hud-stat-orbit').textContent = data.stats.orbitPeriod;
    document.getElementById('hud-stat-rot').textContent = data.stats.rotPeriod;
    document.getElementById('hud-stat-radius').textContent = data.stats.radiusKm;
    document.getElementById('hud-stat-temp').textContent = data.stats.temp;
    document.getElementById('hud-stat-moons').textContent = data.stats.moons;

    hud.classList.add('active');
  }

  initUI() {
    // 1. Top Planet Selector Pills
    const pills = document.querySelectorAll('.solar-nav-pill');
    pills.forEach(pill => {
      pill.addEventListener('click', (e) => {
        e.preventDefault();
        const planetId = pill.getAttribute('data-planet');
        if (planetId === 'overview') {
          this.resetToOverview();
        } else {
          this.focusPlanet(planetId);
        }
      });
    });

    // 2. Play / Pause Button
    const playBtn = document.getElementById('solar-play-btn');
    if (playBtn) {
      playBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.isPlaying = !this.isPlaying;
        playBtn.classList.toggle('paused', !this.isPlaying);
      });
    }

    // 3. Reset & Zoom Buttons
    const resetBtn = document.getElementById('solar-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.resetToOverview();
      });
    }

    const zoomInBtn = document.getElementById('solar-zoom-in-btn');
    if (zoomInBtn) {
      zoomInBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.zoomBy(0.75);
      });
    }

    const zoomOutBtn = document.getElementById('solar-zoom-out-btn');
    if (zoomOutBtn) {
      zoomOutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.zoomBy(1.33);
      });
    }

    // 4. Speed Chips (0.1x to 50x)
    const chips = document.querySelectorAll('.dock-chip[data-speed]');
    chips.forEach(chip => {
      chip.addEventListener('click', (e) => {
        e.preventDefault();
        chips.forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        this.isRealtime = false;
        const rtBtn = document.getElementById('solar-realtime-btn');
        if (rtBtn) rtBtn.classList.remove('active');
        this.speedMultiplier = parseFloat(chip.getAttribute('data-speed')) || 1.0;
      });
    });

    // 5. Real-Time Mode Button (1s = 1s)
    const rtBtn = document.getElementById('solar-realtime-btn');
    if (rtBtn) {
      rtBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.isRealtime = !this.isRealtime;
        rtBtn.classList.toggle('active', this.isRealtime);
        if (this.isRealtime) {
          chips.forEach(c => c.classList.remove('active'));
          this.speedMultiplier = 1.0;
        } else {
          const default1x = document.querySelector('.dock-chip[data-speed="1.0"]');
          if (default1x) default1x.classList.add('active');
        }
      });
    }

    // 6. Scale Mode Switcher (Visual vs Real 1:1)
    const visualScaleBtn = document.getElementById('scale-visual-btn');
    const realScaleBtn = document.getElementById('scale-real-btn');
    if (visualScaleBtn) {
      visualScaleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.setScaleMode('visual');
      });
    }
    if (realScaleBtn) {
      realScaleBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.setScaleMode('real');
      });
    }

    // 7. Labels Toggle Button
    const labelsBtn = document.getElementById('solar-labels-btn');
    if (labelsBtn) {
      labelsBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.showLabels = !this.showLabels;
        labelsBtn.classList.toggle('active', this.showLabels);
        if (this.labelsContainer) {
          this.labelsContainer.style.display = this.showLabels ? 'block' : 'none';
        }
      });
    }

    // 8. Orbits Toggle Button
    const orbitBtn = document.getElementById('solar-orbits-btn');
    if (orbitBtn) {
      orbitBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.showOrbits = !this.showOrbits;
        orbitBtn.classList.toggle('active', this.showOrbits);
        this.orbitLines.forEach(line => {
          line.visible = this.showOrbits;
        });
      });
    }

    // 9. Asteroids Toggle Button
    const asteroidsBtn = document.getElementById('solar-asteroids-btn');
    if (asteroidsBtn) {
      asteroidsBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.showAsteroids = !this.showAsteroids;
        asteroidsBtn.classList.toggle('active', this.showAsteroids);
        if (this.asteroidGroup) this.asteroidGroup.visible = this.showAsteroids;
      });
    }

    // 10. Close HUD Button -> close card & smoothly fly camera back to Overview
    const closeHud = document.getElementById('solar-hud-close');
    if (closeHud) {
      closeHud.addEventListener('click', (e) => {
        e.preventDefault();
        this.resetToOverview();
      });
    }
  }

  updateSimulationClock(deltaSec) {
    if (!this.isPlaying) return;

    // Advance simulated date
    const timeAddMs = this.isRealtime ? deltaSec * 1000 : deltaSec * 1000 * this.speedMultiplier * 20000;
    this.simDate = new Date(this.simDate.getTime() + timeAddMs);

    const dateEl = document.getElementById('solar-sim-date');
    const timeEl = document.getElementById('solar-sim-time');

    if (dateEl && timeEl) {
      const options = { day: '2-digit', month: 'short', year: 'numeric' };
      dateEl.textContent = this.simDate.toLocaleDateString('en-GB', options);
      timeEl.textContent = this.simDate.toTimeString().split(' ')[0];
    }
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const now = performance.now();
    const deltaMs = now - this.lastFrameTime;
    const deltaSec = deltaMs / 1000;
    this.lastFrameTime = now;

    // Update Live Simulation Clock
    this.updateSimulationClock(deltaSec);

    // Orbit Revolution & Axial Self-Rotation
    if (this.isPlaying) {
      const mobileSpeedBoost = (window.innerWidth <= 768 && !this.isRealtime) ? 3.2 : 1.0;
      const effectiveSpeed = (this.isRealtime ? (1 / 20000) : this.speedMultiplier) * mobileSpeedBoost;
      const dt = deltaSec * effectiveSpeed * 0.45;
      const frameNorm = deltaSec * 60;

      this.planets.forEach((p) => {
        // Orbit revolution around Sun in ecliptic plane
        if (p.speed > 0) {
          p.angle += dt * p.speed * 0.08;
          const curDist = this.scaleMode === 'real' ? p.realDist : p.visualDist;
          p.mesh.position.x = Math.cos(p.angle) * curDist;
          p.mesh.position.z = Math.sin(p.angle) * curDist;
        }

        // Axial self-rotation (scales with Real vs 1x/5x/20x/50x)
        if (p.rotSpeed) {
          p.mesh.rotation.y += p.rotSpeed * 1.5 * frameNorm * effectiveSpeed;
        }

        // Earth's Moon orbit around Earth
        if (p.moonPivot) {
          p.moonPivot.rotation.y += dt * 3.5;
        }
      });

      // Sun Corona pulsation
      if (this.coronaMesh) {
        this.coronaMesh.rotation.y += 0.001 * frameNorm * effectiveSpeed;
      }

      // Asteroid Belt gentle rotation
      if (this.asteroidPoints && this.showAsteroids) {
        this.asteroidPoints.rotation.y += dt * 0.04;
      }
    }

    // Camera Lerp Transition Animation
    if (this.cameraTransition) {
      const { startTime, duration, startCamPos, targetCamPos, startTarget, targetLookAt } = this.cameraTransition;
      const elapsed = performance.now() - startTime;
      const progress = Math.min(1.0, elapsed / duration);
      // Smooth cubic ease out
      const ease = 1 - Math.pow(1 - progress, 3);

      this.camera.position.lerpVectors(startCamPos, targetCamPos, ease);
      this.controls.target.lerpVectors(startTarget, targetLookAt, ease);

      if (progress >= 1.0) {
        this.cameraTransition = null;
      }
    } else if (this.activePlanet && this.controls) {
      // Keep tracking the focused planet smoothly (shifted up on mobile above HUD card)
      const worldPos = new THREE.Vector3();
      this.activePlanet.getWorldPosition(worldPos);
      worldPos.y += (this.activePlanetOffsetY || 0);
      this.controls.target.copy(worldPos);
    }

    // Update OrbitControls
    if (this.controls) {
      this.controls.update();
    }

    // Update 3D Pinned Labels screen positions
    this.updateLabelsPosition();

    // Render WebGL frame
    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new SolarSystem3D('solar-canvas', 'solar-system-container');
});
