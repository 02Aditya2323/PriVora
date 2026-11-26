import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Hero visual: a live "encryption core" — a particle shell wrapped around a
 * wireframe vault, rendered with three.js.
 *
 * Performance and compatibility notes:
 * - three.js is code-split (lazy import in the hero) so it never blocks first paint.
 * - Particle count adapts to viewport width and hardware concurrency.
 * - Device pixel ratio is capped, the loop pauses off-screen and on hidden tabs.
 * - `prefers-reduced-motion` renders a single static frame.
 * - If WebGL2 is unavailable (or context creation fails), the CSS orb fallback stays.
 */
export default function VaultCore({ className = '' }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const smallScreen = window.innerWidth < 760;
    const lowPower =
      (navigator.hardwareConcurrency ?? 8) <= 4 || smallScreen;
    const particleCount = smallScreen ? 2200 : lowPower ? 3800 : 6200;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
        failIfMajorPerformanceCaveat: false,
      });
    } catch {
      return; // CSS fallback remains visible
    }

    const dpr = Math.min(window.devicePixelRatio || 1, smallScreen ? 1.5 : 1.7);
    renderer.setPixelRatio(dpr);
    renderer.setClearAlpha(0);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.setAttribute('role', 'presentation');
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    const baseZ = smallScreen ? 11.8 : 9.4;
    camera.position.set(0, 0, baseZ);

    const group = new THREE.Group();
    group.rotation.x = 0.18;
    scene.add(group);

    /* ------------------------------------------------------------------ *
     * Particle shell
     * ------------------------------------------------------------------ */
    const positions = new Float32Array(particleCount * 3);
    const seeds = new Float32Array(particleCount);
    const scales = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i += 1) {
      const isRing = i % 10 >= 7;

      if (isRing) {
        const theta = Math.random() * Math.PI * 2;
        const radius = 3.0 + (Math.random() - 0.5) * 0.52;
        positions[i * 3] = Math.cos(theta) * radius;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 0.14;
        positions[i * 3 + 2] = Math.sin(theta) * radius;
      } else {
        // Uniform-ish distribution on a sphere shell.
        const u = Math.random() * 2 - 1;
        const theta = Math.random() * Math.PI * 2;
        const radius = 2.42 + (Math.random() - 0.5) * 0.6;
        const ring = Math.sqrt(Math.max(0, 1 - u * u));
        positions[i * 3] = Math.cos(theta) * ring * radius;
        positions[i * 3 + 1] = u * radius * 0.9;
        positions[i * 3 + 2] = Math.sin(theta) * ring * radius;
      }

      seeds[i] = Math.random();
      scales[i] = 0.4 + Math.random() * 1.15;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));

    const uniforms = {
      uTime: { value: reduced ? 2.4 : 0 },
      uSize: { value: smallScreen ? 15 : 13 },
      uPixelRatio: { value: dpr },
      uMouse: { value: new THREE.Vector2() },
      uLight: { value: document.documentElement.getAttribute('data-theme') === 'light' ? 1 : 0 },
    };

    const pointMaterial = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending:
        uniforms.uLight.value === 1 ? THREE.NormalBlending : THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uSize;
        uniform float uPixelRatio;
        uniform vec2 uMouse;

        attribute float aSeed;
        attribute float aScale;

        varying float vSeed;
        varying float vDepth;

        void main() {
          vSeed = aSeed;

          vec3 p = position;
          float t = uTime * 0.24;

          // Slow differential orbital drift.
          float angle = t * (0.12 + aSeed * 0.24);
          float c = cos(angle);
          float s = sin(angle);
          p.xz = mat2(c, -s, s, c) * p.xz;

          // Breathing shell.
          p.y += sin(t * 1.3 + aSeed * 6.2831) * 0.1;
          p += normalize(p) * sin(t * 0.8 + aSeed * 12.0) * 0.055;

          // Pointer parallax, stronger toward the foreground.
          p.x += uMouse.x * (0.18 + aSeed * 0.26);
          p.y += uMouse.y * (0.18 + aSeed * 0.26);

          vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mvPosition;

          float dist = max(-mvPosition.z, 0.001);
          vDepth = smoothstep(15.0, 3.0, dist);
          gl_PointSize = uSize * aScale * uPixelRatio * (6.4 / dist);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uLight;

        varying float vSeed;
        varying float vDepth;

        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);
          if (d > 0.5) discard;

          float alpha = smoothstep(0.5, 0.05, d);

          vec3 darkA = vec3(0.55, 0.48, 1.0);
          vec3 darkB = vec3(0.13, 0.83, 0.93);
          vec3 lightA = vec3(0.36, 0.29, 0.82);
          vec3 lightB = vec3(0.05, 0.42, 0.50);

          vec3 colA = mix(lightA, darkA, 1.0 - uLight);
          vec3 colB = mix(lightB, darkB, 1.0 - uLight);
          vec3 color = mix(colA, colB, smoothstep(0.15, 0.9, vSeed));

          float intensity = mix(0.9, 0.62, uLight);
          gl_FragColor = vec4(color, alpha * vDepth * intensity);
        }
      `,
    });

    const points = new THREE.Points(geometry, pointMaterial);
    group.add(points);

    /* ------------------------------------------------------------------ *
     * Wireframe vault shells + orbital rings
     * ------------------------------------------------------------------ */
    const outerEdges = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(2.58, 1));
    const outerLineMaterial = new THREE.LineBasicMaterial({
      color: uniforms.uLight.value === 1 ? 0x5a4ad1 : 0x8b7bff,
      transparent: true,
      opacity: uniforms.uLight.value === 1 ? 0.16 : 0.22,
      depthWrite: false,
    });
    const outerShell = new THREE.LineSegments(outerEdges, outerLineMaterial);
    group.add(outerShell);

    const innerEdges = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.62, 0));
    const innerLineMaterial = new THREE.LineBasicMaterial({
      color: uniforms.uLight.value === 1 ? 0x0e7490 : 0x22d3ee,
      transparent: true,
      opacity: uniforms.uLight.value === 1 ? 0.2 : 0.16,
      depthWrite: false,
    });
    const innerShell = new THREE.LineSegments(innerEdges, innerLineMaterial);
    group.add(innerShell);

    const ringGeometry = new THREE.TorusGeometry(3.12, 0.0065, 6, 180);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: uniforms.uLight.value === 1 ? 0x8a5a08 : 0x9d8fff,
      transparent: true,
      opacity: uniforms.uLight.value === 1 ? 0.35 : 0.4,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = Math.PI / 2.15;
    group.add(ring);

    const ringTwoMaterial = ringMaterial.clone();
    ringTwoMaterial.opacity = uniforms.uLight.value === 1 ? 0.22 : 0.22;
    const ringTwo = new THREE.Mesh(ringGeometry, ringTwoMaterial);
    ringTwo.scale.setScalar(0.82);
    ringTwo.rotation.x = Math.PI / 2.9;
    ringTwo.rotation.y = 0.6;
    group.add(ringTwo);

    /* ------------------------------------------------------------------ *
     * Soft core glow (canvas texture, no external asset)
     * ------------------------------------------------------------------ */
    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = 256;
    glowCanvas.height = 256;
    const glowContext = glowCanvas.getContext('2d');
    if (glowContext) {
      const gradient = glowContext.createRadialGradient(128, 128, 0, 128, 128, 128);
      gradient.addColorStop(0, 'rgba(150, 136, 255, 0.45)');
      gradient.addColorStop(0.32, 'rgba(110, 92, 255, 0.16)');
      gradient.addColorStop(0.65, 'rgba(34, 211, 238, 0.05)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
      glowContext.fillStyle = gradient;
      glowContext.fillRect(0, 0, 256, 256);
    }
    const glowTexture = new THREE.CanvasTexture(glowCanvas);
    glowTexture.colorSpace = THREE.SRGBColorSpace;

    const glowMaterial = new THREE.SpriteMaterial({
      map: glowTexture,
      transparent: true,
      opacity: uniforms.uLight.value === 1 ? 0.35 : 0.85,
      depthWrite: false,
      blending:
        uniforms.uLight.value === 1 ? THREE.NormalBlending : THREE.AdditiveBlending,
    });
    const glow = new THREE.Sprite(glowMaterial);
    glow.scale.setScalar(9.5);
    scene.add(glow);

    /* ------------------------------------------------------------------ *
     * Sizing
     * ------------------------------------------------------------------ */
    const resize = () => {
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;

      const fit = THREE.MathUtils.clamp(camera.aspect * 0.72, 0.6, 1);
      group.scale.setScalar(fit);
      glow.scale.setScalar(9.5 * Math.max(fit, 0.7));
      camera.updateProjectionMatrix();
    };

    resize();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(host);

    /* ------------------------------------------------------------------ *
     * Pointer parallax
     * ------------------------------------------------------------------ */
    const pointer = { x: 0, y: 0 };
    const cameraOffset = { x: 0, y: 0 };

    const onPointerMove = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
      uniforms.uMouse.value.set(pointer.x, -pointer.y);
    };

    if (!reduced) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
    }

    /* ------------------------------------------------------------------ *
     * Theme sync
     * ------------------------------------------------------------------ */
    const applyTheme = () => {
      const light = document.documentElement.getAttribute('data-theme') === 'light';
      uniforms.uLight.value = light ? 1 : 0;

      pointMaterial.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      pointMaterial.needsUpdate = true;

      outerLineMaterial.color.set(light ? 0x5a4ad1 : 0x8b7bff);
      outerLineMaterial.opacity = light ? 0.15 : 0.22;
      innerLineMaterial.color.set(light ? 0x0e7490 : 0x22d3ee);
      innerLineMaterial.opacity = light ? 0.2 : 0.16;
      ringMaterial.color.set(light ? 0x8a5a08 : 0x9d8fff);
      ringMaterial.opacity = light ? 0.32 : 0.4;
      ringTwoMaterial.color.set(light ? 0x8a5a08 : 0x9d8fff);
      ringTwoMaterial.opacity = light ? 0.2 : 0.22;

      glowMaterial.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      glowMaterial.opacity = light ? 0.3 : 0.85;
      glowMaterial.needsUpdate = true;
    };

    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    /* ------------------------------------------------------------------ *
     * Render loop, paused when off-screen or hidden
     * ------------------------------------------------------------------ */
    let rafId = 0;
    let lastFrame = performance.now();
    let onScreen = true;

    const renderFrame = (now: number) => {
      const delta = Math.min((now - lastFrame) / 1000, 0.05);
      lastFrame = now;

      uniforms.uTime.value += delta;

      cameraOffset.x += (pointer.x * 0.55 - cameraOffset.x) * 0.045;
      cameraOffset.y += (-pointer.y * 0.4 - cameraOffset.y) * 0.045;
      camera.position.x = cameraOffset.x;
      camera.position.y = cameraOffset.y;
      camera.lookAt(0, 0, 0);

      group.rotation.y += delta * 0.075;
      group.rotation.x = 0.18 + Math.sin(uniforms.uTime.value * 0.14) * 0.07;
      ring.rotation.z += delta * 0.11;
      ringTwo.rotation.z -= delta * 0.08;
      innerShell.rotation.y -= delta * 0.18;
      innerShell.rotation.x += delta * 0.06;

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderFrame);
    };

    const start = () => {
      if (reduced || rafId || !onScreen) return;
      lastFrame = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    };

    const stop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    if (reduced) {
      renderer.render(scene, camera);
    } else {
      start();
    }

    const visibilityObserver =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              onScreen = entries.some((entry) => entry.isIntersecting);
              if (onScreen) start();
              else stop();
            },
            { threshold: 0.02 }
          )
        : null;
    visibilityObserver?.observe(host);

    const onVisibilityChange = () => {
      if (document.hidden) stop();
      else if (onScreen) start();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    /* ------------------------------------------------------------------ *
     * Cleanup
     * ------------------------------------------------------------------ */
    return () => {
      stop();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onPointerMove);
      visibilityObserver?.disconnect();
      resizeObserver?.disconnect();
      themeObserver.disconnect();

      geometry.dispose();
      pointMaterial.dispose();
      outerEdges.dispose();
      outerLineMaterial.dispose();
      innerEdges.dispose();
      innerLineMaterial.dispose();
      ringGeometry.dispose();
      ringMaterial.dispose();
      ringTwoMaterial.dispose();
      glowTexture.dispose();
      glowMaterial.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div ref={hostRef} className={`vault-canvas ${className}`.trim()}>
      <div className="vault-fallback" aria-hidden="true">
        <span />
      </div>
    </div>
  );
}
