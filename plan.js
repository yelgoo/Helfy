const $=s=>document.querySelector(s)
const tr=(a,b)=>document.documentElement.lang==='de'?b:a
const pad=n=>String(n).padStart(2,'0')
const stamp=d=>String(d.getFullYear())+pad(d.getMonth()+1)+pad(d.getDate())+'T'+pad(d.getHours())+pad(d.getMinutes())+'00'
let items=[], previous
function parse(line){
 const [,day,time,text]=line.match(/^(?:(today|tomorrow|heute|morgen|\d{4}-\d\d-\d\d)\s+)?(?:(\d{1,2}:\d\d)\s+)?(.*)$/i)
 if(!text || /^\d{1,2}:/.test(text))throw Error()
 const d=new Date()
 if(day && day.includes('-')){
  const [y,m,n]=day.split('-').map(Number)
  d.setFullYear(y,m-1,n)
  if(y<1000 || stamp(d).slice(0,8)!==day.replaceAll('-',''))throw Error()
 }else if(/^(tomorrow|morgen)$/i.test(day))d.setDate(d.getDate()+1)
 const [hr,min]=(time||'00:00').split(':').map(Number)
 d.setHours(hr,min,0,0)
 if(d.getHours()!==hr || d.getMinutes()!==min)throw Error()
 return {date:day||time?d:null,timed:!!time,text,done:false,id:crypto.randomUUID()}
}
function save(){
 previous=items.map(x=>({...x}))
 $('#undo').disabled=false
}
function draw(){
 $('ol').replaceChildren()
 items.sort((a,b)=>(a.date?.getTime()??Infinity)-(b.date?.getTime()??Infinity))
 for(const task of items){
  const li=document.createElement('li'), label=document.createElement('label')
  const check=document.createElement('input'), name=document.createElement('span')
  check.type='checkbox'
  check.checked=task.done
  check.onchange=()=>{save();task.done=check.checked;updateSummary()}
  const when=task.date?.toLocaleString(document.documentElement.lang,{dateStyle:'medium',timeStyle:task.timed?'short':undefined})
  name.textContent=(when?when+' · ':'')+task.text
  label.append(check,name)
  const remove=document.createElement('button')
  remove.textContent='×'
  remove.setAttribute('aria-label',tr('Remove ','Entfernen ')+task.text)
  remove.onclick=()=>{save();items=items.filter(x=>x!==task);draw()}
  li.append(label,remove)
  $('ol').append(li)
 }
 updateSummary()
}
function updateSummary(){
 $('[role=status]').textContent=items.filter(x=>x.done).length+' / '+items.length+tr(' done',' erledigt')
 $('#textExport').disabled=!items.length
 $('#calendar').disabled=!items.some(x=>x.timed&&!x.done)
}
function add(input){
 try{
  const fresh=input.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map(parse)
  if(!fresh.length)throw Error()
  let changed=false
  for(const x of fresh){
   if(!items.some(y=>y.text===x.text && y.timed===x.timed && +y.date===+x.date)){
    if(!changed){save();changed=true}
    items.push(x)
   }
  }
  if(changed)draw()
  else updateSummary()
  return true
 }catch{
  $('[role=status]').textContent=tr('Check the date, time and task. Example: Tomorrow 13:15 Lunch','Datum, Uhrzeit und Aufgabe prüfen. Beispiel: Morgen 13:15 Mittagessen')
  return false
 }
}
$('#undo').onclick=()=>{items=previous;$('#undo').disabled=true;draw()}
$('#sample').onclick=()=>add(tr('Tomorrow 18:00 Yoga\nToday 16:00 Pick up parcel\nBuy rice','Morgen 18:00 Yoga\nHeute 16:00 Paket abholen\nReis kaufen'))
$('#add').onclick=()=>{if(add($('#tasks').value))$('#tasks').value=''}
$('#textExport').onclick=()=>{
 const lines=[...document.querySelectorAll('ol li')].map(li=>
  (li.querySelector('input').checked?'[x] ':'[ ] ')+li.querySelector('span').textContent)
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([lines.join('\r\n')+'\r\n'],{type:'text/plain;charset=utf-8'}))
 a.download='helfy.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function fold(line){
 let out='',length=0
 const encoder=new TextEncoder()
 for(const c of line){
  const n=encoder.encode(c).length
  if(length+n>75){out+='\r\n ';length=1}
  out+=c;length+=n
 }
 return out
}
$('#calendar').onclick=()=>{
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Helfy//Planner//EN']
 const now=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
 for(const x of items.filter(x=>x.timed&&!x.done)){
  lines.push('BEGIN:VEVENT','UID:'+x.id,'DTSTAMP:'+now,'DTSTART:'+stamp(x.date),'DURATION:PT30M',
   'SUMMARY:'+x.text.replace(/[\\,;]/g,'\\$&').replace(/[\x00-\x1f]/g,' '),'END:VEVENT')
 }
 lines.push('END:VCALENDAR','')
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([lines.map(fold).join('\r\n')],{type:'text/calendar'}))
 a.download='helfy.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
