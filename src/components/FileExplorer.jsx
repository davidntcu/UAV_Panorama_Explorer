import React from 'react';
import { Grid, List, Music, ArrowUpDown, Image as ImageIcon, Video, Globe, Volume2 } from 'lucide-react';
import { formatBytes, formatDate, isImage, isVideo, isAudio } from '../utils/fileHelpers';
import VideoThumbnail from './VideoThumbnail';

const FileExplorer = ({ files, viewMode, setViewMode, onFileClick, sortType, setSortType }) => {

    const getAudioType = (file) => {
        if (file.category === 'music' || (file.size > 2000000)) return 'music'; // Simple heuristic: > 2MB is likely music
        return 'sfx';
    };

    const getTypeIcon = (file) => {
        if (file.is360) {
            if (isVideo(file.file)) {
                return (
                    <div className="flex items-center gap-1" title="360° Video">
                        <Globe size={14} />
                        <Video size={14} />
                    </div>
                );
            }
            return <Globe size={16} title="360° Photo" />;
        }
        if (isVideo(file.file)) return <Video size={16} title="Video" />;
        if (isAudio(file.file)) {
            return getAudioType(file) === 'music'
                ? <Music size={16} title="Music" />
                : <Volume2 size={16} title="Sound Effect" />;
        }
        return <ImageIcon size={16} title="Image" />;
    };

    return (
        <div className="p-4 h-full overflow-y-auto">
            <div className="flex justify-between items-center mb-4 sticky top-0 bg-[var(--bg-primary)] z-10 py-2 border-b border-[var(--border-color)]">
                <h2 className="text-xl font-semibold">Media Library ({files.length})</h2>
                <div className="flex gap-4">
                    {/* Sort Control */}
                    <div className="flex items-center gap-2 bg-[var(--bg-secondary)] rounded-lg px-2 border border-[var(--border-color)]">
                        <ArrowUpDown size={16} className="text-[var(--text-secondary)]" />
                        <select
                            value={sortType}
                            onChange={(e) => setSortType(e.target.value)}
                            className="bg-transparent border-none text-sm py-1 focus:ring-0 cursor-pointer text-[var(--text-primary)] outline-none [&>option]:bg-[var(--bg-secondary)] [&>option]:text-[var(--text-primary)]"
                        >
                            <option value="name-asc">Name (A-Z)</option>
                            <option value="name-desc">Name (Z-A)</option>
                            <option value="date-desc">Date (Newest)</option>
                            <option value="date-asc">Date (Oldest)</option>
                            <option value="size-desc">Size (Largest)</option>
                            <option value="size-asc">Size (Smallest)</option>
                        </select>
                    </div>

                    {/* View Mode Control */}
                    <div className="flex gap-1 bg-[var(--bg-secondary)] rounded-lg p-1 border border-[var(--border-color)]">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-1.5 rounded transition-colors ${viewMode === 'grid' ? 'bg-[var(--accent-color)] text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
                            title="Grid View"
                        >
                            <Grid size={18} />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-1.5 rounded transition-colors ${viewMode === 'list' ? 'bg-[var(--accent-color)] text-white' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
                            title="List View"
                        >
                            <List size={18} />
                        </button>
                    </div>
                </div>
            </div>

            {files.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-[var(--text-secondary)]">
                    <p>No files found.</p>
                </div>
            ) : (
                <div className={viewMode === 'grid' ? 'grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4' : 'flex flex-col gap-2'}>
                    {files.map((file) => (
                        <div
                            key={file.id}
                            onClick={() => onFileClick(file)}
                            className={`
                group cursor-pointer rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] overflow-hidden hover:shadow-lg transition-all hover:border-[var(--accent-color)]
                ${viewMode === 'list' ? 'flex items-center p-2 gap-4' : 'flex flex-col'}
              `}
                        >
                            {/* Thumbnail Area */}
                            <div className={`relative overflow-hidden ${viewMode === 'grid' ? 'aspect-square w-full' : 'w-16 h-16 shrink-0'}`}>
                                {isImage(file.file) ? (
                                    <img
                                        src={file.url}
                                        alt={file.name}
                                        className="w-full h-full object-cover"
                                        loading="lazy"
                                    />
                                ) : isVideo(file.file) ? (
                                    <VideoThumbnail fileUrl={file.url} />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center bg-[var(--bg-primary)] text-[var(--text-secondary)] overflow-hidden relative">
                                        {getAudioType(file) === 'music' ? (
                                            <>
                                                <img
                                                    src="https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=300&auto=format&fit=crop"
                                                    alt="Music"
                                                    className="w-full h-full object-cover opacity-50 absolute inset-0"
                                                />
                                                <div className="z-10 bg-black/30 p-2 rounded-full backdrop-blur-sm">
                                                    <Music size={32} className="text-white" />
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <img
                                                    src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=300&auto=format&fit=crop"
                                                    alt="Sound Effect"
                                                    className="w-full h-full object-cover opacity-50 absolute inset-0"
                                                />
                                                <div className="z-10 bg-black/30 p-2 rounded-full backdrop-blur-sm">
                                                    <Volume2 size={32} className="text-white" />
                                                </div>
                                            </>
                                        )}
                                    </div>
                                )}
                                {/* Type Icon Badge (Grid only) */}
                                {viewMode === 'grid' && (
                                    <div className="absolute top-2 right-2 bg-black/60 text-white p-1.5 rounded-md backdrop-blur-sm shadow-sm">
                                        {getTypeIcon(file)}
                                    </div>
                                )}
                            </div>

                            {/* Info Area */}
                            <div className={`flex flex-col ${viewMode === 'grid' ? 'p-3' : 'flex-grow min-w-0'}`}>
                                <h3 className="font-medium truncate text-[var(--text-primary)]" title={file.name}>
                                    {file.name}
                                </h3>
                                <div className="flex gap-4 text-xs text-[var(--text-secondary)] mt-1">
                                    <span>{formatBytes(file.size)}</span>
                                    <span>{formatDate(file.lastModified)}</span>
                                    {viewMode === 'list' && (
                                        <div className="flex items-center gap-2 ml-auto">
                                            {getTypeIcon(file)}
                                            <span>{file.type}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default FileExplorer;
