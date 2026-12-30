(()=>{
"use strict";
const {t}=Words;const $=id=>document.getElementById(id);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
let coins=0;try{coins=+localStorage.getItem('dg-coins')||0}catch{}
let sound=true,mode='touch',phase='home',hp=100,enemyHp=100,ammo=5,hits=0,shots=0,signalAt=0,liftAt=0,firstShot=0,aim={x:50,y:48},targetPos={x:50,y:48},canShoot=true,sensor=null,reference=null,sensorBound=false,sampleAt=0,ctx=null,noticeTimer,footTime=0,raf=0,run=0,downSince=0,raisedSince=0,calibrationTimer=0,phaseAction=null,cueSeq=0,flashSeq=0,gongAt=0,impactSeq=0;
const timers=new Set();
let motionSource='',orientationLast=0,diagRef=null,motionYaw=0,motionPrev=0,motionLatest=null,sensorWatch=null,sensorKind='',lastLiveSensor=0;
let xp=0,rivalLevel=1;
try{xp=clamp(Math.floor(Number(localStorage.getItem('dg-xp'))||0),0,1900)}catch{}
const level=()=>1+Math.floor(xp/100);
const rank=()=> t('level')+' '+level()+' · '+(level()===20?t('max'):xp%100+' / 100 XP');
const speed=n=>.52+(n-1)*.075;
function showRank(){
 $('rankHome').textContent=$('rankText').textContent=rank();
 $('xp').value=level()===20?100:xp%100;
 $('difficulty').options[0].textContent='Mon niveau ('+level()+')'
}
showRank();
const guns=[
 {name:'Le Pionnier',kind:'Revolver',lv:1,cost:0,n:5,power:1,delay:360},
 {name:'Le Colibri',kind:'Petit revolver',lv:3,cost:80,n:6,power:1.05,delay:220},
 {name:'Le Grizzly',kind:'Fusil à pompe',lv:5,cost:160,n:3,power:1.55,delay:760,spread:1},
 {name:'Le Guetteur',kind:'Carabine',lv:7,cost:240,n:1,power:1.25,delay:320,zoom:2,bonus:2.6},
 {name:'Le Tonnerre',kind:'Fusil à pompe',lv:11,cost:400,n:4,power:1.8,delay:690,spread:1},
 {name:'L’Aigle royal',kind:'Carabine',lv:15,cost:560,n:1,power:1.5,delay:320,zoom:3,bonus:3.2,charge:380,load:900},
 {name:'Le Sterling',kind:'Revolver en argent',lv:10,cost:360,n:6,power:1.22,delay:185,metal:'#e2efff'},
 {name:'Le Souverain',kind:'Revolver en or',lv:20,cost:760,n:6,power:1.55,delay:155,metal:'#ffc539',impact:1.35},
 {name:'La Vigie',kind:'Carabine',lv:2,cost:40,n:1,power:1.05,delay:320,zoom:1.6,bonus:1.85,charge:650,load:1300},
 {name:'Le Séisme',kind:'Fusil à pompe',lv:18,cost:680,n:4,power:2.1,delay:600,spread:1,metal:'#ffcb59'}
];
let locker={paid:[],selected:0},pending=null;
try{const data=JSON.parse(localStorage.getItem('dg-shop'));if(Array.isArray(data?.paid)&&guns[data.selected])locker=data}catch{}
const owned=i=>level()>=guns[i].lv||locker.paid.includes(i);
let gun=guns[owned(locker.selected)?locker.selected:0];
function saveShop(){
 try{localStorage.setItem('dg-shop',JSON.stringify(locker));localStorage.setItem('dg-coins',String(coins))}
 catch{notify('Sauvegarde locale indisponible')}
}
const blank=()=>stylesVV.map(()=>0);
let wardrobe={look:blank(),paid:[]},category=0,trial=0,checking=false;
try{
 const w=JSON.parse(localStorage.getItem('vv-clothes'));
 if(w?.look?.length===stylesVV.length&&w.look.every(n=>Number.isInteger(n)&&n>=0&&n<=4)&&Array.isArray(w.paid))wardrobe=w;
}catch{}
const price=(c,i)=>[0,40,80,160,280][i]+(i&&[0,2,5].includes(c)?20:0);
const required=(c,i)=>i?[1,2,5,9,15][i]+c%3:1;
const have=(c,i)=>level()>=required(c,i)||wardrobe.paid.includes(c+'-'+i);
function portraits(){
 for(const id of ['avatar','duelist'])$(id).innerHTML=cowboy(wardrobe.look,true);
 $('coins').textContent=coins;
}
function fit(){
 checking=false;trial=wardrobe.look[category];dress()
}
function dress(){
 const look=wardrobe.look.slice();look[category]=trial;
 $('mannequin').innerHTML=cowboy(look);
 $('swatches').innerHTML=stylesVV[category].slice(1).map((name,i)=>`<button data-try="${i}" aria-pressed="${trial===i}"><i style="background:${dyes[category][i]}"></i><span>${name}</span><small>${i===wardrobe.look[category]?'Porté':have(category,i)?'Acquis':price(category,i)+' pièces'}</small></button>`).join('');
 const ownedNow=have(category,trial),cost=price(category,trial),worn=wardrobe.look[category]===trial;
 $('tryLabel').textContent=worn?'Tenue équipée':'Essayage';
 $('wear').disabled=worn||(!ownedNow&&cost>coins);
 $('wear').textContent=worn?'Équipé':ownedNow?'Équiper':checking?'Confirmer · '+cost+' pièces':cost>coins?'Il manque '+(cost-coins)+' pièces':'Acheter · '+cost+' pièces';
 $('freeAt').textContent=ownedNow?'Disponible dans ta garde-robe':'Gratuit au niveau '+required(category,trial);
 $('cancelFit').hidden=worn;
}
$('wear').onclick=()=>{
 if(!have(category,trial)){
  const cost=price(category,trial);
  if(coins<cost)return;
  if(!checking){checking=true;dress();return}
  coins-=cost;wardrobe.paid.push(category+'-'+trial)
 }
 wardrobe.look[category]=trial;
 try{localStorage.setItem('vv-clothes',JSON.stringify(wardrobe))}catch{notify('Sauvegarde locale indisponible')}
 saveShop();renderShop();portraits();fit()
};
$('cancelFit').onclick=fit;
$('swatches').onclick=e=>{const el=e.target.closest('[data-try]');if(el){trial=+el.dataset.try;checking=false;dress()}};
$('categories').innerHTML=stylesVV.map((s,i)=>'<option value="'+i+'">'+s[0]+'</option>').join('');
$('categories').onchange=e=>{category=+e.target.value;fit()};
function drawFace(){
 $('headshot').innerHTML=cowboy(wardrobe.look,true);
 $('traits').innerHTML=optionsVV.map(([title,values],k)=>`<fieldset><legend>${title}</legend><div>${values.map((v,n)=>{
 const color=v.startsWith('#');
 return `<button data-feature="${k}" data-choice="${n}" aria-pressed="${identity[k]===n}" aria-label="${color?(k===0?['Très clair','Clair','Doré','Cuivré','Brun','Brun foncé']:['Noir','Châtain','Roux','Blond','Gris'])[n]:v}">${color?'<i style="background:'+v+'"></i>':v}</button>`
 }).join('')}</div></fieldset>`).join('')
}
$('traits').onclick=e=>{
 const b=e.target.closest('[data-feature]');if(!b)return;
 identity[+b.dataset.feature]=+b.dataset.choice;
 try{localStorage.setItem('vv-face',JSON.stringify(identity))}catch{notify('Sauvegarde locale indisponible')}
 drawFace();portraits();fit()
};
let family='revolver';
const familyOf=g=>g.zoom?'scope':g.spread?'pump':'revolver';
$('families').onchange=e=>{family=e.target.value;pending=null;renderShop()};

function shopTab(tab){
 if(tab==="face")drawFace();
 pending=null;refillConfirm=false;
 for(const id of ['face','looks','arms','tickets']){
  $(id).hidden=id!==tab;
  $(id+'Tab').setAttribute('aria-pressed',String(id===tab))
 }
 $('shop').scrollTop=0;renderShop();fit();refresh()
}
for(const id of ['face','looks','arms','tickets'])$(id+'Tab').onclick=()=>shopTab(id);
$('avatar').onclick=()=>{screen('shop');shopTab('face')};
const interval=900000;
let bank={count:10,next:0};
function recover(b,now){
 if(b.count===10)return {count:10,next:0};
 if(now<b.next)return b;
 const steps=1+Math.floor((now-b.next)/interval),count=Math.min(10,b.count+steps);
 return {count,next:count===10?0:b.next+steps*interval}
}
function saveBank(){
 try{localStorage.setItem('vv-duels',JSON.stringify(bank))}catch{notify('Réserve non sauvegardée')}
}
function refresh(){
 try{const b=JSON.parse(localStorage.getItem('vv-duels'));if(b&&Number.isInteger(b.count)&&b.count>=0&&b.count<=10&&Number.isFinite(b.next))bank=b}catch{}
 const now=Date.now(),before=bank.count;
 bank=recover(bank,now);
 if(before!==bank.count)saveBank();
 const sec=Math.max(0,Math.ceil((bank.next-now)/1000));
 const timer=bank.count===10?t('full'):t('next')+' '+[Math.floor(sec/60),sec%60].map(n=>String(n).padStart(2,'0')).join(':');
 for(const el of document.querySelectorAll('.resCount'))el.textContent=bank.count+' / 10 '+t('duels');
 for(const el of document.querySelectorAll('.resTime'))el.textContent=timer;
 $('refill').disabled=bank.count===10||coins<20;
 $('refill').textContent=bank.count===10?'Réserve pleine':coins<20?'Il manque '+(20-coins)+' pièces':refillConfirm?'Confirmer · 20 pièces':'Acheter 1 duel · 20 pièces';
 $('refillBack').textContent=bank.count?'Préparer un duel':'Retour au menu';
 $('again').textContent=bank.count?'Rejouer':'Voir la réserve'
}
let refillConfirm=false;
function reserve(){screen('shop');shopTab('tickets')}
$('energy').onclick=reserve;
$('refill').onclick=()=>{
 refresh();if($('refill').disabled)return;
 if(!refillConfirm){refillConfirm=true;refresh();return}
 coins-=20;bank.count++;if(bank.count===10)bank.next=0;
 refillConfirm=false;saveBank();saveShop();renderShop();refresh();notify('Un duel ajouté')
};
$('refillBack').onclick=()=>{if(bank.count)$('start').click();else screen('home')};
function consume(){
 refresh();if(!bank.count){reserve();return false}
 if(bank.count===10)bank.next=Date.now()+interval;
 bank.count--;saveBank();refresh();return true
}
setInterval(refresh,1000);
document.addEventListener('visibilitychange',refresh);

function equip(i){
 if(!owned(i))return;
 locker.selected=i;gun=guns[i];pending=null;saveShop();renderShop();
}
function buy(i){
 if(owned(i)||coins<guns[i].cost||pending!==i)return;
 coins-=guns[i].cost;locker.paid.push(i);equip(i);notify(gun.name+' en main')
}
let demo=null;
function tryGun(i){
 demo={gun,mode,scroll:$('shop').scrollTop};
 gun=guns[i];mode='touch';pending=null;begin()
}
function leaveDemo(){
 const old=demo;demo=null;gun=old.gun;mode=old.mode;
 screen('shop');shopTab('arms');$('shop').scrollTop=old.scroll
}
function renderShop(){
 $('coins').textContent=coins;$('shopLevel').textContent='Niveau '+level()+' · '+coins+' pièces';
 const stock=guns.filter(g=>familyOf(g)===family).sort((a,b)=>a.lv-b.lv);
 $('shelf').innerHTML=stock.map((g,idx)=>{
 const i=guns.indexOf(g);
 const active=gun===g,free=owned(i),short=g.cost-coins;
 const action=active?'Équipé':free?'Équiper':pending===i?'Confirmer · '+g.cost+' pièces':'Acheter · '+g.cost+' pièces';
 const force=(g.bonus||g.power)*(g.impact||1);
 const details=g.zoom?'Zoom ×'+String(g.zoom).replace('.',',')+' · '+(g.charge||500)+' ms':g.n+' coups · '+g.delay+' ms entre tirs';
 return `<article class="item ${active?'worn':''}">
 <header><h3>${g.name}</h3><small>${active?'Équipé':free?'Acquis':'Niv. '+g.lv}</small></header>
 <div class="plate ${family} gun${i}" role="img" aria-label="${g.kind} · ${g.name}"></div>
 <div class="spec"><p>${g.kind}${g.zoom?' · 1 coup':''} · ${details}</p>
 <div class="impactGauge">Choc <meter min="0" max="3.2" value="${force}"></meter> <span>${Math.round(40*(g.bonus||g.power))} dégâts au torse${g.zoom?' en zoom':''}</span></div>
 <footer><button data-test="${i}">Essai gratuit</button><button data-index="${i}" ${active||(!free&&short>0)?'disabled':''}>${action}</button>${pending===i?' <button data-cancel>Annuler</button>':''}</footer></div></article>`
 }).join('')
}
let scope=false,holdShot=0,trigger=null,loading=false,down=false,lowerSign=0,loadTimer=0,spin=0;
function releaseScope(){
 clearTimeout(holdShot);holdShot=0;trigger=null;scope=false;
 $('lens').style.transform='none';$('field').classList.remove('scoped');$('shoot').classList.remove('charging')
}
function resetActions(){
 releaseScope();clearTimeout(loadTimer);loadTimer=0;loading=down=false;lowerSign=0
}
function startShot(e){
 if(e.button!==0||trigger!==null||phase!=='live'||!canShoot||!ammo||down)return;
 if(!gun.zoom){shoot();return}
 trigger=e.pointerId;$('shoot').setPointerCapture(trigger);$('shoot').classList.add('charging');
 $('shoot').style.setProperty('--charge',(gun.charge||500)+'ms');holdShot=setTimeout(()=>{
  if(trigger===null||phase!=='live'||down)return;
  scope=true;$('field').classList.add('scoped');$('lens').style.transform='scale('+gun.zoom+')';drawAim();vibrate(30);
  $('statusText').textContent=mode==='touch'?'Glisse pour ajuster · Relâche TIR':'Relâche pour tirer'
 },gun.charge||500)
}
function finishShot(e){
 if(e.pointerId!==trigger)return;
 const charged=scope;trigger=null;shoot(charged);releaseScope()
}
function gesture(d){
 const threshold=Math.min(28,Math.max(17,86-Math.abs(reference.pitch)));
 const delta=lowerSign?d.y*lowerSign:Math.abs(d.y);
 if(!down&&delta>=threshold){
  down=true;releaseScope();
  if(ammo<gun.n&&!loading){
   $('statusText').textContent='Garde le téléphone baissé';
   loadTimer=later(()=>{loadTimer=0;if(down)reload()},230)
  }
  update()
 }
 if(down&&delta<threshold-7){
  down=false;clearTimeout(loadTimer);loadTimer=0;
  if(!loading)$('statusText').textContent=ammo?'Prêt':'Recharge';
  update()
 }
 return down
}

const rivalArt=new Image();
let pixels=null;
rivalArt.onload=()=>{
 const canvas=document.createElement('canvas');canvas.width=459;canvas.height=720;
 const ctx=canvas.getContext('2d');ctx.drawImage(rivalArt,0,0);
 pixels=ctx.getImageData(0,0,459,720).data
};
rivalArt.src='outlaw.webp';
function zone(x,y){
 if(x<0||x>=1||y<0||y>=1)return null;
 if(pixels&&pixels[(Math.floor(y*720)*459+Math.floor(x*459))*4+3]<90)return null;
 const side=Math.abs(x-.5);
 if(y<.175&&side<.102&&y>.068)return ['Tête',75];
 if(y<.14)return null;
 if(y<.35&&side>.159&&side<.34)return ['Bras',18];
 if(y<.54&&side<.18)return ['Torse',40];
 if(y>=.54&&side>.046&&side<.174+.165*(y-.54))return ['Jambe',25];
 return null
}
function locateHit(){
 const r=$('target').getBoundingClientRect(),a=$('reticle').getBoundingClientRect();
 const dx=a.left+a.width/2-r.left-r.width/2,dy=a.top+a.height/2-r.top-r.height/2;
 const factor=scale*(scope?gun.zoom:1),c=Math.cos(angle),sn=Math.sin(angle);
 let x=.5+(dx*c+dy*sn)/($('target').offsetWidth*factor),y=.5+(dy*c-dx*sn)/($('target').offsetHeight*factor);
 let hit=zone(x,y);
 if(!hit&&gun.spread){
  const u=x,v=y;
  for(let k=0;k<12&&!hit;k++){
   x=u+.115*Math.cos(k*Math.PI/6);y=v+.073*Math.sin(k*Math.PI/6);hit=zone(x,y)
  }
 }
 if(hit){
   const mark=document.createElement('i');mark.className='mark';
   mark.style.left=x*100+'%';mark.style.top=y*100+'%';$('target').append(mark)
 }
 return hit
}
const audioAssets=['gong','shot','hit','miss','hurt'];
const tracks={};const decoded={};let assetLoadStarted=false;
for(const name of ['western',...audioAssets]){const a=new Audio('audio/'+(name==='western'?'mesa':name==='gong'?'signal':name)+'.mp3');a.preload='auto';a.loop=name==='western';a.volume=name==='western'?.48:.93;tracks[name]=a}
function audioStatus(t){$('audioStatus').textContent=t}
function ensureAudio(){if(!sound)return;audio();if(!assetLoadStarted&&ctx){assetLoadStarted=true;for(const name of audioAssets)fetch('audio/'+(name==='gong'?'signal':name)+'.mp3').then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>decoded[name]=b).catch(()=>{})}}
function musicStart(){if(!sound)return;ensureAudio();const music=tracks.western;if(!music.paused)return;music.play().then(()=>audioStatus('Musique active')).catch(()=>audioStatus('Audio bloqué : touche le bouton de test'))}
function musicStop(){tracks.western.pause()}
function fx(name,fallback){if(!sound)return;ensureAudio();if(ctx?.state==='running'&&decoded[name]){try{const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=decoded[name];g.gain.value=.93;src.connect(g);g.connect(ctx.destination);src.start();return}catch{}}
 const a=tracks[name];try{a.currentTime=0;const pr=a.play();if(pr)pr.catch(()=>{if(ctx?.state==='running')fallback?.();else audioStatus('Son bloqué par le navigateur')})}catch{fallback?.()}}
function unlockAudio(){if(!sound)return;ensureAudio();musicStart()}
function testAudio(){tracks.western.currentTime=0;sound=true;$('sound').textContent=t('on');unlockAudio();gong();audioStatus('Test : musique et gong');}
function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);fn()},ms);timers.add(id);return id}
function clearTimers(){drag=null;resetActions();$('duel').classList.remove('playing');poseTimer=0;stopHold();for(const id of timers)clearTimeout(id);timers.clear();if(raf)cancelAnimationFrame(raf);raf=0;calibrationTimer=0}
function screen(name){if(name==='home')Social.reset();clearTimers();run++;phase=name;
 $('game').classList.toggle('lobby',name==='home');
 portraits();refresh();
 if(name==='shop')shopTab('looks');
 if(name==='setup'){describeFoe();League.faceoff()}
 if(name==='setup')$('kit').textContent=gun.name+' · '+gun.n+(gun.n===1?' coup':' coups')+(gun.zoom?' · Maintiens le tir pour zoomer, relâche pour tirer.':'');
 if(name==='home'||name==='shop')musicStop();for(const id of ['home','setup','shop','duel'])$(id).hidden=id!==name;$('chrome').hidden=name==='duel';$('game').classList.toggle('fighting',name==='duel');$('game').classList.remove('holstered');$('back').hidden=name==='home';$('brandMini').hidden=name!=='home';$('coins').textContent=coins}
