import * as tech from './tech.js'
import * as luxe from './luxe.js'

// One catalog drives model selection, previews, shop slots and material swaps.
export const labels = { tech, luxe }
export const fashion = { ...tech.pieces, ...luxe.pieces }
export const collectionsByLabel = [...tech.looks, ...luxe.looks]
export const fashionLayers = Object.fromEntries(
  Object.entries(labels).map(([id, pack]) => [
    id,
    Object.fromEntries(Object.entries(pack.pieces).map(([key, piece]) => [key, piece.meshes])),
  ]),
)
export const fashionPieces = Object.entries(fashion).map(([id, piece]) => [id, piece.name, piece.slot])
export function selectedDesigns(designs) {
  return Object.fromEntries(
    designs.filter((id) => Object.hasOwn(fashion, id)).map((id) => [fashion[id].slot, fashion[id]]),
  )
}
export function localDyes(piece, { primary, accent, shadow }) {
  const values = [primary, accent, shadow]
  return Object.fromEntries(
    piece.materials.flatMap((names, i) => [names].flat().map((name) => [name, values[i]])),
  )
}
