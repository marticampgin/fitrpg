import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import { skinsFor } from './characters.js'
import { designOf } from './palette.js'

const files = new Map()
const ready = new Map()
function read(file) {
  if (!files.has(file)) {
    const pending = new GLTFLoader()
      .loadAsync('/models/' + file + '.glb')
      .then((asset) => {
        ready.set(file, asset)
        return asset
      })
      .catch((error) => {
        files.delete(file)
        throw error
      })
    files.set(file, pending)
  }
  return files.get(file)
}
export function modelKey(kind, gear) {
  return skinsFor(kind, gear.map(designOf)).join('/')
}

export async function loadRiff(kind = 'raccoon', gear = []) {
  return loadSkins(modelKey(kind, gear))
}
function sources(key) {
  return ['riff', ...(key ? key.split('/') : [])]
}
function assembled([base, ...parts]) {
  return parts.length ? { ...base, parts } : base
}
// Hand back a warm combination synchronously. A swap between two outfits
// the player has already seen must not flash the fallback portrait.
export function cachedSkins(key) {
  const assets = sources(key).map((id) => ready.get(id))
  return assets.every(Boolean) ? assembled(assets) : undefined
}
export async function loadSkins(key) {
  return assembled(await Promise.all(sources(key).map(read)))
}

// Each authored skin has a copy of the rest armature. Discard its pose and
// reuse this pal's joint texture. Reject a bad export before dressing a pal.
export function instantiate(asset) {
  const model = clone(asset.scene)
  if (!asset.parts?.length) return model
  const root = model.getObjectByName('Riff')
  let skeleton
  root.traverse((o) => {
    if (o.isSkinnedMesh) skeleton ??= o.skeleton
  })
  const checked = new Set()
  for (const part of asset.parts) {
    for (const mesh of part.scene.getObjectByName('Riff').children) {
      if (mesh.isBone) continue
      const copy = mesh.clone()
      copy.traverse((node) => {
        if (!node.isSkinnedMesh) return
        const source = node.skeleton
        if (!checked.has(source)) {
          if (
            source.bones.length !== skeleton.bones.length ||
            source.bones.some(
              (b, i) =>
                b.name !== skeleton.bones[i].name ||
                source.boneInverses[i].elements.some(
                  (x, j) => Math.abs(x - skeleton.boneInverses[i].elements[j]) > 1e-5,
                ),
            )
          )
            throw new Error('Unmatched rest rig on ' + mesh.name)
          checked.add(source)
        }
        node.skeleton = skeleton
      })
      root.add(copy)
    }
  }
  return model
}
