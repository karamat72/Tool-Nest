import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const _vec3 = new THREE.Vector3();

/**
 * Lightweight, non-intrusive Three.js 3D geometric workspace backdrop
 * Enhances hero & showcase headers while preserving crisp readability.
 */
export default function ThreeHeroCanvas({ variant = 'hero', className = '' }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    let scene;
    let camera;
    let frameId = 0;
    let isDisposed = false;
    let pmremGenerator = null;
    let envTexture = null;

    try {
      const isSoftwareGl = (() => {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      })();

      const width = container.clientWidth || 800;
      const height = container.clientHeight || 360;

      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      renderer.domElement.style.display = 'block';
      container.appendChild(renderer.domElement);

      scene = new THREE.Scene();

      pmremGenerator = new THREE.PMREMGenerator(renderer);
      envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTexture;
      pmremGenerator.dispose();
      pmremGenerator = null;

      camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
      camera.position.set(0, 0.4, 11);

      // Balanced studio lighting
      const hemi = new THREE.HemisphereLight(0xeef2ff, 0xc7d2fe, 1.0);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
      keyLight.position.set(5, 8, 7);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0x818cf8, 1.1);
      rimLight.position.set(-6, -3, 4);
      scene.add(rimLight);

      // Materials following PBR contrast standards
      const indigoGlass = new THREE.MeshPhysicalMaterial({
        color: variant === 'dark' ? 0x6366f1 : 0x4f46e5,
        metalness: 0.15,
        roughness: 0.18,
        clearcoat: 1.0,
        clearcoatRoughness: 0.12,
        transparent: true,
        opacity: variant === 'dark' ? 0.85 : 0.72,
      });

      const emeraldAccent = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        metalness: 0.35,
        roughness: 0.28,
      });

      const lavenderCeramic = new THREE.MeshStandardMaterial({
        color: variant === 'dark' ? 0xa5b4fc : 0xe0e7ff,
        metalness: 0.08,
        roughness: 0.45,
      });

      const brushedSilver = new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        metalness: 0.88,
        roughness: 0.22,
      });

      const geometries = [];
      const clusters = [];

      // Composite 3D Sculpture 1 (Left floating precision prism + orbital ring)
      const leftCluster = new THREE.Group();
      const octGeo = new THREE.OctahedronGeometry(0.95, 0);
      const ringGeo = new THREE.TorusGeometry(1.35, 0.055, 16, 48);
      const coreGeo = new THREE.IcosahedronGeometry(0.42, 0);
      geometries.push(octGeo, ringGeo, coreGeo);

      const leftOct = new THREE.Mesh(octGeo, indigoGlass);
      const leftRing = new THREE.Mesh(ringGeo, brushedSilver);
      leftRing.rotation.x = Math.PI * 0.36;
      const leftCore = new THREE.Mesh(coreGeo, emeraldAccent);
      leftCore.position.set(0.9, 0.65, 0.4);
      leftCluster.add(leftOct, leftRing, leftCore);
      leftCluster.position.set(-5.2, 0.55, -1.2);
      scene.add(leftCluster);
      clusters.push({ group: leftCluster, baseY: 0.55, speed: 0.45, phase: 0 });

      // Composite 3D Sculpture 2 (Right beveled cube assembly + torus knot accent)
      const rightCluster = new THREE.Group();
      const boxGeo = new THREE.BoxGeometry(1.15, 1.15, 1.15);
      const torusGeo = new THREE.TorusGeometry(0.85, 0.08, 16, 40);
      const pillGeo = new THREE.CylinderGeometry(0.18, 0.18, 1.6, 20);
      geometries.push(boxGeo, torusGeo, pillGeo);

      const rightBox = new THREE.Mesh(boxGeo, lavenderCeramic);
      rightBox.rotation.set(0.4, 0.6, 0.2);
      const rightTorus = new THREE.Mesh(torusGeo, indigoGlass);
      rightTorus.rotation.y = Math.PI * 0.25;
      const rightAxle = new THREE.Mesh(pillGeo, emeraldAccent);
      rightAxle.rotation.z = Math.PI * 0.35;
      rightCluster.add(rightBox, rightTorus, rightAxle);
      rightCluster.position.set(5.3, -0.35, -1.4);
      scene.add(rightCluster);
      clusters.push({ group: rightCluster, baseY: -0.35, speed: 0.38, phase: 1.8 });

      // Composite 3D Sculpture 3 (Upper subtle geometric satellite)
      const topCluster = new THREE.Group();
      const dodGeo = new THREE.DodecahedronGeometry(0.52, 0);
      const smRingGeo = new THREE.TorusGeometry(0.78, 0.035, 12, 36);
      geometries.push(dodGeo, smRingGeo);

      const topDod = new THREE.Mesh(dodGeo, emeraldAccent);
      const topRing = new THREE.Mesh(smRingGeo, lavenderCeramic);
      topRing.rotation.x = 1.1;
      topCluster.add(topDod, topRing);
      topCluster.position.set(3.2, 1.65, -2.5);
      scene.add(topCluster);
      clusters.push({ group: topCluster, baseY: 1.65, speed: 0.55, phase: 3.1 });

      const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
      const onPointerMove = (e) => {
        const rect = container.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        mouse.targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.8;
        mouse.targetY = -((e.clientY - rect.top) / rect.height - 0.5) * 0.5;
      };
      window.addEventListener('pointermove', onPointerMove, { passive: true });

      const onResize = () => {
        if (!container || isDisposed) return;
        const w = container.clientWidth || 800;
        const h = container.clientHeight || 360;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', onResize);

      const clock = new THREE.Clock();

      const afterDraw = (cb) => {
        const gl = renderer.getContext();
        if (gl && typeof gl.fenceSync === 'function') {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (isDisposed) return;
            const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
            if (state === gl.UNSIGNALED) {
              frameId = window.setTimeout(poll, 5);
            } else {
              if (sync) gl.deleteSync(sync);
              frameId = window.setTimeout(cb, 80);
            }
          };
          frameId = window.setTimeout(poll, 5);
        } else {
          frameId = window.setTimeout(cb, 80);
        }
      };

      const renderOnce = () => {
        if (isDisposed) return;
        const delta = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.getElapsedTime();

        mouse.x = THREE.MathUtils.damp(mouse.x, mouse.targetX, 3.5, delta || 0.016);
        mouse.y = THREE.MathUtils.damp(mouse.y, mouse.targetY, 3.5, delta || 0.016);
        _vec3.set(mouse.x * 0.8, mouse.y * 0.5 + 0.4, 11);
        camera.position.lerp(_vec3, 0.12);
        camera.lookAt(0, 0, 0);

        for (let i = 0; i < clusters.length; i++) {
          const item = clusters[i];
          item.group.rotation.y += (delta || 0.016) * item.speed;
          item.group.rotation.x = Math.sin(elapsed * 0.5 + item.phase) * 0.18;
          item.group.position.y = item.baseY + Math.sin(elapsed * 0.9 + item.phase) * 0.2;
        }

        renderer.render(scene, camera);
      };

      if (prefersReduced) {
        renderOnce();
      } else {
        const tick = () => {
          if (isDisposed) return;
          renderOnce();
          if (isSoftwareGl) {
            afterDraw(tick);
          } else {
            frameId = requestAnimationFrame(tick);
          }
        };
        tick();
      }

      return () => {
        isDisposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('resize', onResize);
        geometries.forEach((g) => g.dispose());
        indigoGlass.dispose();
        emeraldAccent.dispose();
        lavenderCeramic.dispose();
        brushedSilver.dispose();
        if (envTexture) envTexture.dispose();
        if (pmremGenerator) pmremGenerator.dispose();
        if (renderer.domElement && renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
        renderer.dispose();
      };
    } catch {
      // Graceful fallback if WebGL is unavailable
      return undefined;
    }
  }, [variant]);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
