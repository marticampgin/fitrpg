export const categories=['Calisthenics','Strength','Cardio','Mobility','Other']
export const catalog=[
['Push-ups',0,'Chest','Arms','push ups?|press ups?'],
['Pull-ups',0,'Back','Arms','pull ups?|chin ups?'],
['Dips',0,'Arms','Chest','dips?'],
['Squats',0,'Legs','Glutes','(?:air |bodyweight )?squats?'],
['Lunges',0,'Glutes','Legs','lunges?'],
['Sit-ups',0,'Core','Legs','sit ups?|crunches?'],
['Plank',0,'Core','Shoulders','planks?','time'],
['Bench press',1,'Chest','Arms','bench press(?:es)?|bench','weight','Barbell'],
['Deadlift',1,'Glutes','Back','deadlifts?','weight','Barbell'],
['Back squat',1,'Legs','Glutes','back squats?|barbell squats?','weight','Barbell'],
['Shoulder press',1,'Shoulders','Arms','(?:shoulder|overhead) press(?:es)?','weight','Dumbbells'],
['Biceps curl',1,'Arms','Shoulders','(?:biceps? )?curls?','weight','Dumbbells'],
['Dumbbell row',1,'Back','Arms','dumbbell rows?','weight','Dumbbells'],
['Run',2,'Legs','Glutes','runs?|running|ran|jog(?:ging)?','distance'],
['Walk',2,'Legs','Glutes','walks?|walking|walked|hike|hiking','distance'],
['Cycling',2,'Legs','Glutes','bike ride|cycling|cycled|biking|rode','distance','Bike'],
['Swim',2,'Back','Shoulders','swim(?:ming)?|swam','distance','Pool'],
['Jumping jacks',2,'Legs','Shoulders','jumping jacks?','time'],
['Yoga',3,'Core','Back','yoga','time'],
['Hip stretch',3,'Glutes','Legs','hip stretch(?:es)?','time'],
['Stretching',3,'Legs','Back','stretch(?:ing|es)?','time'],
['Shoulder circles',3,'Shoulders','Back','shoulder circles?','time'],
['Cat-cow',3,'Back','Core','cat cow','time']
].map(([name,c,primary,secondary,pattern,type='reps',equipment])=>({name,category:categories[c],primary,secondary,pattern,type,equipment}))
export const groups=[...new Set(catalog.map(e=>e.primary))]
export const exercise=(name)=>catalog.find(e=>e.name===name)
export function entry(name,level=1){
 const e=exercise(name),times=e.type==='time'||e.type==='distance'
 return {name,type:e.type,category:e.category,primary:e.primary,secondary:e.secondary,
 reps:times?[]:Array(level).fill(4*level),kg:0,km:0,minutes:times?(name==='Plank'?.5:level*3):0}
}
export const templates=[['Full Body','Squats','Push-ups','Plank'],['Upper Body','Push-ups','Pull-ups','Dips'],['Lower Body','Squats','Lunges','Hip stretch']].map(([name,...list])=>({name,items:list.map(x=>entry(x,2))}))
export function roulette(category,gear,level,rest=[]){
 let pool=catalog.filter(e=>(!category||category===e.category)&&(!e.equipment||gear.includes(e.equipment))&&!rest.includes(e.primary)&&!rest.includes(e.secondary))
 let list=[]
 while(pool.length && list.length<4){
 let last=list.at(-1),options=pool.filter(x=>!last||![last.primary,last.secondary].includes(x.primary)&&last.primary!==x.secondary)
 if(!options.length)options=pool.filter(x=>x.primary!==last?.primary)
 if(!options.length) break
 let pick=options[Math.floor(Math.random()*options.length)]
 list.push(entry(pick.name,level))
 pool=pool.filter(e=>e!==pick)
 }
 return list
}
export function parseWorkout(raw){
 let text=raw.toLowerCase().replace(/[-‐‑–]/g,' ').replace(/\b(a|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty)\b/g,w=>String(('a one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty'.split(' ').indexOf(w)||1)>20?({thirty:30,forty:40,fifty:50,sixty:60})[w]:('a one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty'.split(' ').indexOf(w)||1))).replace(/\s+/g,' ')
 const regex=new RegExp('\\b(?:'+[...catalog].reverse().map(e=>e.pattern).join('|')+')\\b','g')
 const matches=[...text.matchAll(regex)]
 let start=0,items=[]
 for(let [i,m] of matches.entries()){
 let next=matches[i+1]?.index??text.length
 let gap=text.slice(m.index+m[0].length,next)
 let split=matches[i+1]?gap.search(/(?:[.;] |followed by|then |(?:, |and |\s)(?=\d+\s*(?:sets?|\s*x|\s*km|\s*kilomet|\s*minutes?)))/):-1
 let end=split<0?next:m.index+m[0].length+split
 if(matches[i+1]&&split<0&&/^\s*(,|and)?\s*\d+\s*$/.test(gap))end=m.index+m[0].length
 let s=text.slice(start,end);start=end
 let e=catalog.find(x=>new RegExp('^(?:'+x.pattern+')$').test(m[0])),a=entry(e.name)
 let amount=unit=>Number(s.match(new RegExp('(\\d+(?:\\.\\d+)?)\\s*(?:'+unit+')\\b'))?.[1]||0)
 a.minutes=+(amount('min(?:ute)?s?')+amount('h(?:ou)?rs?|hours?')*60+amount('sec(?:ond)?s?')/60).toFixed(2)
 a.km=+(amount('k|kms?|kilomet(?:er|re)s?')+amount('mi|miles?')*1.609344+amount('m|meters?')/1000).toFixed(3)
 a.kg=+(amount('kg|kilograms?')+amount('lbs?|pounds?')*.453592).toFixed(2)
 if(a.reps.length){
 const sets=Math.min(60,Number(s.match(/(\d+)\s*(?:sets?|[x×])/)?.[1]||1))
 let nums=s.replace(/\d+(?:\.\d+)?\s*(?:sets?|[x×]|kg|lbs?|pounds?|kilograms?|min(?:ute)?s?)/g,' ').match(/\d+/g)?.map(Number)||[]
 if(nums[0]===1&&nums.length>1&&s.includes('1 '+m[0]))nums.shift()
 a.reps=nums.length>1?nums:Array(sets).fill(nums[0]||0)
 }
 items.push(a)
 }
 return items
}
export const inventory=[
 ['crimson','Ember mantle','cape',60,350],['violet','Duskweave','cape',120,269],
 ['sun','Sunforged plate','armor',180,40],['steel','Glacier plate','armor',0,208],
 ['fox','Bramble fox','pet',150],['owl','Snow owl','pet',220],['wisp','Vale wisp','pet',0],
 ['crown','Crown of the Vale','head',0]
].map(([id,name,slot,price,hue])=>({id,name,slot,price,hue}))
export const item=id=>inventory.find(i=>i.id===id)
export function day(zone='UTC',date=new Date()){
 return new Intl.DateTimeFormat('sv-SE',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}).format(date)
}
export function shift(date,n){return new Date(Date.parse(date)+n*86400000).toISOString().slice(0,10)}
export function monday(date){return shift(date,-((new Date(date).getUTCDay()+6)%7))}
export const distinct=list=>[...new Set(list)]
export const countDays=workouts=>distinct(workouts.map(w=>w.date)).length
export function clanStats(workouts,today){
 let weeks={}
 for(let w of workouts){
 let key=monday(w.date)
 weeks[key]??=new Set()
 weeks[key].add(w.owner+':'+w.date)
 }
 return {weeks:Object.fromEntries(Object.entries(weeks).map(([k,v])=>[k,v.size])),wins:Object.values(weeks).filter(x=>x.size>=10).length,total:Object.values(weeks).reduce((s,w)=>s+w.size,0),current:weeks[monday(today)]?.size||0}
}
export function progression(user,clans={}){
 const byDay=new Map(),weekly={},xpByDay={},attributes=[0,0,0]
 for(let w of user.workouts){
 if(!byDay.has(w.date))byDay.set(w.date,new Set())
 for(let a of w.items)byDay.get(w.date).add(a.category==='Cardio'?1:a.category==='Mobility'?2:0)
 }
 let xp=0,coins=0,level=1,target=140,days=0,flames=0,wins=0
 const claimed=new Set()
 for(let date of [...byDay.keys()].sort()){
 days++
 const week=monday(date)
 weekly[week]=(weekly[week]||0)+1
 const flame=weekly[week]===4
 const boss=!claimed.has(week)&&user.workouts.some(w=>w.date===date&&w.clan&&clans[w.clan]?.weeks[week]>=10)
 if(boss){claimed.add(week);wins++}
 if(flame)flames++
 xpByDay[date]=140+(flame?100:0)+(boss?100:0)+(days===5?200:0)
 coins+=20+(flame?30:0)+(boss?50:0)+(days===5?60:0)
 xp+=xpByDay[date]
 for(let attr of byDay.get(date))attributes[attr]++
 while(xp>=target){xp-=target;level++;target=Math.min(1000,level*140)}
 }
 let earned=[...(days?['steel']:[]),...(days>=5?['wisp']:[]),...(wins?['crown']:[])]
 let titles=['Wanderer',...(days?['Trailblazer']:[]),...(days>=5?['Riftwalker']:[]),...(wins?['Stonebreaker']:[]),...(flames?['Flamekeeper']:[])]
 let spent=user.purchased.reduce((n,id)=>n+item(id).price,0)
 const focus=['Vanguard','Pathfinder','Winddancer'][attributes.indexOf(Math.max(...attributes))]
 return {level,xp,target,coins:Math.max(0,coins-spent),earned,owned:[...earned,...user.purchased],titles,focus:days?focus:'Wanderer',days,xpByDay,attributes,flames,wins,totalXP:Object.values(xpByDay).reduce((n,x)=>n+x,0)}
}
export const duration=items=>Math.ceil(items.reduce((n,a)=>n+a.minutes,0))
export const minutes=n=>n>=60?Math.floor(n/60)+'h'+(n%60?' '+n%60+'m':''):n+'m'
export function detail(a){return [a.reps.length?a.reps.join(', ')+' reps':'',a.kg?a.kg+' kg':'',a.km?a.km+' km':'',a.minutes?a.minutes+' min':''].filter(Boolean).join(' · ')}

