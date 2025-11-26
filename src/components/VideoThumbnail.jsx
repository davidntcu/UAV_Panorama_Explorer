import React, { useState, useEffect, useRef } from 'react';
import { FileVideo, Video } from 'lucide-react';

const VideoThumbnail = ({ fileUrl, className }) => {
    const [thumbnail, setThumbnail] = useState(null);
    const [loading, setLoading] = useState(true);
    const videoRef = useRef(null);
    const canvasRef = useRef(null);

    useEffect(() => {
        if (!fileUrl) return;

        const video = document.createElement('video');
        video.src = fileUrl;
        video.crossOrigin = 'anonymous';
        video.muted = true;
        const handleLoadedMetadata = () => {
            if (video.duration < 3) {
                video.currentTime = video.duration / 2;
            } else {
                video.currentTime = 3;
            }
        };

        const handleSeeked = () => {
            try {
                const canvas = document.createElement('canvas');
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL('image/jpeg', 0.7); // Compress slightly
                setThumbnail(dataUrl);
                setLoading(false);
            } catch (e) {
                console.warn("Failed to generate video thumbnail:", e);
                setLoading(false);
            } finally {
                // Cleanup
                video.remove();
            }
        };

        const handleError = () => {
            setLoading(false);
            video.remove();
        };

        video.addEventListener('loadedmetadata', handleLoadedMetadata);
        video.addEventListener('seeked', handleSeeked);
        video.addEventListener('error', handleError);

        // Trigger load
        video.load();

        return () => {
            video.removeEventListener('loadedmetadata', handleLoadedMetadata);
            video.removeEventListener('seeked', handleSeeked);
            video.removeEventListener('error', handleError);
            video.remove();
        };
    }, [fileUrl]);

    if (loading || !thumbnail) {
        return (
            <div className={`w-full h-full flex items-center justify-center bg-[var(--bg-primary)] text-[var(--text-secondary)] ${className}`}>
                <Video size={32} />
            </div>
        );
    }

    return (
        <img
            src={thumbnail}
            alt="Video Thumbnail"
            className={`w-full h-full object-cover ${className}`}
            loading="lazy"
        />
    );
};

export default VideoThumbnail;
