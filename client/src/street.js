import * as T from 'three'
const ink='#24132f',cream='#fff0c7',acid='#c2ff42',rose='#ff458d',pine='#078d61'
const pi=Math.PI
export function streetKit({ball,line,shape,group,hoop,head,torso,gear,root,kind}){
 function shell(parent,rows,color){
   const points=rows.map(([y,w,d,z=0])=>Array.from({length:10},(_,i)=>{
    const a=pi*(2*i+1)/10
    return [w*Math.sin(a),y,z+d*Math.cos(a)]
   }))
   const coords=[]
   for(let j=1;j<points.length;j++)for(let i=0;i<10;i++){
    const a=points[j-1][i],b=points[j-1][(i+1)%10],c=points[j][(i+1)%10],d=points[j][i]
    coords.push(...a,...b,...c,...c,...d,...a)
   }
   for(const [row,dir] of [[points[0],-1],[points.at(-1),1]]){
    const center=[0,row[0][1],(row[0][2]+row[5][2])*.5]
    for(let i=0;i<10;i++)coords.push(...center,...row[i],...row[(i+dir+10)%10])
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
   geo.computeVertexNormals()
   return shape(parent,geo,0,0,0,1,1,1,color)
 }
 const has=id=>gear.includes(id)
 const bones=kind==='bones',frog=kind==='frog',shark=kind==='shark'
 const eyes=[]
 const jaw=group(head,0,-.478,.716)
 if(bones){
   // A cheekbone shelf and a separate jaw keep the grin legible in profile.
   for(const s of [-1,1]){
     ball(head,s*.77,-.32,.37,.354,.259,.367,'#e1a3ff')
     const socket=group(head,s*.49,-.007,.856)
     socket.rotation.y=s*.37
     socket.rotation.z=s*.19
     ball(socket,0,.03,0,.345,.347,.091,'#a962c6')
     const eye=group(socket)
     ball(eye,0,0,.018,.349,.34,.106,ink)
     const star=group(eye,-.042,.059,.127)
     star.rotation.z=-s*.19
     ball(star,0,0,0,.055,.147,.024,cream)
     ball(star,0,0,0,.132,.049,.024,cream)
     ball(eye,.102,-.108,.118,.043,.043,.025,'#c083ff')
     const wink=group(socket)
     line(wink,[[-.215,-.036,.075],[0,.057,.089],[.207,-.036,.075]],.047,ink)
     eyes.push({eye,wink})
     ball(head,s*.055,-.255,.937,.061,.099,.042,ink).rotation.z=s*.52
   }
   line(head,[[-.57,.61,.596],[-.45,.49,.729],[-.54,.48,.702],[-.46,.382,.784]],.022,'#744495')
   ball(jaw,0,-.034,-.164,.764,.361,.371,'#cd85fa')
   ball(jaw,0,.005,.016,.646,.27,.198,ink)
   for(let i=-2;i<=2;i++){
    const tooth=group(jaw,i*.222,.003+i*i*.021,.196-i*i*.015)
    tooth.rotation.y=i*.139
    ball(tooth,0,.011,0,.114,.146-i*i*.005,.052,cream)
   }
 }else if(frog){
   for(const s of [-1,1]){
     const brow=group(head,s*.644,.553,.455)
     ball(brow,0,0,0,.474,.498,.462,'#80da4a')
     ball(brow,0,0,.258,.38,.406,.241,'#fffada')
     const eye=group(brow,0,0,.45)
     ball(eye,0,0,0,.205,.264,.098,ink)
     ball(eye,-.049,.082,.09,.062,.062,.019,cream)
     const wink=group(brow,0,0,.49)
     line(wink,[[-.152,0,0],[0,.084,.013],[.152,0,0]],.04,ink)
     eyes.push({eye,wink})
     ball(head,s*.114,.007,.94,.037,.056,.03,ink)
     line(head,[[0,-.25,.931],[s*.38,-.218,.893],[s*.652,-.059,.827]],.033,ink)
   }
 }else if(shark){
   const fin=group(head,0,.57,-.27)
   for(let i=0;i<11;i++) ball(fin,0,i*.076,-i*.05,.166-.013*i,.25-.02*i,.496-i*.042,'#4297dc')
   for(const s of [-1,1]){
     const eye=group(head,s*.647,.041,.812)
     eye.rotation.y=s*.36
     ball(eye,0,0,0,.123,.155,.095,ink)
     ball(eye,-.029,.05,.083,.045,.045,.023,cream)
     line(eye,[[-s*.112,.166,.019],[s*.12,.224,.014]],.033,ink)
     const wink=group(head,s*.646,.04,.822)
     line(wink,[[-.105,0,0],[0,.059,.042],[.1,0,0]],.035,ink)
     eyes.push({eye,wink})
     ball(head,s*.155,.018,.938,.045,.024,.021,ink)
     for(let i=0;i<3;i++) ball(head,s*(1.181+i*.019),-.157,.277-i*.129,.038,.129,.034,'#2464a7')
   }
   ball(jaw,0,.174,.144,.49,.243,.094,ink)
   for(let i=-3;i<=3;i++){
    shape(jaw,new T.ConeGeometry(.076,.128,5),.12*i,.3,.22-i*i*.002,1,1,1,cream).rotation.z=pi
   }
   ball(jaw,0,.043,.215,.222,.064,.022,rose)
 }
 if(has('lime')){
   shell(torso,[[-.18,.622,.562],[.056,.739,.668],[.546,.776,.615],[.778,.53,.462],[.817,.258,.28]],'#046245')
   shell(torso,[[-.209,.64,.591],[-.074,.678,.615]],'#10302e')
   shell(torso,[[-.169,.665,.617],[-.134,.677,.625]],cream)
   shell(torso,[[.601,.512,.438],[.806,.571,.493],[.914,.427,.384]],'#112632')
   shell(torso,[[.781,.579,.501],[.833,.531,.474]],cream)
   for(let s of [-1,1]){
    line(torso,[[s*.21,.65,.023],[s*.668,.484,-.062],[s*.492,.25,-.425],[0,.185,-.516]],.181,'#024732')
    line(torso,[[s*.307,-.065,.57],[s*.514,.124,.508]],.031,cream)
    line(torso,[[s*.386,.655,.467],[s*.222,.478,.616],[s*.071,.41,.636],[s*.073,-.121,.612]],.048,cream)
   }
   for(let i=0;i<4;i++)ball(torso,0,i*.135-.038,.631,.035,.034,.033,'#feba44')
 }
 if(has('flip')&&kind!=='raccoon'){
  const hat=group(head,0,frog?.96:.547,frog?-.242:-.045)
  hat.rotation.y=frog?-1.57:-.87;hat.rotation.z=-.131
  ball(hat,0,.172,0,1.077,.629,.971,pine)
  ball(hat,0,.118,0,1.084,.492,.979,'#09af68')
  const band=hoop(hat,0,.006,0,1.046,.083,ink);band.scale.y=.925
  const trim=hoop(hat,0,.06,0,1.046,.075,acid);trim.scale.y=.925
  const peak=group(hat,0,.029,1.035)
  peak.rotation.x=-.142
  ball(peak,0,-.028,0,1.07,.077,.79,ink)
  ball(peak,0,.022,0,1.076,.077,.791,acid)
  ball(hat,0,.8,0,.128,.077,.119,ink)
  for(let i=0;i<2;i++){
    const mark=group(hat,.57+i*.159,.364,.79-i*.111)
    mark.rotation.y=.72;mark.rotation.z=-.31
    ball(mark,0,0,0,.064,.181,.052,cream)
  }
 }
 const deck=group(root,0,.062,.026)
 if(has('deck')){
   const board=group(deck)
   board.rotation.y=-.23
   for(const [color,y] of [[ink,.004],[rose,-.052],[acid,-.083]]){
     const geo=new T.SphereGeometry(1,48,20)
     const pos=geo.attributes.position
     for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)+Math.pow(pos.getX(i),8)*3.2)
     geo.computeVertexNormals()
     shape(board,geo,0,y,0,1.798,.068,.59,color)
   }
   for(const x of [-1.104,1.104]){
    ball(board,x,-.169,0,.078,.084,.49,ink)
    for(const s of [-1,1]){
     const hub=group(board,x,-.194,s*.372)
     for(const [r,z,c]of [[.17,0,ink],[.137,.052,cream],[.072,.081,ink],[.036,.094,rose]]){
      const o=shape(hub,new T.CylinderGeometry(r,r,.187,18),0,0,s*z,1,1,1,c)
      o.rotation.x=pi/2
     }
    }
   }
 }
 function dress(arm,shoe,s){
  if(has('lime')){
    shell(arm,[[-.484,.208,.218],[-.359,.273,.268],[-.269,.262,.245],[-.183,.289,.292],[.081,.268,.268],[.174,.129,.19]],'#05694f')
    shell(arm,[[-.524,.176,.181],[-.445,.228,.234]],ink)
    shell(arm,[[-.485,.208,.215],[-.455,.23,.232]],cream)
    for(let i=0;i<2;i++)line(arm,[[s*.186,.11,.154-i*.128],[s*.267,.024,.126-i*.123],[s*.281,-.19,.137-i*.121],[s*.249,-.334,.11-i*.123],[s*.197,-.42,.093-i*.112]],.038,cream)
  }
  if(bones)for(let i=-1;i<=1;i++)ball(arm,i*.102,-.641,.133,.058,.099,.062,cream)
  if(has('skate')){
    const berry='#d80d59'
    shell(shoe,[[-.249,.376,.586,.133],[-.195,.402,.62,.126]],ink)
    shell(shoe,[[-.205,.412,.632,.124],[-.079,.414,.633,.124],[-.058,.391,.61,.124]],cream)
    shell(shoe,[[-.059,.384,.592,.118],[.084,.358,.566,.124],[.169,.307,.451,.05],[.343,.292,.348,-.036]],berry)
    shell(shoe,[[.232,.302,.366,-.033],[.286,.314,.363,-.033]],cream)
    shell(shoe,[[.281,.331,.369,-.033],[.372,.33,.365,-.033]],berry)
    for(let i=0;i<4;i++)line(shoe,[[-.181,.291-i*.053,.327+i*.085],[0,.31-i*.052,.342+i*.084],[.181,.291-i*.053,.327+i*.085]],.03,cream)
    line(shoe,[[s*.311,.132,-.164],[s*.358,.027,.093],[s*.308,.106,.284]],.049,cream)
  }
 }
 function pose({t,blink,nap,hello,jump,bite,air}){
   const squint=blink||nap>.3||jump>.35||hello>.6||bite>.45
   for(const {eye,wink} of eyes){eye.visible=!squint;wink.visible=squint}
   jaw.position.y=-.478-.021*Math.sin(t*3.2)+bite*.064
   deck.position.y=.092+air
   deck.rotation.y=0
   deck.rotation.z=0
 }
 return {pose,dress}
}
