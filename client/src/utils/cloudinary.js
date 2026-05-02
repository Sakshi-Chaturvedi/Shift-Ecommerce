/**
 * Cloudinary URL Transformation Utility
 * Optimizes images and videos for specific viewports and formats.
 */

export const getOptimizedMediaUrl = (url, options = {}) => {
  if (!url || !url.includes('cloudinary.com')) return url;

  const {
    width,
    height,
    crop = 'fill',
    quality = 'auto',
    format = 'auto',
    resourceType = 'image', // 'image' or 'video'
    isPoster = false
  } = options;

  // Split URL to inject transformations
  const parts = url.split('/upload/');
  if (parts.length !== 2) return url;

  const transformations = [];

  // 1. Resize
  if (width || height) {
    let resize = `c_${crop}`;
    if (width) resize += `,w_${width}`;
    if (height) resize += `,h_${height}`;
    transformations.push(resize);
  }

  // 2. Optimization
  transformations.push(`q_${quality}`);
  transformations.push(`f_${format}`);

  // 3. Poster specific: grab start frame of video
  if (isPoster && resourceType === 'video') {
    transformations.push('so_auto'); // Start frame auto
    // Change extension to jpg for poster
    return `${parts[0]}/upload/${transformations.join('/')}/${parts[1].replace(/\.[^/.]+$/, ".jpg")}`;
  }

  return `${parts[0]}/upload/${transformations.join('/')}/${parts[1]}`;
};
