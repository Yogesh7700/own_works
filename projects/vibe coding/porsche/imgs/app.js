/**
 * Porsche GT3 RS Ultra-Smooth Animation Engine
 * Features:
 * - Spring-damper smooth scroll physics accumulator
 * - Smoothstep (cubic Hermite) cross-dissolve frame blending
 * - Image decoding pre-warm to prevent frame drops/glitches
 * - High-DPI anti-flicker double-buffered canvas rendering
 */

document.addEventListener('DOMContentLoaded', () => {
  const TOTAL_FRAMES = 27;
  const LERP_FACTOR = 0.045; // Silky smooth inertia damper (lower = smoother)
  const images = [];
  let loadedCount = 0;

  // DOM Elements
  const canvas = document.getElementById('sequence-canvas');
  const ctx = canvas.getContext('2d', { alpha: false }); // Disable alpha channel on main canvas for maximum GPU draw speed
  const loader = document.getElementById('loader');
  const loaderBar = document.getElementById('loader-bar');

  // Animation Engine State
  let isLoaded = false;
  let targetProgress = 0;   // 0.0 to 1.0
  let currentProgress = 0;  // Inertial smooth scroll progress
  let lastDrawnFrame = -1;

  // Cached layout dimensions
  let canvasW = 0;
  let canvasH = 0;

  // Format frame filename
  const getFrameFilename = (index) => {
    const num = String(index + 1).padStart(3, '0');
    return `ezgif-frame-${num}.jpg`;
  };

  // Preload and Pre-decode all 27 images
  const preloadImages = () => {
    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const img = new Image();
      img.src = getFrameFilename(i);

      const onSingleLoad = () => {
        // Try async decoding if supported by browser for zero-drop rendering
        if (img.decode) {
          img.decode().catch(() => {}).finally(checkLoaded);
        } else {
          checkLoaded();
        }
      };

      const checkLoaded = () => {
        loadedCount++;
        const percent = Math.round((loadedCount / TOTAL_FRAMES) * 100);
        if (loaderBar) loaderBar.style.width = `${percent}%`;

        if (loadedCount === TOTAL_FRAMES) {
          onAllReady();
        }
      };

      img.onload = onSingleLoad;
      img.onerror = () => {
        console.error(`Frame failed to load: ${img.src}`);
        checkLoaded();
      };

      images.push(img);
    }
  };

  const onAllReady = () => {
    isLoaded = true;
    resizeCanvas();

    setTimeout(() => {
      if (loader) loader.classList.add('hidden');
    }, 300);

    requestAnimationFrame(renderLoop);
  };

  // Resize Handler
  const resizeCanvas = () => {
    if (!canvas) return;
    const dpr = Math.max(window.devicePixelRatio || 1, 2);
    canvasW = window.innerWidth * dpr;
    canvasH = window.innerHeight * dpr;
    canvas.width = canvasW;
    canvas.height = canvasH;
    lastDrawnFrame = -1; // Force redraw on resize
  };

  window.addEventListener('resize', resizeCanvas);

  // Smoothstep Easing Function for Silk-Smooth Crossfading
  const smoothstep = (x) => {
    const clamped = Math.max(0, Math.min(1, x));
    return clamped * clamped * (3 - 2 * clamped);
  };

  // Main Physics Render Loop
  const renderLoop = () => {
    if (!isLoaded) return;

    // Calculate normalized scroll position (0.0 to 1.0)
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = (document.documentElement.scrollHeight - window.innerHeight) || 1;
    targetProgress = Math.min(Math.max(scrollTop / maxScroll, 0), 1);

    // Spring-damper inertia lerp for continuous liquid scroll
    const delta = targetProgress - currentProgress;
    currentProgress += delta * LERP_FACTOR;

    // Render smooth sub-frame sequence
    renderSequence(currentProgress);

    requestAnimationFrame(renderLoop);
  };

  // Render Sub-Frame Sequence
  const renderSequence = (progress) => {
    const frameVal = progress * (TOTAL_FRAMES - 1);
    const idx1 = Math.floor(frameVal);
    const idx2 = Math.min(idx1 + 1, TOTAL_FRAMES - 1);
    const rawAlpha = frameVal - idx1;
    
    // Smoothstep crossfade curve eliminates frame step stuttering
    const easeAlpha = smoothstep(rawAlpha);

    const img1 = images[idx1];
    const img2 = images[idx2];

    if (!img1 || !img1.complete) return;

    // Clear background with dark luxury color
    ctx.fillStyle = '#050507';
    ctx.fillRect(0, 0, canvasW, canvasH);

    // Dynamic Growing Scale Effect
    const growScale = 1.0 + (progress * 0.05) + (Math.sin(progress * Math.PI) * 0.025);

    ctx.save();
    ctx.translate(canvasW / 2, canvasH / 2);
    ctx.scale(growScale, growScale);
    ctx.translate(-canvasW / 2, -canvasH / 2);

    // Render Frame 1
    drawScaledImage(img1, 1.0);

    // Cross-dissolve Frame 2 if transitioning
    if (easeAlpha > 0.005 && img2 && img2.complete) {
      drawScaledImage(img2, easeAlpha);
    }

    ctx.restore();
  };

  // Draw Scaled Image with High-Precision Aspect Ratio Math
  const drawScaledImage = (img, opacity) => {
    const iW = img.naturalWidth || canvasW;
    const iH = img.naturalHeight || canvasH;

    const imgAspect = iW / iH;
    const canvasAspect = canvasW / canvasH;

    let rW, rH, x, y;

    if (canvasAspect > imgAspect) {
      rH = canvasH;
      rW = canvasH * imgAspect;
    } else {
      rW = canvasW;
      rH = canvasW / imgAspect;
    }

    x = (canvasW - rW) / 2;
    y = (canvasH - rH) / 2;

    ctx.globalAlpha = opacity;
    ctx.drawImage(img, x, y, rW, rH);
  };

  // Start image loading & engine
  preloadImages();
});
