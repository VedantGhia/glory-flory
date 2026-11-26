import * as THREE from 'three';

// Two layers of soft, cupped petals: one behind the wordmark, one in front,
// so petals genuinely drift around it. They lean away from the pointer and
// scatter outward as the visitor starts to scroll.

const COLORS = ['#f6c3b6', '#f3b0a0', '#f8d6cc', '#efb3b6', '#eaa68f', '#f5dfd4', '#f1c0ab', '#e8a3a8'];

const vert = /* glsl */ `
  attribute vec3 iColor;
  attribute float iFade;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormalV;
  varying vec3 vColor;
  varying float vFade;
  void main() {
    vUv = uv;
    vColor = iColor;
    vFade = iFade;
    vec3 p = position;
    // cup across the width, curl along the length
    float cx = (uv.x - 0.5) * 2.0;
    float cup = 0.16 * cx * cx;
    float curl = 0.22 * uv.y * uv.y;
    p.z += cup + curl;
    vec3 n = normalize(vec3(-0.32 * cx, -0.44 * uv.y, 1.0));
    vNormalV = normalize(normalMatrix * mat3(instanceMatrix) * n);
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.0);
  }
`;

const frag = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  varying vec3 vNormalV;
  varying vec3 vColor;
  varying float vFade;
  uniform float uOpacity;
  void main() {
    // petal outline: narrow at the base, full in the middle, soft notch at the tip
    float y = vUv.y;
    float halfW = 0.5 * pow(sin(3.14159 * pow(y, 0.72)), 0.85);
    float notch = 0.05 * smoothstep(0.86, 1.0, y) * (1.0 - smoothstep(0.0, 0.09, abs(vUv.x - 0.5)));
    float edge = abs(vUv.x - 0.5);
    float mask = 1.0 - smoothstep(halfW - 0.045, halfW, edge);
    mask *= 1.0 - smoothstep(0.93 - notch * 4.0, 1.0 - notch * 4.0, y);
    if (mask < 0.01) discard;
    vec3 n = normalize(vNormalV);
    vec3 L = normalize(vec3(-0.35, 0.6, 0.72));
    float diff = 0.84 + 0.2 * abs(dot(n, L));
    // deeper at the base, lighter toward the tip, faint centre vein
    vec3 base = vColor * 0.93;
    vec3 tip = mix(vColor, vec3(1.0, 0.975, 0.965), 0.42);
    vec3 col = mix(base, tip, smoothstep(0.0, 0.85, y));
    col *= 1.0 - 0.05 * (1.0 - smoothstep(0.0, 0.04, edge)) * smoothstep(0.1, 0.7, y);
    col *= diff;
    col += 0.06 * pow(1.0 - abs(n.z), 2.0);
    gl_FragColor = vec4(col, mask * 0.94 * uOpacity * vFade);
  }
