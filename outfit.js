const shades=['#ffdfc2','#f1b385','#d58d59','#ae6741','#80472f','#522e26'];
const hairTones=['#241920','#683925','#b6592b','#dfac54','#b1aba0'];
const optionsVV=[['Teint',shades],['Visage',['Ovale','Carré','Fin','Rond']],['Cheveux',hairTones],['Barbe',['Rasé','Moustache','Barbe','Bouc']]];
let identity=[1,0,0,1];
try{
 const saved=JSON.parse(localStorage.getItem('vv-face'));
 if(Array.isArray(saved)&&saved.length===4&&optionsVV.every((o,i)=>Number.isInteger(saved[i])&&o[1][saved[i]]))identity=saved
}catch{}
function faceVV(){
 const [skin,shape,hair,beard]=identity,fill=shades[skin],ink=hairTones[hair];
 const chin=['Q133 108 100 111 Q67 108 65 79','L127 103 110 110 90 110 73 103 65 79','L119 101 100 113 81 101 65 79','C138 124 62 124 65 79'][shape];
 const moustache='<path fill="'+ink+'" d="M100 86Q88 83 77 94Q89 98 100 91Q111 98 123 94Q112 83 100 86Z" stroke-width="1.5"/>';
 return `<g transform="translate(100 0) scale(${[1,1.06,.92,1.04][shape]} 1) translate(-100 0)">
 <g fill="${fill}"><ellipse cx="64" cy="73" rx="8" ry="11"/><ellipse cx="136" cy="73" rx="8" ry="11"/>
 <path d="M65 45H135V79${chin}Z"/></g>
 <path fill="#482017" stroke="none" opacity=".22" d="M65 46H135V70Q102 57 65 70ZM65 67Q74 98 103 108Q66 106 65 67"/>
 <path fill="${ink}" d="M61 49V75L69 69 75 55H125L131 69 139 75V49Z"/>
 ${[0,1].map(n=>`<g transform="${n?'translate(200 0) scale(-1 1)':''}"><path fill="#fff3db" stroke-width="2" d="M74 71Q82 ${[65,66,68,64][shape]} 94 72Q84 80 74 71Z"/><circle cx="85" cy="72" r="3" stroke="none"/><path stroke="${ink}" stroke-width="4" d="M74 63L93 ${[66,68,65,64][shape]}"/></g>`).join('')}
 <path fill="none" stroke="#351817" stroke-width="2" d="M100 72L96 82 103 83M90 95Q100 98 110 95"/>
 ${beard===2?`<path fill="${ink}" d="M65 75L79 91 91 99H109L121 91 135 75 129 101 100 118 71 101Z"/>`:beard===3?`<path fill="${ink}" d="M87 98Q100 103 113 98L109 110 100 115 91 110Z"/>`:''}
 ${beard?moustache:''}</g>`
}
const stylesVV=[
 ['Chapeaux','Prairie','Sable','Gambler','Cavalier','Minuit'],
 ['Foulards','Rouille','Lagune','Safran','Orage','Rubis'],
 ['Vestes','Pisteur','Rio Grande','Arizona','Marshal','Nuit noire'],
 ['Ceinturons','Cuir brut','Cuivre','Bison','Argent','Or impérial'],
 ['Pantalons','Denim','Dunes','Indigo','Cendre','Ébène'],
 ['Bottes','Rodéo','Fauve','Éperons','Nevada','Serpent'],
 ['Gants','Ranch','Daim','Sierra','Coyote','As de pique']
];
const dyes=[
 ['#885032','#efce8d','#992d2c','#204967','#23202b'],
 ['#cb3621','#03ada2','#ffc131','#5c59af','#990c36'],
 ['#995633','#157875','#d27d31','#274c80','#252433'],
 ['#744028','#b95522','#39221b','#728499','#c68c27'],
 ['#416285','#b28b61','#264277','#666575','#242233'],
 ['#652e18','#c77832','#712324','#27515b','#191c26'],
 ['#66331f','#db994c','#8b2437','#35546c','#211a28']
];
function cowboy(look,portrait=false){
 const [h,f,j,b,p,s,g]=look.map((n,i)=>dyes[i][n]);
 const [H,F,J,B,P,S,G]=look;
 const gold='#ffd074',metal=B===3?'#d4e5e9':gold;
 const sym=shape=>shape+'<g transform="translate(200 0) scale(-1 1)">'+shape+'</g>';
 const star=(x,y,r)=>`<path fill="${gold}" transform="translate(${x} ${y}) scale(${r/10})" stroke-width="1" d="M0 -11 L3 -4 11 -3 5 2 7 10 0 6 -7 10 -5 2 -11 -3 -3 -4Z"/>`;
 return `<svg role="img" aria-label="Ton personnage" viewBox="${portrait?'35 1 130 130':'0 0 200 330'}" xmlns="http://www.w3.org/2000/svg">
 <ellipse cx="100" cy="311" rx="88" ry="12" opacity=".28"/>
 <g stroke="#281821" stroke-linejoin="round" stroke-linecap="round" stroke-width="3">
 ${sym(`<path fill="${p}" d="M57 166H102L100 201 87 240 80 275 40 270 42 228Z"/>
 <path fill="#140f24" opacity=".32" stroke="none" d="M92 180L99 201 86 244 55 241 76 234 68 225 80 224Z"/>
 <path fill="none" stroke="#fff1bc" opacity=".46" stroke-width="2" d="M62 197L49 230 52 242"/>
 <path fill="${s}" d="M37 239L60 246 88 240 76 292 80 303 73 313H14Q7 303 20 297L39 286Z"/>
 <path fill="#342128" d="M13 307L78 305V315H55L53 311 15 315Z"/>
 <path fill="none" stroke="${S>1?gold:'#db935d'}" d="M39 246L59 253 84 247M40 286L76 294"/>
 ${S>0?'<path fill="none" stroke="#f6c078" d="M49 259L57 278 72 257"/>':''}
 ${S>=2?star(73,292,7):''}`)}
 ${J>1?sym(`<path fill="${j}" d="M58 141L17 237 55 224 80 178Z"/>`):''}
 <path fill="#fae2ad" d="M62 93H138L143 168H57Z"/>
 ${sym(`<path fill="${j}" d="M80 88L51 98Q39 101 34 119L19 164 47 176 61 138 54 175 91 169 99 142Z"/>
 <path fill="#140e25" opacity=".35" stroke="none" d="M51 112L63 147 56 166 48 159 32 152 47 153 38 146 48 146Z"/>
 <path fill="${J===4?'#a13228':j}" d="M75 87L53 103 69 113 62 119 98 148Z"/>
 <path fill="none" stroke="${J>1?gold:'#edba81'}" stroke-width="2" d="M65 124L93 147M42 110L35 131"/>
 <path fill="${g}" d="M18 162L49 170 43 184Q52 195 44 199L39 197 35 205Q12 205 14 187L20 178Z"/>
 <path stroke="${G>0?gold:'#b77851'}" d="M21 172L44 178M24 190L22 198M31 192L29 200"/>
 ${G>2?star(33,173,6):''}
 <circle cx="86" cy="155" r="3" fill="${gold}"/>`)}
 ${J>=3?star(128,133,11):''}
 <path fill="${b}" d="M53 164Q100 174 147 164L148 182Q100 191 52 182Z"/>
 ${sym([62,73,82].map(x=>`<circle cx="${x}" cy="175" r="2" fill="${metal}" stroke-width="1"/>`).join(''))}
 <rect x="83" y="165" width="34" height="24" rx="${B%2?4:11}" fill="${metal}"/>
 ${B?star(100,177,9):'<path d="M93 173L97 181 101 173 105 181 109 173" fill="none"/>'}
 <path fill="${f}" d="M73 80L128 86 152 80 138 97 158 109 128 103 99 ${F>1?139:126} 65 96Z"/>
 <path d="M78 99L99 115 119 101" stroke="${F?gold:'#762220'}" fill="none"/>
 ${F>=2?star(99,123,5):''}
 ${faceVV()}
 <path fill="${h}" d="M55 46L${H===2?'57 12Q100 5 143 12':'68 11Q75 3 99 13Q126 2 133 13'}L145 46Z"/>
 <path fill="${H===3?'#da9a3e':'#42232a'}" d="M60 31Q100 39 140 31L144 44H56Z"/>
 <path fill="${h}" d="M10 ${H===2?39:19}Q44 48 100 41Q156 48 190 ${H===2?39:19}Q191 62 100 57Q9 62 10 ${H===2?39:19}Z"/>
 <path stroke="#ffda91" fill="none" stroke-width="2" d="M22 42Q52 54 100 51Q148 54 178 42"/>
 ${H?star(100,38,12):''}
 ${H===4?'<path fill="#ca3929" d="M135 37Q140 1 169 5L156 19 159 20Z"/>':''}
 </g></svg>`
}