function notify(text){$('notification').textContent=text;$('notification').hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notification').hidden=true,2800)}
function audio(){if(!ctx){try{ctx=new(window.AudioContext||window.webkitAudioContext)()}catch{}}if(ctx?.state==='suspended')ctx.resume().catch(()=>{})}
function tone(freq,duration,kind='sine',volume=.1,delay=0,end=freq){if(!sound)return;audio();if(!ctx)return;try{const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime+delay;osc.type=kind;osc.frequency.setValueAtTime(freq,t);osc.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+duration);gain.gain.setValueAtTime(.001,t);gain.gain.exponentialRampToValueAtTime(volume,t+.008);gain.gain.exponentialRampToValueAtTime(.001,t+duration);osc.connect(gain);gain.connect(ctx.destination);osc.start(t);osc.stop(t+duration+.01)}catch{}}
function noise(duration,volume,freq,type='lowpass',delay=0){if(!sound||!ctx)return;try{const n=Math.floor(ctx.sampleRate*duration),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);const src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();src.buffer=b;f.type=type;f.frequency.value=freq;g.gain.value=volume;src.connect(f);f.connect(g);g.connect(ctx.destination);src.start(ctx.currentTime+delay)}catch{}}
function synthGong(){tone(220,1.25,'sine',.17);tone(331,.92,'sine',.10);tone(514,.64,'triangle',.08);tone(891,.34,'sine',.065);noise(.12,.06,1100,'bandpass');}
function synthShot(){tone(170,.11,'triangle',.13,0,45);noise(.14,.28,1800,'lowpass');}
function synthHit(){tone(760,.22,'triangle',.11,.07,490);tone(1280,.19,'sine',.075,.07,920);noise(.07,.1,2200,'highpass',.07)}
function synthMiss(){noise(.23,.18,690,'lowpass',.09);tone(110,.12,'triangle',.08,.09,65)}
function gong(){fx('gong',synthGong)}
function shootSound(){fx('shot',synthShot)}
function hitSound(){fx('hit',synthHit)}
function missSound(){fx('miss',synthMiss)}
function vibrate(ms){try{navigator.vibrate?.(ms)}catch{}}
function update(){ $('hp').style.width=hp+'%';$('enemyHp').style.width=enemyHp+'%';$('rounds').replaceChildren(...Array.from({length:gun.n},(_,i)=>{const el=document.createElement('span');el.className='round'+(i>=ammo?' spent':'');return el}));$('rounds').setAttribute('aria-label',ammo+(ammo===1?' charge restante':' charges restantes'));$('shoot').disabled=phase!=='live'||ammo===0||!canShoot||down;$('reload').disabled=phase!=='live'||ammo===gun.n||!canShoot;
 $('reload').textContent=loading?'…':'⟳ '+ammo+'/'+gun.n;
 $('cylinder').style.transform='rotate('+spin+'deg)';
 Array.from($('cylinder').children).forEach((el,i)=>el.classList.toggle('empty',i>=ammo));
 drawAim();drawTarget()}
