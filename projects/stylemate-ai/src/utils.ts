import type { ClothingItem, Category } from './types'

export const categories: Category[] = ['Tops', 'Bottoms', 'Shoes', 'Outerwear', 'Accessories']
export const palette = [
  { name: 'Black', hex: '#222222' }, { name: 'White', hex: '#f4f1e9' },
  { name: 'Navy', hex: '#24364b' }, { name: 'Blue', hex: '#477ca8' },
  { name: 'Beige', hex: '#c8b18b' }, { name: 'Brown', hex: '#79543a' },
  { name: 'Grey', hex: '#929292' }, { name: 'Olive', hex: '#69734a' },
  { name: 'Green', hex: '#43836b' }, { name: 'Red', hex: '#b84c46' },
  { name: 'Pink', hex: '#d99ba7' }, { name: 'Yellow', hex: '#dfbd55' },
  { name: 'Purple', hex: '#80618f' }, { name: 'Cream', hex: '#e9dfc9' }
]
const neutral = ['Black', 'White', 'Navy', 'Beige', 'Brown', 'Grey', 'Cream']
const warmFriendly = ['Olive', 'Green', 'Brown', 'Cream', 'Beige', 'Navy']
const coolFriendly = ['Navy', 'Blue', 'Purple', 'Grey', 'White', 'Pink']

export function getColor(hex: string) {
  return palette.reduce((best, c) => {
    const d = colorDistance(hex, c.hex)
    return d < best.d ? { name: c.name, d } : best
  }, { name: 'Black', d: Infinity }).name
}
function rgb(hex: string) {
  const clean = hex.replace('#', '')
  return [0, 2, 4].map(i => parseInt(clean.slice(i, i + 2), 16))
}
function colorDistance(a: string, b: string) {
  const x = rgb(a), y = rgb(b)
  return Math.sqrt(x.reduce((s, v, i) => s + (v - y[i]) ** 2, 0))
}
function compatible(a: string, b: string) {
  if (a === b) return false
  if (neutral.includes(a) || neutral.includes(b)) return true
  const warm = ['Olive', 'Green', 'Brown', 'Yellow', 'Red']
  const cool = ['Blue', 'Navy', 'Purple', 'Pink']
  return (warm.includes(a) && (warm.includes(b) || cool.includes(b))) ||
    (cool.includes(a) && (cool.includes(b) || warm.includes(b)))
}
export function makeOutfits(items: ClothingItem[], undertone: string, style: string) {
  const tops = items.filter(i => i.category === 'Tops')
  const bottoms = items.filter(i => i.category === 'Bottoms')
  const shoes = items.filter(i => i.category === 'Shoes')
  const combos = []
  for (const top of tops) for (const bottom of bottoms) {
    if (!compatible(top.color, bottom.color)) continue
    const shoe = shoes.find(s => compatible(s.color, top.color) || compatible(s.color, bottom.color))
    const toneColors = undertone === 'Warm' ? warmFriendly : undertone === 'Cool' ? coolFriendly : neutral
    const toneBonus = [top, bottom, ...(shoe ? [shoe] : [])].filter(i => toneColors.includes(i.color)).length
    const styleBonus = [top, bottom, ...(shoe ? [shoe] : [])].filter(i => i.style === style || i.style === 'Versatile').length
    const score = Math.min(98, 72 + toneBonus * 5 + styleBonus * 3)
    combos.push({ items: [top, bottom, ...(shoe ? [shoe] : [])], score })
  }
  return combos.sort((a, b) => b.score - a.score).slice(0, 6)
}
export function explainOutfit(names: string[]) {
  return `This combination uses ${names.join(', ')}. The palette is balanced with versatile colors, making it an easy starting point. Adjust the fit and accessories to match your personal style.`
}