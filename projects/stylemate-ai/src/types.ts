export type Category = 'Tops' | 'Bottoms' | 'Shoes' | 'Outerwear' | 'Accessories'
export type ClothingItem = {
  id: string
  name: string
  category: Category
  color: string
  colorHex: string
  style: string
  image: string
  createdAt: number
}
export type Profile = {
  name: string
  skinTone: string
  undertone: string
  favoriteStyle: string
}