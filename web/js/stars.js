/**
 * Realistic Astrophotography Starfield Canvas
 * Renders photorealistic pinprick stars, stellar clusters,
 * diffraction spikes for primary stars, and subtle cosmic dust.
 * Zero flat circle stamps - true sub-pixel optical glow.
 */
class Starfield {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    
    this.stars = [];
    this.brightStars = [];
    this.meteors = [];
    
    // Parallax mouse interaction
    this.mouseX = 0;
    this.mouseY = 0;
    this.targetMouseX = 0;
    this.targetMouseY = 0;
    
    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => this.onMouseMove(e));

    this.createStars();
    this.animate();
    
    // Rare subtle meteor streak
    setInterval(() => {
      if (Math.random() < 0.35 && this.meteors.length < 1) {
        this.spawnMeteor();
      }
    }, 6000);
  }

  resize() {
    const prevW = this.width || 0;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width * this.dpr;
    this.canvas.height = this.height * this.dpr;
    this.ctx.scale(this.dpr, this.dpr);
    // Avoid regenerating stars on mobile Safari URL-bar height jitter
    if (!this.stars || this.stars.length === 0 || Math.abs(this.width - prevW) > 4) {
      this.createStars();
    }
  }

  onMouseMove(e) {
    this.targetMouseX = (e.clientX - this.width / 2) * 0.02;
    this.targetMouseY = (e.clientY - this.height / 2) * 0.02;
  }

  createStars() {
    this.stars = [];
    this.brightStars = [];

    // 1. Vast background of realistic microscopic pinprick stars (~1,400 stars)
    const numMicroStars = Math.floor((this.width * this.height) / 1200);
    
    for (let i = 0; i < numMicroStars; i++) {
      // Clustering bias to simulate natural galactic star density
      const clusterBias = Math.sin(i * 0.15) * 0.2;
      const depth = Math.random();
      
      // Star color temperatures (real astronomical spectrum)
      const randColor = Math.random();
      let color = '255, 255, 255'; // Diamond white
      if (randColor < 0.22) color = '215, 235, 255'; // Class B/A Blue-white
      else if (randColor < 0.35) color = '255, 242, 220'; // Class F/G Warm white
      else if (randColor < 0.42) color = '255, 225, 195'; // Class K Amber

      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        // Pinprick size: 0.3px to 0.85px (sub-pixel realism)
        radius: Math.random() * 0.55 + 0.3,
        color: color,
        alpha: Math.random() * 0.55 + 0.2 + clusterBias,
        baseAlpha: Math.random() * 0.55 + 0.2,
        twinkleSpeed: Math.random() * 0.025 + 0.008,
        twinklePhase: Math.random() * Math.PI * 2,
        depth: depth
      });
    }

    // 2. A selective few bright primary stars with optical diffraction (only ~28 stars)
    for (let i = 0; i < 28; i++) {
      const randColor = Math.random();
      let color = '255, 255, 255';
      if (randColor < 0.35) color = '220, 240, 255'; // Crisp electric blue
      else if (randColor < 0.55) color = '255, 245, 230'; // Warm sun-like

      this.brightStars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        radius: Math.random() * 0.35 + 0.9, // 0.9px - 1.25px sharp core
        glowRadius: Math.random() * 5 + 6,   // 6px - 11px soft falloff
        color: color,
        alpha: Math.random() * 0.25 + 0.75,
        twinkleSpeed: Math.random() * 0.018 + 0.005,
        twinklePhase: Math.random() * Math.PI * 2,
        hasSpikes: i < 10, // Only 10 prominent stars have subtle micro-diffraction spikes
        spikeLength: Math.random() * 6 + 8,
        depth: 0.8 + Math.random() * 0.2
      });
    }
  }

  spawnMeteor() {
    const startX = Math.random() * this.width * 0.7 + this.width * 0.15;
    const startY = Math.random() * (this.height * 0.3);
    const angle = (Math.PI / 4) + (Math.random() * 0.2 - 0.1);
    const speed = Math.random() * 6 + 10;

    this.meteors.push({
      x: startX,
      y: startY,
      dx: Math.cos(angle) * speed,
      dy: Math.sin(angle) * speed,
      length: Math.random() * 70 + 60,
      alpha: 0.85,
      decay: Math.random() * 0.015 + 0.012
    });
  }

  animate() {
    // Smooth camera parallax
    this.mouseX += (this.targetMouseX - this.mouseX) * 0.04;
    this.mouseY += (this.targetMouseY - this.mouseY) * 0.04;

    this.ctx.clearRect(0, 0, this.width, this.height);

    // 1. Render micro-pinprick stars
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      s.twinklePhase += s.twinkleSpeed;
      const currentAlpha = Math.max(0.12, Math.min(1.0, s.baseAlpha + Math.sin(s.twinklePhase) * 0.22));

      const px = (s.x + this.mouseX * s.depth + this.width) % this.width;
      const py = (s.y + this.mouseY * s.depth + this.height) % this.height;

      this.ctx.beginPath();
      this.ctx.arc(px, py, s.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(${s.color}, ${currentAlpha})`;
      this.ctx.fill();
    }

    // 2. Render prominent stars with smooth exponential optical glow (NO hard circles!)
    for (let i = 0; i < this.brightStars.length; i++) {
      const b = this.brightStars[i];
      b.twinklePhase += b.twinkleSpeed;
      const currentAlpha = Math.max(0.5, Math.min(1.0, b.alpha + Math.sin(b.twinklePhase) * 0.2));

      const px = (b.x + this.mouseX * b.depth + this.width) % this.width;
      const py = (b.y + this.mouseY * b.depth + this.height) % this.height;

      // Soft natural optical glow with zero hard boundary
      const grad = this.ctx.createRadialGradient(px, py, 0, px, py, b.glowRadius);
      grad.addColorStop(0, `rgba(${b.color}, ${currentAlpha * 0.6})`);
      grad.addColorStop(0.2, `rgba(${b.color}, ${currentAlpha * 0.25})`);
      grad.addColorStop(0.6, `rgba(${b.color}, ${currentAlpha * 0.05})`);
      grad.addColorStop(1, `rgba(${b.color}, 0)`);

      this.ctx.beginPath();
      this.ctx.arc(px, py, b.glowRadius, 0, Math.PI * 2);
      this.ctx.fillStyle = grad;
      this.ctx.fill();

      // Sharp pinpoint core
      this.ctx.beginPath();
      this.ctx.arc(px, py, b.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(255, 255, 255, ${currentAlpha})`;
      this.ctx.fill();

      // Subtle telescope diffraction cross spikes
      if (b.hasSpikes) {
        this.ctx.strokeStyle = `rgba(${b.color}, ${currentAlpha * 0.28})`;
        this.ctx.lineWidth = 0.55;
        this.ctx.beginPath();
        // Horizontal spike
        this.ctx.moveTo(px - b.spikeLength, py);
        this.ctx.lineTo(px + b.spikeLength, py);
        // Vertical spike
        this.ctx.moveTo(px, py - b.spikeLength);
        this.ctx.lineTo(px, py + b.spikeLength);
        this.ctx.stroke();
      }
    }

    // 3. Render occasional meteors
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      m.x += m.dx;
      m.y += m.dy;
      m.alpha -= m.decay;

      if (m.alpha <= 0 || m.x > this.width || m.y > this.height) {
        this.meteors.splice(i, 1);
        continue;
      }

      const tailX = m.x - (m.dx / Math.hypot(m.dx, m.dy)) * m.length;
      const tailY = m.y - (m.dy / Math.hypot(m.dx, m.dy)) * m.length;

      const grad = this.ctx.createLinearGradient(tailX, tailY, m.x, m.y);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      grad.addColorStop(1, `rgba(240, 248, 255, ${m.alpha * 0.8})`);

      this.ctx.beginPath();
      this.ctx.moveTo(tailX, tailY);
      this.ctx.lineTo(m.x, m.y);
      this.ctx.strokeStyle = grad;
      this.ctx.lineWidth = 1.2;
      this.ctx.stroke();
    }

    requestAnimationFrame(() => this.animate());
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new Starfield('stars-canvas');
});
