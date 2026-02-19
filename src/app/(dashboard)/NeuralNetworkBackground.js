'use client';
import { useEffect, useRef } from 'react';

export default function NeuralNetworkBackground() {
  const containerRef = useRef(null);
  const cleanupRef = useRef(null);

  useEffect(() => {
    const loadScript = (src) => {
      return new Promise((resolve, reject) => {
        // Check if already loaded
        if (src.includes('three') && typeof THREE !== 'undefined') {
          resolve();
          return;
        }
        const existing = document.querySelector(`script[src="${src}"]`);
        if (existing) {
          existing.addEventListener('load', resolve);
          if (existing.dataset.loaded === 'true') resolve();
          return;
        }
        const script = document.createElement('script');
        script.src = src;
        script.async = true;
        script.onload = () => { script.dataset.loaded = 'true'; resolve(); };
        script.onerror = reject;
        document.head.appendChild(script);
      });
    };

    const initScene = async () => {
      try {
        await loadScript('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js');

        if (!containerRef.current || typeof THREE === 'undefined') return;

        // --- SETUP ---
        const container = containerRef.current;
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x010205);
        scene.fog = new THREE.FogExp2(0x010205, 0.0015);

        const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.set(6, 3, 20);
        camera.lookAt(0, 0, 0);

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.outputEncoding = THREE.sRGBEncoding;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.4;
        container.appendChild(renderer.domElement);

        // --- LIGHTING ---
        const ambient = new THREE.AmbientLight(0x1a1a2e, 0.3);
        scene.add(ambient);

        const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight.position.set(2, 3, 4);
        scene.add(dirLight);

        // Dynamic colored lights
        const pointLight1 = new THREE.PointLight(0x00d4ff, 3, 50);
        pointLight1.position.set(5, 4, 8);
        scene.add(pointLight1);

        const pointLight2 = new THREE.PointLight(0xff00ff, 2.5, 50);
        pointLight2.position.set(-5, 2, 8);
        scene.add(pointLight2);

        const pointLight3 = new THREE.PointLight(0x00ffaa, 2, 40);
        pointLight3.position.set(0, -3, 10);
        scene.add(pointLight3);

        // --- AI ORB (BLACK CORE) ---
        const orbGroup = new THREE.Group();

        // Deep black core with metallic sheen
        const coreGeo = new THREE.IcosahedronGeometry(1.5, 4);
        const coreMat = new THREE.MeshStandardMaterial({
          color: 0x0a0a0a,
          emissive: 0x001122,
          roughness: 0.1,
          metalness: 0.9,
          emissiveIntensity: 0.8
        });
        const core = new THREE.Mesh(coreGeo, coreMat);
        orbGroup.add(core);

        // Inner glowing layer
        const innerGlowGeo = new THREE.SphereGeometry(1.65, 32, 32);
        const innerGlowMat = new THREE.MeshStandardMaterial({
          color: 0x0088ff,
          emissive: 0x0055cc,
          transparent: true,
          opacity: 0.3,
          side: THREE.BackSide,
          emissiveIntensity: 2
        });
        const innerGlow = new THREE.Mesh(innerGlowGeo, innerGlowMat);
        orbGroup.add(innerGlow);

        // Outer crystalline shell
        const shellGeo = new THREE.IcosahedronGeometry(1.8, 2);
        const shellMat = new THREE.MeshStandardMaterial({
          color: 0x00aaff,
          emissive: 0x003355,
          transparent: true,
          opacity: 0.15,
          wireframe: true,
          emissiveIntensity: 1.2
        });
        const shell = new THREE.Mesh(shellGeo, shellMat);
        orbGroup.add(shell);

        // Multiple energy rings
        const rings = [];
        const ringConfigs = [
          { radius: 2.2, tube: 0.05, color: 0x00ffff, opacity: 0.7, rotX: Math.PI / 2, rotZ: 0.2 },
          { radius: 2.5, tube: 0.04, color: 0xff00ff, opacity: 0.6, rotX: 0.3, rotY: 0.8 },
          { radius: 2.8, tube: 0.03, color: 0x00ff88, opacity: 0.5, rotX: -0.5, rotZ: 1.2 }
        ];

        ringConfigs.forEach(config => {
          const ringGeo = new THREE.TorusGeometry(config.radius, config.tube, 32, 100);
          const ringMat = new THREE.MeshStandardMaterial({
            color: config.color,
            emissive: config.color,
            transparent: true,
            opacity: config.opacity,
            emissiveIntensity: 1.5
          });
          const ring = new THREE.Mesh(ringGeo, ringMat);
          ring.rotation.x = config.rotX || 0;
          ring.rotation.y = config.rotY || 0;
          ring.rotation.z = config.rotZ || 0;
          rings.push(ring);
          orbGroup.add(ring);
        });

        // Enhanced data motes with varied sizes
        const moteCount = 120;
        const moteGeo = new THREE.BufferGeometry();
        const motePos = new Float32Array(moteCount * 3);
        const moteSizes = new Float32Array(moteCount);

        for (let i = 0; i < moteCount; i++) {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const r = 2.8 + Math.random() * 1.5;
          motePos[i * 3] = Math.sin(phi) * Math.cos(theta) * r;
          motePos[i * 3 + 1] = Math.sin(phi) * Math.sin(theta) * r * 0.7;
          motePos[i * 3 + 2] = Math.cos(phi) * r;
          moteSizes[i] = 0.1 + Math.random() * 0.15;
        }
        moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
        moteGeo.setAttribute('size', new THREE.BufferAttribute(moteSizes, 1));

        const moteMat = new THREE.PointsMaterial({
          color: 0xaaeeff,
          size: 0.15,
          blending: THREE.AdditiveBlending,
          transparent: true,
          sizeAttenuation: true
        });
        const motes = new THREE.Points(moteGeo, moteMat);
        orbGroup.add(motes);

        scene.add(orbGroup);

        // --- DYNAMIC NODE NETWORK ---
        const nodeCount = 800;
        const nodePositions = new Float32Array(nodeCount * 3);
        const nodeColors = new Float32Array(nodeCount * 3);
        const color = new THREE.Color();

        for (let i = 0; i < nodeCount; i++) {
          const r = 12 + Math.random() * 20;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          const x = r * Math.sin(phi) * Math.cos(theta);
          const y = r * Math.sin(phi) * Math.sin(theta) * 0.75;
          const z = r * Math.cos(phi);

          nodePositions[i * 3] = x;
          nodePositions[i * 3 + 1] = y;
          nodePositions[i * 3 + 2] = z;

          // Gradient color palette
          const hue = 0.55 + (Math.sin(theta) * 0.15) + (y / 30) * 0.2;
          const sat = 0.85 + Math.random() * 0.15;
          const light = 0.55 + Math.random() * 0.25;
          color.setHSL(hue, sat, light);
          nodeColors[i * 3] = color.r;
          nodeColors[i * 3 + 1] = color.g;
          nodeColors[i * 3 + 2] = color.b;
        }

        const nodeGeo = new THREE.BufferGeometry();
        nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePositions, 3));
        nodeGeo.setAttribute('color', new THREE.BufferAttribute(nodeColors, 3));

        // Enhanced glow texture
        const glowCanvas = document.createElement('canvas');
        glowCanvas.width = 64;
        glowCanvas.height = 64;
        const ctx = glowCanvas.getContext('2d');
        const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.3, 'rgba(180,220,255,0.9)');
        grad.addColorStop(0.7, 'rgba(100,160,255,0.4)');
        grad.addColorStop(1, 'rgba(50,100,200,0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        const nodeTexture = new THREE.CanvasTexture(glowCanvas);

        const nodeMaterial = new THREE.PointsMaterial({
          size: 0.5,
          map: nodeTexture,
          vertexColors: true,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          transparent: true,
          opacity: 0.9
        });
        const nodes = new THREE.Points(nodeGeo, nodeMaterial);
        scene.add(nodes);

        // --- ENHANCED CONNECTIONS WITH FLOW EFFECT ---
        const threshold = 8.5;
        const pairs = [];
        const flowSpeeds = [];

        for (let i = 0; i < nodeCount; i++) {
          for (let j = i + 1; j < nodeCount; j++) {
            const ix = i * 3, iy = i * 3 + 1, iz = i * 3 + 2;
            const jx = j * 3, jy = j * 3 + 1, jz = j * 3 + 2;
            const dx = nodePositions[ix] - nodePositions[jx];
            const dy = nodePositions[iy] - nodePositions[jy];
            const dz = nodePositions[iz] - nodePositions[jz];
            const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
            if (dist < threshold && Math.random() > 0.65) {
              pairs.push([i, j]);
              flowSpeeds.push(0.5 + Math.random() * 1.5);
            }
          }
        }

        const linePositions = [];
        const lineColors = [];

        pairs.forEach((pair) => {
          const i = pair[0], j = pair[1];
          const ix = i * 3, iy = i * 3 + 1, iz = i * 3 + 2;
          const jx = j * 3, jy = j * 3 + 1, jz = j * 3 + 2;

          linePositions.push(
            nodePositions[ix], nodePositions[iy], nodePositions[iz],
            nodePositions[jx], nodePositions[jy], nodePositions[jz]
          );

          const c1 = new THREE.Color(nodeColors[ix], nodeColors[iy], nodeColors[iz]);
          const c2 = new THREE.Color(nodeColors[jx], nodeColors[jy], nodeColors[jz]);
          lineColors.push(c1.r, c1.g, c1.b, c2.r, c2.g, c2.b);
        });

        const lineGeo = new THREE.BufferGeometry();
        lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
        lineGeo.setAttribute('color', new THREE.Float32BufferAttribute(lineColors, 3));

        const lineMat = new THREE.LineBasicMaterial({
          vertexColors: true,
          opacity: 0.25,
          transparent: true,
          blending: THREE.AdditiveBlending
        });
        const lines = new THREE.LineSegments(lineGeo, lineMat);
        scene.add(lines);

        // --- ENERGY PULSE PARTICLES ---
        const pulseCount = 200;
        const pulseGeo = new THREE.BufferGeometry();
        const pulsePos = new Float32Array(pulseCount * 3);
        const pulseProgress = new Float32Array(pulseCount);
        const pulsePathIndex = new Uint16Array(pulseCount);

        for (let i = 0; i < pulseCount; i++) {
          pulsePathIndex[i] = Math.floor(Math.random() * pairs.length);
          pulseProgress[i] = Math.random();
        }

        pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePos, 3));
        const pulseMat = new THREE.PointsMaterial({
          color: 0x00ffff,
          size: 0.3,
          blending: THREE.AdditiveBlending,
          transparent: true,
          opacity: 0.8
        });
        const pulses = new THREE.Points(pulseGeo, pulseMat);
        scene.add(pulses);

        // --- DEEP SPACE PARTICLES ---
        const bgCount = 2000;
        const bgGeo = new THREE.BufferGeometry();
        const bgPos = new Float32Array(bgCount * 3);
        const bgColors = new Float32Array(bgCount * 3);

        for (let i = 0; i < bgCount; i++) {
          const r = 35 + Math.random() * 50;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          bgPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
          bgPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.4;
          bgPos[i * 3 + 2] = r * Math.cos(phi);

          const c = new THREE.Color();
          c.setHSL(0.6 + Math.random() * 0.2, 0.8, 0.3 + Math.random() * 0.3);
          bgColors[i * 3] = c.r;
          bgColors[i * 3 + 1] = c.g;
          bgColors[i * 3 + 2] = c.b;
        }

        bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPos, 3));
        bgGeo.setAttribute('color', new THREE.BufferAttribute(bgColors, 3));
        const bgMat = new THREE.PointsMaterial({
          vertexColors: true,
          size: 0.25,
          transparent: true,
          opacity: 0.3,
          blending: THREE.AdditiveBlending
        });
        const bgParticles = new THREE.Points(bgGeo, bgMat);
        scene.add(bgParticles);

        // --- ANIMATION LOOP ---
        const clock = new THREE.Clock();
        let animationId;

        function animate() {
          animationId = requestAnimationFrame(animate);
          const delta = clock.getDelta();
          const elapsed = clock.getElapsedTime();

          // Rotate entire node network
          nodes.rotation.y += 0.0004;
          nodes.rotation.x += 0.0002;
          lines.rotation.copy(nodes.rotation);
          pulses.rotation.copy(nodes.rotation);

          // Dynamic node positions (drift effect)
          const posAttr = nodeGeo.getAttribute('position');
          for (let i = 0; i < nodeCount; i++) {
            const idx = i * 3;
            posAttr.array[idx] += Math.sin(elapsed + i * 0.1) * 0.002;
            posAttr.array[idx + 1] += Math.cos(elapsed * 0.8 + i * 0.15) * 0.002;
            posAttr.array[idx + 2] += Math.sin(elapsed * 1.2 + i * 0.2) * 0.002;
          }
          posAttr.needsUpdate = true;

          // Update pulse positions along connections
          const pulseAttr = pulseGeo.getAttribute('position');
          for (let i = 0; i < pulseCount; i++) {
            pulseProgress[i] += flowSpeeds[pulsePathIndex[i]] * delta * 0.3;
            if (pulseProgress[i] > 1) {
              pulseProgress[i] = 0;
              pulsePathIndex[i] = Math.floor(Math.random() * pairs.length);
            }

            const pair = pairs[pulsePathIndex[i]];
            if (!pair) continue;
            const n1 = pair[0] * 3, n2 = pair[1] * 3;
            const t = pulseProgress[i];

            pulseAttr.array[i * 3] = posAttr.array[n1] * (1 - t) + posAttr.array[n2] * t;
            pulseAttr.array[i * 3 + 1] = posAttr.array[n1 + 1] * (1 - t) + posAttr.array[n2 + 1] * t;
            pulseAttr.array[i * 3 + 2] = posAttr.array[n1 + 2] * (1 - t) + posAttr.array[n2 + 2] * t;
          }
          pulseAttr.needsUpdate = true;

          // Animate orb components
          orbGroup.rotation.y += 0.0008;
          orbGroup.rotation.x = Math.sin(elapsed * 0.3) * 0.1;

          core.rotation.y += 0.003;
          core.rotation.x += 0.001;

          innerGlow.rotation.y -= 0.002;
          shell.rotation.z += 0.0015;

          rings.forEach((ring, i) => {
            ring.rotation.z += 0.002 * (i + 1);
            ring.rotation.x += 0.0005 * (i + 1);
          });

          // Pulse orb glow
          innerGlowMat.emissiveIntensity = 2 + Math.sin(elapsed * 2) * 0.5;

          // Animate motes
          motes.rotation.y += 0.004;
          motes.rotation.x = Math.sin(elapsed * 0.5) * 0.2;

          // Subtle background rotation
          bgParticles.rotation.y += 0.00008;
          bgParticles.rotation.x += 0.00003;

          // Dynamic lighting
          pointLight1.position.x = 5 * Math.cos(elapsed * 0.5);
          pointLight1.position.z = 8 + Math.sin(elapsed * 0.5) * 2;
          pointLight1.intensity = 2.5 + Math.sin(elapsed * 3) * 0.5;

          pointLight2.position.x = -5 * Math.sin(elapsed * 0.4);
          pointLight2.position.z = 8 + Math.cos(elapsed * 0.4) * 2;

          pointLight3.position.y = -3 + Math.sin(elapsed * 0.6) * 1.5;

          // Camera movement
          camera.position.x = 7 * Math.sin(elapsed * 0.08);
          camera.position.y = 3 + Math.sin(elapsed * 0.15) * 1.2;
          camera.position.z = 22 + Math.cos(elapsed * 0.1) * 3;
          camera.lookAt(0, 0, 0);

          renderer.render(scene, camera);
        }

        animate();

        // --- RESIZE ---
        const onResize = () => {
          camera.aspect = window.innerWidth / window.innerHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(window.innerWidth, window.innerHeight);
        };
        window.addEventListener('resize', onResize);

        // --- CLEANUP ---
        cleanupRef.current = () => {
          cancelAnimationFrame(animationId);
          window.removeEventListener('resize', onResize);
          scene.traverse((object) => {
            if (object.geometry) object.geometry.dispose();
            if (object.material) {
              if (Array.isArray(object.material)) {
                object.material.forEach((m) => m.dispose());
              } else {
                object.material.dispose();
              }
            }
          });
          renderer.dispose();
          if (containerRef.current && renderer.domElement.parentNode === containerRef.current) {
            containerRef.current.removeChild(renderer.domElement);
          }
        };
      } catch (error) {
        console.error('Error initializing AI Orb background:', error);
      }
    };

    initScene();

    return () => {
      if (cleanupRef.current) cleanupRef.current();
    };
  }, []);

  return (
    <>
      <div ref={containerRef} style={{ position: 'fixed', inset: 0, zIndex: 0 }} />
      <div style={{ position: 'fixed', inset: 0, zIndex: 5, pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 60%, transparent 30%, rgba(0,0,0,0.88) 100%)' }} />
    </>
  );
}
