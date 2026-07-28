<script lang="ts">
  import { onMount, onDestroy } from "svelte";
  import worldRings from "$lib/data/world-rings.json";

  let container: HTMLDivElement;

  function toRad(d:number){return d*Math.PI/180}
  function toXYZ(lat:number,lng:number,r:number){
    const phi = toRad(lng+180), theta = toRad(90-lat);
    const st = Math.sin(theta);
    return [-r*Math.cos(phi)*st, r*Math.cos(theta), r*Math.sin(phi)*st];
  }

  function lngLatToCanvas(lng:number,lat:number,w:number,h:number){
    return [(lng+180)/360*w, (90-lat)/180*h];
  }

  const landRings = worldRings as [number,number][][];

  interface City{name:string;lat:number;lng:number;pop:number;led:number;spread:number}

  const cities:City[] = [
    { name:"New York", lat:40.71, lng:-74.01, pop:8.4, led:0.85, spread:0.25 },
    { name:"London", lat:51.51, lng:-0.13, pop:8.9, led:0.9, spread:0.22 },
    { name:"Tokyo", lat:35.68, lng:139.69, pop:13.9, led:0.75, spread:0.35 },
    { name:"Shanghai", lat:31.23, lng:121.47, pop:24.9, led:0.8, spread:0.5 },
    { name:"São Paulo", lat:-23.55, lng:-46.63, pop:12.3, led:0.6, spread:0.35 },
    { name:"Mumbai", lat:19.08, lng:72.88, pop:12.5, led:0.5, spread:0.3 },
    { name:"Delhi", lat:28.70, lng:77.10, pop:16.8, led:0.45, spread:0.4 },
    { name:"Beijing", lat:39.91, lng:116.40, pop:21.5, led:0.7, spread:0.45 },
    { name:"Cairo", lat:30.04, lng:31.24, pop:9.5, led:0.55, spread:0.25 },
    { name:"Los Angeles", lat:34.05, lng:-118.24, pop:4.0, led:0.9, spread:0.3 },
    { name:"Moscow", lat:55.76, lng:37.62, pop:12.5, led:0.5, spread:0.3 },
    { name:"Istanbul", lat:41.01, lng:28.98, pop:15.5, led:0.65, spread:0.3 },
    { name:"Paris", lat:48.86, lng:2.35, pop:2.2, led:0.9, spread:0.15 },
    { name:"Sydney", lat:-33.87, lng:151.21, pop:5.3, led:0.7, spread:0.2 },
    { name:"Buenos Aires", lat:-34.60, lng:-58.38, pop:15.5, led:0.5, spread:0.35 },
    { name:"Jakarta", lat:-6.21, lng:106.85, pop:10.6, led:0.6, spread:0.3 },
    { name:"Karachi", lat:24.86, lng:67.01, pop:14.9, led:0.5, spread:0.3 },
    { name:"Seoul", lat:37.57, lng:126.98, pop:9.8, led:0.8, spread:0.25 },
    { name:"Mexico City", lat:19.43, lng:-99.13, pop:8.9, led:0.65, spread:0.3 },
    { name:"Lagos", lat:6.52, lng:3.38, pop:14.9, led:0.3, spread:0.35 },
    { name:"Kinshasa", lat:-4.33, lng:15.31, pop:11.6, led:0.25, spread:0.2 },
    { name:"Bogotá", lat:4.71, lng:-74.07, pop:10.8, led:0.55, spread:0.25 },
    { name:"Lima", lat:-12.06, lng:-77.04, pop:9.8, led:0.5, spread:0.2 },
    { name:"Bangalore", lat:12.97, lng:77.59, pop:12.3, led:0.6, spread:0.25 },
    { name:"Chicago", lat:41.88, lng:-87.63, pop:2.7, led:0.85, spread:0.2 },
    { name:"Tehran", lat:35.69, lng:51.39, pop:8.7, led:0.45, spread:0.2 },
    { name:"Bangkok", lat:13.76, lng:100.50, pop:10.5, led:0.6, spread:0.25 },
    { name:"Madrid", lat:40.42, lng:-3.70, pop:3.2, led:0.75, spread:0.15 },
    { name:"Dubai", lat:25.20, lng:55.27, pop:3.3, led:0.8, spread:0.15 },
    { name:"Berlin", lat:52.52, lng:13.41, pop:3.6, led:0.8, spread:0.12 },
    { name:"Rome", lat:41.90, lng:12.50, pop:2.9, led:0.7, spread:0.1 },
    { name:"Toronto", lat:43.65, lng:-79.38, pop:2.9, led:0.85, spread:0.2 },
    { name:"Singapore", lat:1.35, lng:103.82, pop:5.6, led:0.8, spread:0.15 },
    { name:"Hong Kong", lat:22.32, lng:114.17, pop:7.5, led:0.8, spread:0.2 },
    { name:"Taipei", lat:25.03, lng:121.57, pop:7.0, led:0.8, spread:0.15 },
    { name:"Manila", lat:14.60, lng:120.98, pop:13.0, led:0.6, spread:0.25 },
    { name:"Kuala Lumpur", lat:3.14, lng:101.69, pop:7.8, led:0.7, spread:0.2 },
    { name:"Dhaka", lat:23.81, lng:90.42, pop:21.0, led:0.45, spread:0.3 },
    { name:"Riyadh", lat:24.71, lng:46.67, pop:7.0, led:0.6, spread:0.15 },
    { name:"Baghdad", lat:33.32, lng:44.36, pop:8.1, led:0.35, spread:0.2 },
    { name:"Johannesburg", lat:-26.20, lng:28.04, pop:5.6, led:0.35, spread:0.15 },
    { name:"Cape Town", lat:-33.92, lng:18.42, pop:4.6, led:0.35, spread:0.12 },
    { name:"Rio de Janeiro", lat:-22.91, lng:-43.17, pop:13.4, led:0.55, spread:0.3 },
    { name:"Santiago", lat:-33.45, lng:-70.66, pop:7.2, led:0.55, spread:0.18 },
    { name:"Melbourne", lat:-37.81, lng:144.96, pop:5.0, led:0.7, spread:0.15 },
    { name:"San Francisco", lat:37.77, lng:-122.42, pop:0.9, led:0.95, spread:0.12 },
    { name:"Amsterdam", lat:52.37, lng:4.90, pop:1.2, led:0.9, spread:0.08 },
    { name:"Stockholm", lat:59.33, lng:18.07, pop:1.6, led:0.8, spread:0.08 },
    { name:"Athens", lat:37.98, lng:23.73, pop:3.2, led:0.65, spread:0.1 },
    { name:"Seattle", lat:47.61, lng:-122.33, pop:4.0, led:0.9, spread:0.15 },
    { name:"Miami", lat:25.76, lng:-80.19, pop:6.2, led:0.85, spread:0.18 }
  ];

  function buildEarthTexture(w:number,h:number):HTMLCanvasElement{
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d")!;

    const ocean = "#080c18";
    const coast = "#1a2d4a";

    ctx.fillStyle = ocean;
    ctx.fillRect(0,0,w,h);

    for(const ring of landRings){
      if(ring.length<3) continue;
      const [slng, slat] = ring[0];
      const [sx, sy] = lngLatToCanvas(slng, slat, w, h);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      for(let i=1;i<ring.length;i++){
        const [lng, lat] = ring[i];
        const [x, y] = lngLatToCanvas(lng, lat, w, h);
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      const r = 12+Math.floor(Math.sin(ring[0][0]*0.15)*2);
      ctx.fillStyle = `rgb(${14+r},${24+r},${42+r})`;
      ctx.fill();
      ctx.strokeStyle = coast;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    return c;
  }

  let cleanup: (()=>void)|undefined;
  let ro:ResizeObserver|undefined;

  onMount(async ()=>{
    const THREE = await import("three");
    const { OrbitControls } = await import("three/examples/jsm/controls/OrbitControls.js");

    const RADIUS = 6;
    let w = container.clientWidth;
    let h = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, w/h, 0.1, 100);
    camera.position.set(0,1.5,20);
    camera.lookAt(0,0,0);

    const renderer = new THREE.WebGLRenderer({alpha:true, antialias:true});
    renderer.setSize(w,h);
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    const cssRendererContainer = document.createElement("div");
    cssRendererContainer.style.cssText = "position:absolute;inset:0;pointer-events:none;";
    container.appendChild(cssRendererContainer);

    const { CSS2DRenderer, CSS2DObject } = await import("three/examples/jsm/renderers/CSS2DRenderer.js");
    const labelRenderer = new CSS2DRenderer();
    labelRenderer.setSize(w,h);
    labelRenderer.domElement.style.cssText = "position:absolute;inset:0;pointer-events:none;background:transparent;";
    cssRendererContainer.appendChild(labelRenderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.rotateSpeed = 0.4;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.7;
    controls.minDistance = 9;
    controls.maxDistance = 28;
    controls.enableZoom = false;
    controls.enablePan = false;

    const starCount = 1500;
    const starPos = new Float32Array(starCount*3);
    for(let i=0;i<starCount;i++){
      const theta = Math.random()*Math.PI*2;
      const phi = Math.acos(2*Math.random()-1);
      const r = 40+Math.random()*35;
      starPos[i*3]=Math.sin(phi)*Math.cos(theta)*r;
      starPos[i*3+1]=Math.sin(phi)*Math.sin(theta)*r;
      starPos[i*3+2]=Math.cos(phi)*r;
    }
    const stars = new THREE.Points(
      new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(starPos,3)),
      new THREE.PointsMaterial({color:0xffffff,size:0.05,transparent:true,opacity:0.5,sizeAttenuation:true,depthWrite:false})
    );
    scene.add(stars);

    const texCanvas = buildEarthTexture(2048,1024);
    const tex = new THREE.CanvasTexture(texCanvas);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(RADIUS,96,96),
      new THREE.MeshBasicMaterial({map:tex})
    );
    scene.add(sphere);

    const lineMat = (color:number,opacity:number,width:number=1)=>{
      const m = new THREE.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false});
      return m;
    };

    const majorColor = 0x2a3d6a, minorColor = 0x1a2a48;
    for(let lat=-80;lat<=80;lat+=10){
      const pts = [];
      for(let lng=0;lng<=360;lng+=2){
        const [x,y,z]=toXYZ(lat,lng,RADIUS*1.003);
        pts.push(new THREE.Vector3(x,y,z));
      }
      const isMajor = lat%30===0;
      const m = lineMat(isMajor?majorColor:minorColor, isMajor?0.12:0.04);
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),m));
    }
    for(let lng=0;lng<360;lng+=10){
      const pts = [];
      for(let lat=-85;lat<=85;lat+=2){
        const [x,y,z]=toXYZ(lat,lng,RADIUS*1.003);
        pts.push(new THREE.Vector3(x,y,z));
      }
      const isMajor = lng%30===0;
      const m = lineMat(isMajor?majorColor:minorColor, isMajor?0.12:0.04);
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),m));
    }

    const equator = [];
    for(let lng=0;lng<=360;lng+=1){
      const [x,y,z]=toXYZ(0,lng,RADIUS*1.004);
      equator.push(new THREE.Vector3(x,y,z));
    }
    scene.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(equator),
      new THREE.LineBasicMaterial({color:0x4fb4e8,transparent:true,opacity:0.15,depthWrite:false})
    ));

    const orbitMat = (color:number,opacity:number)=>{
      return new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,transparent:true,opacity,depthWrite:false});
    };
    const orbit1 = new THREE.Mesh(new THREE.RingGeometry(RADIUS*1.4,RADIUS*1.41,128), orbitMat(0x4fb4e8,0.03));
    orbit1.rotation.x=Math.PI*0.55; orbit1.rotation.z=Math.PI*0.15; scene.add(orbit1);

    const ledCol = new THREE.Color(0x4fb4e8);
    const sodiumCol = new THREE.Color(0xe8952e);

    const corePos:number[]=[],coreCol:number[]=[],coreSize:number[]=[];
    for(const c of cities){
      const [x,y,z]=toXYZ(c.lat,c.lng,RADIUS*1.008);
      const col=ledCol.clone().lerp(sodiumCol,1-c.led);
      corePos.push(x,y,z); coreCol.push(col.r,col.g,col.b); coreSize.push(0.05+c.pop/30*0.1);
      for(let i=0;i<Math.floor(3+c.pop*1.5);i++){
        const a=Math.random()*Math.PI*2,a2=Math.random()*Math.PI*2;
        const d=c.spread*(0.05+Math.random()*0.8);
        const cx=x+Math.cos(a)*Math.cos(a2)*d, cy=y+Math.sin(a2)*d, cz=z+Math.sin(a)*Math.cos(a2)*d;
        const f=0.2+Math.random()*0.5;
        corePos.push(cx,cy,cz); coreCol.push(col.r*f,col.g*f,col.b*f); coreSize.push(0.01+Math.random()*0.04);
      }
    }
    const coreGeo = new THREE.BufferGeometry();
    coreGeo.setAttribute("position",new THREE.Float32BufferAttribute(corePos,3));
    coreGeo.setAttribute("color",new THREE.Float32BufferAttribute(coreCol,3));
    coreGeo.setAttribute("size",new THREE.Float32BufferAttribute(coreSize,1));
    const corePts = new THREE.Points(coreGeo, new THREE.PointsMaterial({
      size:0.12,vertexColors:true,transparent:true,opacity:0.95,
      blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:true,
      map: (()=>{const t=new THREE.CanvasTexture(makeDotCanvas());t.needsUpdate=true;return t;})()
    }));
    scene.add(corePts);

    const heatPos:number[]=[],heatCol:number[]=[],heatSize:number[]=[];
    for(const c of cities){
      const [x,y,z]=toXYZ(c.lat,c.lng,RADIUS*1.008);
      const col=ledCol.clone().lerp(sodiumCol,1-c.led);
      for(let i=0;i<Math.floor(6+c.pop*3);i++){
        const a=Math.random()*Math.PI*2,a2=Math.random()*Math.PI*2;
        const d=c.spread*(0.1+Math.random()*0.9);
        const gx=x+Math.cos(a)*Math.cos(a2)*d, gy=y+Math.sin(a2)*d, gz=z+Math.sin(a)*Math.cos(a2)*d;
        const gd=Math.hypot(gx-x,gy-y,gz-z);
        const al=Math.max(0,1-gd/(c.spread*1.3));
        heatPos.push(gx,gy,gz);
        heatCol.push(col.r,col.g,col.b);
        heatSize.push(c.spread*0.7*al*(0.3+Math.random()*0.7));
      }
    }
    const heatGeo = new THREE.BufferGeometry();
    heatGeo.setAttribute("position",new THREE.Float32BufferAttribute(heatPos,3));
    heatGeo.setAttribute("color",new THREE.Float32BufferAttribute(heatCol,3));
    heatGeo.setAttribute("size",new THREE.Float32BufferAttribute(heatSize,1));
    const heatPts = new THREE.Points(heatGeo, new THREE.PointsMaterial({
      size:0.35,vertexColors:true,transparent:true,opacity:0.12,
      blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:true,
      map: (()=>{const t=new THREE.CanvasTexture(makeGlowCanvas());t.needsUpdate=true;return t;})()
    }));
    scene.add(heatPts);

    const satPos:number[]=[],satCol:number[]=[],satSize:number[]=[];
    for(const c of cities){
      const [x,y,z]=toXYZ(c.lat,c.lng,RADIUS*1.008);
      const satMix=1-c.led, satSpread=c.spread*0.25;
      const sc=sodiumCol.clone().lerp(ledCol,satMix);
      for(let i=0;i<Math.floor(2+c.pop*0.5);i++){
        const a=Math.random()*Math.PI*2,a2=Math.random()*Math.PI*2;
        const d=satSpread*(0.2+Math.random()*0.8);
        const gx=x+Math.cos(a)*Math.cos(a2)*d, gy=y+Math.sin(a2)*d, gz=z+Math.sin(a)*Math.cos(a2)*d;
        const gd=Math.hypot(gx-x,gy-y,gz-z);
        const al=Math.max(0,1-gd/satSpread);
        satPos.push(gx,gy,gz); satCol.push(sc.r*al,sc.g*al,sc.b*al); satSize.push(satSpread*0.4*al*(0.3+Math.random()*0.7));
      }
    }
    const satGeo = new THREE.BufferGeometry();
    satGeo.setAttribute("position",new THREE.Float32BufferAttribute(satPos,3));
    satGeo.setAttribute("color",new THREE.Float32BufferAttribute(satCol,3));
    satGeo.setAttribute("size",new THREE.Float32BufferAttribute(satSize,1));
    scene.add(new THREE.Points(satGeo, new THREE.PointsMaterial({
      size:0.2,vertexColors:true,transparent:true,opacity:0.08,
      blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:true,      map: (()=>{const t=new THREE.CanvasTexture(makeGlowCanvas());t.needsUpdate=true;return t;})()
    })));

    const shellMat = new THREE.MeshBasicMaterial({color:0x4fb4e8,transparent:true,opacity:0.02,side:THREE.BackSide,depthWrite:false});
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(RADIUS*1.04,48,48),shellMat));
    const shell2 = new THREE.Mesh(new THREE.SphereGeometry(RADIUS*1.1,32,32),shellMat.clone());
    shell2.material.opacity=0.008; scene.add(shell2);

    const labels:City[] = cities.filter(c=>c.pop>5||(c.led>0.8&&c.pop>2));
    const labelObjects:any[] = [];
    for(const c of labels){
      const el = document.createElement("div");
      el.textContent = c.name;
      const ledPct = Math.round(c.led*100);
      el.style.cssText = `color:rgba(237,240,247,0.75);font-family:'JetBrains Mono','SF Mono',monospace;font-size:9px;font-weight:500;letter-spacing:0.04em;white-space:nowrap;pointer-events:none;text-shadow:0 1px 8px rgba(0,0,0,0.95),0 0 4px rgba(0,0,0,1);line-height:1;text-transform:uppercase;transition:opacity .25s ease;`;
      const dot = document.createElement("span");
      dot.style.cssText = "display:inline-block;width:3px;height:3px;border-radius:50%;margin-right:5px;vertical-align:middle;";
      const mix = c.led;
      const r = Math.round(79*mix+232*(1-mix));
      const g = Math.round(180*mix+149*(1-mix));
      const b = Math.round(232*mix+46*(1-mix));
      dot.style.background = `rgb(${r},${g},${b})`;
      dot.style.boxShadow = `0 0 4px rgb(${r},${g},${b})`;
      el.prepend(dot);

      const label = new CSS2DObject(el);
      const [x,y,z] = toXYZ(c.lat, c.lng, RADIUS*1.15);
      label.position.set(x,y,z);
      scene.add(label);
      labelObjects.push({el, pos:new THREE.Vector3(x,y,z)});
    }

    let time=0;
    function animate(){
      requestAnimationFrame(animate);
      time+=0.01;
      controls.update();
      orbit1.rotation.z+=0.0002;
      corePts.material.opacity=0.85+Math.sin(time*0.5)*0.15;
      shell2.material.opacity=0.005+Math.sin(time*0.3)*0.005;
      stars.rotation.y+=0.00008;

      const camDir = camera.position.clone().normalize();
      for(const ld of labelObjects){
        const dir = ld.pos.clone().normalize();
        ld.el.style.opacity = dir.dot(camDir) > 0.05 ? "1" : "0";
      }

      renderer.render(scene,camera);
      labelRenderer.render(scene,camera);
    }
    animate();

    ro = new ResizeObserver(()=>{
      const nw=container.clientWidth,nh=container.clientHeight;
      if(nw&&nh){camera.aspect=nw/nh;camera.updateProjectionMatrix();renderer.setSize(nw,nh);labelRenderer.setSize(nw,nh);}
    });
    ro.observe(container);

    cleanup=()=>{
      ro?.disconnect();
      controls.dispose(); renderer.dispose();
      if(container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
      if(container.contains(cssRendererContainer)) container.removeChild(cssRendererContainer);
    };
  });

  function makeDotCanvas():HTMLCanvasElement{
    const c=document.createElement("canvas");c.width=32;c.height=32;
    const ctx=c.getContext("2d")!;
    const g=ctx.createRadialGradient(16,16,0,16,16,16);
    g.addColorStop(0,"rgba(255,255,255,1)");g.addColorStop(0.2,"rgba(255,255,255,0.7)");g.addColorStop(1,"rgba(255,255,255,0)");
    ctx.fillStyle=g;ctx.fillRect(0,0,32,32);return c;
  }
  function makeGlowCanvas():HTMLCanvasElement{
    const c=document.createElement("canvas");c.width=64;c.height=64;
    const ctx=c.getContext("2d")!;
    const g=ctx.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,"rgba(255,255,255,0.4)");g.addColorStop(0.3,"rgba(255,255,255,0.1)");g.addColorStop(1,"rgba(255,255,255,0)");
    ctx.fillStyle=g;ctx.fillRect(0,0,64,64);return c;
  }

  onDestroy(()=>{ro?.disconnect();cleanup?.()});
</script>

<div bind:this={container} class="globe-container" role="img" aria-label="Interactive 3D Earth globe showing light pollution from cities worldwide"></div>

<style>
  .globe-container{
    width:100%;
    height:100%;
    cursor:grab;
    touch-action:none;
    position:relative;
    z-index:1;
  }
  .globe-container:active{cursor:grabbing}
</style>
