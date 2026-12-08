/**
 * Interactive 3D Sundial Simulator (Horizontal & Vertical South-Facing)
 * Built with Three.js & OrbitControls.
 *
 * Verified Geometry & Solar Math:
 * 1. Horizontal Mode:
 *    - CircleGeometry rotated -PI/2 on X: Canvas Top = North (-Z), Right = East (+X).
 *    - Gnomon acute tip at (0, 0, 0), style tilted up toward North by |latitude|.
 *    - Hour lines: tan(theta) = sin(lat) * tan(15deg * h).
 * 2. Vertical Mode (South-Facing):
 *    - Upright wall in X-Y plane facing South (+Z), with horizontal compass base.
 *    - Semicircular dial (6..12..18) radiating from gnomon origin near top center.
 *    - Gnomon style protrudes South (+Z) and slopes down (-Y) by |latitude|.
 *    - Hour lines: tan(theta) = cos(lat) * tan(15deg * h).
 */

class Sundial3D {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    const now = new Date();
    this.state = {
      mode: 'horizontal', // 'horizontal' | 'vertical'
      lat: 13.7563,
      lon: 100.5018,
      tzOffsetHours: -now.getTimezoneOffset() / 60,
      date: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
      minutes: now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60,
      isPlaying: false,
      playSpeed: 60
    };

