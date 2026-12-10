import * as THREE from 'three';
import {GLTFLoader} from './art-objects/GLTFLoader.js';

function releaseScene(root) {
  if (!root) return;
  const geometries = new Set(), materials = new Set(), textures = new Set();
  root.traverse(node => {
    if (node.geometry) geometries.add(node.geometry);
    if (node.material) for (const material of [].concat(node.material)) materials.add(material);
    node.skeleton?.dispose();
  });
  for (const material of materials) {
    for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
    material.dispose();
  }
  for (const texture of textures) {
    texture.dispose();
    texture.source?.data?.close?.();
  }
  for (const geometry of geometries) geometry.dispose();
  root.removeFromParent();
}

// A single transparent canvas is shared by the entire home collection.
// When the model and camera are still, the last frame stays on screen without a render loop.
export function createHomeArtViewer(canvas, {onFrame, onError} = {}) {
  const stage = canvas.closest('[data-art-stage]') || canvas.parentElement;
  const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true, powerPreference:'low-power'});
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  // Only the camera moves during inspection; the lighting and its shadow stay fixed.
  renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, .02, 40);
  scene.add(new THREE.HemisphereLight(0xfff9f4, 0xd4bec7, 1.5));
  const key = new THREE.DirectionalLight(0xfff1df, 2.0);
  key.position.set(-2, 3.8, 3.1);
  key.castShadow = true;
  Object.assign(key.shadow.camera,{left:-.95,right:.95,top:.95,bottom:-.95,near:2,far:8});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = .0015;
  key.shadow.mapSize.set(1024,1024);
  const rim = new THREE.DirectionalLight(0xe3edff, 1.3);
  rim.position.set(2.3, 2, -2.8);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(4,4),
    new THREE.ShadowMaterial({color:0x584655, opacity:.26, depthWrite:false}));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(key, rim, ground);

  const loader = new GLTFLoader();
  const listeners = new AbortController();
  const listen = (target, type, fn) => target.addEventListener(type, fn, {signal:listeners.signal});
  const lensToggle = document.getElementById('home-lens-toggle');
  let active = true, disposed = false, ticket = 0, request, selected, model, size;
  let frame = 0, drag = null, azimuth = 0, elevation = 0;
  let width = 0, height = 0, ratio = 0, distance = 2;
  const poleLimit = THREE.MathUtils.degToRad(80);

  function requestFrame() {
    if (!frame && model && active && !disposed && !document.hidden && !renderer.getContext().isContextLost())
      frame = requestAnimationFrame(draw);
  }
  function draw() {
    frame = 0;
    if (!model || !active || disposed || document.hidden || renderer.getContext().isContextLost()) return;
    const rect = stage.getBoundingClientRect();
    const w = Math.round(rect.width), h = Math.round(rect.height);
    if (!w || !h) return;
    // Cap both display density and the total drawing buffer on large displays.
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75, 1536 / Math.max(w, h));
    if (w !== width || h !== height || dpr !== ratio) {
      renderer.setDrawingBufferSize(w, h, dpr);
      width = w; height = h; ratio = dpr;
      camera.aspect = w / h;
      // Fit a sphere around the full model. The framing remains safe even when
      // a tall object turns sideways or the viewport becomes narrower.
      const fill = THREE.MathUtils.clamp(selected.fill || .9, .2, 1);
      const halfAngle = Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov/2)) * Math.min(1,camera.aspect) * fill);
      distance = (size.length() / 2) / Math.sin(halfAngle);
      camera.far = distance + 5;
      camera.updateProjectionMatrix();
    }
    const horizontal = distance * Math.cos(elevation);
    camera.position.set(horizontal * Math.sin(azimuth), distance * Math.sin(elevation), horizontal * Math.cos(azimuth));
    camera.lookAt(0,0,0);
    renderer.render(scene, camera);
    // The lens copies pixels before the non-preserved WebGL drawing buffer is cleared.
    onFrame?.(canvas);
  }
  function endDrag() {
    if (!drag) return;
    const {id} = drag;
    drag = null;
    stage.classList.remove('is-orbiting');
    if (stage.hasPointerCapture(id)) stage.releasePointerCapture(id);
  }
  function stop() {
    cancelAnimationFrame(frame); frame = 0; endDrag();
  }
  function orbit(dx,dy) {
    azimuth = (azimuth + dx) % (Math.PI * 2);
    elevation = THREE.MathUtils.clamp(elevation + dy,-poleLimit,poleLimit);
    requestFrame();
  }
  function moveDrag(event) {
    if (event.pointerId !== drag?.id) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    drag.x = event.clientX; drag.y = event.clientY;
    orbit(-2*Math.PI*dx/Math.max(width,1), Math.PI*dy/Math.max(height,1));
  }
  listen(stage, 'pointerdown', event => {
    if (!active || !model || canvas.hidden || drag || !event.isPrimary || event.button !== 0 ||
        lensToggle?.getAttribute('aria-pressed') === 'true') return;
    stage.setPointerCapture(event.pointerId);
    drag = {id:event.pointerId,x:event.clientX,y:event.clientY};
    canvas.focus({preventScroll:true});
    stage.classList.add('is-orbiting');
    stage.dispatchEvent(new Event('home-art:dragstart'));
    event.preventDefault();
  });
  listen(stage, 'pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    if (event.pointerType === 'mouse' && !(event.buttons & 1)) { endDrag(); return; }
    moveDrag(event);
  });
  listen(stage, 'pointerup', event => {
    if (event.pointerId === drag?.id) { moveDrag(event); endDrag(); }
  });
  for (const type of ['lostpointercapture','pointercancel'])
    listen(stage,type,event=>{if (event.pointerId === drag?.id) endDrag();});
  listen(window, 'blur', endDrag);
  listen(canvas, 'keydown', event => {
    if (!active || !model || canvas.hidden || lensToggle?.getAttribute('aria-pressed') === 'true' ||
        event.ctrlKey || event.metaKey || event.altKey) return;
    const step = Math.PI/12;
    const delta = {ArrowLeft:[step,0], ArrowRight:[-step,0], ArrowUp:[0,-step], ArrowDown:[0,step]}[event.key];
    if (!delta) return;
    orbit(...delta); event.preventDefault(); event.stopPropagation();
  });
  listen(document, 'visibilitychange', () => document.hidden ? stop() : requestFrame());
  listen(canvas, 'webglcontextlost', () => {
    ++ticket; request?.abort(); stop();
    if (selected) onError?.(new Error('WebGL context lost'), selected);
  });
  const observer = new ResizeObserver(requestFrame);
  observer.observe(stage);

  return {
    async show(item) {
      if (disposed) return false;
      const current = ++ticket;
      request?.abort(); stop();
      releaseScene(model); model = null; selected = item;
      request = new AbortController();
      let loaded;
      try {
        if (renderer.getContext().isContextLost()) throw new Error('WebGL unavailable');
        const url = new URL(item.model, document.baseURI);
        const response = await fetch(url, {signal:request.signal});
        if (!response.ok) throw new Error('GLB HTTP ' + response.status);
        const bytes = await response.arrayBuffer();
        if (current !== ticket) return false;
        const gltf = await loader.parseAsync(bytes, new URL('.', response.url || url.href).href);
        loaded = gltf.scene;
        if (current !== ticket) { releaseScene(loaded); return false; }
        loaded.traverse(node=>{if (node.isMesh) { node.castShadow = true; node.receiveShadow = true; }});

        const oriented = new THREE.Group();
        oriented.rotation.y = item.rotationY || 0;
        oriented.add(loaded);
        const bounds = new THREE.Box3().setFromObject(oriented, true);
        size = bounds.getSize(new THREE.Vector3());
        const longest = Math.max(size.x, size.y, size.z);
        if (!longest || !Number.isFinite(longest)) throw new Error('Empty model');
        oriented.position.sub(bounds.getCenter(new THREE.Vector3()));
        model = new THREE.Group();
        model.add(oriented); model.scale.setScalar(1 / longest);
        size.divideScalar(longest); scene.add(model);
        ground.position.y = -size.y/2-.001;
        azimuth = selected.id==='portrait' ? THREE.MathUtils.degToRad(18) : 0;
        elevation = THREE.MathUtils.degToRad(4);
        renderer.shadowMap.needsUpdate = true;
        width = 0; // Reframe even when the next artwork is drawn at the same viewport size.
        draw();
        return current === ticket;
      } catch (error) {
        if (current === ticket) {
          releaseScene(model || loaded); model = null;
          onError?.(error, item);
        }
        return false;
      }
    },
    requestFrame,
    setActive(value) {
      active = Boolean(value);
      if (active) requestFrame(); else stop();
    },
    dispose() {
      if (disposed) return;
      disposed = true; ++ticket; request?.abort(); stop();
      observer.disconnect(); listeners.abort();
      releaseScene(model); model = null;
      key.shadow.dispose();
      ground.geometry.dispose(); ground.material.dispose();
      renderer.dispose();
    }
  };
}
