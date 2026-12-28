# Stylemate AI — Version 2

A free-first fashion wardrobe and outfit planner built with React, TypeScript and Vite. Version 2 adds real, open-source computer vision that runs in the visitor's browser.

## What's included

- Digital wardrobe with photo uploads, category filters, search and local persistence.
- **On-device AI clothing scan:** CLIP zero-shot image classification (Hugging Face Transformers.js) predicts a clothing category from an uploaded photo.
- **Automatic color estimate:** browser canvas samples image pixels and maps the dominant sampled color to a practical wardrobe color palette.
- Outfit combinations and color/style matching from the wardrobe.
- Try-before-you-buy compatibility helper.
- Personal style profile and undertone palette suggestions.
- Responsive desktop/mobile layout.
- Vercel-ready Vite configuration.

## How the AI works

The app loads `Xenova/clip-vit-base-patch32` through `@huggingface/transformers`. When a user clicks **Analyze photo**, the browser downloads the model on first use and runs zero-shot image classification locally. It chooses between clothing-category descriptions (tops, bottoms, shoes, outerwear and accessories). Color extraction is a separate local canvas operation. Uploaded wardrobe images and profile data stay in that browser's local storage; the app does not send clothing photos to an application server.

The app tries WebGPU when available and falls back to the library's WASM/CPU execution path. WebGPU support varies by browser/device. The first model download can be large and requires an internet connection; later loads may use the browser cache. The AI category is a suggestion, not a guarantee—review the fields before saving.

**Important scope note:** the outfit generator is a transparent local matching algorithm, not an LLM. The V2 AI integration is genuine image classification plus local color analysis. This build does not claim to provide virtual try-on, body measurements, or trained personal fashion advice.

## Requirements

- Windows 10/11, macOS or Linux
- Node.js 20.19+ or 22.12+
- Modern browser (Chrome/Edge recommended for WebGPU; WASM fallback is used where supported)
- Internet access for npm installation and first model download

## Run locally on Windows

1. Extract the ZIP and open the `stylemate-ai` folder in VS Code.
2. Open **Terminal → New Terminal**.
3. Run:

```bash
npm install
npm run dev
```

4. Open the local URL Vite prints (usually `http://localhost:5173`).
5. Go to **My wardrobe → Add item**, upload a clear photo of one clothing item, then click **Analyze photo**. The first scan downloads the model and may take a while.

If the model does not load, check the browser console and network connection. You can still add items manually while the model is unavailable.

## Production build

```bash
npm run build
npm run preview
```

The production site is generated in `dist/`.

## Deploy to Vercel (free Hobby plan)

1. Create a GitHub repository and push this project.
2. In Vercel, choose **Add New → Project** and import the repository.
3. Use these settings:
   - Framework preset: **Vite**
   - Build command: `npm run build`
   - Output directory: `dist`
   - Install command: `npm install`
4. Deploy. `vercel.json` includes an SPA rewrite so app routes resolve to `index.html`.

No API keys or environment variables are required. Model files are fetched from the Hugging Face Hub at runtime, not bundled into the Vercel deployment. Hosting and bandwidth are still subject to Vercel's current plan limits and terms.

## Data, privacy and limitations

- Wardrobe, profile and saved looks are stored in `localStorage` on the current browser/device. There is no account system or cross-device sync in this build.
- Keep uploaded images reasonably small. Browser local storage has limited capacity; a large collection of base64 images can fill it.
- Category recognition depends on photo quality, framing and the model's training. Use a clear image with one item against a simple background and verify the result.
- Dominant-color estimation can be affected by backgrounds, shadows, lighting and patterned fabric. It is an estimate, not calibrated color measurement.
- WebGPU is not available in every browser. The app falls back to WASM/CPU where possible, which may be slower.
- The app does not infer skin tone from a selfie. Profile appearance preferences remain self-selected.
- Virtual try-on is not included; high-quality try-on needs a separate model and substantially more compute.

## Tech stack and model

- React 18, TypeScript, Vite
- `@huggingface/transformers`
- `Xenova/clip-vit-base-patch32` for zero-shot image classification
- ONNX Runtime backend via Transformers.js (WebGPU where available, WASM fallback)

## License notes

This application code is provided as a project starter. Review the model card and the licenses/terms of all third-party packages and model weights before commercial use.
