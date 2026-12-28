document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('scroll-canvas');
  const ctx = canvas.getContext('2d');

  const loader = document.getElementById('loader');
  const loaderBar = document.getElementById('loader-bar');
  const loaderText = document.getElementById('loader-text');

  const frameCount = 27;
  const images = [];
  let imagesLoaded = 0;

  // Generate frame paths: imgs/ezgif-frame-001.jpg -> imgs/ezgif-frame-027.jpg
  const framePath = (index) => `imgs/ezgif-frame-${String(index + 1).padStart(3, '0')}.jpg`;

  // Preload Images
  for (let i = 0; i < frameCount; i++) {
    const img = new Image();
    img.src = framePath(i);
    img.onload = () => {
      imagesLoaded++;
      const progress = Math.round((imagesLoaded / frameCount) * 100);
      loaderBar.style.width = `${progress}%`;
      loaderText.textContent = `${progress}%`;

      if (imagesLoaded === frameCount) {
        onAllImagesLoaded();
      }
    };
    img.onerror = () => {
      // In case of error, continue progress
      imagesLoaded++;
      if (imagesLoaded === frameCount) {
        onAllImagesLoaded();
      }
    };
    images.push(img);
  }

  // Canvas Sizing & High DPI scaling
  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  // Rendering state
  let targetFrame = 0;
  let currentFrame = 0;
  const lerpFactor = 0.08; // Inertia smoothness factor

  function getScrollFraction() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll <= 0) return 0;
    return Math.min(1, Math.max(0, scrollTop / maxScroll));
  }

  function drawFrame(frameIndex) {
    const validIndex = Math.min(frameCount - 1, Math.max(0, Math.round(frameIndex)));
    const img = images[validIndex];

    if (!img || !img.complete || img.naturalWidth === 0) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Object-fit: contain algorithm for full responsive rendering
    const canvasAspect = canvas.width / canvas.height;
    const imgAspect = img.naturalWidth / img.naturalHeight;

    let drawWidth, drawHeight, offsetX, offsetY;

    if (canvasAspect > imgAspect) {
      // Canvas is wider than image
      drawHeight = canvas.height;
      drawWidth = img.naturalWidth * (canvas.height / img.naturalHeight);
      offsetX = (canvas.width - drawWidth) / 2;
      offsetY = 0;
    } else {
      // Canvas is taller than image
      drawWidth = canvas.width;
      drawHeight = img.naturalHeight * (canvas.width / img.naturalWidth);
      offsetX = 0;
      offsetY = (canvas.height - drawHeight) / 2;
    }

    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
  }

  function animate() {
    const scrollFraction = getScrollFraction();
    targetFrame = scrollFraction * (frameCount - 1);

    // Smooth LERP (Linear Interpolation)
    currentFrame += (targetFrame - currentFrame) * lerpFactor;

    drawFrame(currentFrame);
    requestAnimationFrame(animate);
  }

  function onAllImagesLoaded() {
    // Hide loader smoothly
    setTimeout(() => {
      loader.classList.add('hidden');
    }, 200);

    // Initial render & start animation loop
    drawFrame(0);
    requestAnimationFrame(animate);
  }
});
