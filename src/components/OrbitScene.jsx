import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function OrbitScene() {
  const hostRef = useRef(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0, 8.8);
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8));
    renderer.setClearColor(0x000000, 0);
    host.appendChild(renderer.domElement);

    const sculpture = new THREE.Group();
    scene.add(sculpture);
    const gold = new THREE.MeshStandardMaterial({ color: 0xffd306, metalness: 0.72, roughness: 0.25 });
    const blue = new THREE.MeshStandardMaterial({ color: 0x4f81ff, metalness: 0.55, roughness: 0.32 });
    const white = new THREE.MeshStandardMaterial({ color: 0xe8edff, metalness: 0.65, roughness: 0.24 });
    const ringSpecs = [
      [2.28, 0.023, 0xf6b80b, 0.22],
      [1.78, 0.017, 0x789aff, -0.68],
      [1.26, 0.014, 0xdce5ff, 0.88],
    ];
    const rings = ringSpecs.map(([radius, tube, color, tilt]) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 8, 180), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.78 }));
      ring.rotation.set(tilt, 0.2, tilt * 0.45);
      sculpture.add(ring);
      return ring;
    });

    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.83, 2), new THREE.MeshStandardMaterial({ color: 0x1533a0, metalness: 0.68, roughness: 0.25, flatShading: true }));
    sculpture.add(core);
    const inner = new THREE.Mesh(new THREE.IcosahedronGeometry(0.43, 1), new THREE.MeshStandardMaterial({ color: 0xffd306, emissive: 0x654500, emissiveIntensity: 0.48, metalness: 0.45, roughness: 0.23, flatShading: true }));
    sculpture.add(inner);
    const satellites = [
      [2.28, 0, 0, gold], [0, 1.78, 0, blue], [-1.26, 0, 0, white], [0, -2.28, 0, gold],
    ].map(([x, y, z, material], i) => {
      const mesh = new THREE.Mesh(new THREE.SphereGeometry(i === 0 ? 0.105 : 0.075, 20, 20), material);
      mesh.position.set(x, y, z);
      sculpture.add(mesh);
      return mesh;
    });
    scene.add(new THREE.AmbientLight(0xffffff, 1.65));
    const keyLight = new THREE.PointLight(0x91aaff, 25, 20);
    keyLight.position.set(3, 4, 5);
    scene.add(keyLight);
    const fillLight = new THREE.PointLight(0xffd306, 12, 15);
    fillLight.position.set(-4, -2, 2);
    scene.add(fillLight);

    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const resize = () => {
      const width = host.clientWidth || 1;
      const height = host.clientHeight || 1;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = width < 540 ? 10.5 : 8.8;
      camera.updateProjectionMatrix();
    };
    const move = (event) => {
      const bounds = host.getBoundingClientRect();
      pointerX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 0.22;
      pointerY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 0.18;
    };
    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (!reducedMotion) {
        sculpture.rotation.y += 0.0025;
        sculpture.rotation.x += (pointerY - sculpture.rotation.x) * 0.018;
        sculpture.rotation.z += (pointerX - sculpture.rotation.z) * 0.018;
        core.rotation.y -= 0.003;
        inner.rotation.x += 0.004;
        rings.forEach((ring, index) => { ring.rotation.y += index % 2 ? -0.002 : 0.0012; });
        satellites.forEach((satellite, index) => { satellite.position.z = Math.sin(Date.now() * 0.0007 + index) * 0.2; });
      }
      renderer.render(scene, camera);
    };
    resize();
    tick();
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    host.addEventListener('pointermove', move);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      host.removeEventListener('pointermove', move);
      scene.traverse((item) => {
        if (item.geometry) item.geometry.dispose();
        if (item.material) (Array.isArray(item.material) ? item.material : [item.material]).forEach((material) => material.dispose());
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div className="orbit-scene" ref={hostRef} role="img" aria-label="An animated orbital sculpture representing connected computing disciplines" />;
}