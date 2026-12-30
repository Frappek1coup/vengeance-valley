const Social=(()=>{
 const $=id=>document.getElementById(id),{t}=Words,dialog=$('social'),safe=$('safety')
 let active=null,prior=null,seq=0
 const openers=document.querySelectorAll('.friendsOpen')
 for(const d of [dialog,safe])d.dir=Words.code==='ar'?'rtl':'ltr'
 for(const [id,key] of Object.entries({socialTitle:'friends',addFriend:'add',challengeRules:'challengeRules',reloadSocial:'refresh',cancelSafe:'cancel'}))$(id).textContent=t(key)
 $('closeSocial').ariaLabel=t('close')
 $('friendName').ariaLabel=$('friendName').placeholder=t('name')
 for(const key of ['abuse','spam','cheat','other'])$('reason').add(new Option(t(key),key))
 function button(parent,key,fn){
  const b=document.createElement('button');b.type='button';b.textContent=t(key);b.dataset.kind=key;b.onclick=fn;parent.append(b)
 }
 function note(el,value,tag='p'){
  const n=document.createElement(tag);n.textContent=value;el.append(n)
 }
 function reset(){
  if(active){$('difficulty').disabled=false;$('difficulty').value=prior;active=null}
 }
 function play(row){
  dialog.close()
  if(!$('result').hidden&&!$('duel').hidden)$('finish').click()
  $('start').click()
  if($('setup').hidden)return
  prior=$('difficulty').value;active=row.ref
  $('difficulty').value='1';$('difficulty').disabled=true;$('difficulty').onchange()
  $('versus').textContent=t('challenge')+' · '+row.name+' · '+t('ai')+' 1'
 }
 function render(rows){
  const list=$('people');list.replaceChildren()
  let count=0
  for(const r of rows){
   const el=document.createElement('article');list.append(el)
   const ctrl=document.createElement('div')
   const act=(label,action)=>button(ctrl,label,()=>send(action,{ref:r.ref}))
   const flag=Array.from(r.country,l=>String.fromCodePoint(l.charCodeAt(0)+127397)).join('')
   note(el,flag+' '+r.name,'strong')
   if(r.blocked){
    note(el,t('blocked'));act('unblock','unblock')
   }else{
    if(r.friend==='yes'){note(el,t('friend'));act('remove','remove')}
    else if(r.friend===r.side){note(el,t('sent'));act('cancel','remove')}
    else if(r.friend){count++;note(el,t('incoming'));act('accept','accept');act('decline','remove')}
    const mine=r['score'+r.side],other=r[r.side==='A'?'scoreB':'scoreA']
    if(r.challenge==='play'){
     const score=n=>n===null?'…':t(n>100?'won':'lost')+' '+(n%101)+' %'
     if(mine===null){
      count++;note(el,t('readyMatch'));button(ctrl,'playNow',()=>play(r))
     }else if(other===null)note(el,t('pending'))
     else note(el,t(mine===other?'tie':mine>other?'won':'lost'),'strong')
     note(el,t('you')+' · '+score(mine)+' / '+r.name+' · '+score(other))
     if(mine!==null&&other!==null&&r.friend==='yes')act('challenge','challenge')
     act('close','dismiss')
    }else if(r.challenge===r.side){note(el,t('inviteSent'));act('cancel','dismiss')}
    else if(r.challenge){count++;note(el,t('invited'));act('accept','agree');act('decline','dismiss')}
    else if(r.friend==='yes')act('challenge','challenge')
    button(ctrl,'block',()=>confirmAction('block',r.name,{ref:r.ref}))
   }
   el.append(ctrl)
  }
  if(!rows.length)note(list,t('noFriends'))
  for(const b of openers)b.textContent=t('friends')+(count?' ('+count+')':'')
 }
 async function send(action,extra={},inChat=false){
  const current=++seq,output=$(inChat?'talkError':'socialStatus')
  if(action!=='list'||dialog.open)output.textContent=''
  try{
   const res=await fetch('/api/social',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...extra})})
   const data=await res.json()
   if(!res.ok)throw Error(data.error||'error')
   if(current===seq)render(data.rows)
   if(action==='block'&&inChat)$('talk').close()
   if(action==='add'){$('friendName').value='';output.textContent=t('sent')}
   if(action==='report')output.textContent=t('reported')
   if(action==='challenge')output.textContent=t('inviteSent')
  }catch(e){if(current===seq)output.textContent=t(['needProfile','unavailable'].includes(e.message)?e.message:'error')}
 }
 function confirmAction(key,name,extra){
  $('safeTitle').textContent=t(key)+' · '+name
  $('safeInfo').textContent=t(key+'Info')
  $('confirmSafe').textContent=t(key);$('reason').hidden=key!=='report';$('reason').selectedIndex=0
  $('confirmSafe').onclick=()=>{safe.close();send(key,{...extra,reason:$('reason').value},!!extra.code)}
  safe.showModal()
 }
 const refresh=()=>send('list')
 for(const b of openers){
  b.textContent=t('friends')
  b.onclick=()=>{dialog.showModal();refresh()}
 }
 $('closeSocial').onclick=()=>dialog.close();$('cancelSafe').onclick=()=>safe.close()
 $('reloadSocial').onclick=refresh
 $('findFriend').onsubmit=e=>{e.preventDefault();send('add',{alias:$('friendName').value})}
 function rematch(){$('talk').close();$('again').click()}
 function contact(d){
  const box=$('contactActions');box.hidden=false;box.replaceChildren()
  if(!d){button(box,'challenge',rematch);return}
  const name=d.names[1-d.side],params={code:d.code}
  button(box,'ask',()=>send('add',params,true))
  button(box,'challenge',()=>send('challenge',params,true))
  for(const key of ['report','block'])button(box,key,()=>confirmAction(key,name,params))
 }
 setInterval(()=>{if(!document.hidden&&!dialog.open&&!$('home').hidden)refresh()},30000)
 refresh()
 return {match:()=>active,reset,contact,rematch,refresh}
})()
