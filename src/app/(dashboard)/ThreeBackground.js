'use client';
import { useEffect, useRef, memo } from 'react';

const ThreeBackground = memo(function ThreeBackground() {
    const containerRef = useRef(null);
    const sceneRef = useRef(null);
    const rendererRef = useRef(null);
    const materialRefs = useRef({});
    const animationIdRef = useRef(null);

    useEffect(() => {
        // Load Three.js from CDN
        const loadScript = (src) => {
            return new Promise((resolve, reject) => {
                if (typeof window !== 'undefined' && window.THREE) {
                    resolve();
                    return;
                }
                const script = document.createElement('script');
                script.src = src;
                script.async = true;
                script.onload = resolve;
                script.onerror = reject;
                document.head.appendChild(script);
            });
        };

        const initScene = async () => {
            try {
                await loadScript('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js');

                if (!containerRef.current || !window.THREE) return;
                const THREE = window.THREE;

                const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

                // Scene Setup
                const scene = new THREE.Scene();
                sceneRef.current = scene;
                scene.background = isDark ? new THREE.Color(0x0a0e1a) : new THREE.Color(0xf1f5f9);

                const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
                const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
                rendererRef.current = renderer;

                renderer.setSize(window.innerWidth, window.innerHeight);
                renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
                containerRef.current.appendChild(renderer.domElement);

                // Particles
                const particlesGeometry = new THREE.BufferGeometry();
                const particlesCount = 1000;
                const posArray = new Float32Array(particlesCount * 3);

                for (let i = 0; i < particlesCount * 3; i++) {
                    posArray[i] = (Math.random() - 0.5) * 80;
                }

                particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

                const particlesMaterial = new THREE.PointsMaterial({
                    size: 0.1,
                    color: isDark ? 0x6366f1 : 0x4f46e5,
                    transparent: true,
                    opacity: 0.4,
                    blending: THREE.AdditiveBlending
                });
                materialRefs.current.particles = particlesMaterial;

                const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
                scene.add(particlesMesh);

                // Geometric Shapes (Floating)
                const shapes = [];
                const geometries = [
                    new THREE.IcosahedronGeometry(1, 0),
                    new THREE.OctahedronGeometry(1.2, 0)
                ];

                for (let i = 0; i < 15; i++) {
                    const geometry = geometries[Math.floor(Math.random() * geometries.length)];
                    const material = new THREE.MeshBasicMaterial({
                        color: isDark ? 0x6366f1 : 0x4f46e5,
                        wireframe: true,
                        transparent: true,
                        opacity: 0.1
                    });
                    const mesh = new THREE.Mesh(geometry, material);
                    mesh.position.set(
                        (Math.random() - 0.5) * 50,
                        (Math.random() - 0.5) * 50,
                        (Math.random() - 0.5) * 50
                    );
                    mesh.rotation.set(Math.random(), Math.random(), Math.random());
                    scene.add(mesh);
                    shapes.push(mesh);
                }
                materialRefs.current.shapes = shapes;

                camera.position.z = 40;

                // Mouse Tracking
                let mouseX = 0, mouseY = 0;
                const handleMouseMove = (e) => {
                    mouseX = (e.clientX / window.innerWidth) * 2 - 1;
                    mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
                };
                window.addEventListener('mousemove', handleMouseMove);

                // Resize
                const handleResize = () => {
                    camera.aspect = window.innerWidth / window.innerHeight;
                    camera.updateProjectionMatrix();
                    renderer.setSize(window.innerWidth, window.innerHeight);
                };
                window.addEventListener('resize', handleResize);

                // Update Theme (Global Access)
                window.__updateThreeTheme = (isNewThemeDark) => {
                    const targetColor = isNewThemeDark ? new THREE.Color(0x0a0e1a) : new THREE.Color(0xf1f5f9);
                    const accentColor = isNewThemeDark ? 0x6366f1 : 0x4f46e5;

                    // Simple instant update for performance
                    scene.background.set(targetColor);
                    if (materialRefs.current.particles) {
                        materialRefs.current.particles.color.setHex(accentColor);
                        materialRefs.current.particles.opacity = isNewThemeDark ? 0.4 : 0.6;
                    }
                    if (materialRefs.current.shapes) {
                        materialRefs.current.shapes.forEach(shape => {
                            shape.material.color.setHex(accentColor);
                            shape.material.opacity = isNewThemeDark ? 0.1 : 0.15;
                        });
                    }
                };

                // Animation
                const animate = () => {
                    animationIdRef.current = requestAnimationFrame(animate);

                    particlesMesh.rotation.y += 0.001;
                    shapes.forEach((shape, i) => {
                        shape.rotation.x += 0.005;
                        shape.rotation.y += 0.005;
                        shape.position.y += Math.sin(Date.now() * 0.001 + i) * 0.01;
                    });

                    camera.position.x += (mouseX * 5 - camera.position.x) * 0.02;
                    camera.position.y += (mouseY * 5 - camera.position.y) * 0.02;
                    camera.lookAt(scene.position);

                    renderer.render(scene, camera);
                };
                animate();

                // Cleanup
                return () => {
                    cancelAnimationFrame(animationIdRef.current);
                    window.removeEventListener('mousemove', handleMouseMove);
                    window.removeEventListener('resize', handleResize);
                    renderer.dispose();
                    if (containerRef.current && renderer.domElement) {
                        containerRef.current.removeChild(renderer.domElement);
                    }
                };
            } catch (err) {
                console.error('ThreeJS Init Error:', err);
            }
        };

        const cleanup = initScene();

        return () => {
            if (cleanup && typeof cleanup === 'function') cleanup();
            if (cleanup && cleanup.then) cleanup.then(cb => cb && cb());
        };
    }, []);

    return (
        <div
            ref={containerRef}
            id="three-bg-container"
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                zIndex: -1,
                pointerEvents: 'none',
                overflow: 'hidden'
            }}
        />
    );
});

export default ThreeBackground;
