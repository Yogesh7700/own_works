export type ClothingAnalysis = {
  category: 'Tops' | 'Bottoms' | 'Shoes' | 'Outerwear' | 'Accessories'
  color: string
  colorHex: string
  label: string
  confidence: number
  engine: string
}

type Classifier = (image: File | string, labels: string[]) => Promise<Array<{ label: string; score: number }>>
let classifierPromise: Promise<Classifier> | null = null

const categoryPrompts = [
  { label: 'a top, shirt, t-shirt, blouse or sweater', category: 'Tops' as const },
  { label: 'a pair of trousers, jeans, shorts or a skirt', category: 'Bottoms' as const },
  { label: 'a pair of shoes, sneakers, boots or sandals', category: 'Shoes' as const },
  { label: 'a jacket, coat, blazer or cardigan', category: 'Outerwear' as const },
  { label: 'a fashion accessory, bag, belt, hat or scarf', category: 'Accessories' as const },
]

async function getClassifier(): Promise<Classifier> {
  if (!classifierPromise) {
    classifierPromise = (async () => {
      const { env } = await import('@huggingface/transformers')
      env.allowLocalModels = false
      const { pipeline: createPipeline } = await import('@huggingface/transformers')
      const gpuAvailable = typeof navigator !== 'undefined' && 'gpu' in navigator
      if (gpuAvailable) {
        try {
          return await createPipeline('zero-shot-image-classification', 'Xenova/clip-vit-base-patch32', { device: 'webgpu', dtype: 'q4' }) as unknown as Classifier
        } catch (error) {
          console.warn('WebGPU model setup failed; retrying with WASM.', error)
        }
      }
      return await createPipeline('zero-shot-image-classification', 'Xenova/clip-vit-base-patch32', { dtype: 'q8' }) as unknown as Classifier
    })().catch((error) => {
      classifierPromise = null
      throw error
    })
  }
  return classifierPromise
}

const swatches = [
  ['Black', '#222222'], ['White', '#f4f1e9'], ['Grey', '#929292'], ['Beige', '#c8b18b'],
  ['Brown', '#80583e'], ['Cream', '#e8ddc8'], ['Navy', '#24364b'], ['Blue', '#477ca8'],
  ['Green', '#667b55'], ['Olive', '#77764a'], ['Red', '#ad5148'], ['Pink', '#d99ba7'],
  ['Purple', '#80658d'], ['Yellow', '#d9b94f'], ['Orange', '#c98245'],
] as const

function detectColor(file: File): Promise<{ color: string; colorHex: string }> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas')
        const size = 48
        canvas.width = size; canvas.height = size
        const ctx = canvas.getContext('2d', { willReadFrequently: true })
        if (!ctx) throw new Error('Canvas unavailable')
        ctx.drawImage(img, 0, 0, size, size)
        const pixels = ctx.getImageData(0, 0, size, size).data
        const buckets = new Map<string, number>()
        for (let i = 0; i < pixels.length; i += 16) {
          const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2], a = pixels[i + 3]
          if (a < 180 || (r > 242 && g > 242 && b > 242)) continue
          const key = `${Math.round(r / 24) * 24},${Math.round(g / 24) * 24},${Math.round(b / 24) * 24}`
          buckets.set(key, (buckets.get(key) || 0) + 1)
        }
        const dominant = [...buckets.entries()].sort((a, b) => b[1] - a[1])[0]?.[0]
        if (!dominant) throw new Error('No dominant color found')
        const [r, g, b] = dominant.split(',').map(Number)
        const hex = `#${[r, g, b].map(v => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('')}`
        const nearest = swatches.map(([name, value]) => ({ name, value, distance: colorDistance([r, g, b], hexToRgb(value)) })).sort((a, b) => a.distance - b.distance)[0]
        resolve({ color: nearest.name, colorHex: nearest.value })
      } catch {
        resolve({ color: 'Neutral', colorHex: '#b8b2a7' })
      } finally { URL.revokeObjectURL(url) }
    }
    img.onerror = () => { URL.revokeObjectURL(url); resolve({ color: 'Neutral', colorHex: '#b8b2a7' }) }
    img.src = url
  })
}
function hexToRgb(hex: string): [number, number, number] { return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number] }
function colorDistance(a: number[], b: number[]) { return Math.sqrt(a.reduce((sum, value, i) => sum + (value - b[i]) ** 2, 0)) }

export async function analyzeClothingImage(file: File, onStatus?: (message: string) => void): Promise<ClothingAnalysis> {
  onStatus?.('Reading the photo and sampling its colors…')
  const colorResult = await detectColor(file)
  onStatus?.('Loading the open-source vision model. First download can take a few minutes…')
  const classifier = await getClassifier()
  onStatus?.('AI is identifying the clothing category…')
  const predictions = await classifier(file, categoryPrompts.map(item => item.label))
  const best = [...predictions].sort((a, b) => b.score - a.score)[0]
  const category = categoryPrompts.find(item => item.label === best?.label)?.category || 'Tops'
  const confidence = Math.round((best?.score || 0) * 100)
  return { ...colorResult, category, label: best?.label || 'clothing item', confidence, engine: 'CLIP · Transformers.js · browser inference' }
}
