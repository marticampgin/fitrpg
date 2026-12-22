import { Color } from 'three'
import { coats, eyes, marks, patterns, natural } from './features.js'

// Material names belong to the authored skins. Never match colors globally,
// e.g. Mint also occurs on the cat's sclera, headphones and several jackets.
// Indices go from the darkest guard hairs to the lightest muzzle.
const tones = {
  raccoon: ['Espresso', 'Cocoa', 'Fawn', 'Biscuit Sand', 'Oat Parchment'],
  cat: ['Tar', 'TuxInk', 'Indigo Dust', 'Peach', 'Chalk'],
  fox: ['Sable', 'Russet Hearth', 'Blaze', 'Goldfur Quince', 'Peachfur Cream'],
  wolf: ['WolfNight', 'WolfSlate', 'WolfAsh', 'WolfSteel', 'WolfPearl WolfIvory WolfIce'],
  dog: ['DogToffee', 'DogRusset', 'DogMaple DogGold', 'DogHoney', 'DogButter DogBiscuit DogIvory'],
  turtle: [
    'TurtlePine TurtleSpruce',
    'TurtleLagoon TurtleFern',
    'TurtleOlive TurtleTeal',
    'TurtleSage TurtleLime',
    'TurtleGold',
  ],
  shark: ['SharkAbyss', 'SharkReef', 'SharkHull', 'SharkSurf', 'SharkMist SharkFoam'],
  monkey: [
    'MonkeyCoffee',
    'MonkeyCocoa MonkeyChestnut',
    'MonkeyToast',
    'MonkeyCaramel',
    'MonkeyApricot MonkeyCream',
  ],
}
const iris = {
  raccoon: 'Iris',
  cat: 'Petrol',
  fox: 'FoxIris',
  wolf: 'WolfIris WolfGlass',
  dog: 'DogIris DogAmber',
  turtle: 'TurtleAmber TurtleGlow',
  shark: 'SharkSun SharkFlash',
  monkey: 'MonkeyJade MonkeyMint',
}

// Use the authored bind position as a continuous coordinate across the
// separate material primitives. Pigment travels with the skin through every
// cheek morph and head rotation, without a second floating decal mesh.
function bindPigment(material, controls) {
  material.customProgramCacheKey = () => 'pepstep-face-v1'
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, controls)
    shader.vertexShader =
      'varying vec3 restPoint;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nrestPoint = position;',
      )
    shader.fragmentShader =
      `
      varying vec3 restPoint;
      uniform float furPattern;
      uniform float faceMark;
      uniform vec3 lightHair;
      uniform vec3 darkHair;
      float edge(float x){
        float w = max(fwidth(x)*.66,.002);
        return 1.0-smoothstep(-w,w,x);
      }
      float spot(vec2 p,float r){return edge(length(p)-r);}
      float strokeHair(vec2 p,vec2 a,vec2 b,float radius){
        vec2 d=b-a;
        float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);
        return edge(length(p-a-t*d)-radius*(.21+.79*sin(t*3.14159)));
      }
      vec3 stripe(vec3 base){
        vec2 p=restPoint.xy-vec2(0.,3.2);
        vec2 q=vec2(abs(p.x),p.y);
        float front=smoothstep(.03,.24,restPoint.z);
        vec3 col=base;
        if(furPattern==1.){
          float width=.055+.19*abs(p.y+.03);
          float blaze=edge(abs(p.x+.035*p.y)-width)*smoothstep(-.23,-.12,p.y);
          col=mix(col,lightHair,blaze*.94);
        }else if(furPattern==2.){
          float eyePatch=edge(length((p-vec2(-.32,.08))*vec2(1.,1.24))-.37);
          col=mix(col,darkHair,eyePatch*.93);
        }else if(furPattern==3.){
          float stripes=max(strokeHair(q,vec2(.71,.02),vec2(.43,-.17),.041),strokeHair(q,vec2(.76,.12),vec2(.51,-.059),.035));
          stripes=max(stripes,strokeHair(q,vec2(.6,.32),vec2(.48,.16),.042));
          col=mix(col,darkHair,stripes*.87);
        }
        if(faceMark==1.){
          float spots=max(spot(q-vec2(.32,-.149),.019),spot(q-vec2(.407,-.153),.016));
          spots=max(spots,spot(q-vec2(.37,-.208),.021));
          col=mix(col,darkHair,spots*.88);
        }else if(faceMark==2.){
          float cut=strokeHair(p,vec2(-.18,-.204),vec2(-.536,.284),.031);
          float seam=strokeHair(p,vec2(-.193,-.204),vec2(-.549,.284),.019);
          col=mix(col,mix(vec3(.84,.24,.14),vec3(1.,.72,.47),seam),cut);
        }else if(faceMark==3.){
          vec2 b=p-vec2(-.48,-.113);
          float top=max(max(-b.y-.012,b.y-.099),abs(b.x-.5*b.y)-.039);
          float bottom=max(max(b.y-.02,-b.y-.135),abs(b.x-.069-1.08*b.y)-(.038+.22*b.y));
          col=mix(col,vec3(1.,.62,.043),edge(min(top,bottom)));
        }
        return mix(base,col,front);
      }
    ` +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        'diffuseColor.rgb = stripe(diffuseColor.rgb);\n#include <color_fragment>',
      )
  }
}

