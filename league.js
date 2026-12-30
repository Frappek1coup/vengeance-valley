const League=(()=>{
 const $=id=>document.getElementById(id), modal=$('league')
 const {t}=Words;const names=new Intl.DisplayNames([Words.code],{type:'region'})
 const flag=c=>Array.from(c,l=>String.fromCodePoint(l.charCodeAt(0)+127397)).join('')
 const country=c=>flag(c)+' '+names.of(c)
 const rank=n=>n?'#'+n:'—'
 let data,me,local=false,ticket=null,request=0,queue=Promise.resolve()
 async function api(body,filter){
  const res=await fetch('/api/league'+(filter?'?country='+filter:''),body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'})
  const json=await res.json()
  if(!res.ok)throw Error(json.error||'Classement indisponible')
  return json
 }
 function faceoff(){
  $('versus').textContent=(me?country(me.country)+' · '+me.name:'Invité')+'  ⚔  🇺🇸 Le Vautour (IA)'
 }
 function labels(level,foe,demo){
  $('meLevel').textContent=(me?flag(me.country)+' '+me.name:'Invité')+' · '+level
  $('foeLevel').textContent=demo?'Cible · IA':'🇺🇸 Le Vautour · IA · '+foe
 }
 function accept(d){
  data=d;me=d.me
  if(!$('nation').options.length){
   $('nation').add(new Option(t('pick'),''))
   for(const c of d.codes.sort((a,b)=>names.of(a).localeCompare(names.of(b),'fr'))){
    for(const id of ['nation','filterCountry'])$(id).add(new Option(country(c),c))
   }
  }
  $('filterCountry').value=d.country
  $('identity').textContent=me?flag(me.country)+' '+me.name:t('create')
  $('standings').textContent=me?.world?flag(me.country)+' '+rank(me.national)+' · 🌍 '+rank(me.world):'★ '+t('board')
  $('standings').ariaLabel=t('board')+' '+$('standings').textContent
  faceoff();render()
 }
 function render(){
  if(!data)return
  $('rankcard').textContent=me?(flag(me.country)+' '+me.name+'\n'+(me.world?names.of(me.country)+' '+rank(me.national)+'   ·   '+t('world')+' '+rank(me.world)+'\n'+me.wins+' '+t('wins')+' / '+me.played+' '+t('duels'):t('unranked'))):t('joinRank')
  $('filterCountry').hidden=!local
  $('world').setAttribute('aria-pressed',!local);$('national').setAttribute('aria-pressed',local)
  const rows=local?data.local:data.world
  const n=data.totals.reduce((sum,r)=>sum+(!local||r.country===data.country?r.total:0),0)
  $('leagueCount').textContent=(local?country(data.country):t('world'))+' · '+n+(n>100?' · Top 100':'')
  $('chart').replaceChildren()
  function row(values,mine=false){
   const el=document.createElement('div')
   if(mine)el.className='mine'
   for(const v of values){const b=document.createElement('span');b.textContent=v;el.append(b)}
   $('chart').append(el)
  }
  if(!n)$('chart').textContent=t('empty')
  else row([t('rank'),t('player'),t('wins')])
  for(const p of rows)row([rank(local?p.national:p.world),flag(p.country)+' '+p.name,p.wins],p.name===me?.name)
  $('editName').textContent=me?t('edit'):t('create')
 }
 function open(profile){
  $('leagueError').textContent=''
  $('signup').hidden=!profile;$('board').hidden=profile
  $('leagueTitle').textContent=profile?(me?t('profile'):t('title')):t('board')
  $('nickname').value=me?.name||'';$('nation').value=me?.country||''
  $('guest').textContent=me?t('cancel'):t('guest')
  $('saveName').textContent=me?t('save'):t('create')
  if(!modal.open)modal.showModal()
  modal.scrollTop=0
 }
 function error(e){$('leagueError').textContent=e.message.includes('JSON')?'Classement momentanément indisponible.':e.message}
 async function refresh(filter,initial=false){
  const seq=++request
  try{
   const d=await api(null,filter);if(seq!==request)return
   accept(d)
   if(initial&&!me&&!modal.open&&!$('home').hidden)open(true)
   if(modal.open&&!$('signup').hidden&&me&&!$('nickname').value)open(true)
  }catch(e){if(!initial)error(e)}
 }
 $('identity').onclick=()=>{open(true);refresh()}
 $('standings').onclick=()=>{local=false;open(false);render();refresh()}
 $('editName').onclick=()=>open(true)
 $('closeLeague').onclick=$('guest').onclick=()=>modal.close()
 $('world').onclick=()=>{local=false;render();refresh()}
 $('national').onclick=()=>{local=true;render();refresh(data?.country)}
 $('filterCountry').onchange=e=>refresh(e.target.value)
 $('signup').onsubmit=async e=>{
  e.preventDefault();$('saveName').disabled=true;++request
  try{accept(await api({action:'save',name:$('nickname').value,country:$('nation').value}));modal.close()}
  catch(e){error(e)}finally{$('saveName').disabled=false}
 }
 function start(){
  ticket=me?queue.then(()=>api({action:'start'})).then(d=>d.ticket).catch(()=>null):null
 }
 function finish(won,falseStart,match,accuracy){
  const out=$('resultRank'),session=ticket;ticket=null
  out.textContent=''
  if(falseStart||!session)return
  out.textContent='Classement en cours…'
  queue=session.then(t=>{
   if(!t)throw Error()
   return api({action:'finish',won,ticket:t,match,accuracy})
  }).then(d=>{
   ++request;accept(d);Social.refresh()
   out.textContent=country(me.country)+' '+rank(me.national)+' · '+t('world')+' '+rank(me.world)
  }).catch(()=>{out.textContent='Score non synchronisé.'})
 }
 refresh(null,true)
 return {start,finish,faceoff,labels}
})()
