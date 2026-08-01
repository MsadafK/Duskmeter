<script lang="ts">
  import { onMount, onDestroy } from "svelte";
  import worldRings from "$lib/data/world-rings.json";

  let container: HTMLDivElement;

  function toRad(d: number) { return d * Math.PI / 180 }
  function toXYZ(lat: number, lng: number, r: number) {
    const phi = toRad(lng + 180), theta = toRad(90 - lat);
    const st = Math.sin(theta);
    return [-r * Math.cos(phi) * st, r * Math.cos(theta), r * Math.sin(phi) * st];
  }

  function lngLatToCanvas(lng: number, lat: number, w: number, h: number) {
    return [(lng + 180) / 360 * w, (90 - lat) / 180 * h];
  }

  const landRings = worldRings as [number, number][][];

  interface City { name: string; lat: number; lng: number; pop: number; spread: number; bortle: number }

  const cities: City[] = [
    { name: "New York", lat: 40.71, lng: -74.01, pop: 8.4, spread: 0.25, bortle: 9 },
    { name: "London", lat: 51.51, lng: -0.13, pop: 8.9, spread: 0.22, bortle: 9 },
    { name: "Tokyo", lat: 35.68, lng: 139.69, pop: 13.9, spread: 0.35, bortle: 9 },
    { name: "Shanghai", lat: 31.23, lng: 121.47, pop: 24.9, spread: 0.5, bortle: 9 },
    { name: "São Paulo", lat: -23.55, lng: -46.63, pop: 12.3, spread: 0.35, bortle: 9 },
    { name: "Mumbai", lat: 19.08, lng: 72.88, pop: 12.5, spread: 0.3, bortle: 9 },
    { name: "Delhi", lat: 28.70, lng: 77.10, pop: 16.8, spread: 0.4, bortle: 9 },
    { name: "Beijing", lat: 39.91, lng: 116.40, pop: 21.5, spread: 0.45, bortle: 9 },
    { name: "Cairo", lat: 30.04, lng: 31.24, pop: 9.5, spread: 0.25, bortle: 9 },
    { name: "Los Angeles", lat: 34.05, lng: -118.24, pop: 4.0, spread: 0.3, bortle: 9 },
    { name: "Moscow", lat: 55.76, lng: 37.62, pop: 12.5, spread: 0.3, bortle: 9 },
    { name: "Istanbul", lat: 41.01, lng: 28.98, pop: 15.5, spread: 0.3, bortle: 9 },
    { name: "Paris", lat: 48.86, lng: 2.35, pop: 2.2, spread: 0.15, bortle: 9 },
    { name: "Jakarta", lat: -6.21, lng: 106.85, pop: 10.6, spread: 0.3, bortle: 9 },
    { name: "Karachi", lat: 24.86, lng: 67.01, pop: 14.9, spread: 0.3, bortle: 9 },
    { name: "Seoul", lat: 37.57, lng: 126.98, pop: 9.8, spread: 0.25, bortle: 9 },
    { name: "Mexico City", lat: 19.43, lng: -99.13, pop: 8.9, spread: 0.3, bortle: 9 },
    { name: "Lagos", lat: 6.52, lng: 3.38, pop: 14.9, spread: 0.35, bortle: 9 },
    { name: "Manila", lat: 14.60, lng: 120.98, pop: 13.0, spread: 0.25, bortle: 9 },
    { name: "Dhaka", lat: 23.81, lng: 90.42, pop: 21.0, spread: 0.3, bortle: 9 },
    { name: "Bangkok", lat: 13.76, lng: 100.50, pop: 10.5, spread: 0.25, bortle: 9 },
    { name: "Hong Kong", lat: 22.32, lng: 114.17, pop: 7.5, spread: 0.2, bortle: 9 },
    { name: "Taipei", lat: 25.03, lng: 121.57, pop: 7.0, spread: 0.15, bortle: 9 },
    { name: "Kuala Lumpur", lat: 3.14, lng: 101.69, pop: 7.8, spread: 0.2, bortle: 9 },
    { name: "Singapore", lat: 1.35, lng: 103.82, pop: 5.6, spread: 0.15, bortle: 9 },
    { name: "Buenos Aires", lat: -34.60, lng: -58.38, pop: 15.5, spread: 0.35, bortle: 8 },
    { name: "Kinshasa", lat: -4.33, lng: 15.31, pop: 11.6, spread: 0.2, bortle: 8 },
    { name: "Bogotá", lat: 4.71, lng: -74.07, pop: 10.8, spread: 0.25, bortle: 8 },
    { name: "Lima", lat: -12.06, lng: -77.04, pop: 9.8, spread: 0.2, bortle: 8 },
    { name: "Bangalore", lat: 12.97, lng: 77.59, pop: 12.3, spread: 0.25, bortle: 8 },
    { name: "Rio de Janeiro", lat: -22.91, lng: -43.17, pop: 13.4, spread: 0.3, bortle: 8 },
    { name: "Tehran", lat: 35.69, lng: 51.39, pop: 8.7, spread: 0.2, bortle: 8 },
    { name: "Baghdad", lat: 33.32, lng: 44.36, pop: 8.1, spread: 0.2, bortle: 8 },
    { name: "Riyadh", lat: 24.71, lng: 46.67, pop: 7.0, spread: 0.15, bortle: 8 },
    { name: "Chicago", lat: 41.88, lng: -87.63, pop: 2.7, spread: 0.2, bortle: 8 },
    { name: "Toronto", lat: 43.65, lng: -79.38, pop: 2.9, spread: 0.2, bortle: 8 },
    { name: "Miami", lat: 25.76, lng: -80.19, pop: 6.2, spread: 0.18, bortle: 8 },
    { name: "Madrid", lat: 40.42, lng: -3.70, pop: 3.2, spread: 0.15, bortle: 8 },
    { name: "Rome", lat: 41.90, lng: 12.50, pop: 2.9, spread: 0.1, bortle: 8 },
    { name: "Berlin", lat: 52.52, lng: 13.41, pop: 3.6, spread: 0.12, bortle: 8 },
    { name: "Dubai", lat: 25.20, lng: 55.27, pop: 3.3, spread: 0.15, bortle: 8 },
    { name: "Santiago", lat: -33.45, lng: -70.66, pop: 7.2, spread: 0.18, bortle: 8 },
    { name: "San Francisco", lat: 37.77, lng: -122.42, pop: 0.9, spread: 0.12, bortle: 8 },
    { name: "Johannesburg", lat: -26.20, lng: 28.04, pop: 5.6, spread: 0.15, bortle: 8 },
    { name: "Sydney", lat: -33.87, lng: 151.21, pop: 5.3, spread: 0.2, bortle: 7 },
    { name: "Melbourne", lat: -37.81, lng: 144.96, pop: 5.0, spread: 0.15, bortle: 7 },
    { name: "Cape Town", lat: -33.92, lng: 18.42, pop: 4.6, spread: 0.12, bortle: 7 },
    { name: "Athens", lat: 37.98, lng: 23.73, pop: 3.2, spread: 0.1, bortle: 7 },
    { name: "Seattle", lat: 47.61, lng: -122.33, pop: 4.0, spread: 0.15, bortle: 7 },
    { name: "Amsterdam", lat: 52.37, lng: 4.90, pop: 1.2, spread: 0.08, bortle: 7 },
    { name: "Stockholm", lat: 59.33, lng: 18.07, pop: 1.6, spread: 0.08, bortle: 7 },
  ];

  function cityLightIntensity(c: City): number {
    return Math.min(1, (c.bortle / 9) * (c.pop / 20) * (c.spread / 0.2));
  }

  function cityLabelRank(city: City): number {
    return city.bortle * 10 + city.pop;
  }

  function bortleColorRaw(b: number): [number, number, number] {
    const stops: number[][] = [
      [5, 10, 30],
      [10, 25, 70],
      [15, 45, 120],
      [22, 80, 145],
      [28, 130, 110],
      [100, 170, 45],
      [220, 180, 25],
      [250, 120, 12],
      [240, 40, 15],
    ];
    const t = Math.max(0, Math.min(1, (b - 1) / 8));
    const idx = t * 8;
    const i = Math.min(Math.floor(idx), 7);
    const f = idx - i;
    const a = stops[i], bSt = stops[i + 1];
    return [
      Math.round(a[0] + (bSt[0] - a[0]) * f),
      Math.round(a[1] + (bSt[1] - a[1]) * f),
      Math.round(a[2] + (bSt[2] - a[2]) * f),
    ];
  }

  function buildEarthTexture(w: number, h: number): HTMLCanvasElement {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#080c18";
    ctx.fillRect(0, 0, w, h);

    for (const ring of landRings) {
      if (ring.length < 3) continue;
      const [slng, slat] = ring[0];
      const [sx, sy] = lngLatToCanvas(slng, slat, w, h);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      for (let i = 1; i < ring.length; i++) {
        const [lng, lat] = ring[i];
        const [x, y] = lngLatToCanvas(lng, lat, w, h);
        ctx.lineTo(x, y);
      }
      ctx.closePath();

      const r = 22 + Math.floor(Math.sin(ring[0][0] * 0.12) * 2);
      const g = 32 + Math.floor(Math.cos(ring[0][1] * 0.1) * 3);
      const b = 48 + Math.floor(Math.sin(ring[0][0] * 0.08 + ring[0][1] * 0.06) * 4);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.fill();
      ctx.strokeStyle = "#2e4a6a";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }
    return c;
  }

  function buildEmissiveTexture(w: number, h: number): HTMLCanvasElement {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, w, h);

    for (const city of cities) {
      const intensity = cityLightIntensity(city);
      if (intensity < 0.02) continue;
      const [x, y] = lngLatToCanvas(city.lng, city.lat, w, h);
      const col = bortleColorRaw(city.bortle);
      const innerR = city.spread * w * 0.008 * (0.5 + intensity);

      for (let s = 0; s < 6; s++) {
        const scale = 0.2 + s * 0.7;
        const r = innerR * scale;
        if (r < 0.5) continue;
        const alpha = (0.07 + s * 0.025) * intensity;
        const stopMid = Math.min(1, 0.25 / Math.max(0.25, scale));
        const stopOuter = Math.min(1, 0.8 / Math.max(0.8, scale));

        const g = ctx.createRadialGradient(x, y, r * 0.004, x, y, r);
        g.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${alpha * 2})`);
        g.addColorStop(stopMid, `rgba(${col[0]},${col[1]},${col[2]},${alpha * 0.6})`);
        g.addColorStop(stopOuter, `rgba(${col[0]},${col[1]},${col[2]},${alpha * 0.06})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
    }

    for (const city of cities) {
      const intensity = cityLightIntensity(city);
      if (intensity < 0.15) continue;
      const [x, y] = lngLatToCanvas(city.lng, city.lat, w, h);
      const col = bortleColorRaw(city.bortle);
      const largeR = city.spread * w * 0.05 * intensity;

      for (let s = 0; s < 4; s++) {
        const scale = 0.5 + s * 0.8;
        const r = largeR * scale;
        const alpha = (0.012 + s * 0.005) * intensity;
        const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r);
        g.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${alpha * 1.2})`);
        g.addColorStop(0.3, `rgba(${col[0]},${col[1]},${col[2]},${alpha * 0.35})`);
        g.addColorStop(0.7, `rgba(${col[0]},${col[1]},${col[2]},${alpha * 0.04})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
    }

    return c;
  }

  function makeDotCanvas(size: number = 32): HTMLCanvasElement {
    const c = document.createElement("canvas"); c.width = size; c.height = size;
    const ctx = c.getContext("2d")!;
    const half = size / 2;
    const g = ctx.createRadialGradient(half, half, 0, half, half, half);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.08, "rgba(255,255,255,0.85)");
    g.addColorStop(0.3, "rgba(255,255,255,0.25)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, size, size); return c;
  }

  let cleanup: (() => void) | undefined;
  let ro: ResizeObserver | undefined;

  onMount(async () => {
    const THREE = await import("three");
    const { OrbitControls } = await import("three/examples/jsm/controls/OrbitControls.js");
    const { CSS2DRenderer, CSS2DObject } = await import("three/examples/jsm/renderers/CSS2DRenderer.js");

    function bortleColor(b: number) {
      const [r, g, bl] = bortleColorRaw(b);
      return new THREE.Color(r / 255, g / 255, bl / 255);
    }

    const RADIUS = 5;
    let w = container.clientWidth;
    let h = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 100);
    camera.position.set(0, 1, 20);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.6;
    container.appendChild(renderer.domElement);

    const cssRendererContainer = document.createElement("div");
    cssRendererContainer.style.cssText = "position:absolute;inset:0;pointer-events:none;";
    container.appendChild(cssRendererContainer);

    const labelRenderer = new CSS2DRenderer();
    labelRenderer.setSize(w, h);
    labelRenderer.domElement.style.cssText = "position:absolute;inset:0;pointer-events:none;background:transparent;";
    cssRendererContainer.appendChild(labelRenderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.rotateSpeed = 0.35;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.5;
    controls.minDistance = 12;
    controls.maxDistance = 30;
    controls.enableZoom = false;
    controls.enablePan = false;

    const starCount = 2000;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 35 + Math.random() * 40;
      starPos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
      starPos[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * r;
      starPos[i * 3 + 2] = Math.cos(phi) * r;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starTex = (() => { const t = new THREE.CanvasTexture(makeDotCanvas(24)); t.needsUpdate = true; return t; })();
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
      color: 0x8899bb, size: 0.045, transparent: true, opacity: 0.55,
      sizeAttenuation: true, depthWrite: false, map: starTex,
    }));
    scene.add(stars);

    const texCanvas = buildEarthTexture(2048, 1024);
    const tex = new THREE.CanvasTexture(texCanvas);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const emissiveCanvas = buildEmissiveTexture(2048, 1024);
    const emissiveTex = new THREE.CanvasTexture(emissiveCanvas);
    emissiveTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    emissiveTex.minFilter = THREE.LinearFilter;
    emissiveTex.magFilter = THREE.LinearFilter;

    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(RADIUS, 128, 128),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    scene.add(sphere);

    const emissiveSphere = new THREE.Mesh(
      new THREE.SphereGeometry(RADIUS * 1.001, 128, 128),
      new THREE.MeshBasicMaterial({
        map: emissiveTex, transparent: true, opacity: 0.65,
        blending: THREE.AdditiveBlending, depthWrite: false,
      })
    );
    scene.add(emissiveSphere);

    const gridMajor = 0x446688, gridMinor = 0x223355;
    for (let lat = -80; lat <= 80; lat += 10) {
      const pts = [];
      for (let lng = 0; lng <= 360; lng += 2) {
        const [x, y, z] = toXYZ(lat, lng, RADIUS * 1.002);
        pts.push(new THREE.Vector3(x, y, z));
      }
      const isMajor = lat % 30 === 0;
      scene.add(new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: isMajor ? gridMajor : gridMinor, transparent: true, opacity: isMajor ? 0.22 : 0.07, depthWrite: false })
      ));
    }
    for (let lng = 0; lng < 360; lng += 10) {
      const pts = [];
      for (let lat = -85; lat <= 85; lat += 2) {
        const [x, y, z] = toXYZ(lat, lng, RADIUS * 1.002);
        pts.push(new THREE.Vector3(x, y, z));
      }
      const isMajor = lng % 30 === 0;
      scene.add(new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: isMajor ? gridMajor : gridMinor, transparent: true, opacity: isMajor ? 0.22 : 0.07, depthWrite: false })
      ));
    }

    const equator = [];
    for (let lng = 0; lng <= 360; lng += 1) {
      const [x, y, z] = toXYZ(0, lng, RADIUS * 1.003);
      equator.push(new THREE.Vector3(x, y, z));
    }
    scene.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(equator),
      new THREE.LineBasicMaterial({ color: 0x557799, transparent: true, opacity: 0.3, depthWrite: false })
    ));

    const atmosVert = `
      varying vec3 vNormal;
      varying vec3 vPosition;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;
    const atmosFrag = `
      varying vec3 vNormal;
      varying vec3 vPosition;
      void main() {
        vec3 viewDir = normalize(-vPosition);
        float fresnel = 1.0 - abs(dot(viewDir, vNormal));
        fresnel = pow(fresnel, 4.0);
        vec3 col = vec3(0.27, 0.55, 0.78);
        gl_FragColor = vec4(col, fresnel * 0.28);
      }
    `;
    scene.add(new THREE.Mesh(
      new THREE.SphereGeometry(RADIUS * 1.12, 64, 64),
      new THREE.ShaderMaterial({
        vertexShader: atmosVert, fragmentShader: atmosFrag,
        transparent: true, side: THREE.BackSide, depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    ));

    const sortedCities = [...cities].sort((a, b) => cityLabelRank(b) - cityLabelRank(a));
    const topCities = sortedCities.slice(0, 18);

    const labelObjects: { el: HTMLDivElement; pos: any; city: City }[] = [];
    for (const c of topCities) {
      const el = document.createElement("div");
      const col = bortleColor(c.bortle);
      const br = Math.round(col.r * 255), bg = Math.round(col.g * 255), bb = Math.round(col.b * 255);
      const intensity = cityLightIntensity(c);
      el.innerHTML = c.name;
      el.style.cssText = `color:rgba(237,240,247,${0.7 + intensity * 0.3});font-family:'JetBrains Mono','SF Mono',monospace;font-size:9px;font-weight:500;letter-spacing:0.03em;white-space:nowrap;pointer-events:none;text-shadow:0 1px 6px rgba(0,0,0,0.95),0 0 3px rgba(0,0,0,1);line-height:1;transition:opacity .25s ease;`;

      const labelEl = new CSS2DObject(el);
      const [lx, ly, lz] = toXYZ(c.lat, c.lng, RADIUS * 1.16);
      labelEl.position.set(lx, ly, lz);
      scene.add(labelEl);
      labelObjects.push({ el, pos: new THREE.Vector3(lx, ly, lz), city: c });
    }

    const outerShell = new THREE.Mesh(
      new THREE.SphereGeometry(RADIUS * 1.04, 48, 48),
      new THREE.MeshBasicMaterial({ color: 0x335577, transparent: true, opacity: 0.03, side: THREE.BackSide, depthWrite: false })
    );
    scene.add(outerShell);

    let time = 0;
    function animate() {
      requestAnimationFrame(animate);
      time += 0.015;
      controls.update();
      stars.rotation.y += 0.00004;
      stars.material.opacity = 0.5 + Math.sin(time * 0.06) * 0.04;
      emissiveSphere.material.opacity = 0.62 + Math.sin(time * 0.1) * 0.08;

      const camDir = camera.position.clone().normalize();
      for (const ld of labelObjects) {
        const dir = ld.pos.clone().normalize();
        const dot = dir.dot(camDir);
        ld.el.style.opacity = dot > 0.15 ? String(Math.min(1, (dot - 0.15) * 2.5)) : "0";
      }

      renderer.render(scene, camera);
      labelRenderer.render(scene, camera);
    }
    animate();

    ro = new ResizeObserver(() => {
      const nw = container.clientWidth, nh = container.clientHeight;
      if (nw && nh) {
        camera.aspect = nw / nh; camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
        labelRenderer.setSize(nw, nh);
      }
    });
    ro.observe(container);

    cleanup = () => {
      ro?.disconnect();
      controls.dispose(); renderer.dispose();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
      if (container.contains(cssRendererContainer)) container.removeChild(cssRendererContainer);
    };
  });

  onDestroy(() => { ro?.disconnect(); cleanup?.() });
</script>

<div bind:this={container} class="relative w-full h-full cursor-grab active:cursor-grabbing touch-none" role="img" aria-label="3D rendering of Earth with nocturnal satellite data showing light pollution"></div>
