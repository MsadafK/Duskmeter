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

  interface City{name:string;lat:number;lng:number;pop:number;spread:number;bortle:number}

  const cities:City[] = [
    { name:"New York", lat:40.71, lng:-74.01, pop:8.4, spread:0.25, bortle:9 },
    { name:"London", lat:51.51, lng:-0.13, pop:8.9, spread:0.22, bortle:9 },
    { name:"Tokyo", lat:35.68, lng:139.69, pop:13.9, spread:0.35, bortle:9 },
    { name:"Shanghai", lat:31.23, lng:121.47, pop:24.9, spread:0.5, bortle:9 },
    { name:"São Paulo", lat:-23.55, lng:-46.63, pop:12.3, spread:0.35, bortle:9 },
    { name:"Mumbai", lat:19.08, lng:72.88, pop:12.5, spread:0.3, bortle:9 },
    { name:"Delhi", lat:28.70, lng:77.10, pop:16.8, spread:0.4, bortle:9 },
    { name:"Beijing", lat:39.91, lng:116.40, pop:21.5, spread:0.45, bortle:9 },
    { name:"Cairo", lat:30.04, lng:31.24, pop:9.5, spread:0.25, bortle:9 },
    { name:"Los Angeles", lat:34.05, lng:-118.24, pop:4.0, spread:0.3, bortle:9 },
    { name:"Moscow", lat:55.76, lng:37.62, pop:12.5, spread:0.3, bortle:9 },
    { name:"Istanbul", lat:41.01, lng:28.98, pop:15.5, spread:0.3, bortle:9 },
    { name:"Paris", lat:48.86, lng:2.35, pop:2.2, spread:0.15, bortle:9 },
    { name:"Jakarta", lat:-6.21, lng:106.85, pop:10.6, spread:0.3, bortle:9 },
    { name:"Karachi", lat:24.86, lng:67.01, pop:14.9, spread:0.3, bortle:9 },
    { name:"Seoul", lat:37.57, lng:126.98, pop:9.8, spread:0.25, bortle:9 },
    { name:"Mexico City", lat:19.43, lng:-99.13, pop:8.9, spread:0.3, bortle:9 },
    { name:"Lagos", lat:6.52, lng:3.38, pop:14.9, spread:0.35, bortle:9 },
    { name:"Manila", lat:14.60, lng:120.98, pop:13.0, spread:0.25, bortle:9 },
    { name:"Dhaka", lat:23.81, lng:90.42, pop:21.0, spread:0.3, bortle:9 },
    { name:"Bangkok", lat:13.76, lng:100.50, pop:10.5, spread:0.25, bortle:9 },
    { name:"Hong Kong", lat:22.32, lng:114.17, pop:7.5, spread:0.2, bortle:9 },
    { name:"Taipei", lat:25.03, lng:121.57, pop:7.0, spread:0.15, bortle:9 },
    { name:"Kuala Lumpur", lat:3.14, lng:101.69, pop:7.8, spread:0.2, bortle:9 },
    { name:"Singapore", lat:1.35, lng:103.82, pop:5.6, spread:0.15, bortle:9 },

    { name:"Buenos Aires", lat:-34.60, lng:-58.38, pop:15.5, spread:0.35, bortle:8 },
    { name:"Kinshasa", lat:-4.33, lng:15.31, pop:11.6, spread:0.2, bortle:8 },
    { name:"Bogotá", lat:4.71, lng:-74.07, pop:10.8, spread:0.25, bortle:8 },
    { name:"Lima", lat:-12.06, lng:-77.04, pop:9.8, spread:0.2, bortle:8 },
    { name:"Bangalore", lat:12.97, lng:77.59, pop:12.3, spread:0.25, bortle:8 },
    { name:"Rio de Janeiro", lat:-22.91, lng:-43.17, pop:13.4, spread:0.3, bortle:8 },
    { name:"Tehran", lat:35.69, lng:51.39, pop:8.7, spread:0.2, bortle:8 },
    { name:"Baghdad", lat:33.32, lng:44.36, pop:8.1, spread:0.2, bortle:8 },
    { name:"Riyadh", lat:24.71, lng:46.67, pop:7.0, spread:0.15, bortle:8 },
    { name:"Chicago", lat:41.88, lng:-87.63, pop:2.7, spread:0.2, bortle:8 },
    { name:"Toronto", lat:43.65, lng:-79.38, pop:2.9, spread:0.2, bortle:8 },
    { name:"Miami", lat:25.76, lng:-80.19, pop:6.2, spread:0.18, bortle:8 },
    { name:"Madrid", lat:40.42, lng:-3.70, pop:3.2, spread:0.15, bortle:8 },
    { name:"Rome", lat:41.90, lng:12.50, pop:2.9, spread:0.1, bortle:8 },
    { name:"Berlin", lat:52.52, lng:13.41, pop:3.6, spread:0.12, bortle:8 },
    { name:"Dubai", lat:25.20, lng:55.27, pop:3.3, spread:0.15, bortle:8 },
    { name:"Santiago", lat:-33.45, lng:-70.66, pop:7.2, spread:0.18, bortle:8 },
    { name:"San Francisco", lat:37.77, lng:-122.42, pop:0.9, spread:0.12, bortle:8 },
    { name:"Johannesburg", lat:-26.20, lng:28.04, pop:5.6, spread:0.15, bortle:8 },

    { name:"Sydney", lat:-33.87, lng:151.21, pop:5.3, spread:0.2, bortle:7 },
    { name:"Melbourne", lat:-37.81, lng:144.96, pop:5.0, spread:0.15, bortle:7 },
    { name:"Cape Town", lat:-33.92, lng:18.42, pop:4.6, spread:0.12, bortle:7 },
    { name:"Athens", lat:37.98, lng:23.73, pop:3.2, spread:0.1, bortle:7 },
    { name:"Seattle", lat:47.61, lng:-122.33, pop:4.0, spread:0.15, bortle:7 },
    { name:"Amsterdam", lat:52.37, lng:4.90, pop:1.2, spread:0.08, bortle:7 },
    { name:"Stockholm", lat:59.33, lng:18.07, pop:1.6, spread:0.08, bortle:7 }
  ];

  function buildEarthTexture(w:number,h:number):HTMLCanvasElement{
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d")!;

    const ocean = "#080c18";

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
      const r = 16+Math.floor(Math.sin(ring[0][0]*0.15)*3);
      ctx.fillStyle = `rgb(${20+r},${34+r},${54+r})`;
      ctx.fill();
      ctx.strokeStyle = "#2a4a6a";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    return c;
  }

  let cleanup: (()=>void)|undefined;
  let ro:ResizeObserver|undefined;

  onMount(async ()=>{
    const THREE = await import("three");
    const { OrbitControls } = await import("three/examples/jsm/controls/OrbitControls.js");

    function bortleColor(b:number){
      const stops:number[][]=[
        [0x0d,0x1b,0x3e],
        [0x1a,0x43,0x8f],
        [0x15,0x70,0xb5],
        [0x20,0x8f,0x7c],
        [0xf1,0xb8,0x1d],
        [0xf0,0x80,0x10],
        [0xd9,0x4a,0x0a],
        [0xb3,0x23,0x1a],
        [0x7a,0x10,0x10],
      ];
      const t=Math.max(0,Math.min(1,(b-1)/8));
      const idx=t*8;
      const i=Math.min(Math.floor(idx),7);
      const f=idx-i;
      const a=stops[i],bSt=stops[i+1];
      return new THREE.Color(
        (a[0]+(bSt[0]-a[0])*f)/255,
        (a[1]+(bSt[1]-a[1])*f)/255,
        (a[2]+(bSt[2]-a[2])*f)/255,
      );
    }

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
    renderer.toneMappingExposure = 1.6;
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

    const majorColor = 0x4fb4e8, minorColor = 0x2a4a7a;
    for(let lat=-80;lat<=80;lat+=10){
      const pts = [];
      for(let lng=0;lng<=360;lng+=2){
        const [x,y,z]=toXYZ(lat,lng,RADIUS*1.003);
        pts.push(new THREE.Vector3(x,y,z));
      }
      const isMajor = lat%30===0;
      const m = lineMat(isMajor?majorColor:minorColor, isMajor?0.2:0.08);
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),m));
    }
    for(let lng=0;lng<360;lng+=10){
      const pts = [];
      for(let lat=-85;lat<=85;lat+=2){
        const [x,y,z]=toXYZ(lat,lng,RADIUS*1.003);
        pts.push(new THREE.Vector3(x,y,z));
      }
      const isMajor = lng%30===0;
      const m = lineMat(isMajor?majorColor:minorColor, isMajor?0.2:0.08);
      scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),m));
    }

    const equator = [];
    for(let lng=0;lng<=360;lng+=1){
      const [x,y,z]=toXYZ(0,lng,RADIUS*1.004);
      equator.push(new THREE.Vector3(x,y,z));
    }
    scene.add(new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(equator),
      new THREE.LineBasicMaterial({color:0x6ec8f0,transparent:true,opacity:0.3,depthWrite:false})
    ));

    const orbitMat = (color:number,opacity:number)=>{
      return new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,transparent:true,opacity,depthWrite:false});
    };
    const orbit1 = new THREE.Mesh(new THREE.RingGeometry(RADIUS*1.5,RADIUS*1.52,128), orbitMat(0x4fb4e8,0.06));
    orbit1.rotation.x=Math.PI*0.55; orbit1.rotation.z=Math.PI*0.15; scene.add(orbit1);
    const orbit2 = new THREE.Mesh(new THREE.RingGeometry(RADIUS*1.7,RADIUS*1.71,128), orbitMat(0x4fb4e8,0.04));
    orbit2.rotation.x=Math.PI*0.3; orbit2.rotation.z=Math.PI*0.4; scene.add(orbit2);

    const corePos:number[]=[],coreCol:number[]=[],coreSize:number[]=[];
    for(const c of cities){
      const [x,y,z]=toXYZ(c.lat,c.lng,RADIUS*1.008);
      const col=bortleColor(c.bortle);
      corePos.push(x,y,z); coreCol.push(col.r,col.g,col.b); coreSize.push(0.05+c.bortle/20*0.15+c.pop/40*0.1);
      const n=Math.floor(3+c.bortle*1.2+c.pop);
      for(let i=0;i<n;i++){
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
      size:0.18,vertexColors:true,transparent:true,opacity:1,
      blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:true,
      map: (()=>{const t=new THREE.CanvasTexture(makeDotCanvas());t.needsUpdate=true;return t;})()
    }));
    scene.add(corePts);

    const heatPos:number[]=[],heatCol:number[]=[],heatSize:number[]=[];
    for(const c of cities){
      const [x,y,z]=toXYZ(c.lat,c.lng,RADIUS*1.008);
      const col=bortleColor(c.bortle);
      const n=Math.floor(3+c.bortle*1.5+c.pop);
      for(let i=0;i<n;i++){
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
      size:0.5,vertexColors:true,transparent:true,opacity:0.2,
      blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:true,
      map: (()=>{const t=new THREE.CanvasTexture(makeGlowCanvas());t.needsUpdate=true;return t;})()
    }));
    scene.add(heatPts);

    const satPos:number[]=[],satCol:number[]=[],satSize:number[]=[];
    for(const c of cities){
      const [x,y,z]=toXYZ(c.lat,c.lng,RADIUS*1.008);
      const satSpread=c.spread*0.25;
      const sc=bortleColor(c.bortle);
      const n=Math.floor(1+c.bortle*0.5+c.pop*0.3);
      for(let i=0;i<n;i++){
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
      size:0.3,vertexColors:true,transparent:true,opacity:0.18,
      blending:THREE.AdditiveBlending,depthWrite:false,sizeAttenuation:true,      map: (()=>{const t=new THREE.CanvasTexture(makeGlowCanvas());t.needsUpdate=true;return t;})()
    })));

    const shellMat = new THREE.MeshBasicMaterial({color:0x4fb4e8,transparent:true,opacity:0.05,side:THREE.BackSide,depthWrite:false});
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(RADIUS*1.04,48,48),shellMat));
    const shell2 = new THREE.Mesh(new THREE.SphereGeometry(RADIUS*1.12,32,32),shellMat.clone());
    shell2.material.opacity=0.02; scene.add(shell2);

    const labels:City[] = cities; // all 53 cities — occlusion hides far-side
    const labelObjects:any[] = [];
    for(const c of labels){
      const el = document.createElement("div");
      const col=bortleColor(c.bortle);
      const br=Math.round(col.r*255), bg=Math.round(col.g*255), bb=Math.round(col.b*255);
      el.innerHTML = `<span style="display:inline-block;width:4px;height:4px;border-radius:50%;margin-right:5px;vertical-align:middle;background:rgb(${br},${bg},${bb});box-shadow:0 0 5px rgb(${br},${bg},${bb})"></span>${c.name} <span style="opacity:0.5;font-size:8px">B${c.bortle}</span>`;
      el.style.cssText = `color:rgba(237,240,247,0.85);font-family:'JetBrains Mono','SF Mono',monospace;font-size:10px;font-weight:500;letter-spacing:0.04em;white-space:nowrap;pointer-events:none;text-shadow:0 1px 8px rgba(0,0,0,0.95),0 0 4px rgba(0,0,0,1);line-height:1;text-transform:uppercase;transition:opacity .25s ease;`;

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
      orbit1.rotation.z+=0.0003;
      orbit2.rotation.z-=0.0002;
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
