import {makeToy} from './toy.js'
import {drawFlat} from './flat.js'
for(const [id,title] of [['retro','Street arcade'],['toy','Pocket athletes'],['cafe','Sketch café']]){
 const s=document.createElement('section')
 s.innerHTML='<b>'+title+'</b><canvas id="'+id+'" width="480" height="480"></canvas><p>Tap or drag to turn</p><button>Run</button><button>Jump</button><button>Rest</button><button>Hat</button>'
 document.body.append(s)
 const canvas=s.querySelector('canvas')
 let start=0,mode='idle',yaw=0,last,hat=true,toy,origin
 const setup=()=>{if(id==='toy'){toy?.dispose();toy=makeToy(canvas,{gear:[...(hat?['band']:[]),'turq','sneaks'],kind:'panda'})}}
 setup()
 canvas.onpointerdown=e=>{origin=last=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(last!=null){yaw+=(e.clientX-last)*.016;last=e.clientX}}
 canvas.onpointerup=e=>{last=null;if(Math.abs(e.clientX-origin)<6){mode='jump';start=performance.now()}}
 canvas.onpointercancel=()=>last=null
 s.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{if(i===3){hat=!hat;setup()}else{mode=['run','jump','rest'][i];start=performance.now()}})
 function tick(t){
  const sec=(t-start)/1000
  if(sec>3)mode='idle'
  if(toy)toy.pose(t/1000,mode,sec,yaw)
  else drawFlat(canvas,{mode,t:t/1000,yaw,hat,pixel:id==='retro'})
  requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
}
