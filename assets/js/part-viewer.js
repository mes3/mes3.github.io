/* ═══════════════════════════════════════════════════════════
   Simple 3D part viewer (Three.js r128, local libs)
   Usage: <div class="part-viewer" data-src="../assets/models/cage.glb"></div>
   Rotate: left drag · Pan: right drag / two fingers · Zoom: wheel / pinch
   ═══════════════════════════════════════════════════════════ */
(function(){
  const HOME_DIR = new THREE.Vector3(1.15, 0.75, 1.35).normalize(); // isometric 3/4 view

  function makeEnvironment(renderer){
    // Soft studio lighting baked into an environment map, so metallic CAD materials read correctly
    const env = new THREE.Scene();
    const sky = new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), new THREE.MeshBasicMaterial({side: THREE.BackSide, vertexColors: true}));
    const pos = sky.geometry.attributes.position, cols = [];
    for(let i=0;i<pos.count;i++){ const t=(pos.getY(i)/50+1)/2; const c=new THREE.Color().setHSL(.6,.12,.35+.55*t); cols.push(c.r,c.g,c.b); }
    sky.geometry.setAttribute('color', new THREE.Float32BufferAttribute(cols,3));
    env.add(sky);
    const panel = (w,h,x,y,z,ry,rx,int)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(int,int,int),side:THREE.DoubleSide})); m.position.set(x,y,z); m.rotation.set(rx||0,ry||0,0); env.add(m); };
    panel(30,12, 0,30,0, 0,Math.PI/2, 4);     // overhead softbox
    panel(14,20, 35,8,10, -Math.PI/2,0, 2.2); // key light side
    panel(14,20, -35,6,-10, Math.PI/2,0, 1.2);// fill side
    const pm = new THREE.PMREMGenerator(renderer);
    const tex = pm.fromScene(env, 0.04).texture; pm.dispose();
    return tex;
  }

  function init(el){
    const src = el.dataset.src;
    el.innerHTML = `
      <canvas></canvas>
      <div class="pv-load"><span class="pv-spin"></span><span class="pv-pct">Loading 3D model…</span></div>
      <div class="pv-tools">
        <button class="pv-btn" data-act="home" title="Default view"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9.5L12 3l9 6.5V20a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"/><path d="M9 21V12h6v9"/></svg><span>Home</span></button>
        ${el.dataset.xray?'<button class="pv-btn" data-act="xray" title="See inside: make selected parts transparent"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg><span>X-ray</span></button>':''}
        <button class="pv-btn" data-act="full" title="Full screen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M8 3H3v5M21 8V3h-5M16 21h5v-5M3 16v5h5"/></svg><span>Full screen</span></button>
      </div>
      <div class="pv-hint">Drag to rotate · right-drag or two fingers to pan · scroll or pinch to zoom</div>`;
    const canvas = el.querySelector('canvas');
    const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:true, preserveDrawingBuffer:true});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.physicallyCorrectLights = true;

    const scene = new THREE.Scene();
    scene.environment = makeEnvironment(renderer);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x8a96a8, 0.9));
    const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3,5,4); scene.add(key);
    const rim = new THREE.DirectionalLight(0xdfe8ff, 0.8); rim.position.set(-4,3,-3); scene.add(rim);

    const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 200);
    const controls = new THREE.OrbitControls(camera, canvas);
    controls.enableDamping = true; controls.dampingFactor = 0.08;
    controls.screenSpacePanning = true;
    controls.touches = {ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN};

    let home = null, dirty = true;
    const markDirty = ()=>{ dirty = true; };
    controls.addEventListener('change', markDirty);

    function resize(){
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h, false); camera.aspect = w/h; camera.updateProjectionMatrix(); markDirty();
    }
    new ResizeObserver(resize).observe(el); resize();

    function goHome(){
      if(!home) return;
      camera.position.copy(home.pos); controls.target.copy(home.target); camera.near = home.r/100; camera.far = home.r*100;
      camera.updateProjectionMatrix(); controls.update(); markDirty();
    }

    const load = el.querySelector('.pv-load'), pct = el.querySelector('.pv-pct');
    new THREE.GLTFLoader().load(src, gltf=>{
      const model = gltf.scene;
      model.traverse(o=>{ if(o.isMesh && o.material){ (Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{ m.side = THREE.DoubleSide; }); } });
      scene.add(model);
      const box = new THREE.Box3().setFromObject(model);
      const sphere = box.getBoundingSphere(new THREE.Sphere());
      // soft floor shadow catcher
      const ground = new THREE.Mesh(new THREE.CircleGeometry(sphere.radius*1.05, 64), new THREE.MeshBasicMaterial({color:0x0f1a2b, transparent:true, opacity:0.05}));
      ground.rotation.x = -Math.PI/2; ground.position.set(sphere.center.x, box.min.y - sphere.radius*0.002, sphere.center.z); scene.add(ground);
      const dist = sphere.radius / Math.sin(THREE.MathUtils.degToRad(camera.fov/2)) * 0.82;
      home = {target: sphere.center.clone(), pos: sphere.center.clone().add(HOME_DIR.clone().multiplyScalar(dist)), r: sphere.radius};
      controls.minDistance = sphere.radius*0.2; controls.maxDistance = sphere.radius*8;
      goHome(); setupXray(model); load.classList.add('done');
    }, xhr=>{
      if(xhr.lengthComputable) pct.textContent = `Loading 3D model… ${Math.round(xhr.loaded/xhr.total*100)} %`;
    }, err=>{ pct.textContent = 'The 3D model could not be loaded.'; console.error(err); });

    /* X-ray: data-xray="NAME, NAME:near" — parts (by CAD body name) shown transparent on demand.
       ":near" picks, among several bodies with that name, the one closest to the default camera. */
    let xrayParts = [], xrayOn = false;
    function setupXray(model){
      if(!el.dataset.xray) return;
      const meshesNamed = name => { const re=new RegExp('^'+name.replace(/[^\w-]/g,'_')+'(_\\d+)?$'); const out=[]; model.traverse(o=>{ if(!o.isMesh) return; let p=o; while(p){ if(p.name===name || re.test(p.name)){ out.push(o); break; } p=p.parent; } }); return out; };
      el.dataset.xray.split(',').map(t=>t.trim()).filter(Boolean).forEach(spec=>{
        const [name, pick] = spec.split(':'); let list = meshesNamed(name);
        if(pick==='near' && list.length>1){
          const d = o=>new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3()).distanceTo(home.pos);
          list = [list.sort((a,b)=>d(a)-d(b))[0]];
        }
        list.forEach(o=>{
          const solid = o.material;
          const glass = (Array.isArray(solid)?solid:[solid]).map(m=>{ const g=m.clone(); g.transparent=true; g.opacity=0.18; g.depthWrite=false; if(g.transmission) g.transmission=0; return g; });
          xrayParts.push({o, solid, glass: Array.isArray(solid)?glass:glass[0]});
        });
      });
      if(!xrayParts.length) el.querySelector('[data-act=xray]')?.remove();
    }
    el.querySelector('[data-act=xray]')?.addEventListener('click', e=>{
      xrayOn = !xrayOn; e.currentTarget.classList.toggle('on', xrayOn);
      xrayParts.forEach(p=>{ p.o.material = xrayOn ? p.glass : p.solid; p.o.renderOrder = xrayOn ? 2 : 0; });
      markDirty();
    });

    el.querySelector('[data-act=home]').addEventListener('click', goHome);
    el.querySelector('[data-act=full]').addEventListener('click', ()=>{
      try{ if(document.fullscreenElement) document.exitFullscreen(); else el.requestFullscreen(); }catch(e){}
    });
    document.addEventListener('fullscreenchange', ()=>setTimeout(resize,50));

    (function loop(){ requestAnimationFrame(loop); if(controls.update()) dirty = true; if(dirty){ renderer.render(scene, camera); dirty = false; } })();
  }

  document.querySelectorAll('.part-viewer[data-src]').forEach(init);
})();
