import EXIF from 'exif-js';
import { v4 as uuidv4 } from 'uuid';

export const SUPPORTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp'];
export const SUPPORTED_VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'];
export const SUPPORTED_AUDIO_TYPES = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp3'];

export const isImage = (file) => SUPPORTED_IMAGE_TYPES.includes(file.type);
export const isVideo = (file) => SUPPORTED_VIDEO_TYPES.includes(file.type);
export const isAudio = (file) => SUPPORTED_AUDIO_TYPES.includes(file.type);

export const formatBytes = (bytes, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

export const formatDate = (timestamp) => {
  return new Date(timestamp).toLocaleString();
};

export const getExifData = (file) => {
  return new Promise((resolve) => {
    if (!isImage(file)) {
      resolve(null);
      return;
    }
    EXIF.getData(file, function () {
      const allMetaData = EXIF.getAllTags(this);
      resolve(allMetaData);
    });
  });
};

// Check if file is likely a panorama
const checkPanorama = async (file) => {
  // 1. Check filename keywords (Fastest)
  const name = file.name.toLowerCase();
  if (name.includes('360') || name.includes('sphere') || name.includes('equirectangular')) {
    return true;
  }

  // 2. Check Aspect Ratio for Images (Slower but accurate for 360)
  if (isImage(file)) {
    try {
      // createImageBitmap is faster than new Image() and works in workers/async
      const bitmap = await createImageBitmap(file);
      const ratio = bitmap.width / bitmap.height;
      bitmap.close(); // Important to release memory

      // Equirectangular is usually 2:1 (ratio 2.0)
      // Allow some tolerance (1.9 to 2.1)
      if (ratio >= 1.9 && ratio <= 2.1) {
        return true;
      }
    } catch (e) {
      // Ignore errors (e.g. corrupted image)
    }
  }

  return false;
};

// Helper to process a single entry
const processEntry = async (entry) => {
  if (entry.kind === 'file') {
    try {
      const file = await entry.getFile();
      if (isImage(file) || isVideo(file) || isAudio(file)) {
        const is360 = await checkPanorama(file);
        return {
          id: uuidv4(),
          file,
          handle: entry,
          name: entry.name,
          type: file.type,
          size: file.size,
          lastModified: file.lastModified,
          url: URL.createObjectURL(file),
          is360: is360,
        };
      }
    } catch (error) {
      console.error(`Error reading file ${entry.name}:`, error);
    }
  } else if (entry.kind === 'directory') {
    return await scanDirectory(entry);
  }
  return null;
};

export const scanDirectory = async (dirHandle) => {
  const promises = [];

  for await (const entry of dirHandle.values()) {
    promises.push(processEntry(entry));
  }

  const results = await Promise.all(promises);
  return results.flat().filter(item => item !== null);
};

export const processFileList = async (fileList) => {
  const promises = [];
  for (let i = 0; i < fileList.length; i++) {
    const file = fileList[i];
    if (isImage(file) || isVideo(file) || isAudio(file)) {
      promises.push(async () => {
        const is360 = await checkPanorama(file);
        return {
          id: uuidv4(),
          file,
          handle: null,
          name: file.name,
          type: file.type,
          size: file.size,
          lastModified: file.lastModified,
          url: URL.createObjectURL(file),
          is360: is360,
        };
      });
    }
  }

  const results = await Promise.all(promises.map(p => p()));
  return results;
};
