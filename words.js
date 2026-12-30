const Words=(()=>{
const lines=`friends|Amis & défis|Friends & challenges|Amigos y retos|الأصدقاء والتحديات
add|Ajouter|Add|Añadir|إضافة
ask|Demander en ami|Add friend|Añadir amigo|طلب صداقة
sent|Demande envoyée|Request sent|Solicitud enviada|تم إرسال الطلب
incoming|Demande d’amitié|Friend request|Solicitud de amistad|طلب صداقة
accept|Accepter|Accept|Aceptar|قبول
decline|Refuser|Decline|Rechazar|رفض
remove|Retirer des amis|Unfriend|Eliminar amigo|إزالة الصديق
friend|Ami|Friend|Amigo|صديق
challenge|Revanche|Rematch|Revancha|إعادة المباراة
inviteSent|Défi envoyé|Challenge sent|Reto enviado|أُرسل التحدي
invited|Défi reçu|Challenge received|Reto recibido|تحدٍّ جديد
playNow|Jouer ma manche|Play my round|Jugar mi ronda|العب جولتي
challengeRules|Défi en différé • 24 h. Chacun joue une manche contre le Vautour au niveau 1 avec son équipement. La victoire prime, puis la précision.|Asynchronous challenge • 24 h. Each plays one round against the level 1 Vulture with their own gear. Win first, then accuracy.|Reto por turnos • 24 h. Una ronda contra el Buitre de nivel 1 con tu equipo. Primero la victoria y luego la precisión.|تحدٍّ خلال ٢٤ ساعة. يلعب كل منكما بمعداته ضد النسر في المستوى الأول. الفوز أولًا ثم الدقة.
blocked|Joueur bloqué|Blocked player|Jugador bloqueado|لاعب محظور
block|Bloquer|Block|Bloquear|حظر
unblock|Débloquer|Unblock|Desbloquear|إلغاء الحظر
blockInfo|Le salon sera fermé, l’amitié et les défis seront supprimés. Tu pourras débloquer ce joueur depuis Amis & défis.|This closes the room and removes the friendship and challenges. You can unblock the player in Friends & challenges.|Se cerrará la sala y se eliminarán la amistad y los retos. Puedes desbloquear en Amigos y retos.|ستُغلق الغرفة وتُحذف الصداقة والتحديات. يمكنك إلغاء الحظر في قسم الأصدقاء.
report|Signaler|Report|Denunciar|إبلاغ
reportInfo|Le motif et les 10 derniers messages de ce joueur seront enregistrés pour examen par le responsable du jeu.|The reason and the last 10 messages from this player will be saved for review by the game owner.|El motivo y los últimos 10 mensajes del jugador se guardarán para su revisión por el responsable del juego.|سيُحفظ السبب وآخر ١٠ رسائل من هذا اللاعب لمراجعتها من قِبل مسؤول اللعبة.
abuse|Insultes ou harcèlement|Abuse or harassment|Insultos o acoso|إساءة أو مضايقة
spam|Spam|Spam|Spam|رسائل مزعجة
cheat|Triche présumée|Suspected cheating|Posibles trampas|اشتباه بالغش
other|Autre|Other|Otro|أخرى
reported|Signalement enregistré|Report saved|Denuncia registrada|تم حفظ البلاغ
needProfile|Crée ton profil pour utiliser les amis et les défis.|Create a profile to use friends and challenges.|Crea un perfil para usar amigos y retos.|أنشئ ملفًا لاستخدام الأصدقاء والتحديات.
unavailable|Joueur indisponible ou demande déjà traitée.|Player unavailable or request already handled.|Jugador no disponible o solicitud ya gestionada.|اللاعب غير متاح أو تمت معالجة الطلب.
refresh|Actualiser|Refresh|Actualizar|تحديث
noFriends|Ajoute un joueur avec son pseudo exact ou depuis un salon privé.|Enter the exact nickname or add someone from a private chat.|Añade a alguien por su apodo exacto o desde el chat privado.|أضف لاعبًا بلقبه الدقيق أو من غرفة خاصة.
won|Victoire|Win|Victoria|فوز
lost|Défaite|Loss|Derrota|خسارة
tie|Égalité|Draw|Empate|تعادل
pending|En attente de l’autre joueur|Waiting for the other player|Esperando al otro jugador|بانتظار اللاعب الآخر
readyMatch|Défi accepté|Challenge accepted|Reto aceptado|تم قبول التحدي
play|Jouer un duel|Play a duel|Jugar un duelo|ابدأ مبارزة
shop|La boutique|Shop|Tienda|المتجر
items|Portrait, tenues, armes et duels|Portrait, outfits, weapons and duels|Retrato, ropa, armas y duelos|الصورة والملابس والأسلحة والمبارزات
on|Son activé|Sound on|Sonido activado|الصوت مفعّل
off|Son coupé|Sound off|Sonido desactivado|الصوت مكتوم
help|Comment jouer|How to play|Cómo jugar|طريقة اللعب
create|Créer mon profil|Create profile|Crear mi perfil|إنشاء ملفي
profile|Mon profil|My profile|Mi perfil|ملفي
board|Classements|Rankings|Clasificaciones|الترتيب
level|Niveau|Level|Nivel|المستوى
max|Maximum|Max|Máximo|الأقصى
duels|duels|duels|duelos|مبارزات
full|Réserve pleine|Full reserve|Reserva llena|الرصيد كامل
next|+1 dans|+1 in|+1 en|+١ بعد
title|Entre dans la vallée|Enter the valley|Entra en el valle|ادخل الوادي
name|Nom ou surnom|Name or nickname|Nombre o apodo|الاسم أو اللقب
country|Pays représenté|Country you represent|País que representas|الدولة التي تمثلها
pick|Choisis ton pays|Select your country|Elige tu país|اختر دولتك
privacy|Ton pseudo, ton drapeau et tes scores seront visibles par les autres joueurs. Tu peux modifier ton profil à tout moment.|Other players can see your nickname, flag and scores. You can edit your profile anytime.|Otros jugadores podrán ver tu apodo, bandera y puntuación. Puedes editar tu perfil cuando quieras.|سيظهر لقبك وعلمك ونتائجك للاعبين الآخرين. يمكنك تعديل ملفك في أي وقت.
save|Enregistrer|Save|Guardar|حفظ
cancel|Annuler|Cancel|Cancelar|إلغاء
guest|Continuer sans classement|Continue unranked|Continuar sin clasificación|المتابعة دون ترتيب
world|Monde|World|Mundo|العالم
by|Par pays|By country|Por país|حسب الدولة
edit|Modifier mon profil|Edit profile|Editar mi perfil|تعديل ملفي
unranked|Termine un duel pour être classé.|Finish a duel to rank.|Termina un duelo para entrar.|أكمل مبارزة لدخول الترتيب.
joinRank|Crée ton profil pour entrer au classement.|Create a profile to rank.|Crea un perfil para entrar.|أنشئ ملفًا لدخول الترتيب.
empty|Aucun duel classé pour le moment.|No ranked duels yet.|Aún no hay duelos clasificados.|لا توجد مبارزات مصنفة بعد.
rank|Rang|Rank|Puesto|الترتيب
player|Joueur|Player|Jugador|اللاعب
wins|Vict.|Wins|Victorias|الفوز
rules|Saison 1 · Duels contre l’IA. Une victoire vaut un point. Les ex æquo partagent le même rang. Essais et faux départs exclus.|Season 1 · AI duels. One point per win. Tied players share a rank. Trials and false starts excluded.|Temporada 1 · Duelos contra la IA. Un punto por victoria. Los empates comparten puesto. Sin pruebas ni salidas en falso.|الموسم الأول · مبارزات الذكاء الاصطناعي. نقطة لكل فوز. المتعادلون في نفس المركز. لا تُحتسب التجارب والبدايات الخاطئة.
chat|Discussion après le duel|Post-duel chat|Chat tras el duelo|الدردشة بعد المبارزة
ai|Le Vautour · IA|Vulture · AI|El Buitre · IA|النسر · ذكاء اصطناعي
private|Entre joueurs|Players|Jugadores|بين اللاعبين
practice|Réponses automatiques · Aucun autre joueur ici|Automatic replies · No other player here|Respuestas automáticas · Sin otros jugadores|ردود تلقائية · لا يوجد لاعب آخر هنا
gg|Bien joué !|Good game!|¡Bien jugado!|لعب رائع!
thanks|Merci !|Thanks!|¡Gracias!|شكرًا!
aim|Beau tir !|Nice shot!|¡Buen tiro!|رمية رائعة!
again|Une revanche ?|Rematch?|¿La revancha?|جولة أخرى؟
yes|Avec plaisir !|Absolutely!|¡Claro!|بكل سرور!
room|Créer un salon|Create room|Crear sala|إنشاء غرفة
join|Rejoindre|Join|Entrar|انضمام
code|Code du salon|Room code|Código de sala|رمز الغرفة
info|Deux joueurs inscrits ayant chacun terminé un duel depuis moins de 10 min. Partage ton code en privé. Le salon ferme après 10 min ou dès que l’un de vous quitte le chat.|Both players must have a profile and have finished a duel in the last 10 min. Share your code privately. The room closes after 10 min or when either player leaves.|Ambos deben tener perfil y haber terminado un duelo en los últimos 10 min. Comparte el código en privado. La sala se cierra a los 10 min o cuando alguien sale.|يجب أن ينهي كل لاعب مسجّل مبارزة خلال آخر ١٠ دقائق. شارك الرمز بشكل خاص. تُغلق الغرفة بعد ١٠ دقائق أو عند مغادرة أحدكما.
waiting|En attente du deuxième joueur…|Waiting for another player…|Esperando al otro jugador…|بانتظار اللاعب الآخر…
message|Ton message|Your message|Tu mensaje|رسالتك
send|Envoyer|Send|Enviar|إرسال
leave|Quitter le chat|Leave chat|Salir del chat|مغادرة الدردشة
closed|Salon fermé, complet ou code invalide.|Room closed, full or invalid code.|Sala cerrada, llena o código incorrecto.|الغرفة مغلقة أو ممتلئة أو الرمز غير صحيح.
eligible|Termine un duel avec un profil et attends la mise à jour du score.|Finish a duel with a profile and wait for your score to sync.|Completa un duelo con perfil y espera la actualización.|أكمل مبارزة بملف مسجل وانتظر تحديث النتائج.
limit|Envoi trop rapide ou limite de 80 messages atteinte.|Too fast or 80-message limit reached.|Demasiado rápido o límite de 80 mensajes alcanzado.|الإرسال سريع جدًا أو بلغت حد ٨٠ رسالة.
error|Connexion indisponible.|Connection unavailable.|Conexión no disponible.|الاتصال غير متاح.
you|Toi|You|Tú|أنت
copy|Copier|Copy|Copiar|نسخ
copied|Copié|Copied|Copiado|تم النسخ
close|Fermer|Close|Cerrar|إغلاق
language|Langue|Language|Idioma|اللغة`
const dict=Object.fromEntries(lines.split('\n').map(l=>{const [key,...v]=l.split('|');return [key,v]}))
const languages=['fr','en','es','ar']
let code=navigator.language.slice(0,2)
try{code=localStorage.getItem('vv-lang')||code}catch{}
if(!languages.includes(code))code='fr'
const t=key=>dict[key]?.[languages.indexOf(code)]||key
document.documentElement.lang=code
for(const id of ['home','league','talk']){
 const el=document.getElementById(id);el.dir=code==='ar'?'rtl':'ltr'
}
for(const el of document.querySelectorAll('.languages')){
 for(const [i,name] of ['Français','English','Español','العربية'].entries())el.add(new Option(name,languages[i]))
 el.value=code;el.ariaLabel=t('language')
 el.onchange=()=>{try{localStorage.setItem('vv-lang',el.value);location.reload()}catch{}}
}
for(const [selector,key] of Object.entries({'#start strong':'play','#equipment strong':'shop','#equipment small':'items','#help':'help','#sound':'on','#identity':'create','#standings':'board','#signup p':'privacy','#world':'world','#national':'by','#board>p:last-of-type':'rules','#openTalk':'chat','#leagueTitle':'title'}))document.querySelector(selector).textContent=t(key)
document.getElementById('closeLeague').ariaLabel=t('close')
document.getElementById('nickname').placeholder='Billy'
document.querySelectorAll('#signup label').forEach((el,i)=>el.firstChild.nodeValue=t(i?'country':'name'))
return {code,t}
})()
