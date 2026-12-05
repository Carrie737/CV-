import * as THREE from 'three';
import {GLTFLoader} from './GLTFLoader.js';

export function createViewer(canvas, stage) {
  const renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: true, powerPreference: 'low-power'});
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.8));
  const scene = new THREE.Scene();
  const study=document.documentElement.classList.contains('embedded-study');
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .01, 12);
  camera.position.z = 4;
  scene.add(new THREE.HemisphereLight(0xfffaf5, 0xffe5df, 2));
  const light = new THREE.DirectionalLight(0xfff5ea, 1.65);
  light.position.set(-2, 4, 4);
  scene.add(light);
  const pivot = new THREE.Group();
  scene.add(pivot);
  const loader = new GLTFLoader();
  let mixer, model, animation, dimensions;
  let serial = 0, target = 0, previous = 0, frame = 0;
  let visible = true, motion = true, engaged=false;
  let returning=null;

  function schedule() {
    if (!frame && visible && !document.hidden && model && !renderer.getContext().isContextLost()) frame = requestAnimationFrame(draw);
  }
  function draw(time) {
    frame = 0;
    if (document.hidden || !visible || !model) return;
    const delta = Math.min((time - previous) / 1000, .06);
    previous = time;
    if (animation && motion && engaged) mixer.update(delta);
    if(returning){
      const t=Math.min(1,Math.max(0,(time-returning.start)/180));
      pivot.rotation.y=returning.angle*(1-t)**2;
      if(t===1)returning=null;
    }else pivot.rotation.y = motion ? THREE.MathUtils.damp(pivot.rotation.y, target, 16, delta) : target;
    renderer.render(scene, camera);
    if (returning || (animation && motion && engaged) || Math.abs(pivot.rotation.y - target) > .001) schedule();
  }
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    const aspect = w / h;
    renderer.setSize(w, h, false);
    const height = dimensions ? Math.max(dimensions.y, Math.hypot(dimensions.x, dimensions.z) / aspect) * (study?1.005:1.06) : 1;
    camera.left = -height * aspect / 2;
    camera.right = -camera.left;
    camera.top = height / 2;
    camera.bottom = -camera.top;
    pivot.position.y = dimensions && !study ? (dimensions.y - height) / 2 + height * .025 : 0;
    camera.updateProjectionMatrix();
    schedule();
  }
  function dispose(root) {
    const textures = new Set(), materials = new Set();
    root.traverse(node => {
      node.geometry?.dispose();
      if (node.material) for (const mat of [].concat(node.material)) materials.add(mat);
    });
    for (const mat of materials) {
      for (const value of Object.values(mat)) if (value?.isTexture) textures.add(value);
      mat.dispose();
    }
    for (const texture of textures) {
      texture.dispose();
      texture.source.data?.close?.();
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  });
  observer.observe(stage);
  new ResizeObserver(resize).observe(stage);
  document.addEventListener('visibilitychange', schedule);
  return {
    async load(url) {
      const ticket = ++serial;
      if (model) {
        mixer?.stopAllAction();
        pivot.remove(model);
        dispose(model);
        model = mixer = animation = null;
      }
      const gltf = await loader.loadAsync(url);
      if (ticket !== serial) { dispose(gltf.scene); return false; }
      const box = new THREE.Box3().setFromObject(gltf.scene);
      if (box.isEmpty()) { dispose(gltf.scene); throw new Error('Empty model'); }
      dimensions = box.getSize(new THREE.Vector3());
      const scale = 1 / Math.max(dimensions.x, dimensions.y, dimensions.z, .00001);
      dimensions.multiplyScalar(scale);
      model = new THREE.Group();
      gltf.scene.position.sub(box.getCenter(new THREE.Vector3()));
      model.add(gltf.scene);
      model.scale.setScalar(scale);
      pivot.add(model);
      returning=null;pivot.rotation.y = target = 0;
      if (gltf.animations.length) {
        mixer = new THREE.AnimationMixer(gltf.scene);
        animation = mixer.clipAction(gltf.animations[0]).play();
      }
      resize();
      return !renderer.getContext().isContextLost();
    },
    rotate(value) { returning=null;target = value; schedule(); },
    rest(){
      engaged=false;target=0;
      returning=motion && Math.abs(pivot.rotation.y)>.001?{angle:pivot.rotation.y,start:performance.now()}:null;
      if(!returning)pivot.rotation.y=0;
      schedule();
    },
    setEngaged(value) { engaged=value;schedule(); },
    setMotion(enabled) { motion = enabled; schedule(); }
  };
}
