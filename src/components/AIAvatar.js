'use client';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export default function AIAvatar({ isSpeaking, isListening, reaction }) {
    const mountRef = useRef(null);
    const sceneRef = useRef(null);
    const headRef = useRef(null);
    const eyesRef = useRef(null);
    const mouthRef = useRef(null);
    const particlesRef = useRef(null);

    // State for animation
    const timeRef = useRef(0);
    const animationFrameId = useRef(null);

    useEffect(() => {
        if (!mountRef.current) return;

        // --- Scene Setup ---
        const scene = new THREE.Scene();
        sceneRef.current = scene;

        // Transparent background
        scene.background = null;

        // Camera
        const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
        camera.position.z = 4;

        // Renderer
        const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
        renderer.setSize(300, 300); // Fixed size for the avatar container

        // Prevent duplicate canvases by clearing container first
        if (mountRef.current) {
            mountRef.current.innerHTML = '';
            mountRef.current.appendChild(renderer.domElement);
        }

        // --- Lighting ---
        const ambientLight = new THREE.AmbientLight(0x404040, 2); // Soft white light
        scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(5, 5, 5);
        scene.add(directionalLight);

        const pointLight = new THREE.PointLight(0x6366f1, 2, 10); // Indigo glow
        pointLight.position.set(0, 0, 2);
        scene.add(pointLight);

        // --- Avatar Geometry (Procedural Sci-Fi Head) ---
        const headGroup = new THREE.Group();
        headRef.current = headGroup;
        scene.add(headGroup);

        // 1. Core Head (Wireframe Sphere)
        const headGeo = new THREE.IcosahedronGeometry(1.2, 2);
        const headMat = new THREE.MeshStandardMaterial({
            color: 0x6366f1,
            wireframe: true,
            emissive: 0x1e1b4b,
            emissiveIntensity: 0.5,
            roughness: 0.2,
            metalness: 0.8
        });
        const headMesh = new THREE.Mesh(headGeo, headMat);
        headGroup.add(headMesh);

        // 2. Inner Core (Solid Sphere for occlusion/depth)
        const coreGeo = new THREE.IcosahedronGeometry(1.0, 1);
        const coreMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
        const coreMesh = new THREE.Mesh(coreGeo, coreMat);
        headGroup.add(coreMesh);

        // 3. Eyes (Glowing Spheres)
        const eyeGeo = new THREE.SphereGeometry(0.12, 16, 16);
        const eyeMat = new THREE.MeshStandardMaterial({
            color: 0x00ffcc,
            emissive: 0x00ffcc,
            emissiveIntensity: 2
        });

        const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
        leftEye.position.set(-0.4, 0.2, 1.05);

        const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
        rightEye.position.set(0.4, 0.2, 1.05);

        const eyesGroup = new THREE.Group();
        eyesGroup.add(leftEye);
        eyesGroup.add(rightEye);
        headGroup.add(eyesGroup);
        eyesRef.current = eyesGroup;

        // 4. Mouth (Dynamic Waveform - multiple toruses)
        const mouthGroup = new THREE.Group();
        mouthRef.current = mouthGroup;
        headGroup.add(mouthGroup);

        // Create visualization bars for mouth
        const bars = [];
        for (let i = 0; i < 5; i++) {
            const barGeo = new THREE.BoxGeometry(0.1, 0.05, 0.1);
            const barMat = new THREE.MeshStandardMaterial({ color: 0x00ffcc, emissive: 0x00ffcc, emissiveIntensity: 1.5 });
            const bar = new THREE.Mesh(barGeo, barMat);
            bar.position.set((i - 2) * 0.15, -0.4, 1.05);
            mouthGroup.add(bar);
            bars.push(bar);
        }
        mouthRef.current.userData = { bars }; // Store reference

        // 5. Orbiting Particles (Data bits)
        const particlesGeo = new THREE.BufferGeometry();
        const particleCount = 50;
        const posArray = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount * 3; i++) {
            posArray[i] = (Math.random() - 0.5) * 4;
        }
        particlesGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
        const particlesMat = new THREE.PointsMaterial({
            size: 0.02,
            color: 0x6366f1,
            transparent: true,
            opacity: 0.6
        });
        const particlesMesh = new THREE.Points(particlesGeo, particlesMat);
        scene.add(particlesMesh);
        particlesRef.current = particlesMesh;

        // --- Animation Loop ---
        const animate = () => {
            animationFrameId.current = requestAnimationFrame(animate);
            timeRef.current += 0.02;
            const time = timeRef.current;

            // Idle Rotation
            if (headGroup) {
                headGroup.rotation.y = Math.sin(time * 0.5) * 0.1;
                headGroup.rotation.x = Math.sin(time * 0.3) * 0.05;
            }

            // Particles Rotation
            if (particlesMesh) {
                particlesMesh.rotation.y = time * 0.1;
            }

            // Blinking Logic (Random intervals)
            if (Math.random() > 0.99) {
                eyesGroup.scale.y = 0.1; // Close
            } else {
                eyesGroup.scale.lerp(new THREE.Vector3(1, 1, 1), 0.2); // Open
            }

            // Reaction Handling (Eye Color)
            // reaction: 'positive' | 'negative' | 'neutral' | 'thinking'
            // We can pass this via props or separate prop

            // Speaking Logic (Mouth Movement)
            if (mouthRef.current && mouthRef.current.userData.bars) {
                mouthRef.current.userData.bars.forEach((bar, i) => {
                    if (isSpeaking) {
                        // Random height based on sine wave to simulate speech
                        const scaleY = 1 + Math.sin(time * 10 + i) * 3 * Math.random();
                        bar.scale.y = Math.max(0.5, scaleY);
                    } else {
                        bar.scale.lerp(new THREE.Vector3(1, 1, 1), 0.2);
                    }
                });
            }

            renderer.render(scene, camera);
        };

        animate();

        // Resize Handler (Optional if container changes)
        // const handleResize = () => { ... }
        // window.addEventListener('resize', handleResize);

        return () => {
            // Cleanup
            cancelAnimationFrame(animationFrameId.current);
            if (renderer) renderer.dispose();
            // Remove canvas
            if (mountRef.current && mountRef.current.contains(renderer.domElement)) {
                mountRef.current.removeChild(renderer.domElement);
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Run once on mount

    // React to props change (e.g. isSpeaking) without re-instantiating scene
    // We handle animation logic inside the active loop based on ref values, 
    // but we can update ref values here if needed.
    useEffect(() => {
        // Update eye color based on reaction
        if (eyesRef.current) {
            eyesRef.current.children.forEach(eye => {
                const color = reaction === 'positive' ? 0x10b981 // Green
                    : reaction === 'negative' ? 0xef4444 // Red
                        : reaction === 'thinking' ? 0xf59e0b // Amber
                            : 0x00ffcc; // Cyan (Default)
                eye.material.color.setHex(color);
                eye.material.emissive.setHex(color);
            });
        }
    }, [reaction]);

    return (
        <div
            ref={mountRef}
            style={{
                width: 300,
                height: 300,
                position: 'relative',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
            }}
        />
    );
}