    this.lastFrame = performance.now();
    this.initScene();
    this.buildEnvironment();
    this.rebuildSundial();
    this.bindUI();
    this.updateSunAndDial();
    this.animate();
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xc8e7f5);

    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 300);
    this.camera.position.set(3.2, 6.2, 7.6);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    if (window.THREE && window.THREE.OrbitControls) {
      this.controls = new THREE.OrbitControls(this.camera, this.canvas);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.06;
      this.controls.minDistance = 4.0;
      this.controls.maxDistance = 24;
      this.controls.maxPolarAngle = Math.PI / 2 - 0.04;
      this.controls.target.set(0, 0.1, 0);
    }

    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.28);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xdbeeff, 0x768294, 0.34);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff6e5, 1.15);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 2048;
    this.sunLight.shadow.mapSize.height = 2048;
    this.sunLight.shadow.camera.near = 1;
    this.sunLight.shadow.camera.far = 55;
    const d = 5.5;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    const sunOrbGeo = new THREE.SphereGeometry(0.55, 24, 24);
    const sunOrbMat = new THREE.MeshBasicMaterial({ color: 0xffd54f });
    this.sunOrb = new THREE.Mesh(sunOrbGeo, sunOrbMat);
    this.scene.add(this.sunOrb);

    window.addEventListener('resize', () => this.onResize());
  }

  buildEnvironment() {
    const groundGeo = new THREE.PlaneGeometry(60, 60);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0xbfe2f2,
      roughness: 0.95,
      metalness: 0.0
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.22;
    ground.receiveShadow = true;
    this.scene.add(ground);

    const grid = new THREE.GridHelper(40, 40, 0x92c4dc, 0xa8d4ea);
    grid.position.y = -0.215;
    this.scene.add(grid);

    this.sundialGroup = new THREE.Group();
    this.scene.add(this.sundialGroup);
  }

  clearSundialGroup() {
    while (this.sundialGroup.children.length > 0) {
      const obj = this.sundialGroup.children[0];
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (Array.isArray(obj.material)) {
          obj.material.forEach(m => {
            if (m.map) m.map.dispose();
            m.dispose();
          });
        } else {
          if (obj.material.map) obj.material.map.dispose();
          obj.material.dispose();
        }
      }
      this.sundialGroup.remove(obj);
    }
  }

  rebuildSundial() {
    this.clearSundialGroup();
    if (this.state.mode === 'vertical') {
      this.buildVerticalSundial();
    } else {
      this.buildHorizontalSundial();
    }
  }

  setMode(mode) {
    if (this.state.mode === mode) return;
    this.state.mode = mode;

    document.querySelectorAll('.sd-mode-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-mode') === mode);
    });

    this.rebuildSundial();

    if (this.controls) {
      if (mode === 'vertical') {
        this.camera.position.set(1.8, 3.6, 8.6);
        this.controls.target.set(0, 1.9, 0.2);
      } else {
        this.camera.position.set(3.2, 6.2, 7.6);
        this.controls.target.set(0, 0.1, 0);
      }
      this.controls.update();
    }
  }

  /**
   * 1. HORIZONTAL SUNDIAL
   */
  buildHorizontalSundial() {
    const lat = this.state.lat;
    const isNorth = lat >= 0;
    const absLat = Math.max(3, Math.min(86, Math.abs(lat)));
    const latRad = (absLat * Math.PI) / 180;
    const sinLat = Math.sin((lat * Math.PI) / 180);

    // Pedestal
    const baseGeo = new THREE.CylinderGeometry(3.45, 3.55, 0.22, 96);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x9e9892, roughness: 0.78, metalness: 0.05 });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.11;
    baseMesh.receiveShadow = true;
    baseMesh.castShadow = true;
    this.sundialGroup.add(baseMesh);

    // Dial canvas
    const dialCanvas = document.createElement('canvas');
    dialCanvas.width = 1024;
    dialCanvas.height = 1024;
    const ctx = dialCanvas.getContext('2d');
    const size = 1024;
    const cx = size / 2;
    const cy = size / 2;
    const R = size * 0.47;

    const bgGrad = ctx.createRadialGradient(cx, cy, 30, cx, cy, R);
    bgGrad.addColorStop(0, '#c8c1ba');
    bgGrad.addColorStop(0.88, '#b8b0a8');
    bgGrad.addColorStop(1, '#a69e96');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(40, 38, 36, 0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.96, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(40, 38, 36, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.78, 0, Math.PI * 2);
    ctx.stroke();

    // Fine 15-minute & 30-minute radial ticks
    for (let m = -7 * 4; m <= 7 * 4; m++) {
      if (m % 4 === 0) continue; // skip full hours
      const h = m / 4;
      const hourAngleRad = (h * 15 * Math.PI) / 180;
      const absSinLat = Math.max(0.05, Math.abs(sinLat));
      const baseAngle = Math.atan2(Math.sin(hourAngleRad), Math.cos(hourAngleRad) / absSinLat);
      const dx = Math.sin(baseAngle);
      const dy = isNorth ? -Math.cos(baseAngle) : Math.cos(baseAngle);

      const isHalfHour = m % 2 === 0;
      const rStart = isHalfHour ? R * 0.62 : R * 0.71;
      ctx.strokeStyle = isHalfHour ? 'rgba(255, 255, 255, 0.55)' : 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = isHalfHour ? 1.5 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + dx * rStart, cy + dy * rStart);
      ctx.lineTo(cx + dx * (R * 0.78), cy + dy * (R * 0.78));
      ctx.stroke();
    }

    const placedLabels = [];
    for (let h = -7; h <= 7; h++) {
      const hourAngleRad = (h * 15 * Math.PI) / 180;
      const absSinLat = Math.max(0.05, Math.abs(sinLat));
      const baseAngle = Math.atan2(Math.sin(hourAngleRad), Math.cos(hourAngleRad) / absSinLat);
      const dx = Math.sin(baseAngle);
      const dy = isNorth ? -Math.cos(baseAngle) : Math.cos(baseAngle);

      ctx.strokeStyle = h === 0 ? 'rgba(130, 35, 30, 0.85)' : 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = h === 0 ? 3.5 : 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + dx * (R * 0.78), cy + dy * (R * 0.78));
      ctx.stroke();

      const hour24 = 12 + h;
      let rLabel = R * 0.85;
      for (const prev of placedLabels) {
        if (Math.hypot(cx + dx * rLabel - prev.x, cy + dy * rLabel - prev.y) < 30) {
          rLabel = prev.r === R * 0.85 ? R * 0.72 : R * 0.85;
          break;
        }
      }
      const lx = cx + dx * rLabel;
      const ly = cy + dy * rLabel;
      placedLabels.push({ x: lx, y: ly, r: rLabel });

      ctx.fillStyle = h === 0 ? '#7a1c18' : '#1b1d22';
      ctx.font = '700 24px "Space Grotesk", "Noto Sans Thai", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(hour24), lx, ly);
    }

    const cardinals = [
      { label: 'N', x: cx, y: cy - R * 0.94, color: '#7a1c18' },
      { label: 'S', x: cx, y: cy + R * 0.94, color: 'rgba(25, 28, 34, 0.55)' },
      { label: 'E', x: cx + R * 0.94, y: cy, color: 'rgba(25, 28, 34, 0.55)' },
      { label: 'W', x: cx - R * 0.94, y: cy, color: 'rgba(25, 28, 34, 0.55)' }
    ];
    ctx.font = '700 20px "Space Grotesk", "Noto Sans Thai", sans-serif';
    cardinals.forEach(c => {
      ctx.fillStyle = c.color;
      ctx.fillText(c.label, c.x, c.y);
    });

    const dialTex = new THREE.CanvasTexture(dialCanvas);
    dialTex.anisotropy = 8;

    const faceGeo = new THREE.CircleGeometry(3.38, 96);
    const faceMat = new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.94, metalness: 0.01 });
    const faceMesh = new THREE.Mesh(faceGeo, faceMat);
    faceMesh.rotation.x = -Math.PI / 2;
    faceMesh.position.y = 0.002;
    faceMesh.receiveShadow = true;
    this.sundialGroup.add(faceMesh);

    // Gnomon at exact (0, 0, 0)
    const baseLen = 2.35;
    const gnomonHeight = Math.max(0.24, Math.min(3.2, baseLen * Math.tan(latRad)));
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(baseLen, 0);
    shape.lineTo(baseLen, gnomonHeight);
    shape.closePath();

    const extrudeGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: false });
    extrudeGeo.translate(0, 0, -0.02);
    const gnomonMat = new THREE.MeshStandardMaterial({ color: 0x3b404c, roughness: 0.42, metalness: 0.65 });
    const gnomonMesh = new THREE.Mesh(extrudeGeo, gnomonMat);
    gnomonMesh.rotation.y = isNorth ? Math.PI / 2 : -Math.PI / 2;
    gnomonMesh.position.set(0, 0.002, 0);
    gnomonMesh.castShadow = true;
    gnomonMesh.receiveShadow = true;
    this.sundialGroup.add(gnomonMesh);
  }

  /**
   * 2. VERTICAL SOUTH-FACING SUNDIAL (Inspired by paper/wall sundial)
   */
  buildVerticalSundial() {
    const lat = this.state.lat;
    const absLat = Math.max(3, Math.min(82, Math.abs(lat)));
    const latRad = (absLat * Math.PI) / 180;
    const absCosLat = Math.max(0.08, Math.abs(Math.cos(latRad)));

    // 1. Horizontal Base Plate with N/E/S/W Compass Rose
    const baseCanvas = document.createElement('canvas');
    baseCanvas.width = 1024;
    baseCanvas.height = 640;
    const bctx = baseCanvas.getContext('2d');
    bctx.fillStyle = '#ece9e4';
    bctx.fillRect(0, 0, 1024, 640);
    bctx.strokeStyle = 'rgba(30, 35, 45, 0.16)';
    bctx.lineWidth = 4;
    bctx.strokeRect(16, 16, 992, 608);

    // Compass rose on left side of base (matching reference)
    const rcx = 280;
    const rcy = 340;
    const rLen = 170;
    bctx.strokeStyle = '#1f2937';
    bctx.lineWidth = 4;
    bctx.beginPath();
    bctx.moveTo(rcx, rcy - rLen);
    bctx.lineTo(rcx, rcy + rLen);
    bctx.moveTo(rcx - rLen, rcy);
    bctx.lineTo(rcx + rLen, rcy);
    bctx.stroke();

    // North arrow tip
    bctx.fillStyle = '#1f2937';
    bctx.beginPath();
    bctx.moveTo(rcx, rcy - rLen - 16);
    bctx.lineTo(rcx - 12, rcy - rLen + 12);
    bctx.lineTo(rcx + 12, rcy - rLen + 12);
    bctx.closePath();
    bctx.fill();

    bctx.font = '700 38px "Space Grotesk", "Noto Sans Thai", sans-serif';
    bctx.textAlign = 'center';
    bctx.textBaseline = 'middle';
    bctx.fillText('N', rcx, rcy - rLen - 44);
    bctx.fillText('S', rcx, rcy + rLen + 38);
    bctx.fillText('E', rcx + rLen + 36, rcy);
    bctx.fillText('W', rcx - rLen - 36, rcy);

    // Technical note on right side of base
    bctx.fillStyle = '#374151';
    bctx.textAlign = 'left';
    bctx.font = '700 30px "Space Grotesk", "Noto Sans Thai", sans-serif';
    bctx.fillText('VERTICAL SUNDIAL', 560, 210);
    bctx.font = '400 24px "Space Grotesk", "Noto Sans Thai", sans-serif';
    bctx.fillStyle = '#6b7280';
    bctx.fillText('South-Facing Wall Plate', 560, 255);
    bctx.fillText(`Latitude: ${lat.toFixed(1)} deg`, 560, 300);
    bctx.fillText('Formula: tan(θ) = cos(φ) · tan(15°h)', 560, 345);

    const baseTex = new THREE.CanvasTexture(baseCanvas);
    baseTex.anisotropy = 8;

    const baseGeo = new THREE.BoxGeometry(6.4, 0.14, 3.8);
    const sideStoneMat = new THREE.MeshStandardMaterial({ color: 0xd6d2cc, roughness: 0.75 });
    const baseTopMat = new THREE.MeshStandardMaterial({ map: baseTex, roughness: 0.8 });
    const baseBox = new THREE.Mesh(baseGeo, [
      sideStoneMat, sideStoneMat, baseTopMat, sideStoneMat, sideStoneMat, sideStoneMat
    ]);
    baseBox.position.set(0, -0.14, 1.5);
    baseBox.receiveShadow = true;
    baseBox.castShadow = true;
    this.sundialGroup.add(baseBox);

    // 2. Upright Vertical Wall Standing at z = -0.07 (front face at z = 0)
    const wallWidth = 6.4;
    const wallHeight = 4.0;
    const wallGeo = new THREE.BoxGeometry(wallWidth, wallHeight, 0.14);
    const wallMat = new THREE.MeshStandardMaterial({ color: 0xe6e3de, roughness: 0.78 });
    const wallMesh = new THREE.Mesh(wallGeo, wallMat);
    wallMesh.position.set(0, wallHeight / 2 - 0.07, -0.07);
    wallMesh.castShadow = true;
    wallMesh.receiveShadow = true;
    this.sundialGroup.add(wallMesh);

    // Side triangular support wings (matching paper stand aesthetic)
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.lineTo(1.8, 0);
    wingShape.lineTo(0, wallHeight);
    wingShape.closePath();
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.08, bevelEnabled: false });
    wingGeo.translate(0, 0, -0.04);
    const wingMat = new THREE.MeshStandardMaterial({ color: 0xd8d4ce, roughness: 0.8 });

    [-wallWidth / 2 + 0.04, wallWidth / 2 - 0.04].forEach(wx => {
      const wing = new THREE.Mesh(wingGeo, wingMat);
      wing.rotation.y = -Math.PI / 2;
      wing.position.set(wx, -0.07, 0);
      wing.castShadow = true;
      wing.receiveShadow = true;
      this.sundialGroup.add(wing);
    });

    // 3. Vertical Dial Face Canvas (Semicircular 6..12..18)
    const dialCanvas = document.createElement('canvas');
    dialCanvas.width = 1280;
    dialCanvas.height = 800;
    const ctx = dialCanvas.getContext('2d');

    ctx.fillStyle = '#f4f2ee';
    ctx.fillRect(0, 0, 1280, 800);

    const cx = 640;
    const topY = 95; // Origin of gnomon near top center
    const R = 590;

    // Semicircle outer & inner arcs
    ctx.strokeStyle = '#1f2937';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx, topY, R, 0, Math.PI, false);
    ctx.closePath();
    ctx.stroke();

    // Concentric radial scale arcs
    ctx.strokeStyle = 'rgba(31, 41, 55, 0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, topY, R * 0.42, 0, Math.PI, false);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(31, 41, 55, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, topY, R * 0.62, 0, Math.PI, false);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(31, 41, 55, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, topY, R * 0.78, 0, Math.PI, false);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(31, 41, 55, 0.4)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, topY, R * 0.84, 0, Math.PI, false);
    ctx.stroke();

    // Label "ด้านทิศใต้" inside inner semicircle
    ctx.fillStyle = '#6b7280';
    ctx.font = '600 34px "Space Grotesk", "Noto Sans Thai", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ด้านทิศใต้', cx, topY + R * 0.24);

    // Fine 5-min, 15-min, and 30-min radial ticks inside the dial (7..17)
    for (let step = -5 * 12; step <= 5 * 12; step++) {
      if (step % 12 === 0) continue; // full hours drawn separately
      const h = step / 12;
      const hourAngleRad = (h * 15 * Math.PI) / 180;
      const lineAngle = Math.atan2(Math.sin(hourAngleRad), Math.cos(hourAngleRad) / absCosLat);
      const dx = Math.sin(lineAngle);
      const dy = Math.cos(lineAngle);

      const isHalfHour = step % 6 === 0;
      const isQuarterHour = step % 3 === 0;

      if (isHalfHour) {
        ctx.strokeStyle = 'rgba(31, 41, 55, 0.45)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(cx + dx * (R * 0.42), topY + dy * (R * 0.42));
        ctx.lineTo(cx + dx * (R * 0.84), topY + dy * (R * 0.84));
        ctx.stroke();
      } else if (isQuarterHour) {
        ctx.strokeStyle = 'rgba(31, 41, 55, 0.35)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(cx + dx * (R * 0.62), topY + dy * (R * 0.62));
        ctx.lineTo(cx + dx * (R * 0.84), topY + dy * (R * 0.84));
        ctx.stroke();
      } else {
        // 5-minute fine scale graduations along outer scale band
        ctx.strokeStyle = 'rgba(31, 41, 55, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx + dx * (R * 0.78), topY + dy * (R * 0.78));
        ctx.lineTo(cx + dx * (R * 0.84), topY + dy * (R * 0.84));
        ctx.stroke();
      }
    }

    // Main Hour lines: 7 (-5) to 17 (+5)
    for (let h = -5; h <= 5; h++) {
      const hourAngleRad = (h * 15 * Math.PI) / 180;
      const lineAngle = Math.atan2(Math.sin(hourAngleRad), Math.cos(hourAngleRad) / absCosLat);
      const dx = Math.sin(lineAngle);
      const dy = Math.cos(lineAngle);

      ctx.strokeStyle = h === 0 ? '#991b1b' : '#1f2937';
      ctx.lineWidth = h === 0 ? 3.5 : 2.4;
      ctx.beginPath();
      ctx.moveTo(cx + dx * (R * 0.42), topY + dy * (R * 0.42));
      ctx.lineTo(cx + dx * R, topY + dy * R);
      ctx.stroke();

      // Subtle dashed inner extension near top
      ctx.save();
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = 'rgba(31, 41, 55, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, topY);
      ctx.lineTo(cx + dx * (R * 0.42), topY + dy * (R * 0.42));
      ctx.stroke();
      ctx.restore();

      // Hour numbers (7..17)
      const labelNum = 12 + h;
      const rLabel = R * 0.918;
      const lyOffset = 0;
      ctx.fillStyle = h === 0 ? '#991b1b' : '#111827';
      ctx.font = '700 28px "Space Grotesk", "Noto Sans Thai", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(labelNum), cx + dx * rLabel, topY + dy * rLabel + lyOffset);
    }

    const dialTex = new THREE.CanvasTexture(dialCanvas);
    dialTex.anisotropy = 8;

    const faceGeo = new THREE.PlaneGeometry(wallWidth, wallHeight);
    const faceMat = new THREE.MeshStandardMaterial({ map: dialTex, roughness: 0.94, metalness: 0.01 });
    const faceMesh = new THREE.Mesh(faceGeo, faceMat);
    faceMesh.position.set(0, wallHeight / 2 - 0.07, 0.004);
    faceMesh.receiveShadow = true;
    this.sundialGroup.add(faceMesh);

    // 4. Vertical Sundial Gnomon at exact semicircle origin in 3D:
    // topY = 95 on 800px height -> normalized y from bottom = (800 - 95) / 800 = 0.88125
    // worldY = (0.88125 * wallHeight) - 0.07
    const originY = ((800 - topY) / 800) * wallHeight - 0.07;
    const gnomonDepth = 1.65;
    const dropY = Math.max(0.18, Math.min(2.8, gnomonDepth * Math.tan(latRad)));

    const gShape = new THREE.Shape();
    gShape.moveTo(0, 0);
    gShape.lineTo(0, -dropY);
    gShape.lineTo(gnomonDepth, -dropY);
    gShape.closePath();

    const gGeo = new THREE.ExtrudeGeometry(gShape, { depth: 0.036, bevelEnabled: false });
    gGeo.translate(0, 0, -0.018);
    const gMat = new THREE.MeshStandardMaterial({ color: 0x3b404c, roughness: 0.4, metalness: 0.65 });
    const gMesh = new THREE.Mesh(gGeo, gMat);
    // Rotate -PI/2 on Y: local +X -> world +Z (South), local +Y -> world +Y
    gMesh.rotation.y = -Math.PI / 2;
    gMesh.position.set(0, originY, 0.004);
    gMesh.castShadow = true;
    gMesh.receiveShadow = true;
    this.sundialGroup.add(gMesh);
  }

  /**
   * Astronomical solar position calculation
   */
  computeSolarPosition() {
    const { lat, lon, tzOffsetHours, date, minutes } = this.state;

    const dayOfYear = Math.round(
      (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(date.getFullYear(), 0, 0)) / 86400000
    );
    const gamma = ((2 * Math.PI) / 365) * (dayOfYear - 1 + (minutes / 60 - 12) / 24);

    const eot =
      229.18 *
      (0.000075 +
        0.001868 * Math.cos(gamma) -
        0.032077 * Math.sin(gamma) -
        0.014615 * Math.cos(2 * gamma) -
        0.040849 * Math.sin(2 * gamma));

    const decl =
      0.006918 -
      0.399912 * Math.cos(gamma) +
      0.070257 * Math.sin(gamma) -
      0.006758 * Math.cos(2 * gamma) +
      0.000907 * Math.sin(2 * gamma) -
      0.002697 * Math.cos(3 * gamma) +
      0.00148 * Math.sin(3 * gamma);

    const lstm = 15 * tzOffsetHours;
    const timeOffset = eot + 4 * (lon - lstm);
    const solarMinutes = ((minutes + timeOffset) % 1440 + 1440) % 1440;
    const solarNoonMinutes = 720 - timeOffset;

    const hourAngleDeg = solarMinutes / 4 - 180;
    const hourAngleRad = (hourAngleDeg * Math.PI) / 180;
    const latRad = (lat * Math.PI) / 180;

    const sinAlt =
      Math.sin(latRad) * Math.sin(decl) +
      Math.cos(latRad) * Math.cos(decl) * Math.cos(hourAngleRad);
    const altRad = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
    const altDeg = (altRad * 180) / Math.PI;

    const azY = -Math.sin(hourAngleRad);
    const azX = Math.tan(decl) * Math.cos(latRad) - Math.sin(latRad) * Math.cos(hourAngleRad);
    let azRad = Math.atan2(azY, azX);
    if (azRad < 0) azRad += 2 * Math.PI;
    const azDeg = (azRad * 180) / Math.PI;

    return { eot, solarMinutes, solarNoonMinutes, altRad, altDeg, azRad, azDeg };
  }

  formatHHMM(totalMinutes) {
    const mins = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  updateSunAndDial() {
    const solar = this.computeSolarPosition();
    const { altRad, azRad, altDeg, azDeg, solarMinutes, solarNoonMinutes, eot } = solar;

    const R = 16;
    const horiz = R * Math.cos(altRad);
    const sx = horiz * Math.sin(azRad);
    const sy = R * Math.sin(altRad);
    const sz = -horiz * Math.cos(azRad);

    const isDaylight = altDeg > 0.5;
    this.sunOrb.position.set(sx, sy, sz);
    this.sunLight.position.set(sx, isDaylight ? sy : 0.2, sz);
    this.sunLight.visible = isDaylight;
    this.sunOrb.visible = altDeg > -4;

    if (isDaylight) {
      const normAlt = Math.min(1, altDeg / 45);
      this.scene.background = new THREE.Color().lerpColors(
        new THREE.Color(0xf2cfb6),
        new THREE.Color(0xc8e7f5),
        normAlt
      );
      this.sunLight.intensity = 0.95 + normAlt * 0.35;
      this.ambientLight.intensity = 0.24 + normAlt * 0.08;
    } else {
      this.scene.background = new THREE.Color(0x162033);
      this.ambientLight.intensity = 0.22;
    }

    const solarTimeEl = document.getElementById('sd-solar-time');
    const clockTimeEl = document.getElementById('sd-clock-time');
    const noonEl = document.getElementById('sd-solar-noon');
    const eotEl = document.getElementById('sd-eot');
    const eotDescEl = document.getElementById('sd-eot-desc');
    const altAzEl = document.getElementById('sd-alt-az');
    const nightBanner = document.getElementById('sd-night-banner');

    if (solarTimeEl) solarTimeEl.textContent = this.formatHHMM(solarMinutes);
    if (clockTimeEl) clockTimeEl.textContent = this.formatHHMM(this.state.minutes);
    if (noonEl) noonEl.textContent = this.formatHHMM(solarNoonMinutes);
    if (eotEl) {
      const sign = eot >= 0 ? '+' : '';
      eotEl.textContent = `${sign}${eot.toFixed(1)} min`;
    }
    if (eotDescEl) {
      const sign = eot >= 0 ? '+' : '';
      const absMin = Math.abs(eot).toFixed(1);
      const relation = eot >= 0
        ? `นาฬิกาแดดเดินเร็วกว่าเวลามาตรฐาน ${absMin} นาที`
        : `นาฬิกาแดดเดินช้ากว่าเวลามาตรฐาน ${absMin} นาที`;
      eotDescEl.textContent = `ค่าสมการเวลา ณ วันที่เลือก: ${sign}${eot.toFixed(1)} นาที (${relation})`;
    }
    if (altAzEl) altAzEl.textContent = `${altDeg.toFixed(1)}° / ${azDeg.toFixed(0)}°`;
    if (nightBanner) {
      const behindVerticalWall = isDaylight && this.state.mode === 'vertical' && sz <= 0.02;
      if (!isDaylight) {
        nightBanner.textContent = 'The sun is below the horizon — Sundials cast shadows in daylight';
        nightBanner.classList.add('visible');
      } else if (behindVerticalWall) {
        nightBanner.textContent = 'ดวงอาทิตย์อยู่ด้านหลังผนัง (ทิศเหนือ) — นาฬิกาแดดแนวตั้งหันทิศใต้จะเห็นเงาเมื่อดวงอาทิตย์อยู่ทางใต้';
        nightBanner.classList.add('visible');
      } else {
        nightBanner.classList.remove('visible');
      }
    }
  }

  bindUI() {
    const timeSlider = document.getElementById('sd-time-slider');
    const latSlider = document.getElementById('sd-lat-slider');
    const latVal = document.getElementById('sd-lat-val');
    const dateInput = document.getElementById('sd-date-input');
    const playBtn = document.getElementById('sd-play-btn');
    const nowBtn = document.getElementById('sd-now-btn');
    const gpsBtn = document.getElementById('sd-gps-btn');
    const presetBtns = document.querySelectorAll('.sd-pill-btn[data-lat]');
    const modeBtns = document.querySelectorAll('.sd-mode-btn');
    const eotBtn = document.getElementById('sd-eot-btn');
    const eotMetric = document.getElementById('sd-eot-metric');
    const eotModal = document.getElementById('sd-eot-modal');
    const eotClose = document.getElementById('sd-eot-close');

    const openEotModal = () => {
      if (eotModal) eotModal.classList.add('open');
    };
    const closeEotModal = () => {
      if (eotModal) eotModal.classList.remove('open');
    };

    if (eotBtn) eotBtn.addEventListener('click', openEotModal);
    if (eotMetric) eotMetric.addEventListener('click', openEotModal);
    if (eotClose) eotClose.addEventListener('click', closeEotModal);
    if (eotModal) {
      eotModal.addEventListener('click', (e) => {
        if (e.target === eotModal) closeEotModal();
      });
    }
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeEotModal();
    });

    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        this.setMode(btn.getAttribute('data-mode'));
      });
    });

    if (timeSlider) {
      timeSlider.value = Math.round(this.state.minutes);
      timeSlider.addEventListener('input', () => {
        this.state.isPlaying = false;
        if (playBtn) playBtn.classList.remove('playing');
        this.state.minutes = parseFloat(timeSlider.value);
        this.updateSunAndDial();
      });
    }

    if (latSlider) {
      latSlider.value = this.state.lat;
      if (latVal) latVal.textContent = `${this.state.lat.toFixed(1)}°`;
      latSlider.addEventListener('input', () => {
        this.state.lat = parseFloat(latSlider.value);
        if (latVal) latVal.textContent = `${this.state.lat.toFixed(1)}°`;
        presetBtns.forEach(b => b.classList.remove('active'));
        this.rebuildSundial();
        this.updateSunAndDial();
      });
    }

    if (dateInput) {
      const y = this.state.date.getFullYear();
      const m = String(this.state.date.getMonth() + 1).padStart(2, '0');
      const d = String(this.state.date.getDate()).padStart(2, '0');
      dateInput.value = `${y}-${m}-${d}`;
      dateInput.addEventListener('change', () => {
        if (!dateInput.value) return;
        const [yy, mm, dd] = dateInput.value.split('-').map(Number);
        this.state.date = new Date(yy, mm - 1, dd);
        this.updateSunAndDial();
      });
    }

    if (playBtn) {
      playBtn.addEventListener('click', () => {
        this.state.isPlaying = !this.state.isPlaying;
        playBtn.classList.toggle('playing', this.state.isPlaying);
      });
    }

    if (nowBtn) {
      nowBtn.addEventListener('click', () => {
        const now = new Date();
        this.state.isPlaying = false;
        if (playBtn) playBtn.classList.remove('playing');
        this.state.date = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        this.state.minutes = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
        if (timeSlider) timeSlider.value = Math.round(this.state.minutes);
        if (dateInput) {
          const y = now.getFullYear();
          const m = String(now.getMonth() + 1).padStart(2, '0');
          const d = String(now.getDate()).padStart(2, '0');
          dateInput.value = `${y}-${m}-${d}`;
        }
        this.updateSunAndDial();
      });
    }

    presetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        presetBtns.forEach(b => b.classList.remove('active'));
        if (gpsBtn) gpsBtn.classList.remove('active');
        btn.classList.add('active');
        this.state.lat = parseFloat(btn.getAttribute('data-lat'));
        this.state.lon = parseFloat(btn.getAttribute('data-lon'));
        this.state.tzOffsetHours = parseFloat(btn.getAttribute('data-tz'));
        if (latSlider) latSlider.value = this.state.lat;
        if (latVal) latVal.textContent = `${this.state.lat.toFixed(1)}°`;
        this.rebuildSundial();
        this.updateSunAndDial();
      });
    });

    if (gpsBtn) {
      const applyLocation = (lat, lon) => {
        this.state.lat = lat;
        this.state.lon = lon;
        this.state.tzOffsetHours = -new Date().getTimezoneOffset() / 60;
        if (latSlider) latSlider.value = this.state.lat;
        if (latVal) latVal.textContent = `${this.state.lat.toFixed(1)}°`;
        presetBtns.forEach(b => b.classList.remove('active'));
        gpsBtn.classList.add('active');
        this.rebuildSundial();
        this.updateSunAndDial();
      };

      gpsBtn.addEventListener('click', async () => {
        if (navigator.geolocation) {
          try {
            const pos = await new Promise((resolve, reject) => {
              navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 });
            });
            applyLocation(pos.coords.latitude, pos.coords.longitude);
            return;
          } catch (_) {
            // Fall through to IP geolocation
          }
        }
        try {
          const res = await fetch('https://ipwho.is/');
          const ipData = await res.json();
          if (ipData && ipData.success && ipData.latitude && ipData.longitude) {
            applyLocation(ipData.latitude, ipData.longitude);
          }
        } catch (_) {}
      });
    }
  }

  onResize() {
    if (!this.canvas || !this.renderer || !this.camera) return;
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  animate() {
    requestAnimationFrame(() => this.animate());

    const now = performance.now();
    const dt = (now - this.lastFrame) / 1000;
    this.lastFrame = now;

    if (this.state.isPlaying) {
      this.state.minutes = (this.state.minutes + dt * this.state.playSpeed) % 1440;
      const timeSlider = document.getElementById('sd-time-slider');
      if (timeSlider) timeSlider.value = Math.round(this.state.minutes);
      this.updateSunAndDial();
    }

    if (this.controls) {
      this.controls.update();
    }

    this.renderer.render(this.scene, this.camera);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new Sundial3D('sundial-canvas');
});
