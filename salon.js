;(()=>{
const $=id=>document.getElementById(id),{t}=Words,dialog=$('talk')
const phrases=['gg','thanks','aim','again']
let room=null,epoch=0,busy=false,ai=true
for(const [id,key] of Object.entries({talkTitle:'chat',bot:'ai',invite:'private',instructions:'info',createRoom:'room',joinBtn:'join',sendText:'send',exitTalk:'leave',copyKey:'copy'}))$(id).textContent=t(key)
for(const [id,key] of [['roomCode','code'],['draft','message']])$(id).ariaLabel=$(id).placeholder=t(key)
function line(name,msg,mine){
 const row=document.createElement('div'),label=document.createElement('b'),body=document.createElement('span')
 row.className=mine?'sent':'received'
 label.textContent=name;body.dir='auto';body.textContent=msg;row.append(label,body)
 $('history').append(row);$('history').scrollTop=$('history').scrollHeight
}
function show(isBot){
 ai=isBot;$('contactActions').hidden=!isBot;
 if(ai)Social.contact(null);room=null;epoch++;busy=false
 $('channels').hidden=false;$('intro').hidden=ai;$('room').hidden=!ai
 $('bot').setAttribute('aria-pressed',ai);$('invite').setAttribute('aria-pressed',!ai)
 $('history').replaceChildren();$('talkError').textContent='';$('draft').value='';$('roomCode').value=''
 $('secret').hidden=$('compose').hidden=ai;$('partner').textContent=t('practice')
 if(ai)line(t('ai'),t('gg'),false)
}
function request(action,extra={}){
 return fetch('/api/salon',{method:'POST',headers:{'Content-Type':'application/json'},keepalive:action==='leave',body:JSON.stringify({action,code:room?.code,...extra})}).then(async res=>{
  const data=await res.json();if(!res.ok)throw Error(data.error||'error');return data
 })
}
async function run(action,extra){
 if(busy||ai)return
 const token=epoch;busy=true
 try{
  const d=await request(action,extra)
  if(token!==epoch){if(action==='create'||action==='join')request('leave',{code:d.code}).catch(()=>{});return}
  if(action!=='read')$('talkError').textContent=''
  if(action==='send'&&$('draft').value===extra?.text)$('draft').value=''
  $('channels').hidden=$('intro').hidden=true;$('room').hidden=false
  $('secret').hidden=!!d.names[1];$('key').textContent=d.code
  $('partner').textContent=d.names[1]?d.names.join(' · '):t('waiting')
  for(const m of d.messages.slice(room?.messages.length||0))line(d.names[m.side],m.text??t(phrases[m.quick]),m.side===d.side)
  if(d.names[1]&&!room?.names[1])Social.contact(d);room=d
 }catch(e){
  if(token!==epoch)return
  if(e.message==='closed')show(false)
  $('talkError').textContent=t(['closed','limit','eligible'].includes(e.message)?e.message:'error')
 }finally{if(token===epoch)busy=false}
}
for(const [i,key] of phrases.entries()){
 const b=document.createElement('button');b.textContent=t(key)
 b.onclick=()=>{
  if(!ai){run('send',{quick:i});return}
  if(i===3){Social.rematch();return}
  const current=epoch
  line(t('you'),t(key),true)
  setTimeout(()=>{if(epoch===current)line(t('ai'),t(['thanks','gg','thanks','yes'][i]),false)},450)
 }
 $('quick').append(b)
}
$('openTalk').onclick=()=>{show(true);dialog.showModal()}
$('bot').onclick=()=>show(true);$('invite').onclick=()=>show(false)
$('createRoom').onclick=()=>run('create')
$('joinRoom').onsubmit=e=>{e.preventDefault();run('join',{code:$('roomCode').value.trim().toUpperCase()})}
$('compose').onsubmit=e=>{e.preventDefault();if($('draft').value.trim())run('send',{text:$('draft').value})}
$('copyKey').onclick=async()=>{try{await navigator.clipboard.writeText(room.code);$('copyKey').textContent=t('copied');setTimeout(()=>$('copyKey').textContent=t('copy'),1500)}catch{$('talkError').textContent=t('code')+' '+room.code}}
$('exitTalk').onclick=()=>dialog.close()
function leave(){if(room)request('leave').catch(()=>{});epoch++;room=null;$('history').replaceChildren();$('draft').value=''}
dialog.onclose=leave;window.addEventListener('pagehide',leave)
setInterval(()=>{if(room&&dialog.open&&!document.hidden)run('read')},2300)
})()
