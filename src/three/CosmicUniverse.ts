import * as THREE from 'three';
import { STATIONS } from '../data/stations';

export class CosmicUniverse {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private animationFrameId: number | null = null;
  private clock: THREE.Clock;

  // Camera spline path
  private splinePath: THREE.CatmullRomCurve3;
  private stationPoints: THREE.Vector3[] = [];
  private stationLookAts: THREE.Vector3[] = [];

  // Scroll & Camera State
  private targetProgress: number = 0;
  private currentProgress: number = 0;
  private zoomPunchIntensity: number = 0;
  private zoomPunchVelocity: number = 0;

  // Mouse Parallax
  private mouseX: number = 0;
  private mouseY: number = 0;
  private targetMouseX: number = 0;
  private targetMouseY: number = 0;

  // Smoothed Kinematic Vectors
  private currentCameraPos: THREE.Vector3 = new THREE.Vector3(0, 0, 100);
  private currentLookAt: THREE.Vector3 = new THREE.Vector3(0, 0, 0);

  // Station Meshes & Groups
  private stationGroups: THREE.Group[] = [];
  private animatedObjects: { update: (time: number, delta: number) => void }[] = [];

  // Global background fields
  private starsParticles: THREE.Points | null = null;
  private heroStars: THREE.Points | null = null;
  private rightNebulaStars: THREE.Points | null = null;
  private shootingStars: { line: THREE.Line; velocity: THREE.Vector3; life: number; maxLife: number; reset: () => void }[] = [];

  // Listeners
  private onStationChangeCallback?: (index: number) => void;
  private currentActiveStationIndex: number = 0;

  constructor(container: HTMLElement, onStationChange?: (index: number) => void) {
    this.container = container;
    this.onStationChangeCallback = onStationChange;
    this.clock = new THREE.Clock();

    // Scene setup
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x020206, 0.0028);

    // Camera setup
    const aspect = container.clientWidth / container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(55, aspect, 0.1, 4000);