let foe=guns[0],kick=null,stagger=null,angle=0,scale=1,nextAttack=0,walk=0,lastFrame=0;
const foeAt=n=>guns.filter(g=>g.lv<=n).sort((a,b)=>b.lv-a.lv)[0];
function describeFoe(){
 const f=foeAt(Number($('difficulty').value)||level());
 $('rivalGun').textContent=f.name+' · '+(f.zoom?'Carabine à lunette':f.kind)+' · Choc '+(f.zoom?'très fort':f.impact?'très fort':f.spread?'fort':f.power>1.1?'moyen':'léger')
}
$('difficulty').onchange=describeFoe;
function scenery(){
 const noon=$('scene').value==='noon';
 $('game').classList.toggle('noon',noon);
 $('place').textContent=noon?'Mesa Clara':'Canyon de Cendre';
 try{localStorage.setItem('dg-scene',$('scene').value)}catch{}
}
try{if(localStorage.getItem('dg-scene')==='sunset')$('scene').value='sunset'}catch{}
$('scene').onchange=scenery;scenery();
function shock(weapon,part,charged){
 const power=(charged?weapon.bonus:weapon.power)*(weapon.impact||1);
 const strength=clamp(power*({'Tête':1.5,'Torse':1,'Jambe':.85,'Bras':.65}[part]),.5,3.8);
 return {start:performance.now(),duration:300+strength*240,strength,dir:Math.random()<.5?-1:1}
}
function wave(hit,t){
 if(!hit)return 0;
 const u=clamp((t-hit.start)/hit.duration,0,1);
 // Impulsion brève puis un seul contre-mouvement amorti.
 if(u<.09)return hit.strength*Math.sin(u/.09*Math.PI/2);
 const v=(u-.09)/.91;
 return hit.strength*(1-v)**2*Math.cos(5.5*v)
}
function drawAim(){
 const k=wave(kick,performance.now());
 const visible={x:clamp(aim.x+k*(kick?.dir||0)*4,3,97),y:clamp(aim.y-k*2.7,3,97)};
 if(scope)$('lens').style.transformOrigin=visible.x+'% '+visible.y+'%';$('reticle').style.left=visible.x+'%';$('reticle').style.top=visible.y+'%'}