`;

function rand(a, b) {
  return a + Math.random() * (b - a);
}

class Layer {
  constructor(canvas, count, zRange, sizeRange) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    this.renderer.setClearColor(0x000000, 0);
    this.scene = new THREE.Scene();
    const geo = new THREE.PlaneGeometry(1, 1.35, 10, 12);
    geo.translate(0, 0.675, 0); // pivot at the base
    // remap uv.y to 0 at base
    this.uniforms = { uTime: { value: 0 }, uOpacity: { value: 1 } };
    const mat = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      uniforms: this.uniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.mesh = new THREE.InstancedMesh(geo, mat, count);
    this.mesh.frustumCulled = false;
    const colors = new Float32Array(count * 3);
    const fades = new Float32Array(count).fill(1);
    const c = new THREE.Color();
    this.petals = [];
    for (let i = 0; i < count; i++) {
      c.set(COLORS[i % COLORS.length]);
      colors.set([c.r, c.g, c.b], i * 3);
      const home = new THREE.Vector3(rand(-7.5, 7.5), rand(-4.2, 4.2), rand(zRange[0], zRange[1]));
      this.petals.push({
        home,
        pos: home.clone(),
        vel: new THREE.Vector3(),
        push: new THREE.Vector3(),
        size: rand(sizeRange[0], sizeRange[1]),
        rot: new THREE.Euler(rand(0, 6.28), rand(0, 6.28), rand(0, 6.28)),
        spin: new THREE.Vector3(rand(-0.25, 0.25), rand(-0.35, 0.35), rand(-0.2, 0.2)),
        drift: new THREE.Vector3(rand(-0.12, 0.12), rand(0.05, 0.16), 0),
        phase: rand(0, 6.28),
        kick: 0,
        out: new THREE.Vector3(home.x, home.y + 1.5, 0).normalize().multiplyScalar(rand(7, 12)),
        delay: rand(0, 0.35),
      });
    }
    geo.setAttribute('iColor', new THREE.InstancedBufferAttribute(colors, 3));
    this.fadeAttr = new THREE.InstancedBufferAttribute(fades, 1);
    geo.setAttribute('iFade', this.fadeAttr);
    this.scene.add(this.mesh);
    this.dummy = new THREE.Object3D();
    this.prevHit = new THREE.Vector3();
    this.hadHit = false;
    this.pv = new THREE.Vector2(); // pointer velocity on this layer's plane
  }
}

export class PetalField {
  constructor(backCanvas, frontCanvas, { reduced = false } = {}) {
    this.reduced = reduced;
    const small = window.innerWidth < 700;
    this.layers = [
      new Layer(backCanvas, small ? 60 : 110, [-5, 0.6], [0.36, 0.66]),
      new Layer(frontCanvas, small ? 14 : 26, [2.2, 4.4], [0.34, 0.54]),
    ];
    this.camera = new THREE.PerspectiveCamera(35, 1, 0.1, 60);
    this.camera.position.set(0, 0, 14);
    this.pointer = new THREE.Vector2(0, 0);
    this.pointerActive = false;
    this.camTarget = new THREE.Vector2();
    this.scatter = 0;
    this.intro = 0; // 0 -> 1 fade-in after the wordmark assembles
    this.running = false;
    this.clock = new THREE.Clock();
    this.ray = new THREE.Raycaster();
    this.plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    this.hit = new THREE.Vector3();
    this.tick = this.tick.bind(this);
  }

  resize(w, h) {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    this.camera.aspect = w / h;
    // keep the field filling narrow screens
    this.camera.fov = w / h < 0.8 ? 50 : 35;
    this.camera.updateProjectionMatrix();
    for (const l of this.layers) {
      l.renderer.setPixelRatio(dpr);
      l.renderer.setSize(w, h, false);
    }
    if (!this.running) this.render(0);
  }

  setPointer(nx, ny) {
    this.pointer.set(nx, ny);
    this.pointerActive = true;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.clock.getDelta();
    requestAnimationFrame(this.tick);
  }

  stop() {
    this.running = false;
  }

  tick() {
    if (!this.running) return;
    const dt = Math.min(this.clock.getDelta(), 1 / 30);
    this.render(dt);
    requestAnimationFrame(this.tick);
  }

  render(dt) {
    const t = this.clock.elapsedTime;
    const cam = this.camera;
    if (!this.reduced) {
      this.camTarget.set(this.pointer.x * 0.9, this.pointer.y * 0.5);
      cam.position.x += (this.camTarget.x - cam.position.x) * Math.min(1, dt * 2.5);
      cam.position.y += (this.camTarget.y - cam.position.y) * Math.min(1, dt * 2.5);
      cam.lookAt(0, 0, 0);
    }
    const sc = this.scatter;
    const intro = this.intro;
    for (const layer of this.layers) {
      // where the pointer meets this layer's average depth
      this.ray.setFromCamera(this.pointer, cam);
      this.plane.constant = layer === this.layers[1] ? -3.2 : 1.5;
      const hasHit = this.pointerActive && this.ray.ray.intersectPlane(this.plane, this.hit);
      if (hasHit && layer.hadHit && dt > 0) {
        const vx = (this.hit.x - layer.prevHit.x) / dt;
        const vy = (this.hit.y - layer.prevHit.y) / dt;
        const k = Math.min(1, dt * 12);
        layer.pv.x += (Math.max(-30, Math.min(30, vx)) - layer.pv.x) * k;
        layer.pv.y += (Math.max(-30, Math.min(30, vy)) - layer.pv.y) * k;
      } else {
        layer.pv.multiplyScalar(0.9);
      }
      if (hasHit) { layer.prevHit.copy(this.hit); layer.hadHit = true; }
      const { dummy } = layer;
      for (let i = 0; i < layer.petals.length; i++) {
        const p = layer.petals[i];
        if (!this.reduced) {
          // gentle drift with wrap-around
          p.home.x += p.drift.x * dt;
          p.home.y += p.drift.y * dt * 0.6;
          if (p.home.y > 4.8) p.home.y = -4.8;
          if (p.home.x > 8) p.home.x = -8;
          if (p.home.x < -8) p.home.x = 8;
          // pushed away from the pointer and dragged along its wake, then
          // springing slowly back home so the disturbance lingers
          p.push.set(0, 0, 0);
          if (hasHit) {
            const dx = p.pos.x - this.hit.x;
            const dy = p.pos.y - this.hit.y;
            const d2 = dx * dx + dy * dy;
            const r = 3.4;
            if (d2 < r * r) {
              const d = Math.sqrt(d2);
              const falloff = 1 - d / r;
              const f = falloff * falloff * 46;
              const inv = 1 / Math.max(d, 0.15);
              p.push.set(dx * inv * f + layer.pv.x * falloff * 5.5, dy * inv * f + layer.pv.y * falloff * 5.5, 0);
              p.kick += falloff * (Math.abs(layer.pv.x) + Math.abs(layer.pv.y) + 2) * dt * 1.6;
            }
          }
          const target = p.home;
          p.vel.x += ((target.x - p.pos.x) * 3.2 + p.push.x) * dt;
          p.vel.y += ((target.y - p.pos.y) * 3.2 + p.push.y) * dt;
          p.vel.multiplyScalar(Math.exp(-dt * 2.4));
          p.pos.x += p.vel.x * dt;
          p.pos.y += p.vel.y * dt;
          p.pos.z = p.home.z;
          p.kick *= Math.exp(-dt * 1.8);
          p.rot.x += p.kick * dt * 3 + p.vel.y * dt * 0.25;
          p.rot.y += p.kick * dt * 2.2 + p.vel.x * dt * 0.25;
          p.rot.x += p.spin.x * dt + p.vel.y * dt * 0.08;
          p.rot.y += p.spin.y * dt + p.vel.x * dt * 0.08;
          p.rot.z += p.spin.z * dt;
        }
        // scatter outward as the scroll begins
        const s = Math.min(1, Math.max(0, (sc - p.delay * 0.5) / (1 - p.delay * 0.5)));
        const e = s * s * (3 - 2 * s);
        const flutter = this.reduced ? 0 : Math.sin(t * 1.3 + p.phase) * 0.06;
        dummy.position.set(
          p.pos.x + p.out.x * e,
          p.pos.y + p.out.y * e + flutter,
          p.pos.z + 3 * e,
        );
        dummy.rotation.set(p.rot.x + e * 2.4, p.rot.y + e * 1.8, p.rot.z);
        const grow = 0.85 + 0.15 * intro;
        dummy.scale.setScalar(p.size * grow);
        dummy.updateMatrix();
        layer.mesh.setMatrixAt(i, dummy.matrix);
        const pIntro = Math.min(1, Math.max(0, intro * 1.6 - (i % 7) * 0.08));
        layer.fadeAttr.array[i] = pIntro * (1 - e);
      }
      layer.mesh.instanceMatrix.needsUpdate = true;
      layer.fadeAttr.needsUpdate = true;
      layer.uniforms.uTime.value = t;
      layer.renderer.render(layer.scene, cam);
    }
  }

  dispose() {
    this.stop();
    for (const l of this.layers) {
      l.mesh.geometry.dispose();
      l.mesh.material.dispose();
      l.renderer.dispose();
    }
  }
}
