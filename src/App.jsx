import React, { useState, useEffect, useRef, useMemo } from 'react';
import { FolderOpen, Sun, Moon, Database, Menu, ChevronLeft, ChevronRight, Image as ImageIcon, Video, Music, Globe } from 'lucide-react';
import FileExplorer from './components/FileExplorer';
import MediaViewer from './components/MediaViewer';
import AboutModal from './components/AboutModal';
import { scanDirectory, processFileList, isImage, isVideo, isAudio } from './utils/fileHelpers';
import { v4 as uuidv4 } from 'uuid';

const APP_VERSION = 'v2.1';

function App() {
  const [files, setFiles] = useState([]);
  const [currentFile, setCurrentFile] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [theme, setTheme] = useState('dark');
  const [filterType, setFilterType] = useState('all');
  const [sortType, setSortType] = useState('name-asc');
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const fileInputRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const counts = useMemo(() => {
    return {
      all: files.length,
      image: files.filter(f => isImage(f.file) && !f.is360).length,
      video: files.filter(f => isVideo(f.file) && !f.is360).length,
      audio: files.filter(f => isAudio(f.file)).length,
      panoImage: files.filter(f => isImage(f.file) && f.is360).length,
      panoVideo: files.filter(f => isVideo(f.file) && f.is360).length,
    };
  }, [files]);

  const filteredFiles = useMemo(() => {
    let result = files;
    if (filterType !== 'all') {
      if (filterType === 'image') result = result.filter(f => isImage(f.file) && !f.is360);
      else if (filterType === 'video') result = result.filter(f => isVideo(f.file) && !f.is360);
      else if (filterType === 'audio') result = result.filter(f => isAudio(f.file));
      else if (filterType === 'pano-image') result = result.filter(f => isImage(f.file) && f.is360);
      else if (filterType === 'pano-video') result = result.filter(f => isVideo(f.file) && f.is360);
    }
    return [...result].sort((a, b) => {
      if (sortType === 'name-asc') return a.name.localeCompare(b.name);
      if (sortType === 'name-desc') return b.name.localeCompare(a.name);
      if (sortType === 'date-desc') return b.lastModified - a.lastModified;
      if (sortType === 'date-asc') return a.lastModified - b.lastModified;
      if (sortType === 'size-desc') return b.size - a.size;
      if (sortType === 'size-asc') return a.size - b.size;
      return 0;
    });
  }, [files, filterType, sortType]);

  const handleOpenFolder = async () => {
    if ('showDirectoryPicker' in window) {
      try {
        const dirHandle = await window.showDirectoryPicker();
        setIsLoading(true);
        const scannedFiles = await scanDirectory(dirHandle);
        setFiles(scannedFiles);
        setIsLoading(false);
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
        console.warn('File System Access API failed, falling back to input:', err);
      }
    }
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileInputChange = async (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setIsLoading(true);
      const processedFiles = await processFileList(e.target.files);
      setFiles(processedFiles);
      setIsLoading(false);
    }
  };

  const loadDemoData = () => {
    setIsLoading(true);
    const demoFiles = [
      // Images
      {
        id: uuidv4(),
        name: 'City Street (Demo)',
        type: 'image/jpeg',
        size: 2048000,
        lastModified: Date.now(),
        url: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?q=80&w=1000&auto=format&fit=crop',
        file: { type: 'image/jpeg' },
        is360: false,
        exif: { Make: 'Canon', Model: 'EOS 5D Mark IV', LensModel: 'EF 24-70mm f/2.8L II USM', FNumber: 5.6, ExposureTime: 0.004, ISOSpeedRatings: 100, FocalLength: 35 },
        gps: [40.7128, -74.0060]
      },
      {
        id: uuidv4(),
        name: 'Mountain Lake (Demo)',
        type: 'image/jpeg',
        size: 1548000,
        lastModified: Date.now(),
        url: 'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?q=80&w=1000&auto=format&fit=crop',
        file: { type: 'image/jpeg' },
        is360: false,
        exif: { Make: 'Sony', Model: 'A7R III', LensModel: 'FE 16-35mm F2.8 GM', FNumber: 8, ExposureTime: 0.01, ISOSpeedRatings: 200, FocalLength: 24 },
        gps: [46.603354, 11.908478]
      },
      // Videos
      {
        id: uuidv4(),
        name: 'Nature Video (Demo)',
        type: 'video/mp4',
        size: 15728640,
        lastModified: Date.now(),
        url: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
        file: { type: 'video/mp4' },
        is360: false
      },
      {
        id: uuidv4(),
        name: 'Rabbit Video (Demo)',
        type: 'video/mp4',
        size: 10728640,
        lastModified: Date.now(),
        url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
        file: { type: 'video/mp4' },
        is360: false
      },
      // Panorama Photos

      {
        id: uuidv4(),
        name: 'ALMA Observatory 360 (Demo)',
        type: 'image/jpeg',
        size: 5242880,
        lastModified: Date.now(),
        url: 'https://pannellum.org/images/alma.jpg',
        file: { type: 'image/jpeg' },
        is360: true,
        exif: { Make: 'Nikon', Model: 'D810A', LensModel: '14-24mm f/2.8', FNumber: 2.8, ExposureTime: 30, ISOSpeedRatings: 3200, FocalLength: 14 },
        gps: [-23.023, -67.754]
      },
      {
        id: uuidv4(),
        name: 'Modern Interior 360 (Demo)',
        type: 'image/jpeg',
        size: 4242880,
        lastModified: Date.now(),
        url: 'https://renderstuff.com/assets/133/equirectangular-360-panorama-interior-rendering-by-3ds-max-and-v-ray.jpg',
        file: { type: 'image/jpeg' },
        is360: true,
        exif: { Make: 'Canon', Model: 'EOS 5D', LensModel: 'EF 16-35mm', FNumber: 8, ExposureTime: 0.5, ISOSpeedRatings: 400, FocalLength: 16 },
        gps: [40.7128, -74.0060]
      },
      // Panorama Videos
      {
        id: uuidv4(),
        name: 'Diving 360 (Demo)',
        type: 'video/mp4',
        size: 25728640,
        lastModified: Date.now(),
        url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/1/1f/360_degrees_video_of_Rostov-on-Don.webm/360_degrees_video_of_Rostov-on-Don.webm.1080p.vp9.webm',
        file: { type: 'video/webm' },
        is360: true
      },
      {
        id: uuidv4(),
        name: 'Roller Coaster 360 (Demo)',
        type: 'video/mp4',
        size: 20728640,
        lastModified: Date.now(),
        url: 'https://upload.wikimedia.org/wikipedia/commons/transcoded/6/6d/360%C2%B0_Video_-_Roller_Coaster_at_Seoul_Grand_Park.webm/360%C2%B0_Video_-_Roller_Coaster_at_Seoul_Grand_Park.webm.1080p.vp9.webm',
        file: { type: 'video/webm' },
        is360: true
      },
      // Audio - Music
      {
        id: uuidv4(),
        name: 'Mozart - Eine kleine Nachtmusik (Demo)',
        type: 'audio/mp3',
        size: 5000000,
        lastModified: Date.now(),
        url: 'https://upload.wikimedia.org/wikipedia/commons/2/2a/Mozart_Eine_kleine_Nachtmusik_KV525_Satz_1_Sonata.ogg.mp3',
        file: { type: 'audio/mp3' },
        is360: false,
        category: 'music'
      },
      // Audio - SFX
      {
        id: uuidv4(),
        name: 'Nature Sounds (Demo)',
        type: 'audio/mpeg',
        size: 500000,
        lastModified: Date.now(),
        url: 'https://actions.google.com/sounds/v1/nature/forest_wind.ogg',
        file: { type: 'audio/ogg' },
        is360: false,
        category: 'sfx'
      }
    ];
    setFiles(demoFiles);
    setIsLoading(false);
  };

  const handleNext = () => {
    if (!currentFile) return;
    const currentIndex = filteredFiles.findIndex(f => f.id === currentFile.id);
    const nextIndex = (currentIndex + 1) % filteredFiles.length;
    setCurrentFile(filteredFiles[nextIndex]);
  };

  const handlePrev = () => {
    if (!currentFile) return;
    const currentIndex = filteredFiles.findIndex(f => f.id === currentFile.id);
    const prevIndex = (currentIndex - 1 + filteredFiles.length) % filteredFiles.length;
    setCurrentFile(filteredFiles[prevIndex]);
  };

  return (
    <div className="h-screen flex bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-300 overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`
          flex flex-col border-r border-[var(--border-color)] bg-[var(--bg-secondary)] transition-all duration-300 ease-in-out z-20
          ${isSidebarOpen ? 'w-64' : 'w-20'}
        `}
      >
        {/* Sidebar Header */}
        <div className={`
          flex shrink-0 border-b border-[var(--border-color)] transition-all duration-300
          ${isSidebarOpen ? 'h-16 flex-row items-center justify-between px-4' : 'flex-col items-center py-4 gap-4'}
        `}>
          {isSidebarOpen ? (
            <>
              <div
                className="flex items-center gap-2 overflow-hidden whitespace-nowrap cursor-pointer"
                onClick={() => setCurrentFile(null)}
                title="Back to Home"
              >
                <div className="w-8 h-8 bg-[#8CA399] rounded-lg flex-shrink-0 flex items-center justify-center text-white font-bold shadow-sm">
                  <Globe size={20} />
                </div>
                <h1 className="text-lg font-bold tracking-tight truncate">UAV Explorer</h1>
              </div>
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 rounded-lg hover:bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                title="Collapse Sidebar"
              >
                <ChevronLeft size={20} />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="p-2 rounded-lg hover:bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                title="Expand Sidebar"
              >
                <Menu size={20} />
              </button>
              <button
                onClick={() => setCurrentFile(null)}
                className="w-10 h-10 bg-[#8CA399] rounded-lg flex-shrink-0 flex items-center justify-center text-white shadow-md hover:opacity-90 transition-opacity"
                title="Back to Home"
              >
                <Globe size={20} />
              </button>
            </>
          )}
        </div>

        {/* Sidebar Content */}
        <div className="flex-grow flex flex-col gap-2 py-4 overflow-y-auto overflow-x-hidden">
          {/* Main Actions */}
          <div className="space-y-1 px-3">
            <button
              onClick={() => fileInputRef.current.click()}
              className={`
                w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 shadow-sm
                bg-[var(--accent-color)] text-white hover:opacity-90 hover:shadow-md
                ${!isSidebarOpen && 'justify-center px-0'}
              `}
              title="Open Folder"
            >
              <FolderOpen size={20} />
              {isSidebarOpen && <span className="font-medium">Open Folder</span>}
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileInputChange}
              className="hidden"
              multiple
              webkitdirectory=""
              directory=""
            />

            <button
              onClick={loadDemoData}
              className={`
                w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200
                bg-[var(--bg-primary)] border border-[var(--border-color)] hover:border-[var(--accent-color)]
                text-[var(--text-secondary)] hover:text-[var(--text-primary)]
                ${!isSidebarOpen && 'justify-center px-0'}
              `}
              title="Load Demo Data"
            >
              <Database size={20} />
              {isSidebarOpen && <span className="font-medium">Load Demo Data</span>}
            </button>
          </div>

          {/* Categories */}
          <div className="px-3 mt-2">
            {isSidebarOpen && <h3 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2 px-2">Library</h3>}
            <nav className="space-y-1">
              {[
                { id: 'all', label: 'All Files', icon: FolderOpen, count: counts.all },
                { id: 'image', label: 'Images', icon: ImageIcon, count: counts.image },
                { id: 'video', label: 'Videos', icon: Video, count: counts.video },
                { id: 'audio', label: 'Audio', icon: Music, count: counts.audio },
                { id: 'pano-image', label: '360° Photos', icon: Globe, count: counts.panoImage },
                { id: 'pano-video', label: '360° Videos', icon: Globe, count: counts.panoVideo },
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => setFilterType(item.id)}
                  className={`
                    w-full flex items-center gap-3 p-2 rounded-lg transition-colors
                    ${filterType === item.id ? 'bg-[var(--bg-primary)] text-[var(--accent-color)] font-medium' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)]'}
                    ${!isSidebarOpen && 'justify-center px-0'}
                  `}
                  title={item.label}
                >
                  <item.icon size={18} />
                  {isSidebarOpen && (
                    <>
                      <span className="flex-1 text-left">{item.label}</span>
                      <span className="text-xs opacity-60 bg-[var(--bg-secondary)] px-1.5 py-0.5 rounded-full border border-[var(--border-color)]">{item.count}</span>
                    </>
                  )}
                </button>
              ))}
            </nav>
          </div>

          {/* Settings / Theme */}
          <div className="mt-auto px-3">
            {isSidebarOpen && <div className="h-px bg-[var(--border-color)] my-4 mx-2"></div>}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className={`
                w-full flex items-center gap-3 p-2 rounded-lg transition-colors
                text-[var(--text-secondary)] hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)]
                ${!isSidebarOpen && 'justify-center px-0'}
              `}
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              {isSidebarOpen && <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>}
            </button>
          </div>
        </div>

        {/* Sidebar Footer - Version & About */}
        <div className="p-4 border-t border-[var(--border-color)]">
          {isSidebarOpen ? (
            <button
              onClick={() => setIsAboutOpen(true)}
              className="w-full flex items-center justify-center gap-2 p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)] transition-colors text-xs"
            >
              <span>{APP_VERSION}</span>
            </button>
          ) : (
            <button
              onClick={() => setIsAboutOpen(true)}
              className="w-full flex justify-center p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-primary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <span className="text-[10px]">{APP_VERSION}</span>
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow flex flex-col overflow-hidden relative transition-all duration-300">
        {isLoading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[var(--bg-primary)] z-10">
            <div className="w-12 h-12 border-4 border-[var(--accent-color)] border-t-transparent rounded-full animate-spin mb-4"></div>
            <p className="text-[var(--text-secondary)] animate-pulse">Processing files...</p>
          </div>
        ) : (
          <FileExplorer
            files={filteredFiles}
            viewMode={viewMode}
            setViewMode={setViewMode}
            onFileClick={(file) => {
              setCurrentFile(file);
              setIsSidebarOpen(false);
            }}
            sortType={sortType}
            setSortType={setSortType}
          />
        )}
        {/* Media Viewer Overlay */}
        {currentFile && (
          <MediaViewer
            file={currentFile}
            onClose={() => setCurrentFile(null)}
            onNext={handleNext}
            onPrev={handlePrev}
          />
        )}
      </main>
      <AboutModal isOpen={isAboutOpen} onClose={() => setIsAboutOpen(false)} version={APP_VERSION} />
    </div>
  );
}

export default App;