function drawTarget(){$('target').style.left=targetPos.x+'%';$('target').style.top=targetPos.y+'%'}
function message(title,text,{pose='down',meter=false,action='',callback=null,alt=false,test=false}={}){$('motionTest').hidden=!test;$('messageTitle').textContent=title;$('messageText').textContent=text;$('message').hidden=false;$('poseVisual').dataset.pose=pose;$('poseArrow').textContent=pose==='up'?'↑':'↓';$('poseMeter').hidden=!meter;$('poseFill').style.width='0%';$('phaseAction').hidden=!action;$('phaseAction').textContent=action;phaseAction=callback;$('altMode').hidden=!alt}
function cue(text,ms=650){let n=++cueSeq;$('cue').textContent=text;$('cue').hidden=false;later(()=>{if(n===cueSeq)$('cue').hidden=true},ms)}
function flash(cls){let n=++flashSeq;$('flash').className='flash '+cls;later(()=>{if(n===flashSeq)$('flash').className='flash'},130)}
function chooseMode(m){mode=m;$('touchMode').classList.toggle('active',m==='touch');$('sensorMode').classList.toggle('active',m==='sensor');$('modeInfo').textContent=m==='touch'?'Baisse et relève virtuellement le téléphone, puis déplace le viseur au doigt.':'Centre le point pendant 1 seconde, baisse le téléphone et relève-le au gong. Recharge avec le bouton en bas à gauche.'}
function setModeLabel(){$('modeLabel').textContent=mode==='sensor'?'Mouvement · '+(sensorKind||'en attente'):'Mode tactile';$('recenter').hidden=!(mode==='sensor'&&phase==='live')}
async function requestMotion(){
 let permitted=false;
 const requests=[];
 for(const T of [window.DeviceOrientationEvent,window.DeviceMotionEvent]){
   if(T){permitted=true;if(typeof T.requestPermission==='function')try{requests.push(T.requestPermission().catch(()=> 'denied'))}catch{}}
 }
 if(requests.length){const results=await Promise.all(requests);if(results.every(v=>v!=='granted'))return false}
 if(!sensorBound){window.addEventListener('deviceorientation',orientation);window.addEventListener('deviceorientationabsolute',absoluteOrientation);window.addEventListener('devicemotion',deviceMotion);sensorBound=true}
 return permitted
}
function wrap(angle){return (angle+540)%360-180}
function orientation(e,absolute=false){
 if(!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return;
 const now=performance.now();
 // Absolute north and relative yaw have different origins. Keep one frame per duel.
 if(reference && (motionSource!=='orientation'||absolute!==reference.absolute))return;
 if(!reference&&absolute&&now-orientationLast<350)return;
 if(!absolute)orientationLast=now;
 if(reference&&motionSource==='motion')return;
 const r=Math.PI/180,a=(Number.isFinite(e.alpha)?e.alpha:0)*r,b=e.beta*r,g=e.gamma*r;
 const x=-Math.cos(a)*Math.sin(g)-Math.sin(a)*Math.sin(b)*Math.cos(g);
 const y=-Math.sin(a)*Math.sin(g)+Math.cos(a)*Math.sin(b)*Math.cos(g);
 const z=-Math.cos(b)*Math.cos(g);
 const yaw=Number.isFinite(e.alpha)?Math.atan2(x,y)/r:null;
 const roll=Math.atan2(-Math.cos(b)*Math.sin(g),Math.sin(b))/r;
 acceptSensor({yaw,absolute,pitch:Math.asin(clamp(z,-1,1))/r,roll,source:'orientation',kind:yaw!==null?'orientation':'inclinaison'});
}
function absoluteOrientation(e){orientation(e,true)}
function deviceMotion(e){
 const g=e.accelerationIncludingGravity;
 if(!g||![g.x,g.y,g.z].every(Number.isFinite))return;
 const now=performance.now(),length=Math.hypot(g.x,g.y,g.z);if(length<3)return;
 const rr=e.rotationRate;let hasRotation=rr&&Number.isFinite(rr.gamma);
 if(hasRotation&&motionPrev&&now-motionPrev<250)motionYaw=wrap(motionYaw-rr.gamma*(now-motionPrev)/1000);
 motionPrev=now;
 motionLatest={yaw:hasRotation?motionYaw:null,pitch:-Math.asin(clamp(g.z/length,-1,1))*180/Math.PI,roll:Math.atan2(g.x,g.y)*180/Math.PI,source:'motion',kind:hasRotation?'gyroscope + inclinaison':'accéléromètre'};
 if(reference&&motionSource==='orientation')return;
 if((!sampleAt||now-orientationLast>400)&&(!sensor||sensor.source!=='orientation'||now-sampleAt>550||motionSource==='motion'))acceptSensor(motionLatest)
}
function offsets(current,base){
 // A single horizontal axis, chosen at calibration. Ignore wrist roll when yaw exists.
 const x=base.yaw===null?wrap(current.roll-base.roll):
   current.yaw===null?null:wrap(current.yaw-base.yaw);
 return {x,y:current.pitch-base.pitch}
}
function stableAxis(current,degrees,dt,vertical=false){
 if(!Number.isFinite(degrees))return current;
 const center=vertical?48:50;
 const angle=Math.max(0,Math.abs(degrees)-(vertical?1.1:1.55));
 const gain=vertical?-1.8:1.12;
 const goal=clamp(center+Math.sign(degrees)*angle*gain,vertical?4:3,vertical?96:97);
 const delta=goal-current, distance=Math.abs(delta);
 const seconds=clamp(dt,0,50)/1000;
 // Damp small corrections while allowing a deliberate sweep to catch the rival.
 const tau=.145-.086*clamp((distance-1)/10,0,1)+(scope ? .04 : 0);
 const step=(goal===center?delta:Math.sign(delta)*Math.max(0,distance-.42))*(1-Math.exp(-seconds/tau));
 const limit=(vertical?74:92)*seconds;
 return current+clamp(step,-limit,limit)
}
let diagY=48,goal=null;
// Le viseur glisse vers la mesure à chaque image : doux près du but, rapide de loin.
function smoothAim(dt){
 if(mode!=='sensor'||!goal)return;
 const dx=goal.x-aim.x,dy=goal.y-aim.y;
 const tau=clamp(130-Math.hypot(dx,dy)*14,35,130)+(scope?40:0);
 const k=1-Math.exp(-clamp(dt,0,50)/tau);
 aim.x+=dx*k;aim.y+=dy*k
}
let diagX=50,diagTime=0;
function stopHold(){
 if(calibrationTimer){clearTimeout(calibrationTimer);timers.delete(calibrationTimer);calibrationTimer=0}
 $('poseFill').classList.remove('holding');
 $('diagDot').parentElement.classList.remove('locked')
}
const maxTilt=65;
function displayDiag(s){
 $('diagDot').hidden=false;
 const now=performance.now();if(!diagRef||diagRef.source!==s.source||diagRef.absolute!==s.absolute){diagRef={...s};diagX=50;diagY=48;diagTime=now;}
 const d=offsets(s,diagRef);diagX=stableAxis(diagX,-d.x,now-diagTime);diagY=stableAxis(diagY,d.y,now-diagTime,true);diagTime=now;
 const grid=$('diagDot').parentElement;
 const top=clamp(diagY+2,9,91);
 const upright=Math.abs(s.pitch)<=maxTilt;
 if(!upright){diagRef=null;diagX=50;diagY=48;$('diagDot').hidden=true}
 const inside=Math.hypot((diagX-50)*grid.clientWidth/100,(top-50)*grid.clientHeight/100)<=22;
 if(!upright||!inside)stopHold();
 else if(!calibrationTimer){
   grid.classList.add('locked');$('poseFill').classList.add('holding');
   calibrationTimer=later(()=>{
     stopHold();
     if(phase==='calibrate'&&mode==='sensor')calibrate()
   },1000)
 }

 $('diagStatus').textContent=!upright?'Redresse le téléphone pour faire apparaître le point':inside?'Point centré · Garde la position…':'Ramène le point dans le cercle';
 $('diagStatus').className='diag-status'+(upright&&inside?' good':'');
 $('diagDot').style.left=diagX+'%';$('diagDot').style.top=top+'%';
 $('diagValues').textContent=!upright?'Tiens l’écran face à toi.':inside?'Ensuite, tu baisseras le téléphone.':'Tu peux aussi toucher « Recentrer le point ».';
 $('resetDiag').hidden=!upright;$('phaseAction').disabled=!upright;
}
let poseTimer=0,manualWait=false;
function holdPose(ready,ms,callback){
 if(!ready){clearTimeout(poseTimer);timers.delete(poseTimer);poseTimer=0;return}
 if(poseTimer)return;
 const expected=phase;
 poseTimer=later(()=>{
   poseTimer=0;
   if(phase===expected&&mode==='sensor')callback()
 },ms)
}
function acceptSensor(next){
 if(reference&&next.source!==motionSource)return;
 sensor=next;sampleAt=performance.now();sensorKind=next.kind;
 if(mode!=='sensor')return;
 if(phase==='calibrate'){displayDiag(next);return}
 if(!reference)return;
 const d=offsets(sensor,reference),now=sampleAt,dist=Math.abs(d.y);
 if(phase==='lower'){
   const threshold=Math.min(25,Math.max(16,85-Math.abs(reference.pitch)));
   $('poseFill').style.width=clamp(dist/threshold*100,0,100)+'%';
   holdPose(dist>=threshold-(poseTimer?3:0),300,arm)
 }else if(phase==='waiting'){
   if(!manualWait&&dist<15){if(!raisedSince)raisedSince=now;if(now-raisedSince>=120)end(false,true)}else raisedSince=0;
 }else if(phase==='signal'){
   holdPose(dist<=18,45,activate);
 }else if(phase==='live'){
      goal={x:clamp(50-d.x*1.12,3,97),y:clamp(48-d.y*1.8,4,96)};
   lastLiveSensor=now;setModeLabel()
 }
}
function sensorMonitor(){
 if(mode!=='sensor'||!['calibrate','lower','waiting','signal','live'].includes(phase))return;
 const stale=performance.now()-sampleAt>2300;
 if(phase==='calibrate'&&stale){
   stopHold();$('diagDot').hidden=true;$('resetDiag').hidden=true;
   $('diagStatus').textContent='Aucun signal de mouvement';$('diagStatus').className='diag-status error';
   $('diagValues').textContent='Ouvre ce jeu directement dans Chrome (pas dans la fenêtre ChatGPT), puis autorise les capteurs de mouvement dans les paramètres du site.';
   $('phaseAction').disabled=true;
 }else if(phase==='live'&&stale){$('modeLabel').textContent='Capteur interrompu · recentre';}
 later(sensorMonitor,900);
}
function centerSensor(){
 if(mode==='sensor'&&sensor&&performance.now()-sampleAt<2300){reference={...sensor};motionSource=sensor.source;aim={x:50,y:48};goal=null;drawAim();notify('Visée recentrée')}
 else notify('Aucun signal de mouvement récent.')
}
function setupTouch(){mode='touch';setModeLabel();phase='lower';$('phaseAction').disabled=false;$('statusText').textContent='Préparation';$('game').classList.remove('holstered');message('Baisse le téléphone','Simule la position d’attente en mode tactile.',{action:'Téléphone baissé',callback:arm})}
async function begin(){
 refresh();if(!demo&&!bank.count){reserve();return}
 rivalLevel=Number($('difficulty').value)||level();
 foe=foeAt(rivalLevel);
 document.querySelector('.arena-top').textContent=$('place').textContent+' · '+foe.name;
 kick=stagger=null;angle=walk=0;scale=1;
 League.labels(level(),rivalLevel,demo);
 $('target').replaceChildren();$('target').style.transform='translate(-50%,-50%)';
 unlockAudio();screen('duel'); const token=run;
 hp=enemyHp=100;ammo=gun.n;hits=shots=firstShot=signalAt=liftAt=0;canShoot=true;aim={x:50,y:48};targetPos={x:50,y:48};reference=null;motionSource='';diagRef=null;stopHold();downSince=raisedSince=0;$('result').hidden=true;$('target').hidden=true;$('reticle').hidden=true;$('cue').hidden=true;$('flash').className='flash';$('target').classList.remove('struck');$('statusText').textContent='Préparation';setModeLabel();update();
 $('quit').textContent=demo?'Boutique':'Quitter';
 if(demo){
 $('phaseAction').disabled=false; document.querySelector('.arena-top').textContent='Essai libre · '+gun.name;
 phase='signal';signalAt=performance.now();activate();nextAttack=Infinity;
 $('statusText').textContent=gun.zoom?'Maintiens TIR puis relâche':'Touche la cible puis appuie sur TIR';
 return
 }
 if(mode==='touch'){setupTouch();return}
 sampleAt=0;sensor=null;$('diagDot').hidden=true;phase='permission';message('Active les capteurs','Autorise l’accès aux mouvements pour jouer avec ton téléphone.',{pose:'up',alt:true});
 const ok=await requestMotion();if(token!==run||phase!=='permission')return;
 if(!ok){phase='calibrate';message('Capteurs indisponibles','Le navigateur ne permet pas l’accès au mouvement. Ouvre le lien dans Chrome et autorise les capteurs.',{pose:'up',test:true,alt:true});$('diagStatus').textContent='Accès non disponible';$('diagStatus').className='diag-status error';return}
 phase='calibrate';
 message('Centre le point','Tiens ton téléphone droit devant toi. Garde le point dans le cercle 1 seconde pour continuer automatiquement.',{pose:'up',meter:true,test:true,action:'Valider maintenant',callback:calibrate,alt:true}); $('diagStatus').textContent='Recherche des capteurs…';$('diagStatus').className='diag-status';$('diagValues').textContent='Incline le téléphone pour faire bouger le point.';$('diagDot').style.left='50%';$('diagDot').style.top='50%';$('phaseAction').disabled=true; $('resetDiag').hidden=true;later(sensorMonitor,1800);
}
function calibrate(){if(phase!=='calibrate')return;if(!sensor||performance.now()-sampleAt>2200){notify('Aucun signal de mouvement récent.');return}stopHold();if(Math.abs(sensor.pitch)>maxTilt){notify('Place le téléphone face à toi, à la verticale.');return}reference={...sensor};motionSource=sensor.source;phase='lower';downSince=0;$('phaseAction').disabled=false;
 $('statusText').textContent='Visée validée ✓';vibrate(80);message('Baisse le téléphone','Visée validée ! Incline le haut du téléphone vers le sol pour lancer le compte à rebours.',{meter:true,alt:true,action:'Téléphone déjà baissé',callback:()=>{arm();raisedSince=0;manualWait=true}})}
function arm(){
 holdPose(false);
 if(phase!=='lower')return;
 if(mode==='sensor'&&reference&&sensor&&Math.abs(sensor.pitch-reference.pitch)>12)lowerSign=Math.sign(sensor.pitch-reference.pitch);
 manualWait=false;phase='waiting';raisedSince=0;$('game').classList.add('holstered');$('statusText').textContent='Attends le gong';update();
 message('Ne bouge plus','Garde le téléphone baissé. Au gong, relève-le pour viser.',{action:mode==='touch'?'Relever le téléphone':null,callback:()=>end(false,true),alt:mode==='sensor'});
 const wait=2000+Math.random()*2900;later(musicStop,wait-650);later(signal,wait);
}
function signal(){
 if(phase!=='waiting')return;
 phase='signal';raisedSince=0;signalAt=performance.now();gongAt=signalAt;gong();vibrate([120,70,140]);$('statusText').textContent='Maintenant !';cue('DÉGAINE !',1100);
 message('Relève le téléphone !','Le duel commence dès que tu reprends la position de visée.',{pose:'up',action:mode==='touch'?'Relever le téléphone':'Commencer le duel',callback:activate,alt:mode==='sensor'});
}
function sparks(hit){
 const r=$('reticle'),x=r.style.left,y=r.style.top;
 for(let j=0;j<9;j++){
 const p=document.createElement('i'),a=j*2.4,d=14+Math.random()*32;
 p.className=hit?'ember':'dust';p.style.left=x;p.style.top=y;$('field').append(p);
 p.animate([{opacity:1},{transform:'translate('+Math.cos(a)*d+'px,'+(Math.sin(a)*d+10)+'px) scale('+(hit ? .35 : 3)+')',opacity:0}],{duration:280+Math.random()*200,easing:'ease-out'}).onfinish=()=>p.remove()
 }
}
function animate(t){
 if(phase!=='live')return;
 const k=wave(stagger,t),dir=stagger?.dir||1;
 walk+=clamp(t-lastFrame,0,50)*speed(rivalLevel)/(1000*(1+Math.abs(k)*4));lastFrame=t;
 const elapsed=walk;
 smoothAim(t-(animate.last||t));animate.last=t;
 drawAim();
 $('target').classList.toggle('aiming',enemyHp>0&&nextAttack-t<500);
 if(t>=nextAttack&&enemyHp>0){opponent();if(phase!=='live')return}
 targetPos.x=50+29*Math.sin(elapsed*.90)+6*Math.sin(elapsed*1.95);
 targetPos.y=49+5.5*Math.sin(elapsed*1.36)+2*Math.sin(elapsed*2.4);
 const depth=1+.09*Math.sin(elapsed*1.36),step=1.5*Math.sin(elapsed*8);
 const fall=enemyHp===0?clamp((t-stagger.start-120)/500,0,1)**2:0;
 angle=dir*(k*.095+fall*1.12);scale=depth*(1-.025*Math.abs(k)-fall*.18);
 $('target').style.transform='translate(-50%,-50%) translate('+(-dir*k*3)+'px,'+(step+Math.abs(k)*3+fall*25)+'px) rotate('+angle+'rad) scale('+scale+')';
 drawTarget();raf=requestAnimationFrame(animate)
}
function activate(){
 holdPose(false);
 if(phase!=='signal')return;
 if(!demo&&!consume())return;
 if(!demo)League.start();
 $('duel').classList.add('playing');
 $('gunTitle').textContent=gun.name;
 $('gunHint').textContent=(gun.zoom?'Maintiens pour zoomer. Relâche pour tirer. ':'')+'Recharge en bas à gauche.';
 liftAt=Math.round(performance.now()-signalAt);phase='live';if(sound)musicStart();setModeLabel();lastLiveSensor=performance.now();$('game').classList.remove('holstered');$('target').hidden=false;$('reticle').hidden=false;$('message').hidden=true;$('statusText').textContent='Duel en cours';footTime=performance.now();targetPos={x:50,y:49};aim={x:50,y:48};goal=null;animate.last=0;update();walk=0;lastFrame=footTime;planAttack();raf=requestAnimationFrame(animate)
}
function planAttack(){
 nextAttack=performance.now()+2250+Math.random()*1250+(foe.zoom?1450:foe.spread?550:(foe.delay-360)*2)
}
function opponent(){
 const roll=Math.random(),part=roll<.12?'Tête':roll<.68?'Torse':roll<.84?'Bras':'Jambe';
 const damage=Math.round(({Tête:26,Torse:14,Bras:8,Jambe:10})[part]*(foe.zoom?foe.bonus:foe.power));
 kick=shock(foe,part,!!foe.zoom);
 hp=Math.max(0,hp-damage);
 $('flash').style.setProperty('--force',Math.min(1,.32+kick.strength*.22));flash('hit');
 vibrate(kick.strength>=2?[Math.round(kick.strength*28),35,Math.round(kick.strength*15)]:Math.round(kick.strength*38));
 fx('hurt',()=>{tone(83,.24,'triangle',.13,0,42);noise(.17,.13,400,'lowpass')});
 $('statusText').textContent=part+' −'+damage;update();
 if(hp<=0)end(false);else planAttack()
}
function impact(hit){let n=++impactSeq,el=$('hitfx');el.className='hitfx';el.style.left=$('reticle').style.left;el.style.top=$('reticle').style.top;void el.offsetWidth;el.className='hitfx burst'+(hit?'':' miss');if(hit){$('target').classList.add('struck');later(()=>{if(n===impactSeq)$('target').classList.remove('struck')},190)}}
function shoot(charged=false){
 if(phase!=='live'||!canShoot||down||ammo<=0)return;ammo--;spin+=60;shots++;if(!firstShot)firstShot=Math.round(performance.now()-signalAt);shootSound();flash('fire');vibrate(35);
 const hit=locateHit();impact(!!hit);sparks(hit);
 $('reticle').animate([{translate:'0 0'},{translate:'0 -'+(gun.spread?17:charged?21:6*gun.power)+'px',offset:.22},{translate:'0 0'}],{duration:Math.min(220,gun.delay-10),easing:'ease-out'});
 if(hit){const [part,base]=hit,damage=Math.round(base*(charged&&gun.zoom?gun.bonus:gun.power));stagger=shock(gun,part,charged);
 nextAttack=Math.max(nextAttack+stagger.duration*.4,stagger.start+stagger.duration);
 hits++;enemyHp=Math.max(0,enemyHp-damage);hitSound();
 $('statusText').textContent=part+' touché'+(part==='Tête'||part==='Jambe'?'e':'');cue(part.toUpperCase()+' −'+damage,650)}
 else{missSound();$('statusText').textContent='Manqué';cue('MANQUÉ',500)}
 canShoot=false;update();if(enemyHp<=0){later(()=>{
 if(!demo)return end(true);
 enemyHp=100;stagger=null;$('target').replaceChildren();canShoot=true;
 $('statusText').textContent=ammo?'Nouvelle cible':'Recharge';update()
 },720);return}
 later(()=>{if(phase==='live'&&!loading){canShoot=true;$('statusText').textContent=ammo?'Duel en cours':'Recharge';update()}},gun.delay)
}
function reload(){
 if(phase!=='live'||loading||enemyHp<=0||ammo===gun.n)return;
 releaseScope();loading=true;canShoot=false;$('statusText').textContent='Rechargement…';update();vibrate(45);
 tone(190,.16,'triangle',.08);tone(330,.12,'triangle',.06,.53);
 later(()=>{if(phase==='live'&&enemyHp>0){ammo=gun.n;loading=false;canShoot=true;spin+=60;
 $('statusText').textContent=down?'Relève le téléphone':'Prêt';vibrate([35,55,35]);update()}},gun.zoom?(gun.load||1100):900)
}
function seconds(ms){return (ms/1000).toFixed(2).replace('.',',')+' s'}
function end(won,falseStart=false){
 clearTimers();phase='result';League.finish(won,falseStart,Social.match(),shots?Math.round(hits/shots*100):0);if(!falseStart)Social.reset();$('openTalk').hidden=falseStart;$('recenter').hidden=true;musicStop();$('game').classList.remove('holstered');$('statusText').textContent='Duel terminé';$('cue').hidden=true;$('message').hidden=true;$('target').hidden=true;$('reticle').hidden=true;$('flash').className='flash';
 const previous=level(),gain=Math.min(1900-xp,won?50:!falseStart&&hits?10:0);
 xp+=gain;try{localStorage.setItem('dg-xp',String(xp))}catch{}showRank();
 if(won){coins+=40;try{localStorage.setItem('dg-coins',String(coins))}catch{}tone(520,.4,'triangle',.13);tone(690,.4,'triangle',.08,.13)}
 $('resultTitle').textContent=falseStart?'Trop tôt !':won?'Victoire !':'Défaite';$('reward').textContent=won?'+40 pièces':falseStart?'Faux départ':'Le Vautour l’emporte.';
 $('stats').replaceChildren();
 if(!falseStart){for(const [v,k] of [[shots?Math.round(hits/shots*100)+' %':'0 %','Précision'],[hits+' / '+shots,'Impacts'],[liftAt?seconds(liftAt):'—','Réaction au gong'],[firstShot?seconds(firstShot):'—','Premier tir']]){const card=document.createElement('div'),b=document.createElement('b'),l=document.createElement('span');b.textContent=v;l.textContent=k;card.append(b,l);$('stats').append(card)}}
 $('details').textContent=falseStart?'Attends le gong avant de relever le téléphone.':(level()>previous?'Niveau supérieur ! ':'')+(gain?'+'+gain+' XP · ':'')+rank()+(level()>previous?' '+stylesVV.flatMap((row,c)=>row.slice(1).filter((_,i)=>required(c,i+1)===level()&&!wardrobe.paid.includes(c+'-'+(i+1)))).map(n=>' · '+n+' débloqué').join(''):'');$('result').hidden=false;update()
}
function switchTouch(){clearTimers();$('cue').hidden=true;reference=null;motionSource='';setupTouch()}
$('start').onclick=()=>{refresh();if(!bank.count){reserve();return}screen('setup');tracks.western.currentTime=0;unlockAudio();chooseMode(/Android|iPhone|iPad/i.test(navigator.userAgent)?'sensor':'touch')};
$('back').onclick=()=>screen('home');$('shopBack').onclick=()=>screen('home');$('equipment').onclick=()=>{screen('shop');shopTab('arms')};$('online').onclick=()=>notify('Le multijoueur sera ajouté après les premiers tests.');$('help').onclick=()=>{screen('setup');tracks.western.currentTime=0;unlockAudio();chooseMode('sensor')};$('sound').onclick=()=>{sound=!sound;$('sound').textContent=t(sound?'on':'off');if(sound){unlockAudio();gong()}else{musicStop();for(const n of audioAssets)tracks[n].pause();audioStatus('Son coupé')}};
$('testAudio').onclick=testAudio;$('recenter').onclick=centerSensor;$('resetDiag').onclick=()=>{diagX=50;diagY=48;diagRef=sensor?{...sensor}:null;stopHold();if(sensor)displayDiag(sensor)};$('touchMode').onclick=()=>chooseMode('touch');$('sensorMode').onclick=()=>chooseMode('sensor');$('ready').onclick=begin;$('shoot').addEventListener('pointerdown',startShot);
$('shoot').addEventListener('pointerup',finishShot);
for(const ev of ['pointercancel','lostpointercapture'])$('shoot').addEventListener(ev,e=>{if(trigger===e.pointerId)releaseScope()});
$('shoot').oncontextmenu=e=>e.preventDefault();
$('shoot').onclick=e=>{if(e.detail===0&&!e.pointerType)shoot()};
$('shelf').onclick=e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.hasAttribute('data-test'))return tryGun(+b.dataset.test);
 if(b.hasAttribute('data-cancel')){pending=null;renderShop();return}
 const i=Number(b.dataset.index);
 if(owned(i))equip(i);else if(pending===i)buy(i);else{pending=i;renderShop()}
};
$('reload').onclick=reload;$('quit').onclick=()=>demo?leaveDemo():screen('home');$('finish').onclick=()=>screen('home');$('again').onclick=begin;$('phaseAction').onclick=()=>phaseAction?.();$('altMode').onclick=switchTouch;
let drag=null;
function pointerAim(e){
 if(phase!=='live'||mode==='sensor'||drag?.id!==e.pointerId)return;
 const r=$('field').getBoundingClientRect();
 const gain=scope?1/gun.zoom:1;
 aim.x=clamp(aim.x+(e.clientX-drag.x)*100*gain/r.width,3,97);
 aim.y=clamp(aim.y+(e.clientY-drag.y)*100*gain/r.height,3,97);
 drag.x=e.clientX;drag.y=e.clientY;drawAim()
}
$('field').addEventListener('pointerdown',e=>{
 if(phase!=='live'||mode!=='touch')return;
 $('field').setPointerCapture(e.pointerId);
 const r=$('field').getBoundingClientRect();
 drag={id:e.pointerId,x:scope?e.clientX:r.left+r.width*aim.x/100,y:scope?e.clientY:r.top+r.height*aim.y/100};
 pointerAim(e)
});
$('field').addEventListener('pointermove',pointerAim);
for(const ev of ['pointerup','pointercancel','lostpointercapture'])$('field').addEventListener(ev,e=>{if(drag?.id===e.pointerId)drag=null});
window.addEventListener('keydown',e=>{if(e.code==='Space'&&phase==='live'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();shoot()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){musicStop();if(demo)return leaveDemo();if(['calibrate','lower','waiting','signal','live'].includes(phase)){screen('setup');notify('Duel interrompu. Relance une partie.')}}});
screen('home');
})();
