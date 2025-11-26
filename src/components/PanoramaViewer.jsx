import React, { useEffect, useState, useRef } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Sphere } from '@react-three/drei';
import * as THREE from 'three';

const PanoramaScene = ({ url, isVideo, videoElement }) => {
    const { gl } = useThree();
    const [texture, setTexture] = useState(null);

    useEffect(() => {
        if (isVideo && videoElement) {
            const videoTexture = new THREE.VideoTexture(videoElement);
            videoTexture.colorSpace = THREE.SRGBColorSpace;
            setTexture(videoTexture);

            return () => {
                videoTexture.dispose();
            };
        } else if (!isVideo) {
            const loader = new THREE.TextureLoader();
            loader.load(
                url,
                (loadedTexture) => {
                    loadedTexture.colorSpace = THREE.SRGBColorSpace;
                    setTexture(loadedTexture);
                },
                undefined,
                (err) => console.error("Error loading texture:", err)
            );
        }
    }, [url, isVideo, videoElement]);

    if (!texture) return null;

    return (
        <mesh scale={[-1, 1, 1]}>
            <sphereGeometry args={[500, 60, 40]} />
            <meshBasicMaterial map={texture} side={THREE.BackSide} />
        </mesh>
    );
};

const ZoomHandler = () => {
    const { camera, gl } = useThree();

    useEffect(() => {
        const handleWheel = (e) => {
            e.preventDefault();
            // Adjust zoom speed and direction
            const zoomSpeed = 0.1;
            const newFov = camera.fov + e.deltaY * zoomSpeed;
            // Clamp FOV between 10 (zoomed in) and 140 (wide angle)
            camera.fov = THREE.MathUtils.clamp(newFov, 10, 140);
            camera.updateProjectionMatrix();
        };

        const domElement = gl.domElement;
        domElement.addEventListener('wheel', handleWheel, { passive: false });
        return () => {
            domElement.removeEventListener('wheel', handleWheel);
        };
    }, [camera, gl]);

    return null;
};

const PanoramaViewer = ({ url, isVideo, videoElement }) => {
    return (
        <div className="w-full h-full">
            <Canvas camera={{ fov: 75, position: [0, 0, 0.1] }}>
                <PanoramaScene url={url} isVideo={isVideo} videoElement={videoElement} />
                <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={-0.5} />
                <ZoomHandler />
            </Canvas>
        </div>
    );
};

export default PanoramaViewer;
