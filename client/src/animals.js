import * as T from 'three'
// Head-space landmarks are shared with the snapback, glasses, jaw and eyelids.
// Species-specific geometry stays below the brim or outside the crown.
const dark = '#25142b',
  ivory = '#fff0c6'
export function markings({ kind, side, hull, ball, group, fur, line,front,mark,shape,mat }) {
  const tiger = kind === 'tiger',
    wolf = kind === 'wolf'
  const ear = group(side, tiger ? 1.008 : 0.832, tiger ? 0.53 : 0.48, tiger ? 0.099 : -0.02)
  if (tiger) {
    ear.rotation.y = 0.358
    // Round, black-backed ears with an indented gold rim.
    ball(ear, 0.066, 0.335, 0, 0.487, 0.521, 0.26, dark)
    ball(ear, 0.074, 0.354, 0.085, 0.414, 0.43, 0.224, fur)
    ball(ear, 0.089, 0.37, 0.176, 0.312, 0.31, 0.16, '#783032')
    ball(ear, 0.112, 0.44, -0.202, 0.185, 0.189, 0.067, ivory)
  } else {
    ear.rotation.y = wolf ? 0.41 : 0.226

    pointedEar(ear,wolf,shape,mat,fur)
  }
  if(tiger || wolf){
    for(let i=0;i<3;i++){
      const y=.326-i*.29
      const x=(wolf?1.403:1.302)+(i===1?.118:0)-i*.068
      hull(side,i===0?fur:ivory,[
        [.58,y-.219,.746],[.879,y,.592],[1.188,y-.183,.389],
        [x,y-(wolf?.215:.315),.043],[1.127,y-.42,.161],
        [.814,y-.545,.249],[.879,y-.249,-.691],[.645,y-.017,-.202]
      ])
    }
  }
  if(tiger){
    mark(side,dark,[[0,.951,.216],[.112,.905,.442],[.209,.803,.762]])
    mark(side,dark,[[.279,.565,.559],[.402,.819,.449],[.573,.772,.255],[.623,.646,.396],[.658,.529,.516]])
    for(let i=0;i<3;i++){
      const y=.354-.328*i
      mark(side,dark,[[.671,y-.163,y-.163],[1.03,y-.058,y-.181],[1.55,y,y-.125],[2.12,y-.066,y-.119],[2.34,y-.063,y-.063]])
      hull(side,dark,[[.907,y-.163,.60],[1.165,y-.071,.409],[1.354,y-.112,.097],[1.039,y-.203,.425],[.863,y-.139,-.349]])
      mark(side,dark,[[2.379,y-.223,y-.223],[2.869,y-.061,y-.19],[Math.PI,y-.04,y-.17]])
    }
    for(const [x,y] of [[.402,-.307],[.531,-.355],[.568,-.249]])
      ball(side,x,y,front(x,y),.033,.031,.023,dark)
  }else if(wolf){
    mark(side,'#436699',[[0,.939,.121],[.241,.888,.353],[.489,.811,.51],[.917,.725,.593],[1.31,.652,.652]])
    mark(side,ivory,[[.185,-.169,-.169],[.48,-.11,-.386],[.86,.014,-.464],[1.238,-.043,-.489],[1.666,-.257,-.257]])
  }else{
    // Fur tips grow out of the side of the cheek, away from the whiskers.
    for(const i of [0,1]){
      const y=-.076-i*.186
      hull(side,fur,[[.76,y+.165,.754],[1.003,y+.148,.42],[1.277-.08*i,y-.025,.164],
        [.962,y-.252,.324],[.682,y-.239,.525],[.947,y-.125,-.441]])
      const x=.482,h=-.336-i*.086
      line(side,[[x,h,front(x,h)-.023],[.793,h+.027-.051*i,1.103],[1.285,h+.044-.164*i,.856]],.016,ivory)
    }
    return ear
  }
  mark(side,dark,[[.07,.065,-.076],[.243,.194,-.175],[.536,.281,-.207],[.82,.285,-.13],[1.031,.277,.203]])
  return ear
}

// A rounded outer ear rolls into the colored lining. The tip, fold and
// inner shadow use one mesh and rotate around the same base.
function pointedEar(ear,wolf,shape,mat,fur){
 const high=wolf?1.022:.974
 const outline=new T.CatmullRomCurve3([
    [-.508,.046,.169],[-.086,.679,.094],[wolf?.261:.444,high,.112],
    [wolf?.422:.49,.502,.216],[.357,-.098,.214],[.077,-.212,.16],
 ].map(v=>new T.Vector3(...v)),true)
 const points=[],indices=[],n=36
 const layers=[[.001,-.461],[.787,-.21],[1,-.068],[.987,.032],[.819,.085],[.714,.053],[.667,.015],[.001,-.018]]
 const geo=new T.BufferGeometry()
 for(const [j,[radius,z]] of layers.entries()){
   for(let i=0;i<n;i++){
     const v=outline.getPoint(i/n)
     points.push(.118+(v.x-.118)*radius,.333+(v.y-.333)*radius,v.z*radius+z)
     if(!j)continue
     const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n
     indices.push(a,b+n,b,a,a+n,b+n)
   }
   if(j)geo.addGroup((j-1)*n*6,n*6,[0,0,1,1,2,3,3][j-1])
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 shape(ear,geo,0,0,0,1,1,1,[mat(wolf?'#385784':dark),mat(fur),mat('#762a49'),mat(wolf?'#e98c91':'#fb8282')])
}

// Each entry is one continuous tube. Color boundaries follow whole rings.
export function plume(kind, fur, tip) {
  if (kind === 'cat')
    return {
      points: [
        [0, 0, 0],
        [-0.989, -0.496, -0.54],
        [-1.668, -0.571, -0.313],
        [-1.936, 0.069, -0.218],
        [-1.655, 0.296, -0.246],
      ],
      shades: [fur, ivory],
      rings: [0, 15, 18],
      radius: (u) => (u > 0.905 ? (0.421 * (1 - u)) / 0.095 : 0.421),
    }
  if (kind === 'wolf')
    return {
      points: [
        [0, 0, 0],
        [-0.873, -0.293, -0.435],
        [-1.436, -0.648, -0.014],
        [-2.038, -0.84, 0.069],
      ],
      shades: [tip, fur, ivory],
      rings: [0, 4, 12, 18],
      radius: (u) => (u > 0.628 ? 1.354 * ((1 - u) / 0.372) ** 0.76 : 0.64 + 0.72 * Math.sin(u * 2.35)),
    }
  if (kind === 'tiger')
    return {
      points: [
        [0, 0, 0],
        [-0.898, -0.291, -0.622],
        [-1.663, -0.956, -0.344],
        [-2.021, -0.517, -0.14],
      ],
      shades: [fur, tip, fur, tip, fur, tip, fur, tip, ivory],
      rings: [0, 3, 5, 7, 9, 11, 13, 15, 17, 18],
      radius: (u) => (u > 0.91 ? 0.487 * Math.sqrt((1 - u) / 0.09) : 0.749 - 0.287 * u),
    }
  return {
    points: [
      [0, 0, 0],
      [-0.721, -0.261, -0.51],
      [-1.489, -0.49, -0.29],
      [-1.676, -1.33, -0.079],
    ],
    shades: [tip, '#ce887a', tip, '#e7a48a', tip, '#e6a18b', tip],
    rings: [0, 3, 6, 9, 11, 13, 15, 18],
    radius: (u) =>
      u > 0.78 ? 1.26 * Math.pow((1 - u) / 0.22, 0.69) : 0.824 + 0.476 * Math.sin(u * 2.17),
  }
}
