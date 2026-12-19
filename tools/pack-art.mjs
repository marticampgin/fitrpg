// Build an aligned 4×4 atlas and dyeable layers from the original Imagegen sheets.
// Pass the knight, ranger, icons and landscape PNG files as positional arguments.
import sharp from 'sharp'
const [, , knight, ranger, icons, scenery]=process.argv
const out='client/public/art/'
const save=(pic,name)=>pic.webp({quality:96,alphaQuality:100}).toFile(out+name+'.webp')
await save(sharp(scenery),'glade')
const labels='tent dumbbell scroll shield shop bell bag crystal history pencil journal heart arrow plus close star'.split(' ')
const {width,height}=await sharp(icons).metadata()
for(let i=0;i<16;i++){
 const w=Math.floor(width/4),h=Math.floor(height/4)
 await save(sharp(await sharp(icons).extract({left:i%4*w,top:Math.floor(i/4)*h,width:w,height:h}).png().toBuffer()).trim({threshold:8}).resize(124,124,{fit:'contain',background:'#0000'}),labels[i])
}
for(const [file,name] of [[knight,'hero'],[ranger,'scout']]){
 const elf=name==='scout'
 const {data,info}=await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject:true})
 const n=320,side=n*4
 const layers=Object.fromEntries(['base','hair','face','armor','cape'].map(k=>[k,Buffer.alloc(side*side*4)]))
 // Waist anchors and vertical baselines in source pixels, including raised jump frame.
 const pivot=elf?[155,459,755,1071,157,459,767,1087,156,470,781,1095,151,455,768,1077]:[154,458,768,1071,154,459,773,1084,156,466,781,1097,148,459,780,1091]
 const feet=elf?[296,609,923,1238]:[294,607,922,1237]
 for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){
 const src=(y*info.width+x)*4
 if(data[src+3]<148)continue
 let row=y<309?0:y<622?1:y<931?2:3,col=Math.floor(x/313.5),i=row*4+col
 const dx=x-pivot[i]+150,dy=y-feet[row]+302
 if(dx<0||dx>=320||dy<0||dy>=320)continue
 const dst=((row*n+dy)*side+col*n+dx)*4
 const [r,g,b]=data.subarray(src,src+3)
 function pixel(layer){data.copy(layers[layer],dst,src,src+4);layers[layer][dst+3]=255}
 pixel('base')
 const top=i>=12?[76,77,39,49][i-12]:10
 const headX=i===12?130:i===13?132:149
 const head=dy-top<61&&Math.abs(dx-headX)<39
 const cloth=elf?g>r*1.04&&g>b*1.06:g>r*1.17&&b>r*1.14
 if(cloth)pixel('cape')
 else if(head && ![3,4].includes(i)&&r>g*1.09&&r>106&&g>b*1.15&&dy>top+24&&dy<top+59&&Math.abs(dx-headX)<23)pixel('face')
 else if(head||(elf&&dy-top<99&&dx>headX&&dx<254&&g>b*.85&&r<g*1.45))pixel('hair')
 else if(dy-top>55&&dy-top<143&&dx>77&&dx<214&&(elf||b>r*.64))pixel('armor')
 }
 for(const [key,rgba] of Object.entries(layers))await save(sharp(rgba,{raw:{width:side,height:side,channels:4}}),name+'-'+key)
}
