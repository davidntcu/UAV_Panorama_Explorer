import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X, Info, Play, Pause, Volume2, VolumeX, Maximize, Minimize, Globe, Music } from 'lucide-react';
import PanoramaViewer from './PanoramaViewer';
import InfoPanel from './InfoPanel';
import { isImage, isVideo, isAudio } from '../utils/fileHelpers';

const MediaViewer = ({ file, onClose, onNext, onPrev }) => {
    const [is360, setIs360] = useState(false);
    const [showInfo, setShowInfo] = useState(false);
    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [isPlaying, setIsPlaying] = useState(false);
    const [volume, setVolume] = useState(1);
    const [isMuted, setIsMuted] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [progress, setProgress] = useState(0);
    const [videoNode, setVideoNode] = useState(null);

    const mediaRef = useRef(null);
    const containerRef = useRef(null);
    const isDragging = useRef(false);
    const lastMousePos = useRef({ x: 0, y: 0 });

    // Reset state on file change
    useEffect(() => {
        setIs360(false);
        setZoom(1);
        setPan({ x: 0, y: 0 });
        setProgress(0);
        setVideoNode(null);

        // Auto-play for video/audio
        if (isVideo(file.file) || isAudio(file.file)) {
            setIsPlaying(true);
            // Small timeout to ensure ref is ready
            setTimeout(() => {
                if (mediaRef.current) {
                    mediaRef.current.play().catch(e => {
                        console.warn("Auto-play blocked:", e);
                        setIsPlaying(false);
                    });
                }
            }, 100);
        } else {
            setIsPlaying(false);
        }

        // Auto-detect 360 if image aspect ratio is 2:1 (approx)
        if (isImage(file.file)) {
            const img = new Image();
            img.src = file.url;
            img.onload = () => {
                if (Math.abs(img.width / img.height - 2) < 0.1) {
                    setIs360(true);
                }
            };
        }
    }, [file]);

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'ArrowRight') onNext();
            if (e.key === 'ArrowLeft') onPrev();
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onNext, onPrev, onClose]);

    // Zoom/Pan Logic (for 2D images)
    const handleWheel = (e) => {
        if (is360) return; // Let OrbitControls handle it
        if (isImage(file.file)) {
            e.preventDefault();
            const delta = e.deltaY * -0.001;
            setZoom((z) => Math.min(Math.max(1, z + delta), 5));
        }
    };

    const handleMouseDown = (e) => {
        if (is360 || !isImage(file.file)) return;
        if (zoom > 1) {
            isDragging.current = true;
            lastMousePos.current = { x: e.clientX, y: e.clientY };
        }
    };

    const handleMouseMove = (e) => {
        if (!isDragging.current) return;
        const dx = e.clientX - lastMousePos.current.x;
        const dy = e.clientY - lastMousePos.current.y;
        setPan((p) => ({ x: p.x + dx, y: p.y + dy }));
        lastMousePos.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => {
        isDragging.current = false;
    };

    // Media Controls
    const togglePlay = () => {
        const node = mediaRef.current || videoNode;
        if (node) {
            if (isPlaying) node.pause();
            else node.play();
            setIsPlaying(!isPlaying);
        }
    };

    const handleTimeUpdate = () => {
        const node = mediaRef.current || videoNode;
        if (node) {
            setProgress((node.currentTime / node.duration) * 100);
        }
    };

    const handleSeek = (e) => {
        const node = mediaRef.current || videoNode;
        if (node) {
            const time = (e.target.value / 100) * node.duration;
            node.currentTime = time;
            setProgress(e.target.value);
        }
    };

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            containerRef.current.requestFullscreen();
            setIsFullscreen(true);
        } else {
            document.exitFullscreen();
            setIsFullscreen(false);
        }
    };

    const formatTime = (seconds) => {
        if (!seconds || isNaN(seconds)) return "00:00";
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    // Update volume helper
    const updateVolume = (newVolume) => {
        setVolume(newVolume);
        const node = mediaRef.current || videoNode;
        if (node) node.volume = newVolume;
    };

    return (
        <div
            ref={containerRef}
            className="absolute inset-0 bg-black/95 z-50 flex flex-col"
            onWheel={handleWheel}
        >
            {/* Top Bar */}
            <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-20 bg-gradient-to-b from-black/50 to-transparent">
                <h2 className="text-white truncate max-w-md">{file.name}</h2>
                <div className="flex gap-4">
                    {/* 360 Toggle */}
                    {(isImage(file.file) || isVideo(file.file)) && (
                        <button
                            onClick={() => setIs360(!is360)}
                            className={`p-2 rounded-full ${is360 ? 'bg-[var(--accent-color)] text-white' : 'bg-white/10 text-white hover:bg-white/20'}`}
                            title="Toggle 360 View"
                        >
                            <Globe size={20} />
                        </button>
                    )}
                    <button onClick={() => setShowInfo(!showInfo)} className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20">
                        <Info size={20} />
                    </button>
                    <button onClick={toggleFullscreen} className="p-2 rounded-full bg-white/10 text-white hover:bg-white/20">
                        {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
                    </button>
                    <button onClick={onClose} className="p-2 rounded-full bg-white/10 text-white hover:bg-red-500/50">
                        <X size={20} />
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-grow flex overflow-hidden relative">
                <div
                    className="flex-grow relative flex items-center justify-center overflow-hidden"
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                >
                    {/* Navigation Arrows */}
                    <button onClick={onPrev} className="absolute left-4 z-10 p-4 rounded-full bg-black/20 text-white hover:bg-black/50 transition-colors">
                        <ChevronLeft size={32} />
                    </button>
                    <button onClick={onNext} className="absolute right-4 z-10 p-4 rounded-full bg-black/20 text-white hover:bg-black/50 transition-colors">
                        <ChevronRight size={32} />
                    </button>

                    {/* Media Render */}
                    {is360 ? (
                        <>
                            <PanoramaViewer
                                url={file.url}
                                isVideo={isVideo(file.file)}
                                videoElement={isVideo(file.file) ? videoNode : null}
                            />
                            {/* Hidden Video Element for 360 Video Texture Source */}
                            {isVideo(file.file) && (
                                <video
                                    ref={(node) => {
                                        if (node && node !== videoNode) {
                                            setVideoNode(node);
                                            mediaRef.current = node;
                                        }
                                    }}
                                    src={file.url}
                                    className="hidden"
                                    crossOrigin="anonymous"
                                    loop
                                    playsInline
                                    onTimeUpdate={handleTimeUpdate}
                                    onEnded={() => setIsPlaying(false)}
                                />
                            )}
                        </>
                    ) : (
                        <>
                            {isImage(file.file) && (
                                <img
                                    src={file.url}
                                    alt={file.name}
                                    className="max-w-full max-h-full object-contain transition-transform duration-100"
                                    style={{ transform: `scale(${zoom}) translate(${pan.x / zoom}px, ${pan.y / zoom}px)` }}
                                    draggable={false}
                                />
                            )}
                            {isVideo(file.file) && (
                                <video
                                    ref={mediaRef}
                                    src={file.url}
                                    className="max-w-full max-h-full"
                                    crossOrigin="anonymous"
                                    playsInline
                                    onTimeUpdate={handleTimeUpdate}
                                    onClick={togglePlay}
                                />
                            )}
                            {isAudio(file.file) && (
                                <div className="w-full h-full flex flex-col items-center justify-center bg-black relative overflow-hidden">
                                    {/* Background Image */}
                                    <img
                                        src={
                                            (file.category === 'music' || file.size > 2000000)
                                                ? "https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=1920&auto=format&fit=crop"
                                                : "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1920&auto=format&fit=crop"
                                        }
                                        alt="Audio Background"
                                        className="absolute inset-0 w-full h-full object-cover opacity-60 blur-sm"
                                    />

                                    {/* Central Icon */}
                                    <div className="z-10 w-64 h-64 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center mb-8 shadow-2xl border border-white/10 animate-pulse">
                                        {(file.category === 'music' || file.size > 2000000)
                                            ? <Music size={80} className="text-white drop-shadow-lg" />
                                            : <Volume2 size={80} className="text-white drop-shadow-lg" />
                                        }
                                    </div>

                                    <audio
                                        ref={mediaRef}
                                        src={file.url}
                                        crossOrigin="anonymous"
                                        onTimeUpdate={handleTimeUpdate}
                                        onEnded={() => setIsPlaying(false)}
                                    />
                                </div>
                            )}
                        </>
                    )}
                    {/* Bottom Controls (Video/Audio) - Show for 360 video too */}
                    {(isVideo(file.file) || isAudio(file.file)) && (
                        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent z-20">
                            <div className="flex flex-col gap-2 max-w-4xl mx-auto">
                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={progress}
                                    onChange={handleSeek}
                                    className="w-full h-1 bg-white/30 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-[var(--accent-color)] [&::-webkit-slider-thumb]:rounded-full"
                                />
                                <div className="flex justify-between items-center text-white">
                                    <div className="flex items-center gap-4">
                                        <button onClick={togglePlay} className="p-2 hover:text-[var(--accent-color)]">
                                            {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                                        </button>
                                        <span className="text-sm font-mono">
                                            {(mediaRef.current || videoNode) ? formatTime((mediaRef.current || videoNode).currentTime) : "00:00"} / {(mediaRef.current || videoNode) ? formatTime((mediaRef.current || videoNode).duration) : "00:00"}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => setIsMuted(!isMuted)} className="p-2 hover:text-[var(--accent-color)]">
                                            {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                                        </button>
                                        <input
                                            type="range"
                                            min="0"
                                            max="1"
                                            step="0.1"
                                            value={isMuted ? 0 : volume}
                                            onChange={(e) => updateVolume(e.target.value)}
                                            className="w-24 h-1 bg-white/30 rounded-lg appearance-none cursor-pointer"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Info Panel Side */}
                {showInfo && (
                    <div className="h-full border-l border-[var(--border-color)] z-30">
                        <InfoPanel file={file} onClose={() => setShowInfo(false)} />
                    </div>
                )}
            </div>
        </div>
    );
};

export default MediaViewer;