    // Renderer setup
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false
    });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    container.appendChild(this.renderer.domElement);

    // Build the 3D Waypoint Path through space
    this.splinePath = this.createSplinePath();

    // Build the ambient universe
    this.createStarfield();
    this.createCosmicNebulae();
    this.createShootingStars();
    this.setupLighting();

    // Build the 11 procedural stations
    this.buildStations();

    // Bind event handlers
    this.handleResize = this.handleResize.bind(this);
    this.handleMouseMove = this.handleMouseMove.bind(this);
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('mousemove', this.handleMouseMove);

    // Start loop
    this.animate();
  }

  private createSplinePath(): THREE.CatmullRomCurve3 {
    // 11 distinct waypoints in 3D space creating an epic cosmic ribbon path
    const points = [
      new THREE.Vector3(0, 0, 100),       // 0: Big Bang
      new THREE.Vector3(120, 40, -80),     // 1: First Light
      new THREE.Vector3(300, -30, -260),   // 2: First Stars
      new THREE.Vector3(180, 80, -480),    // 3: Solar System
      new THREE.Vector3(-60, 20, -700),    // 4: Molten Earth
      new THREE.Vector3(-240, -60, -920),  // 5: Moon Impact
      new THREE.Vector3(-80, 60, -1140),   // 6: Ocean Life
      new THREE.Vector3(140, -40, -1360),  // 7: Dinosaurs
      new THREE.Vector3(320, 70, -1580),   // 8: Campfire / Humans
      new THREE.Vector3(160, -20, -1800),  // 9: Modern Earth
      new THREE.Vector3(0, 100, -2100)     // 10: Spiral Galaxy
    ];

    this.stationPoints = points;

    // Station LookAt targets (centers of each station)
    this.stationLookAts = [
      new THREE.Vector3(0, 0, 0),          // Big Bang center
      new THREE.Vector3(120, 40, -180),    // First Light center
      new THREE.Vector3(300, -30, -360),   // First Stars center
      new THREE.Vector3(180, 80, -580),    // Solar System center
      new THREE.Vector3(-60, 20, -800),    // Molten Earth center
      new THREE.Vector3(-240, -60, -1020), // Moon Impact center
      new THREE.Vector3(-80, 60, -1240),   // Ocean Life center
      new THREE.Vector3(140, -40, -1460),  // Dinosaurs center
      new THREE.Vector3(320, 70, -1680),   // Campfire center
      new THREE.Vector3(160, -20, -1900),  // Modern Earth center
      new THREE.Vector3(0, 0, -2350)       // Spiral Galaxy center
    ];

    return new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.5);
  }

  private setupLighting() {
    const ambientLight = new THREE.AmbientLight(0x22263a, 1.2);
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(500, 800, 200);
    this.scene.add(dirLight);
  }

  private createStarfield() {
    // 1. Base Dense Starfield (8,500 Stars covering broad span)
    const baseCount = 8500;
    const baseGeo = new THREE.BufferGeometry();
    const basePos = new Float32Array(baseCount * 3);
    const baseCols = new Float32Array(baseCount * 3);
    const baseSizes = new Float32Array(baseCount);

    const palette = [
      new THREE.Color(0xffffff),
      new THREE.Color(0xdbeafe), // Pale blue
      new THREE.Color(0x93c5fd), // Electric blue
      new THREE.Color(0xfef08a), // Golden dwarf
      new THREE.Color(0xfde047), // Stellar amber
      new THREE.Color(0xf472b6), // Magenta titan
      new THREE.Color(0x67e8f9), // Cyan beacon
      new THREE.Color(0xc084fc)  // Violet pulsar
    ];

    for (let i = 0; i < baseCount; i++) {
      basePos[i * 3] = (Math.random() - 0.5) * 3600;
      basePos[i * 3 + 1] = (Math.random() - 0.5) * 2400;
      basePos[i * 3 + 2] = (Math.random() - 0.5) * 4000 - 1000;

      const col = palette[Math.floor(Math.random() * palette.length)];
      baseCols[i * 3] = col.r;
      baseCols[i * 3 + 1] = col.g;
      baseCols[i * 3 + 2] = col.b;

      baseSizes[i] = Math.random() * 3.0 + 0.8;
    }

    baseGeo.setAttribute('position', new THREE.BufferAttribute(basePos, 3));
    baseGeo.setAttribute('color', new THREE.BufferAttribute(baseCols, 3));
    baseGeo.setAttribute('size', new THREE.BufferAttribute(baseSizes, 1));

    // Star point texture
    const starCanvas = document.createElement('canvas');
    starCanvas.width = 64;
    starCanvas.height = 64;
    const starCtx = starCanvas.getContext('2d')!;
    const starGrad = starCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
    starGrad.addColorStop(0, 'rgba(255,255,255,1)');
    starGrad.addColorStop(0.2, 'rgba(235,245,255,0.9)');
    starGrad.addColorStop(0.5, 'rgba(180,210,255,0.4)');
    starGrad.addColorStop(1, 'rgba(0,0,0,0)');
    starCtx.fillStyle = starGrad;
    starCtx.fillRect(0, 0, 64, 64);
    const starTex = new THREE.CanvasTexture(starCanvas);

    const baseMat = new THREE.PointsMaterial({
      size: 4.0,
      vertexColors: true,
      map: starTex,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.starsParticles = new THREE.Points(baseGeo, baseMat);
    this.scene.add(this.starsParticles);

    // 2. Right-Side Cosmic Nursery & Star Stream (3,000 localized stars filling laptop right views)
    const rightCount = 3000;
    const rightGeo = new THREE.BufferGeometry();
    const rightPos = new Float32Array(rightCount * 3);
    const rightCols = new Float32Array(rightCount * 3);

    for (let i = 0; i < rightCount; i++) {
      // Biased toward positive X (right side of camera view)
      rightPos[i * 3] = 200 + Math.random() * 1600;
      rightPos[i * 3 + 1] = (Math.random() - 0.5) * 1600;
      rightPos[i * 3 + 2] = (Math.random() - 0.5) * 3200 - 1000;

      const col = palette[Math.floor(Math.random() * palette.length)];
      rightCols[i * 3] = col.r;
      rightCols[i * 3 + 1] = col.g;
      rightCols[i * 3 + 2] = col.b;
    }

    rightGeo.setAttribute('position', new THREE.BufferAttribute(rightPos, 3));
    rightGeo.setAttribute('color', new THREE.BufferAttribute(rightCols, 3));

    const rightMat = new THREE.PointsMaterial({
      size: 3.2,
      vertexColors: true,
      map: starTex,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.rightNebulaStars = new THREE.Points(rightGeo, rightMat);
    this.scene.add(this.rightNebulaStars);

    // 3. Hero Sparkle Stars (500 brilliant sparkling stars with twinkling flare)
    const heroCount = 500;
    const heroGeo = new THREE.BufferGeometry();
    const heroPos = new Float32Array(heroCount * 3);
    const heroCols = new Float32Array(heroCount * 3);

    for (let i = 0; i < heroCount; i++) {
      heroPos[i * 3] = (Math.random() - 0.5) * 3200;
      heroPos[i * 3 + 1] = (Math.random() - 0.5) * 2000;
      heroPos[i * 3 + 2] = (Math.random() - 0.5) * 3600 - 900;

      const col = palette[Math.floor(Math.random() * 4)];
      heroCols[i * 3] = col.r;
      heroCols[i * 3 + 1] = col.g;
      heroCols[i * 3 + 2] = col.b;
    }

    heroGeo.setAttribute('position', new THREE.BufferAttribute(heroPos, 3));
    heroGeo.setAttribute('color', new THREE.BufferAttribute(heroCols, 3));

    const heroMat = new THREE.PointsMaterial({
      size: 8.5,
      vertexColors: true,
      map: starTex,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    this.heroStars = new THREE.Points(heroGeo, heroMat);
    this.scene.add(this.heroStars);

    this.animatedObjects.push({
      update: (time) => {
        if (this.starsParticles) {
          this.starsParticles.rotation.y = time * 0.003;
          this.starsParticles.rotation.x = Math.sin(time * 0.002) * 0.02;
        }
        if (this.rightNebulaStars) {
          this.rightNebulaStars.rotation.y = -time * 0.004;
        }
        if (this.heroStars) {
          this.heroStars.rotation.y = time * 0.002;
          const s = 7.5 + Math.sin(time * 3) * 2.0;
          (this.heroStars.material as THREE.PointsMaterial).size = s;
        }
      }
    });
  }

  // Volumetric Cosmic Nebulae & Procedural Additive-Blended Particle Clouds between Stations
  private createCosmicNebulae() {
    // 1. Ultra-soft Gaussian / Multi-layer radial puff canvas texture
    const puffCanvas = document.createElement('canvas');
    puffCanvas.width = 256;
    puffCanvas.height = 256;
    const ctx = puffCanvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.18, 'rgba(255, 255, 255, 0.85)');
    grad.addColorStop(0.42, 'rgba(220, 235, 255, 0.42)');
    grad.addColorStop(0.70, 'rgba(140, 180, 255, 0.12)');
    grad.addColorStop(0.90, 'rgba(90, 130, 255, 0.025)');
    grad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
    const nebulaPuffTex = new THREE.CanvasTexture(puffCanvas);

    // 2. Specialized Era Color Matrices for each of the 10 inter-station corridors
    const corridorPalettes: THREE.Color[][] = [
      // 0 -> 1: Big Bang -> First Light (Primordial Fireball & Expansion Gold/Magenta)
      [new THREE.Color(0xff3b00), new THREE.Color(0xff7700), new THREE.Color(0xffbb00), new THREE.Color(0xd946ef), new THREE.Color(0xf43f5e)],
      // 1 -> 2: First Light -> First Stars (Dark Ages Reionization Violet & Electric Cyan)
      [new THREE.Color(0x4f46e5), new THREE.Color(0x7c3aed), new THREE.Color(0x06b6d4), new THREE.Color(0x38bdf8), new THREE.Color(0x818cf8)],
      // 2 -> 3: First Stars -> Solar System (Stellar Nursery Emission Nebulae & Azure Dust)
      [new THREE.Color(0x0284c7), new THREE.Color(0x00f0ff), new THREE.Color(0x818cf8), new THREE.Color(0xc084fc), new THREE.Color(0x06b6d4)],
      // 3 -> 4: Solar System -> Molten Earth (Proto-planetary Accretion Disk & Amber Silicate Dust)
      [new THREE.Color(0xd97706), new THREE.Color(0xf59e0b), new THREE.Color(0xef4444), new THREE.Color(0xfbbf24), new THREE.Color(0xb45309)],
      // 4 -> 5: Molten Earth -> Theia Impact (Heavy Magma Haze & Basalt Vapor Glow)
      [new THREE.Color(0xb91c1c), new THREE.Color(0xea580c), new THREE.Color(0x991b1b), new THREE.Color(0xfb923c), new THREE.Color(0x7f1d1d)],
      // 5 -> 6: Theia Impact -> Primordial Oceans (Lunar Collision Mist & Hydrologic Condensation)
      [new THREE.Color(0x0891b2), new THREE.Color(0x06b6d4), new THREE.Color(0x2563eb), new THREE.Color(0x14b8a6), new THREE.Color(0x38bdf8)],
      // 6 -> 7: Primordial Oceans -> Dinosaur Era (Photosynthetic Emerald & Bio-luminescent Canopy)
      [new THREE.Color(0x059669), new THREE.Color(0x10b981), new THREE.Color(0x0d9488), new THREE.Color(0x34d399), new THREE.Color(0x06b6d4)],
      // 7 -> 8: Dinosaur Era -> Early Humans (Twilight Savanna Amber & Primal Hearth Embers)
      [new THREE.Color(0xd97706), new THREE.Color(0xf59e0b), new THREE.Color(0xe11d48), new THREE.Color(0xb45309), new THREE.Color(0xf97316)],
      // 8 -> 9: Early Humans -> Modern Earth (High-Tech Fiber Optic Indigo & Ion Aurora)
      [new THREE.Color(0x4338ca), new THREE.Color(0x3b82f6), new THREE.Color(0x06b6d4), new THREE.Color(0x8b5cf6), new THREE.Color(0x60a5fa)],
      // 9 -> 10: Modern Earth -> Spiral Galaxy (Cosmic Web Ultraviolet Filaments & Iridescent Void)
      [new THREE.Color(0x7c3aed), new THREE.Color(0xec4899), new THREE.Color(0x6366f1), new THREE.Color(0xa855f7), new THREE.Color(0x38bdf8)]
    ];

    // =========================================================================
    // LAYER A: Inter-Station Volumetric Additive Particle Clouds (6,800 points)
    // =========================================================================
    const cloudParticleCount = 6800;
    const cloudGeo = new THREE.BufferGeometry();
    const cloudPos = new Float32Array(cloudParticleCount * 3);
    const cloudCols = new Float32Array(cloudParticleCount * 3);
    const cloudSizes = new Float32Array(cloudParticleCount);

    const tempVec = new THREE.Vector3();
    const upRef = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i < cloudParticleCount; i++) {
      // Progress t across the whole spline journey with slight randomized jitter
      const t = Math.max(0.002, Math.min(0.998, (i / cloudParticleCount) + (Math.random() - 0.5) * 0.015));
      const segmentIdx = Math.min(9, Math.floor(t * 10));
      const palette = corridorPalettes[segmentIdx];

      // Spline sample & Frenet tangent/normal frames
      const pathPoint = this.splinePath.getPointAt(t);
      const tangent = this.splinePath.getTangentAt(t).normalize();

      let normal = new THREE.Vector3().crossVectors(tangent, upRef).normalize();
      if (normal.lengthSq() < 0.001) {
        normal = new THREE.Vector3(1, 0, 0);
      }
      const binormal = new THREE.Vector3().crossVectors(tangent, normal).normalize();

      // Multi-frequency spiral & harmonic dispersion around the spline corridor
      const spiralTheta = t * Math.PI * 34 + Math.random() * Math.PI * 2;
      const radius = 25 + Math.pow(Math.random(), 0.65) * 220;

      // Harmonic curl wave offsets
      const waveX = Math.sin(t * 40 + i * 0.1) * 35;
      const waveY = Math.cos(t * 32 + i * 0.15) * 30;
      const waveZ = (Math.random() - 0.5) * 70;

      // Calculate 3D particle coordinate
      tempVec.copy(pathPoint)
        .addScaledVector(normal, Math.cos(spiralTheta) * radius + waveX)
        .addScaledVector(binormal, Math.sin(spiralTheta) * radius + waveY)
        .addScaledVector(tangent, waveZ);

      cloudPos[i * 3] = tempVec.x;
      cloudPos[i * 3 + 1] = tempVec.y;
      cloudPos[i * 3 + 2] = tempVec.z;

      // Smooth color blending with subtle randomized brightness variation
      const baseCol = palette[Math.floor(Math.random() * palette.length)];
      const colorJitter = 0.85 + Math.random() * 0.35;
      cloudCols[i * 3] = Math.min(1.0, baseCol.r * colorJitter);
      cloudCols[i * 3 + 1] = Math.min(1.0, baseCol.g * colorJitter);
      cloudCols[i * 3 + 2] = Math.min(1.0, baseCol.b * colorJitter);

      // Random particle volumetric scales (25px to 80px)
      cloudSizes[i] = 30 + Math.random() * 55;
    }

    cloudGeo.setAttribute('position', new THREE.BufferAttribute(cloudPos, 3));
    cloudGeo.setAttribute('color', new THREE.BufferAttribute(cloudCols, 3));

    const cloudMat = new THREE.PointsMaterial({
      size: 48.0,
      vertexColors: true,
      map: nebulaPuffTex,
      transparent: true,
      opacity: 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const interStationClouds = new THREE.Points(cloudGeo, cloudMat);
    this.scene.add(interStationClouds);

    // =========================================================================
    // LAYER B: Translucent Macro Nebula Billows (32 volumetric glowing clouds)
    // =========================================================================
    const nebulaBillowGroup = new THREE.Group();
    const billowCount = 32;

    for (let i = 0; i < billowCount; i++) {
      const t = Math.max(0.01, Math.min(0.99, (i + 0.5) / billowCount));
      const segmentIdx = Math.min(9, Math.floor(t * 10));
      const palette = corridorPalettes[segmentIdx];
      const col = palette[i % palette.length];

      const spriteMat = new THREE.SpriteMaterial({
        map: nebulaPuffTex,
        color: col,
        transparent: true,
        opacity: 0.14 + Math.random() * 0.10,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });

      const sprite = new THREE.Sprite(spriteMat);
      const scale = 420 + Math.random() * 480;
      sprite.scale.set(scale, scale, 1);

      // Distribute organically along corridor sides
      const pathPoint = this.splinePath.getPointAt(t);
      const sideOffset = (i % 2 === 0 ? 1 : -1) * (120 + Math.random() * 260);
      const upOffset = (Math.random() - 0.5) * 320;
      const depthOffset = (Math.random() - 0.5) * 180;

      sprite.position.set(
        pathPoint.x + sideOffset,
        pathPoint.y + upOffset,
        pathPoint.z + depthOffset
      );

      nebulaBillowGroup.add(sprite);
    }

    this.scene.add(nebulaBillowGroup);

    // =========================================================================
    // LAYER C: Floating Interstellar Stardust Motes for Parallax Depth
    // =========================================================================
    const moteCount = 1800;
    const moteGeo = new THREE.BufferGeometry();
    const motePos = new Float32Array(moteCount * 3);
    const moteCols = new Float32Array(moteCount * 3);

    for (let i = 0; i < moteCount; i++) {
      const t = Math.random();
      const segmentIdx = Math.min(9, Math.floor(t * 10));
      const palette = corridorPalettes[segmentIdx];
      const pathPoint = this.splinePath.getPointAt(t);

      motePos[i * 3] = pathPoint.x + (Math.random() - 0.5) * 280;
      motePos[i * 3 + 1] = pathPoint.y + (Math.random() - 0.5) * 220;
      motePos[i * 3 + 2] = pathPoint.z + (Math.random() - 0.5) * 240;

      const col = palette[Math.floor(Math.random() * palette.length)];
      moteCols[i * 3] = col.r;
      moteCols[i * 3 + 1] = col.g;
      moteCols[i * 3 + 2] = col.b;
    }

    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
    moteGeo.setAttribute('color', new THREE.BufferAttribute(moteCols, 3));

    const moteMat = new THREE.PointsMaterial({
      size: 4.5,
      vertexColors: true,
      map: nebulaPuffTex,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const dustMotes = new THREE.Points(moteGeo, moteMat);
    this.scene.add(dustMotes);

    // =========================================================================
    // Animation Loop: Organic harmonic breathing & slow spatial drift
    // =========================================================================
    this.animatedObjects.push({
      update: (time) => {
        // Slow organic rotation for inter-station particle clouds
        if (interStationClouds) {
          interStationClouds.rotation.z = Math.sin(time * 0.08) * 0.015;
        }

        // Breathing pulsation & rotation for macro gaseous billows
        nebulaBillowGroup.children.forEach((child, idx) => {
          const sprite = child as THREE.Sprite;
          sprite.material.rotation = time * 0.012 * (idx % 2 === 0 ? 1 : -1);
          // Subtle breathing opacity
          const baseOp = 0.14 + (idx % 3) * 0.03;
          sprite.material.opacity = baseOp * (0.9 + 0.15 * Math.sin(time * 0.5 + idx));
        });

        // Gentle floating drift for dust motes
        if (dustMotes) {
          dustMotes.rotation.y = time * 0.002;
        }
      }
    });
  }

  // Periodic Shooting Stars / Meteors
  private createShootingStars() {
    const meteorCount = 6;
    const meteorGroup = new THREE.Group();

    for (let i = 0; i < meteorCount; i++) {
      const geo = new THREE.BufferGeometry();
      const points = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(-40, 20, -50)];
      geo.setFromPoints(points);

      const mat = new THREE.LineBasicMaterial({
        color: 0x93c5fd,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending
      });

      const line = new THREE.Line(geo, mat);
      meteorGroup.add(line);

      const reset = () => {
        const camPos = this.camera ? this.camera.position : new THREE.Vector3(0, 0, 0);
        line.position.set(
          camPos.x + (Math.random() - 0.3) * 900 + 200, // biased slightly right
          camPos.y + Math.random() * 500 + 100,
          camPos.z - 300 - Math.random() * 600
        );
      };

      reset();

      this.shootingStars.push({
        line,
        velocity: new THREE.Vector3(
          -120 - Math.random() * 80,
          -60 - Math.random() * 40,
          80 + Math.random() * 60
        ),
        life: Math.random() * 100,
        maxLife: 80 + Math.random() * 60,
        reset
      });
    }

    this.scene.add(meteorGroup);

    this.animatedObjects.push({
      update: (_time, delta) => {
        this.shootingStars.forEach((star) => {
          star.life += delta * 60;
          if (star.life < star.maxLife) {
            star.line.position.addScaledVector(star.velocity, delta);
            const progress = star.life / star.maxLife;
            // Arc opacity (fade in, peak, fade out)
            const opacity = Math.sin(progress * Math.PI) * 0.85;
            (star.line.material as THREE.LineBasicMaterial).opacity = opacity;
          } else if (star.life > star.maxLife + 40 + Math.random() * 60) {
            // Respawn
            star.life = 0;
            star.reset();
          } else {
            (star.line.material as THREE.LineBasicMaterial).opacity = 0;
          }
        });
      }
    });
  }

  // ==========================================
  // 11 PROCEDURAL STATION BUILDERS
  // ==========================================
  private buildStations() {
    STATIONS.forEach((_, idx) => {
      const group = new THREE.Group();
      group.position.copy(this.stationLookAts[idx]);
      this.scene.add(group);
      this.stationGroups.push(group);

      switch (idx) {
        case 0:
          this.buildBigBangStation(group);
          break;
        case 1:
          this.buildFirstLightStation(group);
          break;
        case 2:
          this.buildFirstStarsStation(group);
          break;
        case 3:
          this.buildSolarSystemStation(group);
          break;
        case 4:
          this.buildMoltenEarthStation(group);
          break;
        case 5:
          this.buildMoonImpactStation(group);
          break;
        case 6:
          this.buildOceanLifeStation(group);
          break;
        case 7:
          this.buildDinosaursStation(group);
          break;
        case 8:
          this.buildCampfireStation(group);
          break;
        case 9:
          this.buildModernEarthStation(group);
          break;
        case 10:
          this.buildGalaxyStation(group);
          break;
      }
    });
  }

  // Station 0: The Big Bang
  private buildBigBangStation(group: THREE.Group) {
    // Glowing intense singularity sphere
    const coreGeo = new THREE.SphereGeometry(4, 32, 32);
    const coreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    // Radiant plasma corona
    const coronaGeo = new THREE.SphereGeometry(7, 32, 32);
    const coronaMat = new THREE.MeshBasicMaterial({
      color: 0xff5500,
      transparent: true,
      opacity: 0.7,
      wireframe: true
    });
    const corona = new THREE.Mesh(coronaGeo, coronaMat);
    group.add(corona);

    // Exploding particle shockwave
    const particleCount = 2000;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const speed = 15 + Math.random() * 45;

      const vx = Math.sin(phi) * Math.cos(theta) * speed;
      const vy = Math.sin(phi) * Math.sin(theta) * speed;
      const vz = Math.cos(phi) * speed;

      velocities[i * 3] = vx;
      velocities[i * 3 + 1] = vy;
      velocities[i * 3 + 2] = vz;

      pos[i * 3] = 0;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = 0;

      const c = Math.random();
      if (c < 0.4) {
        colors[i * 3] = 1.0; colors[i * 3 + 1] = 0.9; colors[i * 3 + 2] = 0.3;
      } else if (c < 0.8) {
        colors[i * 3] = 1.0; colors[i * 3 + 1] = 0.3; colors[i * 3 + 2] = 0.05;
      } else {
        colors[i * 3] = 0.9; colors[i * 3 + 1] = 0.1; colors[i * 3 + 2] = 0.7;
      }
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const pMat = new THREE.PointsMaterial({
      size: 2.2,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(geo, pMat);
    group.add(particles);

    // Shockwave ring
    const ringGeo = new THREE.RingGeometry(2, 3.5, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffaa44,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    group.add(ring);

    this.animatedObjects.push({
      update: (time) => {
        const positions = particles.geometry.attributes.position.array as Float32Array;
        const cycle = (time * 0.45) % 3.0; // 3 sec loop
        const scale = Math.pow(cycle, 1.4);

        for (let i = 0; i < particleCount; i++) {
          positions[i * 3] = velocities[i * 3] * scale;
          positions[i * 3 + 1] = velocities[i * 3 + 1] * scale;
          positions[i * 3 + 2] = velocities[i * 3 + 2] * scale;
        }
        particles.geometry.attributes.position.needsUpdate = true;
        pMat.opacity = Math.max(0, 1 - cycle / 3.0);

        corona.rotation.y = time * 0.8;
        corona.rotation.z = time * 0.5;
        core.scale.setScalar(1 + Math.sin(time * 6) * 0.2);

        ring.scale.setScalar(1 + scale * 18);
        ringMat.opacity = Math.max(0, 0.8 - cycle / 3.0);
      }
    });
  }

  // Station 1: Cosmic Dawn & First Light
  private buildFirstLightStation(group: THREE.Group) {
    const sphereGeo = new THREE.SphereGeometry(25, 48, 48);
    const sphereMat = new THREE.MeshBasicMaterial({
      color: 0xeb9824,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending
    });
    const sphere = new THREE.Mesh(sphereGeo, sphereMat);
    group.add(sphere);

    // CMB thermal speckles
    const pointCount = 1800;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(pointCount * 3);
    const col = new Float32Array(pointCount * 3);

    for (let i = 0; i < pointCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const r = 24 + Math.random() * 3;

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);

      // Thermal gradient: red/orange (hot) to blue (cool)
      const t = Math.random();
      if (t < 0.45) {
        col[i * 3] = 0.95; col[i * 3 + 1] = 0.6; col[i * 3 + 2] = 0.1;
      } else if (t < 0.75) {
        col[i * 3] = 0.98; col[i * 3 + 1] = 0.9; col[i * 3 + 2] = 0.4;
      } else {
        col[i * 3] = 0.3; col[i * 3 + 1] = 0.6; col[i * 3 + 2] = 0.95;
      }
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    const pMat = new THREE.PointsMaterial({
      size: 2.5,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });
    const points = new THREE.Points(geo, pMat);
    group.add(points);

    // Glowing core
    const lightCore = new THREE.PointLight(0xffbf44, 4, 150);
    group.add(lightCore);

    this.animatedObjects.push({
      update: (time) => {
        sphere.rotation.y = time * 0.1;
        sphere.rotation.x = time * 0.05;
        points.rotation.y = -time * 0.08;
      }
    });
  }

  // Station 2: First Stars & Proto-Galaxies
  private buildFirstStarsStation(group: THREE.Group) {
    // Hypergiant blue star
    const starGeo = new THREE.SphereGeometry(9, 32, 32);
    const starMat = new THREE.MeshBasicMaterial({ color: 0x99ddff });
    const star = new THREE.Mesh(starGeo, starMat);
    group.add(star);

    // Stellar halo glow
    const haloGeo = new THREE.SphereGeometry(14, 32, 32);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.35,
      wireframe: true
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    group.add(halo);

    const starLight = new THREE.PointLight(0x60a5fa, 5, 200);
    group.add(starLight);

    // Proto-galaxy gas spirals
    const armCount = 1400;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(armCount * 3);
    const colors = new Float32Array(armCount * 3);

    for (let i = 0; i < armCount; i++) {
      const armIndex = i % 2;
      const dist = 12 + Math.random() * 45;
      const angle = dist * 0.15 + (armIndex * Math.PI) + (Math.random() - 0.5) * 0.8;

      pos[i * 3] = Math.cos(angle) * dist;
      pos[i * 3 + 1] = (Math.random() - 0.5) * (dist * 0.25);
      pos[i * 3 + 2] = Math.sin(angle) * dist;

      colors[i * 3] = 0.4 + Math.random() * 0.4;
      colors[i * 3 + 1] = 0.7 + Math.random() * 0.3;
      colors[i * 3 + 2] = 1.0;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const pMat = new THREE.PointsMaterial({
      size: 2.0,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending
    });
    const arms = new THREE.Points(geo, pMat);
    group.add(arms);

    this.animatedObjects.push({
      update: (time) => {
        arms.rotation.y = time * 0.25;
        halo.rotation.y = -time * 0.3;
        halo.rotation.z = time * 0.2;
        star.scale.setScalar(1 + Math.sin(time * 3) * 0.04);
      }
    });
  }

  // Station 3: Solar System Accretion
  private buildSolarSystemStation(group: THREE.Group) {
    // Proto-Sun
    const sunGeo = new THREE.SphereGeometry(7, 32, 32);
    const sunMat = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
    const sun = new THREE.Mesh(sunGeo, sunMat);
    group.add(sun);

    const sunLight = new THREE.PointLight(0xff9900, 4, 180);
    group.add(sunLight);

    // Accretion disk rings
    const ringCount = 5;
    for (let r = 0; r < ringCount; r++) {
      const radius = 18 + r * 8;
      const ringGeo = new THREE.RingGeometry(radius - 1.5, radius + 1.5, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: r % 2 === 0 ? 0xf59e0b : 0xd97706,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.45 - r * 0.05
      });
      const diskRing = new THREE.Mesh(ringGeo, ringMat);
      diskRing.rotation.x = Math.PI / 2 + 0.2;
      group.add(diskRing);
    }

    // Swirling planetesimals
    const rockCount = 900;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(rockCount * 3);
    const speeds: number[] = [];

    for (let i = 0; i < rockCount; i++) {
      const radius = 14 + Math.random() * 45;
      const angle = Math.random() * Math.PI * 2;
      pos[i * 3] = Math.cos(angle) * radius;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 3;
      pos[i * 3 + 2] = Math.sin(angle) * radius;
      speeds.push(0.4 / Math.sqrt(radius));
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const rockMat = new THREE.PointsMaterial({
      color: 0xfde047,
      size: 2.0,
      transparent: true,
      opacity: 0.85
    });
    const planetesimals = new THREE.Points(geo, rockMat);
    planetesimals.rotation.x = 0.2;
    group.add(planetesimals);

    // Proto-Jupiter
    const jupiterGeo = new THREE.SphereGeometry(2.5, 24, 24);
    const jupiterMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.6
    });
    const jupiter = new THREE.Mesh(jupiterGeo, jupiterMat);
    group.add(jupiter);

    this.animatedObjects.push({
      update: (time) => {
        planetesimals.rotation.y = time * 0.4;
        const jupiterDist = 38;
        const jAngle = time * 0.25;
        jupiter.position.set(
          Math.cos(jAngle) * jupiterDist,
          Math.sin(jAngle) * jupiterDist * 0.1,
          Math.sin(jAngle) * jupiterDist
        );
      }
    });
  }

  // Station 4: The Molten Earth
  private buildMoltenEarthStation(group: THREE.Group) {
    // Lava globe with displaced vertex cracks
    const globeGeo = new THREE.SphereGeometry(12, 48, 48);
    const globeMat = new THREE.MeshStandardMaterial({
      color: 0x1c1917,
      roughness: 0.9,
      metalness: 0.1,
      emissive: 0xd9381e,
      emissiveIntensity: 0.6
    });
    const globe = new THREE.Mesh(globeGeo, globeMat);
    group.add(globe);

    // Glowing magma rivers outer mesh
    const magmaGeo = new THREE.SphereGeometry(12.15, 32, 32);
    const magmaMat = new THREE.MeshBasicMaterial({
      color: 0xff3b19,
      wireframe: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending
    });
    const magmaGrid = new THREE.Mesh(magmaGeo, magmaMat);
    group.add(magmaGrid);

    // Volcanic atmospheric haze
    const atmosGeo = new THREE.SphereGeometry(13.8, 32, 32);
    const atmosMat = new THREE.MeshBasicMaterial({
      color: 0xff6b35,
      transparent: true,
      opacity: 0.2,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending
    });
    const atmos = new THREE.Mesh(atmosGeo, atmosMat);
    group.add(atmos);

    // Meteorite bombardments
    const meteorCount = 12;
    const meteors: THREE.Mesh[] = [];
    for (let m = 0; m < meteorCount; m++) {
      const mGeo = new THREE.DodecahedronGeometry(0.8 + Math.random() * 0.8);
      const mMat = new THREE.MeshBasicMaterial({ color: 0xffaa44 });
      const meteor = new THREE.Mesh(mGeo, mMat);
      group.add(meteor);
      meteors.push(meteor);
    }

    this.animatedObjects.push({
      update: (time) => {
        globe.rotation.y = time * 0.08;
        magmaGrid.rotation.y = time * 0.08;
        magmaGrid.rotation.x = Math.sin(time * 0.2) * 0.1;

        meteors.forEach((met, idx) => {
          const orbitR = 18 + (idx % 3) * 6;
          const speed = 0.6 + (idx * 0.1);
          const angle = time * speed + idx;
          met.position.set(
            Math.cos(angle) * orbitR,
            Math.sin(angle * 1.3) * (orbitR * 0.4),
            Math.sin(angle) * orbitR
          );
          met.rotation.x += 0.05;
          met.rotation.y += 0.05;
        });
      }
    });
  }

  // Station 5: The Moon Impact
  private buildMoonImpactStation(group: THREE.Group) {
    // Proto-Earth (scarred)
    const earthGeo = new THREE.SphereGeometry(10, 32, 32);
    const earthMat = new THREE.MeshStandardMaterial({
      color: 0x993322,
      roughness: 0.7,
      emissive: 0x661100,
      emissiveIntensity: 0.4
    });
    const earth = new THREE.Mesh(earthGeo, earthMat);
    earth.position.set(-6, 0, 0);
    group.add(earth);

    // Glowing impact crater site
    const craterGeo = new THREE.SphereGeometry(3.5, 16, 16);
    const craterMat = new THREE.MeshBasicMaterial({
      color: 0xffe066,
      blending: THREE.AdditiveBlending
    });
    const crater = new THREE.Mesh(craterGeo, craterMat);
    crater.position.set(-1, 2, 8);
    group.add(crater);

    // Incandescent ejecta ring (debris that forms the Moon)
    const debrisGeo = new THREE.RingGeometry(14, 30, 64);
    const debrisMat = new THREE.MeshBasicMaterial({
      color: 0xf472b6,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending
    });
    const debrisRing = new THREE.Mesh(debrisGeo, debrisMat);
    debrisRing.rotation.x = Math.PI / 2.5;
    group.add(debrisRing);

    // Molten young Moon coalescing
    const moonGeo = new THREE.SphereGeometry(3.6, 24, 24);
    const moonMat = new THREE.MeshStandardMaterial({
      color: 0xff7744,
      emissive: 0xaa2200,
      emissiveIntensity: 0.5
    });
    const moon = new THREE.Mesh(moonGeo, moonMat);
    group.add(moon);

    this.animatedObjects.push({
      update: (time) => {
        earth.rotation.y = time * 0.12;
        debrisRing.rotation.z = time * 0.3;

        const moonAngle = time * 0.35;
        const moonRadius = 24;
        moon.position.set(
          Math.cos(moonAngle) * moonRadius - 6,
          Math.sin(moonAngle) * 6,
          Math.sin(moonAngle) * moonRadius
        );
        moon.rotation.y = time * 0.2;
      }
    });
  }

  // Station 6: Primordial Oceans & First Life
  private buildOceanLifeStation(group: THREE.Group) {
    // Ocean planet with waving surface
    const oceanGeo = new THREE.SphereGeometry(11, 48, 48);
    const oceanMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.15,
      metalness: 0.3,
      emissive: 0x0369a1,
      emissiveIntensity: 0.3
    });
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    group.add(ocean);

    // Glowing hydrothermal vent plumes & single-cell cyanobacteria particles
    const bubbleCount = 700;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(bubbleCount * 3);
    const colors = new Float32Array(bubbleCount * 3);

    for (let i = 0; i < bubbleCount; i++) {
      const radius = 11.5 + Math.random() * 7;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);

      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = radius * Math.cos(phi);

      // Bioluminescent cyan & gold
      if (Math.random() > 0.3) {
        colors[i * 3] = 0.05; colors[i * 3 + 1] = 0.9; colors[i * 3 + 2] = 0.95;
      } else {
        colors[i * 3] = 0.95; colors[i * 3 + 1] = 0.8; colors[i * 3 + 2] = 0.2;
      }
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const pMat = new THREE.PointsMaterial({
      size: 1.8,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });
    const bioParticles = new THREE.Points(geo, pMat);
    group.add(bioParticles);

    this.animatedObjects.push({
      update: (time) => {
        ocean.rotation.y = time * 0.06;
        bioParticles.rotation.y = time * 0.12;
        bioParticles.rotation.x = Math.sin(time * 0.3) * 0.1;
      }
    });
  }

  // Station 7: Age of the Dinosaurs
  private buildDinosaursStation(group: THREE.Group) {
    // Lush green prehistoric globe
    const landGeo = new THREE.SphereGeometry(11.5, 36, 36);
    const landMat = new THREE.MeshStandardMaterial({
      color: 0x15803d,
      roughness: 0.85
    });
    const land = new THREE.Mesh(landGeo, landMat);
    group.add(land);

    // Prehistoric Cycad / Fern trees
    const treeGroup = new THREE.Group();
    for (let t = 0; t < 18; t++) {
      const trunkGeo = new THREE.CylinderGeometry(0.2, 0.4, 3, 6);
      const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f });
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);

      const foliageGeo = new THREE.ConeGeometry(1.5, 3.5, 6);
      const foliageMat = new THREE.MeshStandardMaterial({ color: 0x22c55e });
      const foliage = new THREE.Mesh(foliageGeo, foliageMat);
      foliage.position.y = 2.5;

      const tree = new THREE.Group();
      tree.add(trunk);
      tree.add(foliage);

      const angle = (t / 18) * Math.PI * 2;
      const rad = 11.2;
      tree.position.set(Math.cos(angle) * rad, 1, Math.sin(angle) * rad);
      tree.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tree.position.clone().normalize());
      treeGroup.add(tree);
    }
    group.add(treeGroup);

    // Procedural Low-poly Sauropod Dinosaur
    const dino = new THREE.Group();
    // Body
    const bodyGeo = new THREE.BoxGeometry(2.5, 2, 4);
    const dinoMat = new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.6 });
    const body = new THREE.Mesh(bodyGeo, dinoMat);
    dino.add(body);

    // Long Neck & Head
    const neckGeo = new THREE.CylinderGeometry(0.5, 0.9, 4.5, 6);
    const neck = new THREE.Mesh(neckGeo, dinoMat);
    neck.position.set(0, 2.8, 2.2);
    neck.rotation.x = -0.4;
    dino.add(neck);

    const headGeo = new THREE.BoxGeometry(0.9, 0.8, 1.6);
    const head = new THREE.Mesh(headGeo, dinoMat);
    head.position.set(0, 4.8, 3.2);
    dino.add(head);

    // Tail
    const tailGeo = new THREE.ConeGeometry(0.6, 5, 6);
    const tail = new THREE.Mesh(tailGeo, dinoMat);
    tail.position.set(0, 0.2, -3.8);
    tail.rotation.x = -1.3;
    dino.add(tail);

    // Legs
    const legGeo = new THREE.BoxGeometry(0.7, 2.2, 0.7);
    const legFL = new THREE.Mesh(legGeo, dinoMat);
    legFL.position.set(1.1, -1.8, 1.2);
    const legFR = new THREE.Mesh(legGeo, dinoMat);
    legFR.position.set(-1.1, -1.8, 1.2);
    const legBL = new THREE.Mesh(legGeo, dinoMat);
    legBL.position.set(1.1, -1.8, -1.2);
    const legBR = new THREE.Mesh(legGeo, dinoMat);
    legBR.position.set(-1.1, -1.8, -1.2);
    dino.add(legFL, legFR, legBL, legBR);

    dino.position.set(0, 13.5, 0);
    dino.scale.setScalar(0.75);
    group.add(dino);

    // Chicxulub meteor streak in the sky
    const streakGeo = new THREE.CylinderGeometry(0.1, 0.8, 18, 8);
    const streakMat = new THREE.MeshBasicMaterial({
      color: 0xff4400,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    });
    const meteorStreak = new THREE.Mesh(streakGeo, streakMat);
    meteorStreak.position.set(18, 20, 10);
    meteorStreak.rotation.z = Math.PI / 4;
    group.add(meteorStreak);

    this.animatedObjects.push({
      update: (time) => {
        // Walking animation
        legFL.rotation.x = Math.sin(time * 3) * 0.4;
        legFR.rotation.x = -Math.sin(time * 3) * 0.4;
        legBL.rotation.x = -Math.sin(time * 3) * 0.4;
        legBR.rotation.x = Math.sin(time * 3) * 0.4;

        tail.rotation.y = Math.sin(time * 2.5) * 0.3;
        head.rotation.y = Math.sin(time * 1.5) * 0.2;
        head.position.y = 4.8 + Math.sin(time * 3) * 0.2;

        land.rotation.y = time * 0.04;
        treeGroup.rotation.y = time * 0.04;
      }
    });
  }

  // Station 8: The Spark of Humanity / Campfire
  private buildCampfireStation(group: THREE.Group) {
    // Savannah rocky ground
    const groundGeo = new THREE.CylinderGeometry(14, 14, 1.5, 32);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x271e16,
      roughness: 0.95
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.position.y = -1;
    group.add(ground);

    // Stone ring around fire
    const stoneCount = 10;
    for (let s = 0; s < stoneCount; s++) {
      const stoneGeo = new THREE.DodecahedronGeometry(0.8 + Math.random() * 0.4);
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0x57534e });
      const stone = new THREE.Mesh(stoneGeo, stoneMat);
      const angle = (s / stoneCount) * Math.PI * 2;
      stone.position.set(Math.cos(angle) * 3.2, 0.2, Math.sin(angle) * 3.2);
      group.add(stone);
    }

    // Campfire wood logs
    for (let l = 0; l < 4; l++) {
      const logGeo = new THREE.CylinderGeometry(0.3, 0.3, 3.5, 6);
      const logMat = new THREE.MeshStandardMaterial({ color: 0x451a03 });
      const log = new THREE.Mesh(logGeo, logMat);
      log.rotation.z = Math.PI / 4;
      log.rotation.y = (l / 4) * Math.PI * 2;
      log.position.y = 0.4;
      group.add(log);
    }

    // Dancing fire flame particles
    const flameCount = 300;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(flameCount * 3);
    const colors = new Float32Array(flameCount * 3);
    const lifetimes = new Float32Array(flameCount);

    for (let i = 0; i < flameCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 1.5;
      pos[i * 3 + 1] = Math.random() * 4;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 1.5;
      lifetimes[i] = Math.random();

      colors[i * 3] = 1.0;
      colors[i * 3 + 1] = 0.4 + Math.random() * 0.5;
      colors[i * 3 + 2] = 0.05;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const flameMat = new THREE.PointsMaterial({
      size: 1.6,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    });
    const flames = new THREE.Points(geo, flameMat);
    group.add(flames);

    // Warm flickering point light
    const fireLight = new THREE.PointLight(0xf97316, 4, 35);
    fireLight.position.set(0, 2, 0);
    group.add(fireLight);

    // Hominid watcher silhouette
    const human = new THREE.Group();
    const torsoGeo = new THREE.CylinderGeometry(0.6, 0.4, 2.5, 8);
    const hMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
    const torso = new THREE.Mesh(torsoGeo, hMat);
    torso.position.y = 1.25;

    const headGeo = new THREE.SphereGeometry(0.55, 12, 12);
    const head = new THREE.Mesh(headGeo, hMat);
    head.position.y = 2.9;

    human.add(torso);
    human.add(head);
    human.position.set(5.5, 0, 2);
    human.lookAt(0, 1, 0);
    group.add(human);

    this.animatedObjects.push({
      update: (time) => {
        // Flickering flame physics
        const positions = flames.geometry.attributes.position.array as Float32Array;
        for (let i = 0; i < flameCount; i++) {
          positions[i * 3 + 1] += 0.08;
          positions[i * 3] += (Math.random() - 0.5) * 0.04;
          positions[i * 3 + 2] += (Math.random() - 0.5) * 0.04;

          if (positions[i * 3 + 1] > 4.5) {
            positions[i * 3 + 1] = 0.2;
            positions[i * 3] = (Math.random() - 0.5) * 1.2;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 1.2;
          }
        }
        flames.geometry.attributes.position.needsUpdate = true;

        fireLight.intensity = 3.5 + Math.sin(time * 18) * 0.8 + Math.cos(time * 31) * 0.4;
      }
    });
  }

  // Station 9: Modern Civilization & The Space Age
  private buildModernEarthStation(group: THREE.Group) {
    // Earth Night Globe
    const globeGeo = new THREE.SphereGeometry(12, 48, 48);
    const globeMat = new THREE.MeshStandardMaterial({
      color: 0x090d16,
      roughness: 0.7,
      metalness: 0.1
    });
    const globe = new THREE.Mesh(globeGeo, globeMat);
    group.add(globe);

    // Glowing city light dots
    const cityCount = 900;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(cityCount * 3);
    const col = new Float32Array(cityCount * 3);

    for (let i = 0; i < cityCount; i++) {
      const radius = 12.05;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);

      pos[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = radius * Math.cos(phi);

      col[i * 3] = 0.98;
      col[i * 3 + 1] = 0.85;
      col[i * 3 + 2] = 0.5;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    const cityMat = new THREE.PointsMaterial({
      size: 1.8,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    });
    const cities = new THREE.Points(geo, cityMat);
    group.add(cities);

    // Orbiting satellites and communication network lines
    const orbitCount = 4;
    const orbits: THREE.Mesh[] = [];
    for (let o = 0; o < orbitCount; o++) {
      const orbGeo = new THREE.RingGeometry(15 + o * 3, 15.2 + o * 3, 64);
      const orbMat = new THREE.MeshBasicMaterial({
        color: 0x818cf8,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.35
      });
      const orbMesh = new THREE.Mesh(orbGeo, orbMat);
      orbMesh.rotation.x = Math.PI / 2 + (o * 0.4);
      orbMesh.rotation.y = o * 0.3;
      group.add(orbMesh);
      orbits.push(orbMesh);
    }

    // Spacecraft with solar panels
    const sat = new THREE.Group();
    const satBody = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 1.2), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
    const panelL = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 0.8), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    panelL.position.x = 1.6;
    const panelR = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 0.8), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    panelR.position.x = -1.6;
    sat.add(satBody, panelL, panelR);
    group.add(sat);

    this.animatedObjects.push({
      update: (time) => {
        globe.rotation.y = time * 0.05;
        cities.rotation.y = time * 0.05;

        const satAngle = time * 0.5;
        const satR = 17;
        sat.position.set(
          Math.cos(satAngle) * satR,
          Math.sin(satAngle * 1.5) * 4,
          Math.sin(satAngle) * satR
        );
        sat.rotation.y = time * 0.8;
      }
    });
  }

  // Station 10: Epilogue & Spiral Galaxy
  private buildGalaxyStation(group: THREE.Group) {
    // Volumetric Spiral Milky Way with thousands of stellar points
    const starCount = 3500;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);

    const numArms = 3;
    const armFactor = 0.25;

    for (let i = 0; i < starCount; i++) {
      const dist = Math.pow(Math.random(), 2) * 85 + 2;
      const arm = i % numArms;
      const angle = arm * ((Math.PI * 2) / numArms) + dist * armFactor + (Math.random() - 0.5) * 0.6;

      pos[i * 3] = Math.cos(angle) * dist;
      pos[i * 3 + 1] = (Math.random() - 0.5) * (18 - dist * 0.15);
      pos[i * 3 + 2] = Math.sin(angle) * dist;

      // Color from galactic golden core to ethereal violet/cyan outer arms
      if (dist < 18) {
        colors[i * 3] = 1.0;
        colors[i * 3 + 1] = 0.85;
        colors[i * 3 + 2] = 0.5;
      } else {
        colors[i * 3] = 0.7 + Math.random() * 0.3;
        colors[i * 3 + 1] = 0.4 + Math.random() * 0.4;
        colors[i * 3 + 2] = 1.0;
      }
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const pMat = new THREE.PointsMaterial({
      size: 2.2,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    });
    const galaxyPoints = new THREE.Points(geo, pMat);
    galaxyPoints.rotation.x = 0.45;
    group.add(galaxyPoints);

    // Supermassive Galactic Core
    const coreGeo = new THREE.SphereGeometry(6, 32, 32);
    const coreMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      blending: THREE.AdditiveBlending
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    group.add(core);

    const coreLight = new THREE.PointLight(0xe9d5ff, 6, 300);
    group.add(coreLight);

    this.animatedObjects.push({
      update: (time) => {
        galaxyPoints.rotation.y = time * 0.08;
        core.scale.setScalar(1 + Math.sin(time * 2) * 0.08);
      }
    });
  }

  // ==========================================
  // SCROLL & INTERACTION CONTROLS
  // ==========================================

  public setProgress(progress: number) {
    this.targetProgress = Math.max(0, Math.min(1, progress));
  }

  public getProgress(): number {
    return this.currentProgress;
  }

  public triggerZoomPunch() {
    this.zoomPunchVelocity = 1.6;
  }

  private handleMouseMove(e: MouseEvent) {
    const halfW = window.innerWidth / 2;
    const halfH = window.innerHeight / 2;
    this.targetMouseX = (e.clientX - halfW) / halfW;
    this.targetMouseY = (e.clientY - halfH) / halfH;
  }

  private handleResize() {
    if (!this.container) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  // ==========================================
  // RENDER LOOP & CAMERA KINEMATICS
  // ==========================================

  private animate() {
    this.animationFrameId = requestAnimationFrame(() => this.animate());

    const delta = Math.min(0.05, this.clock.getDelta());
    const time = this.clock.getElapsedTime();

    // Silky smooth framerate-independent exponential damping for progress
    const progressFactor = 1 - Math.exp(-6.5 * delta);
    this.currentProgress += (this.targetProgress - this.currentProgress) * progressFactor;

    // Zoom punch smooth spring physics
    this.zoomPunchIntensity += this.zoomPunchVelocity;
    this.zoomPunchVelocity -= this.zoomPunchIntensity * 0.20; // Restoring spring force
    this.zoomPunchVelocity *= 0.80; // Viscous damping

    // Smooth responsive mouse parallax with gentle easing
    const mouseFactor = 1 - Math.exp(-4.5 * delta);
    this.mouseX += (this.targetMouseX - this.mouseX) * mouseFactor;
    this.mouseY += (this.targetMouseY - this.mouseY) * mouseFactor;

    // Camera trajectory along spline
    const t = Math.max(0, Math.min(0.999, this.currentProgress));
    const rawCamPos = this.splinePath.getPointAt(t);

    // Continuous smooth forward tangent vector along spline
    const tangent = this.splinePath.getTangentAt(t).normalize();
    const forwardLookDist = 60;
    const rawLookAt = rawCamPos.clone().add(tangent.clone().multiplyScalar(forwardLookDist));

    // Zero-G Organic Floating Harmonics
    const floatX = Math.sin(time * 0.45) * 1.8 + Math.cos(time * 0.2) * 1.0;
    const floatY = Math.cos(time * 0.4) * 1.4 + Math.sin(time * 0.6) * 0.7;

    // Desired Camera Position & LookAt with Zoom Punch and Mouse Parallax
    const desiredCamPos = rawCamPos.clone()
      .add(tangent.clone().multiplyScalar(this.zoomPunchIntensity * 15))
      .add(new THREE.Vector3(this.mouseX * 6 + floatX, -this.mouseY * 4 + floatY, 0));

    const desiredLookAt = rawLookAt.clone()
      .add(new THREE.Vector3(this.mouseX * 8 + floatX * 0.4, -this.mouseY * 6 + floatY * 0.4, 0));

    // Sub-frame exponential smoothing for absolute zero jitter
    const camDamp = 1 - Math.exp(-10.0 * delta);
    this.currentCameraPos.lerp(desiredCamPos, camDamp);
    this.currentLookAt.lerp(desiredLookAt, camDamp);

    this.camera.position.copy(this.currentCameraPos);
    this.camera.lookAt(this.currentLookAt);

    // Dynamic FOV pull during zoom punch
    this.camera.fov = 55 - this.zoomPunchIntensity * 5;
    this.camera.updateProjectionMatrix();

    // Station cross-fading & active detection
    const stationIndex = Math.min(10, Math.floor(this.currentProgress * 10 + 0.5));
    if (stationIndex !== this.currentActiveStationIndex) {
      this.currentActiveStationIndex = stationIndex;
      if (this.onStationChangeCallback) {
        this.onStationChangeCallback(stationIndex);
      }
    }

    // Distance fade for stations
    this.stationGroups.forEach((group) => {
      const dist = this.camera.position.distanceTo(group.position);
      group.visible = dist <= 650;
    });

    // Update procedural animations
    this.animatedObjects.forEach((obj) => obj.update(time, delta));

    // Render frame
    this.renderer.render(this.scene, this.camera);
  }

  public destroy() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('mousemove', this.handleMouseMove);

    if (this.renderer && this.renderer.domElement && this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
    this.renderer.dispose();
  }
}
