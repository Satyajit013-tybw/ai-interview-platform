'use client';
import { useEffect, useRef, useState } from 'react';


export default function FaceAnalyzer({ videoRef, isActive, onStatusChange }) {
    const [isLoaded, setIsLoaded] = useState(false);
    const analyzeRef = useRef({
        lastPositions: [],
        shakeCount: 0,
        lookAwayCount: 0,
        lastFrameTime: 0
    });

    useEffect(() => {
        if (!isActive || !videoRef.current) return;

        let camera = null;
        let faceMesh = null;

        const onResults = (results) => {
            if (!onStatusChange) return;

            const now = Date.now();
            // Rate limit updates (e.g., 5 times a second)
            if (now - analyzeRef.current.lastFrameTime < 200) return;
            analyzeRef.current.lastFrameTime = now;

            // 1. Detection Check
            if (!results.multiFaceLandmarks || results.multiFaceLandmarks.length === 0) {
                onStatusChange({
                    isFaceDetected: false,
                    isShaking: false,
                    isLookingAway: true // Assume looking away if face not detectable
                });
                return;
            }

            const landmarks = results.multiFaceLandmarks[0];
            const noseTip = landmarks[1]; // Index 1 is nose tip

            // 2. Shake Detection (Nervousness)
            const positions = analyzeRef.current.lastPositions;
            positions.push({ x: noseTip.x, y: noseTip.y, t: now });

            // Keep last 10 frames (approx 2 seconds at 5fps)
            if (positions.length > 10) positions.shift();

            let movement = 0;
            if (positions.length > 2) {
                for (let i = 1; i < positions.length; i++) {
                    const dx = positions[i].x - positions[i - 1].x;
                    const dy = positions[i].y - positions[i - 1].y;
                    movement += Math.sqrt(dx * dx + dy * dy);
                }
            }

            // Heuristic threshold for "Shaking"
            // Normal movement is smooth. Rapid back-and-forth adds up.
            // Increased threshold to 0.2 to allow "little head shakes"
            const isShaking = movement > 0.2; // Adjusted from 0.08 to less sensitive

            // 3. Look Away Detection (Simple Yaw Approximation)
            // Compare nose x to avg eye x.
            // Left Eye Outer: 33, Right Eye Outer: 263
            const leftEye = landmarks[33];
            const rightEye = landmarks[263];
            const noseX = noseTip.x;
            const eyeCenter = (leftEye.x + rightEye.x) / 2;

            // If nose is too far from center of eyes relative to eye width
            const eyeDist = Math.abs(rightEye.x - leftEye.x);
            const yaw = (noseX - eyeCenter) / eyeDist;

            // Threshold: 0.5 is approx 45 degrees.
            // User requested "about 40 degree" allowance, so we set it slightly higher to avoid false positives.
            // 0.65 allows for significant movement before triggering.
            const isLookingAway = Math.abs(yaw) > 0.65; // Adjusted from 0.5 to be less sensitive

            // Calculate Motion % (0-100) based on movement score
            // movement is typically 0.0 to 0.5+. Map 0.2 (shake threshold) to ~50%?
            // Let's simple clamp: (movement / 0.4) * 100
            const motionPercent = Math.min(100, Math.round((movement / 0.4) * 100));
            const stillPercent = 100 - motionPercent;

            onStatusChange({
                isFaceDetected: true,
                isShaking,
                isLookingAway,
                metrics: {
                    movementScore: movement,
                    motionPercent,
                    stillPercent,
                    yawScore: yaw
                }
            });
        };

        const init = async () => {
            let FaceMesh, Camera;
            try {
                const faceMeshModule = await import('@mediapipe/face_mesh');
                const cameraUtilsModule = await import('@mediapipe/camera_utils');
                FaceMesh = faceMeshModule.FaceMesh || faceMeshModule.default?.FaceMesh || window.FaceMesh;
                Camera = cameraUtilsModule.Camera || cameraUtilsModule.default?.Camera || window.Camera;
            } catch (e) {
                console.error("MediaPipe load error", e);
                return;
            }

            if (!FaceMesh || !Camera) {
                console.error("MediaPipe classes not found");
                return;
            }

            faceMesh = new FaceMesh({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`;
                }
            });

            faceMesh.setOptions({
                maxNumFaces: 1,
                refineLandmarks: true,
                minDetectionConfidence: 0.5,
                minTrackingConfidence: 0.5
            });

            faceMesh.onResults(onResults);

            if (videoRef.current) {
                camera = new Camera(videoRef.current, {
                    onFrame: async () => {
                        if (videoRef.current) await faceMesh.send({ image: videoRef.current });
                    },
                    width: 640,
                    height: 480
                });
                await camera.start();
                setIsLoaded(true);
            }
        };

        init();

        return () => {
            if (camera) camera.stop();
            if (faceMesh) faceMesh.close();
        };
    }, [isActive, videoRef]);

    return null; // Component is logical only, no UI
}
