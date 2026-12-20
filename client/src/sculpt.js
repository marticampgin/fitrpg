import * as T from 'three'

// Cross sections run from the chin to the crown. Each carries the width,
// front, back and angular extent of the pale fur. The boundary shares
// vertices with the coat so it can't separate from the jaw on a turn.
export function sculptHead({head,shape,mat,kind,fur}){
  const cat=kind==='cat',riff=kind==='raccoon',wolf=kind==='wolf'
  const chin=cat?-.822:-.881
  const rows=[
    [chin,.012,.421,.399,2.4],
    [chin+.079,.421,.896,-.051,2.04],
    [-.619,.747,cat?1.141:1.267,-.474,cat?1.146:1.745],
    [-.47,.979,cat?1.239:1.336,-.668,cat?.914:1.531],
    [-.32,1.103,cat?1.264:1.352,-.787,cat?.624:1.202],
    [-.207,1.149,cat?1.211:1.302,-.846,cat?.327:.586],
    [-.105,1.154,1.157,-.891,cat?.159:.013],
    [.03,1.142,1.084,-.927,cat?.104:.003],
    [.27,1.106,1.016,-.924,cat?.062:.003],
    [.428,1.04,.924,-.85,.003],
    [.613,.901,.753,-.725,.003],
    [.795,.632,.519,-.51,.003],
    [.965,.009,.009,-.009,.003],
  ]
  const sections=[]
  const width=cat?.966:1
  const depth=wolf?.089:0
  for(let i=0;i<rows.length-1;i++){
    const a=rows[Math.max(0,i-1)], b=rows[i],c=rows[i+1],d=rows[Math.min(rows.length-1,i+2)]
    for(let j=0;j<4;j++){
      const u=j/4
      sections.push(b.map((p,k)=>T.MathUtils.clamp(
        p+.5*u*(c[k]-a[k]+u*(2*a[k]-5*p+4*c[k]-d[k]+u*(3*(p-c[k])+d[k]-a[k]))),
        Math.min(p,c[k]), Math.max(p,c[k])
      )))
    }
  }
  sections.push(rows.at(-1))
  const points=[],pale=[],dark=[]
  const n=64
  for(const [j,[y,w,front,back,border]] of sections.entries()){
    const reach=depth*Math.exp(-((y+.34)**2)/.049)
    for(let i=0;i<n;i++){
      const q=i<=32?i:i-n, r=Math.abs(q)
      // Taper the white stripe into the forehead without a separate decal.
      const cut=cat?10:12
      const angle=Math.sign(q)*(r<=cut?border*r/cut:border+(Math.PI-border)*(r-cut)/(32-cut))
      const x=Math.sin(angle)*w*width
      const cos=Math.cos(angle)
      const z=.5*(front+back+cos*(front-back))+reach*Math.max(0,cos)**6
      points.push(x,y,z)
      if(!j)continue
      const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n
      const indices=(q>=-cut && q<cut && y<=(cat?.428:-.105))?pale:dark
      indices.push(a,b,b+n,b+n,a+n,a)
    }
  }
  const end=(sections.length-1)*n
  for(let i=1;i<n-1;i++)dark.push(0,i+1,i,end,end+i,end+i+1)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setIndex([...dark,...pale])
  geo.addGroup(0,dark.length,0)
  geo.addGroup(dark.length,pale.length,1)
  geo.computeVertexNormals()
  const skull=shape(head,geo,0,0,0,1,1,1,[mat(fur),mat(riff?'#ffcd9e':'#ffedcd')])
  skull.name='face'
  // Surface depth for details that wrap around the muzzle.
  function profile(y){
    const i=T.MathUtils.clamp(sections.findIndex(row=>row[0]>=y),1,sections.length-1)
    const a=sections[i-1],b=sections[i]
    const t=T.MathUtils.clamp((y-a[0])/(b[0]-a[0]),0,1)
    const f=T.MathUtils.lerp(a[2],b[2],t),back=T.MathUtils.lerp(a[3],b[3],t)
    return {w:width*T.MathUtils.lerp(a[1],b[1],t),d:.5*(f-back),z:.5*(f+back),swell:depth*Math.exp(-((y+.34)**2)/.049)}
  }
  function front(x,y){
    const {w,d,z,swell}=profile(y)
    const cos=Math.sqrt(Math.max(0,1-(x/w)**2))
    return z+d*cos+swell*cos**6
  }
  function mark(parent,color,band){
    const curve=new T.CatmullRomCurve3(band.map(v=>new T.Vector3(...v)))
    const steps=6*(band.length-1)
    const geo=new T.PlaneGeometry(1,1,steps,8)
    const pos=geo.attributes.position
    for(let i=0;i<=steps;i++){
      const {x:angle,y:top,z:bottom}=curve.getPoint(i/steps)
      const sin=Math.sin(angle), cos=Math.cos(angle)
      for(let j=0;j<=8;j++){
        const y=T.MathUtils.lerp(top,bottom,j/8)
        const {w,d,z,swell}=profile(y)
        pos.setXYZ(i+j*(steps+1),(w+.014)*sin,y,z+(d+.014)*cos+swell*Math.max(0,cos)**6)
      }
    }
    geo.computeVertexNormals()
    shape(parent,geo,0,0,0,1,1,1,color)
  }
  return {front,mark}
}

// The lips and teeth share one surface. Its edges stay on the snout as
// the grin widens for a greeting or closes around a snack.
export function smile({head,shape,front,kind,ink,enamel}){
  const cat=kind==='cat'
  const width={raccoon:.675,tiger:.609,cat:.44,wolf:.551}[kind]
  const n=40
  const geo=new T.PlaneGeometry(1,1,n,4)
  const part=shape(head,geo,0,0,0,1,1,1,[ink,enamel])
  part.frustumCulled=false
  const pos=geo.attributes.position
  geo.addGroup(0,6*n,0)
  geo.addGroup(6*n,12*n,1)
  geo.addGroup(18*n,6*n,0)
  let previous
  return (amount)=>{
    if(previous===amount)return
    previous=amount
    for(let i=0;i<=n;i++){
      const x=i/n*2-1, r=Math.abs(x)
      const corner=cat?.122*r**3-.036*Math.sin(Math.PI*r):.148*r*r
      const top=-.457+corner+.033*x
      const opening=(cat?.132:.173)*(1-.86*r**2.6)*amount
      const bright=.24*(1-T.MathUtils.smoothstep(r,.42,.81))
      const steps=[0,.51-bright,.51,.51+bright,1]
      for(let j=0;j<steps.length;j++){
        const y=top-opening*steps[j]
        pos.setXYZ(i+j*(n+1),width*x,y,front(width*x,y)+.016)
      }
    }
    pos.needsUpdate=true
  }
}
