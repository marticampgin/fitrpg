import {racer} from './racer.js'
import {inkPass} from './ink.js'
import {streetKit} from './street.js'
import * as T from 'three'
const pi=Math.PI,sin=Math.sin,cos=Math.cos
const cocoa='#522a2a',milk='#fff2d6',gold='#ffbc14'
const profiles={
 raccoon:['#ac8c7c','#2e1b31','#ebb78f'],
 bones:['#d699ff','#662b97','#c48bff'],frog:['#80da4a','#488e2c','#fabc91'],shark:['#4297dc','#2558a3','#96ecfd'],
 panda:['#f77722','#813818','#ffae74'],
 bunny:['#fff1e0','#de946e','#fa8cad'],
 pup:['#e8ac62','#814326','#fbab83'],
 ghost:['#b591ff','#513c86','#ffb9cf']
}
export function makeToy(canvas,look,shared){
 const {kind='panda',gear=[]}=look
 const has=(id)=>gear.includes(id)
 const racerMode=kind==='raccoon'
 const street=['raccoon','bones','frog','shark'].includes(kind),bones=kind==='bones',ride=has('deck')
 const [fur,tip,pink]=profiles[kind]
 const scene=new T.Scene()
 const renderer=shared??new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'})
 const ink=['pixel','ink'].includes(look.finish)?inkPass(renderer,look.finish):null
 const camera=new T.OrthographicCamera(-2.04,2.04,2.04,-2.04,.1,60)
 camera.position.set(0,2.54,9)
 camera.lookAt(0,1.78,0)
 const group=(parent,x=0,y=0,z=0)=>{
   const node=new T.Group();node.position.set(x,y,z);parent.add(node);return node
 }
 const light=(color,power,x,y,z)=>{
  const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)
 }
 scene.add(new T.HemisphereLight('#ffe3f2','#f685a5',1.05))
 light('#fff0d6',2.42,5,7,4.4)
 light('#ffb655',6,-4,4,-6)
 light('#ff6866',3,5,1.3,-4)
 light('#cec6ff',.83,-5,2,3)
 const materials=new Map()
 function mat(color){
   if(typeof color==='object')return color
   if(!materials.has(color)) materials.set(color,new T.MeshStandardMaterial({color,roughness:.9,flatShading:true}))
   return materials.get(color)
 }
 const sphere=new T.SphereGeometry(1,10,7)
 function shape(parent,geo,x,y,z,w,h,d,color){
   const o=new T.Mesh(geo,mat(color));o.position.set(x,y,z);o.scale.set(w,h,d); parent.add(o);return o
 }
 const ball=(p,...args)=>shape(p,sphere,...args)
 const hoop=(p,x,y,z,r,thick,c)=>{
   let m=shape(p,new T.TorusGeometry(r,thick,6,16),x,y,z,1,1,1,c)
   m.rotation.x=pi/2;return m
 }
 function line(p,pts,r,c){
   const path=new T.CatmullRomCurve3(pts.map(pt=>new T.Vector3(...pt)))
   shape(p,new T.TubeGeometry(path,7,r,6,false),0,0,0,1,1,1,c)
   for(let pt of [pts[0],pts.at(-1)])ball(p,...pt,r,r,r,c)
 }
 function texture(w,h,draw){
   const image=document.createElement('canvas');image.width=w;image.height=h
   draw(image.getContext('2d'))
   const tex=new T.CanvasTexture(image);tex.colorSpace=T.SRGBColorSpace
   return tex
 }
 const shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:texture(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,'#44162bd1');g.addColorStop(.52,'#481c3275');g.addColorStop(1,'#481c3200')
   c.fillStyle=g;c.fillRect(0,0,128,128)
 })})
 const ground=shape(scene,new T.PlaneGeometry(1,1),0,.04,-.04,3.54,.65,1,shade)
 const root=group(scene);root.position.y=ride?.184:0
 root.scale.setScalar(racerMode?(has('halo')?.819:.887):has('halo')?.738:has('flip')||has('west')||kind==='shark'?.794:ride?.836:.916)
 const pivot=group(root)
 const hips=group(pivot,0,.99)
 const torso=group(hips)
 const head=group(torso,0,1.23,.035)
 const tail=group(hips,0,-.01,-.4)
 if(kind==='panda'||racerMode){
   const path=new T.CatmullRomCurve3([[0,0,0],[-.65,-.3,-.54],[-1.28,-.16,-.37],[-1.34,.22,-.17]].map(a=>new T.Vector3(...a)))
   const geo=new T.TubeGeometry(path,18,.305,9,false)
   const colors=[]
   for(let i=0;i<geo.attributes.uv.count;i++){
    const u=geo.attributes.uv.getX(i)
    const v=new T.Color(u<.19||u>.84?tip:Math.floor(u*6)%2===0?racerMode?'#deb993':'#ffc273':racerMode?tip:fur)
    colors.push(v.r,v.g,v.b)
   }
   geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
   shape(tail,geo,0,0,0,1,1,1,new T.MeshStandardMaterial({vertexColors:true,flatShading:true}))
   ball(tail,-1.34,.22,-.17,.305,.305,.305,tip)
 }else if(!street)ball(tail,0,-.11,-.22,.29,.26,.29,milk)
 const animateFace=racerMode?racer({head,shape,ball,group,line,has}):null
 if(racerMode){
   head.scale.set(.743,.663,.744);torso.scale.set(.727,.87,.738);tail.scale.set(.876,.88,.938)
 }
 const shirt=has('lime')?'#078d61':has('turq')?'#08a19c':has('berry')?'#c73c72':has('track')?'#4246b0':has('lilac')?'#9059e3':null
 ball(torso,0,.016,0,racerMode?.57:.686,racerMode?.418:.61,racerMode?.461:.576,bones||racerMode?'#24192e':fur)
 const kit=streetKit({ball,line,shape,group,hoop,head,torso,gear,root:pivot,kind})
 if(shirt){
  if(!has('lime')){ball(torso,0,.112,0,.795,.83,.68,shirt)
  const hem=hoop(torso,0,-.265,0,.708,.04,shirt);hem.scale.y=.856}
  const badge=group(torso,0,.1,.695)
  if(has('lime')){badge.position.set(-.363,.294,.571);badge.rotation.y=-.53;badge.scale.setScalar(.724)}
  const bolt=new T.Shape()
  ;[[.07,.2],[-.13,-.018],[0,-.018],[-.07,-.19],[.138,.05],[.023,.05]].forEach(([x,y],i)=>i?bolt.lineTo(x,y):bolt.moveTo(x,y))
  shape(badge,new T.ShapeGeometry(bolt),0,0,0,1,1,1,milk)
  if(has('track'))for(const x of [-.21,.21])line(torso,[[x,-.21,.599],[x,.13,.664],[x,.39,.624]],.026,gold)
 }else ball(torso,0,-.08,.41,.5,.5,.23,milk)
 const limbs=[]
 const white=new T.MeshBasicMaterial({color:'#fffdf4'})
 const glass=new T.MeshPhysicalMaterial({color:'#28121b',roughness:.2,clearcoat:1})
 // Paint the face onto the curved surface so markings stay flush at every angle.
 if(!racerMode){
 const faceMap=texture(1536,768,c=>{
   c.fillStyle=fur;c.fillRect(0,0,1536,768)
   c.translate(384,384)
   function dot(x,y,w,h,ang,color){c.beginPath();c.ellipse(x,y,w,h,ang,0,pi*2);c.fillStyle=color;c.fill()}
   for(const s of [-1,1]){
    if(kind==='panda'||kind==='pup'){
     dot(203*s,78,87,62,-s*.59,milk)
     dot(99*s,-64,31,20,-s*.22,milk)
    }
    if(!street||kind==='frog')dot(135*s,48,31,21,0,kind==='panda'?'#ff8b67':'#ffb0ac')
   }
   if(kind==='ghost'){
     dot(0,-6,248,184,0,'#f8f2ff')
     for(let s of [-1,1]) dot(s*108,0,66,79,0,'#654583')
   }
   if(kind==='shark'||kind==='frog')dot(0,224,403,203,0,milk)
   if(!street)dot(0,68,93,91,0,kind==='ghost'?'#eedcff':milk)
   const data=c.getImageData(0,0,1536,768)
   let seed=13
   for(let i=0;i<data.data.length;i+=4){
     seed=(seed*16807)%2147483647
     const n=(seed/2147483647-.5)*18
     for(let j=0;j<3;j++)data.data[i+j]+=n
   }
   c.putImageData(data,0,0)
 })
 const skull=new T.SphereGeometry(1,16,12)
 const pos=skull.attributes.position
 for(let i=0;i<pos.count;i++){
   let y=pos.getY(i)
   const q=bones?1+.159*y:1-.126*y
   pos.setX(i,pos.getX(i)*q);pos.setZ(i,pos.getZ(i)*(1-.05*y))
 }
 skull.computeVertexNormals()
 shape(head,skull,0,0,0,1.22,1.002,.947,new T.MeshStandardMaterial({map:faceMap,roughness:.95,flatShading:true}))
 }
 const nose=ball(head,0,.001,.953,.108,.069,.056,cocoa)
 nose.visible=!street
 ball(nose,-.31,.38,.84,.21,.115,.08,white)
 const mouth=group(head,0,-.204,.939)
 mouth.visible=!street
 ball(mouth,0,-.01,0,.172,.158,.03,'#731931')
 ball(mouth,0,-.07,.016,.133,.079,.023,'#ff7381')
 for(let s of [-1,1]){
   const ear=group(head,s*.82,.69,-.075)
   const long=kind==='bunny',flop=kind==='pup'
   let size=long?.54:flop?.56:.436
   ear.scale.set(long?.84:1,1,1)
   ball(ear,0,0,0,.358,size,.212,flop?tip:fur)
   if(!flop){
    ball(ear,0,.056,.073,.297,size*.83,.164,milk)
    ball(ear,0,.08,.105,.23,size*.65,.148,pink)
   }
   if(kind==='ghost'||street||has('west'))ear.visible=false
   const eye=group(head,s*.426,-.025,.895)
   eye.rotation.y=s*.29
   ball(eye,0,0,0,.138,.166,.074,glass)
   ball(eye,-.04,.063,.071,.044,.044,.017,white)
   ball(eye,.045,-.045,.075,.016,.014,.006,white)
   const happy=group(head,s*.426,-.025,.913)
   happy.rotation.y=s*.29
   line(happy,[[-.112,-.018,.006],[0,.049,.006],[.112,-.018,.006]],.028,cocoa)
   if(!street)line(head,[[0,-.059,.96],[s*.084,-.093,.965],[s*.181,-.067,.942]],.019,cocoa)
   const arm=group(torso,s*(racerMode?.683:.62),racerMode?.504:.31,.05)
   arm.rotation.order='ZXY'
   ball(arm,0,-.273,0,.22,.405,.216,fur)
   if(shirt&&!has('lime')){ball(arm,0,-.09,0,.245,.27,.25,shirt);hoop(arm,0,-.22,0,.214,.025,milk)}
   ball(arm,0,-.557,.012,.209,.217,.207,tip)
   const leg=group(hips,s*(racerMode?.246:ride?.49:.384),racerMode?-.154:-.386,.018)
   if(racerMode){
    const pants='#132c38'
    ball(leg,0,-.266,.016,.232,.428,.258,pants)
    ball(leg,0,-.564,.031,.216,.352,.214,pants)
    hoop(leg,0,-.698,.018,.193,.026,milk)
    line(leg,[[s*.21,-.13,.031],[s*.227,-.357,.049],[s*.169,-.713,.034]],.03,milk)
    arm.scale.set(1.19,1.38,1.165)
   }else ball(leg,0,-.09,0,.287,.334,.282,bones?'#391b46':fur)
   const shoe=group(leg,0,racerMode?-.782:-.364,.086)
   const sneakers=has('sneaks')||has('jam')
   kit.dress(arm,shoe,s)
   if(!has('skate'))ball(shoe,0,0,.04,.3,.22,.383,sneakers?milk:tip)
   if(sneakers){
    const accent=has('jam')?'#ff4767':shirt||'#24aabb'
    ball(shoe,0,-.11,.04,.316,.145,.405,'#fff6e8')
    ball(shoe,0,-.155,.044,.314,.11,.402,'#dea875')
    for(let i=0;i<2;i++){
      line(shoe,[[s*.298,-.055,i*.087+.04],[s*.268,.085,i*.085+.122]],.021,accent)
      line(shoe,[[-.12,.166-i*.031,.226+i*.057],[0,.19-i*.03,.24+i*.057],[.12,.166-i*.031,.226+i*.057]],.021,white)
    }
   }
   limbs.push({s,ear,eye,happy,arm,leg,shoe})
 }


 if(has('band')){
   for(let i=0;i<3;i++){
    const ring=hoop(head,0,(kind==='frog'?.256:.423)+i*.084,0,(kind==='frog'?1.158:1.08)-i*.066,.078,i===1?milk:gold)
    ring.scale.y=.804
   }
 }

 const hat=group(head,0,kind==='frog'?.88:.62,kind==='frog'?-.25:0)
 if(has('cap')){
   ball(hat,0,.062,0,1.046,.525,.861,'#253a9a')
   ball(hat,0,.57,0,.11,.08,.105,gold)
   ball(hat,0,-.045,.72,.87,.07,.61,'#345ee0')
   ball(hat,0,.207,.825,.13,.116,.039,milk)
 }else if(has('west')){
   const brim=ball(hat,0,-.052,0,1.49,.082,1.129,'#aa5631')
   brim.geometry=sphere.clone()
   const p=brim.geometry.attributes.position
   for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+Math.pow(p.getX(i),4)*3.95)
   brim.geometry.computeVertexNormals()
   ball(hat,0,.19,0,.938,.5,.801,'#bc6d34')
   ball(hat,0,.096,0,.968,.235,.844,cocoa)
   ball(hat,0,.119,.844,.104,.104,.036,gold)
 }else if(has('flower')){
   for(let i=-2;i<=2;i++){
    const floral=group(hat,.956*sin(i*.46),.065+.055*cos(i),.786*cos(i*.46))
    floral.rotation.y=i*.46
    for(let n=0;n<6;n++)ball(floral,.141*sin(n*pi/3),.141*cos(n*pi/3),0,.085,.11,.081,i%2?'#ff8baf':milk)
    ball(floral,0,0,.056,.105,.1,.082,gold)
   }
 }
 const halo=hoop(head,0,1.19,0,.64,.04,'#ffd353')
 halo.visible=has('halo')
 if(has('phones')){
   for(let s of [-1,1]){
    ball(head,s*1.196,-.05,-.03,.185,.375,.327,'#312249')
    ball(head,s*1.304,-.05,-.03,.159,.324,.303,'#6a58dc')
    ball(head,s*1.429,-.05,-.03,.062,.186,.182,'#fece52')
   }
   line(head,Array.from({length:15},(_,i)=>[1.316*cos(pi*i/14),1.102*sin(pi*i/14),-.25]),.063,'#4836ac')
 }
 if(has('shades')){
   const frame=group(head,0,kind==='frog'?.624:0,kind==='frog'?-.12:0)
   line(frame,[[-.38,.026,1.052],[0,.06,1.044],[.38,.026,1.052]],.044,'#2d2046')
   for(const s of [-1,1]){
    const lens=group(head,s*(kind==='frog'?.645:.48),kind==='frog'?.63:0,bones?1.063:kind==='frog'?.872:1.002)
    lens.rotation.y=s*.28
    ball(lens,0,0,0,.414,.337,.075,'#271b43')
    ball(lens,0,0,.021,.372,.307,.069,'#3d3363')
    for(let i=0;i<2;i++)line(lens,[[s*.108+i*.103-.115,.074,.09],[s*.108+i*.103-.045,.174,.075]],.015,'#aeccff')
    line(frame,[[s*.769,.061,.9],[s*1.156,.027,.536],[s*1.187,.044,.024]],.034,'#302141')
   }
 }
 // The wing roots live inside the garment on the upper back.
 const wings=[]
 if(has('wings')){
   for(const s of [-1,1]){
    const w=group(torso,s*.41,.24,-.402)
    for(let j=0;j<4;j++){
     let f=ball(w,s*(.694-.054*j),.375-j*.18,-.08,.88-.076*j,.199,.134,j%2?'#bedfff':'#fff7ec')
     f.rotation.z=s*(.465-.225*j)
    }
    ball(w,s*.5,.14,-.021,.384,.238,.166,gold).rotation.z=s*.37
    wings.push({w,s})
   }
 }
 const food=group(hips,0,.042,1)
 ball(food,0,0,0,.211,.202,.193,'#ff314c')
 ball(food,.086,.211,0,.12,.063,.065,'#68bd42').rotation.z=.5
 line(food,[[0,.13,0],[.012,.189,0],[.047,.269,0]],.02,cocoa)
 const weights=[]
 for(const {arm} of limbs){
   const bar=group(arm,0,-.57,.156)
   ball(bar,0,0,0,.356,.049,.049,'#343174')
   for(let s of [-1,1])ball(bar,s*.253,0,0,.096,.16,.154,'#6a56d7')
   weights.push(bar)
 }

 function pose(t,mode='idle',sec=0,yaw=0,duration=3){
   // Ease into/out of each action. All joints use this one sampled phase.
   const wave=Math.max(0,Math.min(1,sec*5,(duration-sec)*5))
   const ease=wave*wave*(3-2*wave)
   const action=name=>mode===name?ease:0
   const run=action('run'),jump=action('jump'),nap=action('rest')
   const flex=action('flex'),stretch=action('stretch'),hello=action('hello'),eat=action('eat')
   const speed=sec*10,swing=run*sin(speed),bend=stretch*sin(sec*3.1)
   const phase=sec*5.25
   const push=jump*Math.max(0,-cos(phase))
   const rise=jump*Math.max(0,cos(phase))*(racerMode?.395:.328)
   const air=rise+Math.abs(swing)*.056
   const lift=flex*(.48-.48*cos(sec*5.5))
   const bite=eat*(.5-.5*cos(sec*6))
   const breath=sin(t*3.2)
   pivot.rotation.y=yaw
   pivot.rotation.z=ride?rise*.48:0
   hips.position.y=(racerMode?1.119:.987)+air+(ride?.139:0)+.008*breath-nap*.24-push*.099
   hips.rotation.y=(ride?(racerMode?-.46:-.18):0)+.09*sin(t*2)*(1-ease)
   hips.position.x=(ride?.016: .023)*sin(t*3.2)*(1-ease)
   hips.position.z=0
   torso.rotation.x=.1*run+.19*nap+.024*breath+.07*push-.067*lift
   torso.rotation.z=.043*sin(2.9*t)+swing*.09+bend*.36
   head.rotation.z=.097*sin(t*2.7+.3)-swing*.05+bend*.06+hello*.08
   head.rotation.y=(ride?(racerMode?.692:.245):racerMode?.25:0)+.118*sin(t*1.6)+hello*.158
   head.rotation.x=nap*.28-.046+.045*cos(3.2*t)+bite*.12-.094*rise
   head.position.y=(racerMode?1.382:1.28)+.022*cos(t*3.2)
   mouth.scale.y=.74+.135*sin(4*t)+.18*Math.abs(swing)-nap*.54+.24*jump-bite*.52
   tail.rotation.y=.44*sin(t*3.4)
   tail.rotation.z=.14*sin(t*4+.3)
   halo.position.y=(has('flip')||has('cap')||has('west')||kind==='shark'?1.61:1.28)+.045*sin(t*3)
   const blink=(t%3.73)<.134
   animateFace?.({blink,nap,hello,lift,bite})
   for(const {s,ear,eye,happy,arm,leg,shoe} of limbs){
     ear.rotation.z=-s*(kind==='pup'?2.9:.62)+.082*sin(t*3.2+s)+swing*.11+s*rise*.3
     if(kind==='pup')ear.position.set(s*1.045,.111,has('phones')?-.31:0)
     else if(kind==='bunny')ear.position.set(s*.615,.83,-.06)
     happy.visible=!street&&(jump>.25||nap>.3||hello>.5||bite>.5);eye.visible=!street&&!happy.visible
     eye.scale.y=blink?.1:1
     arm.rotation.z=s*(.38+.09*breath+rise*3.36+stretch*1.1+flex*(.4+lift*.62)+(s===1?hello*(1.56+.31*sin(11*sec)):0))
     arm.rotation.x=-.19-run*(.58+s*sin(speed)*.89)-eat*1.01-flex*.5
     leg.rotation.x=s*swing*.98-nap*1.18+(ride?0:rise*s*.73)
     leg.position.y=(racerMode?-.154:-.386)+push*.098
     if(racerMode){
       const spread=.337+.03*breath
       leg.rotation.z=s*(spread-.074*swing)
       shoe.rotation.z=-leg.rotation.z
       arm.rotation.x-=.34*(1-ease)
       arm.rotation.z+=s*(.136+.16*sin(t*3.2))*(1-ease)
    }
    shoe.rotation.x=.1*s*swing;shoe.rotation.y=s*(ride?.46:.23)
   }
   for(const {w,s} of wings){
     w.rotation.z=s*(.024*breath-.32*nap-.15*push+.28*jump-1.11*rise+.16*swing*s)
     w.rotation.y=s*(.32+.094*breath+.63*nap+.18*run-.24*jump)
   }
   food.visible=eat>.01
   if(food.visible){
     const mouthPoint=hips.worldToLocal(head.localToWorld(new T.Vector3(0,racerMode?-.514:-.235,racerMode?1.544:1.127)))
     food.position.set(.085*sin(sec*6),.105,.928).lerp(mouthPoint,bite)
   }
   food.scale.setScalar(eat*(1-.64*sec/duration))
   for(const bar of weights){bar.visible=flex>.01;bar.scale.setScalar(flex)}
   kit.pose({t,blink,nap,hello,jump,bite,air})
   ground.position.y=ride?-.04:.04
   ground.scale.x=3.45-air
   shade.opacity=.87-air
   if(ink)ink.render(scene,camera);else renderer.render(scene,camera)
 }
 function dispose(){
   const geos=new Set(),mats=new Set()
   scene.traverse(m=>{if(m.isMesh){geos.add(m.geometry);mats.add(m.material)}})
   for(const g of geos)g.dispose()
   for(const m of mats){m.map?.dispose();m.dispose()}
   ink?.dispose();if(!shared)renderer.dispose()
 }
 return {pose,dispose}
}