export function furPainter(kind, profile) {
  const skin = new Map()
  tones[kind].forEach((list, i) => list.split(' ').forEach((name) => skin.set(name, i + 1)))
  const face = profile.head
  const eyelids = profile.lids || face + 'Lids'
  const eyesOf = iris[kind].split(' ')
  const surfaces = new Set([
    face,
    eyelids + 'L',
    eyelids + 'R',
    profile.mouth || face + 'Smile',
    face + 'Crest',
    face + 'Tail',
    face + 'Ears',
    face + 'Shell',
    kind === 'cat' ? 'Brush' : 'Plume',
  ])
  const controls = {
    furPattern: { value: 0 },
    faceMark: { value: 0 },
    lightHair: { value: new Color() },
    darkHair: { value: new Color() },
  }
  const refs = []
  function part(mesh, name) {
    const owner = mesh.parent.name
    if (kind === 'cat' && owner === face && name === 'Mint') return 'sclera'
    if (owner === face && eyesOf.includes(name)) return 'eye' + (1 + eyesOf.indexOf(name))
    if (surfaces.has(owner) && skin.has(name)) return (owner === face ? 'mask' : 'fur') + skin.get(name)
    if (
      ['Body', 'Paws', 'Shorts', 'Boardshorts', 'Slides', 'Forearms'].includes(owner) ||
      mesh.name === 'Forearms'
    ) {
      const shade = { Coal: 1, Espresso: 2, Cocoa: 3, Sand: 5 }[name]
      if (shade) return 'fur' + shade
    }
    return ''
  }
  return {
    part,
    bind(role, material) {
      if (role) refs.push({ role, material, base: material.color.clone(), decorated: false })
    },
    update(features = natural) {
      const palette = coats[features.coat]
      controls.lightHair.value.set(palette[5] || '#fff3d4')
      controls.darkHair.value.set(palette[1] || '#26182b')
      controls.furPattern.value = Object.keys(patterns).indexOf(features.pattern)
      controls.faceMark.value = Object.keys(marks).indexOf(features.mark)
      for (const row of refs) {
        const { role, material, base } = row
        if (role === 'sclera') {
          material.color.set(features.eyes === 'original' ? base : '#ffeed3')
          continue
        }
        const options = role.startsWith('eye') ? eyes[features.eyes] : palette
        material.color.set(options[Number(role.at(-1))] ?? base)
        if (
          !row.decorated &&
          role.startsWith('mask') &&
          (controls.furPattern.value || controls.faceMark.value)
        ) {
          bindPigment(material, controls)
          material.needsUpdate = true
          row.decorated = true
        }
      }
    },
  }
}
