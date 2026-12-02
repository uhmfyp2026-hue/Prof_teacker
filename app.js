import {firebaseConfig as C} from './firebase-config.js';
const G='https://www.gstatic.com/firebasejs/10.12.2/';
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const STATUS=['Not contacted','Emailed','Follow-up sent','Replied','Interview','Rejected','Accepted'];
const OPEN=['Not contacted','Emailed','Follow-up sent'];
const DONE=['Replied','Interview','Rejected','Accepted'];
const DOCS=['CV','SOP','Transcripts','Recommendation letters','Research proposal'];
const DEFT=[
{id:'t1',name:'First email',subject:'Prospective MS student interested in your work on {Area}',body:'Dear Professor {LastName},\n\nMy name is {MyName}, a final-year student at {MyUni}. I read your paper "{Paper}" with great interest, and I am drawn to your work on {Area}.\n\nMy final-year project applies parameter-efficient fine-tuning to adapt pretrained CNNs (ResNet50, VGG16, MobileNetV2, DenseNet) to a small medical imaging dataset under limited data and compute. I have also built ML models for wearable-based fatigue detection that a research collaborator deployed on edge devices. Papers on both are in preparation.\n\nI am applying for MS positions and would like to know whether you are accepting students in your group at {University}. I have attached my CV.\n\nThank you for your time.\n\nSincerely,\n{MyName}'},
{id:'t2',name:'Follow-up',subject:'Re: Prospective MS student interested in your work on {Area}',body:'Dear Professor {LastName},\n\nI am following up on my earlier email about MS opportunities in your group at {University}. I understand how busy you must be, and I would be grateful for any guidance, even a short reply.\n\nThank you again for your time.\n\nSincerely,\n{MyName}'},
{id:'t3',name:'Thank you',subject:'Thank you',body:'Dear Professor {LastName},\n\nThank you for your reply. I appreciate the time you took to respond.\n\nSincerely,\n{MyName}'}];
const ME={name:'Umer Shahmeer',uni:'Riphah International University'};
const CV_ABOUT=`Final-year Computer Science student (Oct 2022 to present) at Riphah International University, Islamabad.
Final Year Project: Brain Tumor Detection and Classification web app using Parameter-Efficient Fine-Tuning (PEFT) to adapt pretrained CNNs (ResNet50, VGG16, MobileNetV2, DenseNet) to a small, domain-specific medical imaging dataset under limited data and compute. Findings are being compiled into a paper, "Parameter-Efficient Fine-Tuning for Brain Tumor Classification" (in preparation, not yet published). The FYP will be presented at a conference.
Wearable-based fatigue monitoring: developed ML models for fatigue detection from EmotiBit physiological signals, deployed on edge devices by a research collaborator. Paper in preparation.
Research interests: deep learning and computer vision in real-world, data-constrained domains; efficient model adaptation and PEFT; AI for medical imaging; trustworthy, robust and generalizable AI; AI/ML for construction safety and emerging technologies; wearable-based fatigue monitoring and human state detection; embedded AI and edge computing for autonomous systems. Wants to build on computer vision and deep learning with reinforcement learning and embodied AI (autonomous driving and robotics).
Other projects: AI Code Reviewer and Debugger (LLM APIs), Emotion Detector, FitsAbroad.com e-commerce site, FTP server, C++ and web applications.
Experience: Chairperson and Web Master, IEEE Riphah International University (2024 to present); Web Master, Lovely Coupon / FitsAbroad.com (2023 to present); internships in game development (AIRIDEV), UI/UX (CodeAlpha) and full-stack development (DecodeLabs) in 2026.
Skills: Python, C++, machine learning and data science, full-stack web development, UI/UX, database management (including MongoDB), computer networks, data structures and algorithms.`;
let user=null,P=[],S={followDays:[7,14,21],myName:'',myUni:'',templates:DEFT,ai:{}},view='dash',M=null,unsubs=[],F={q:'',st:'',co:'',pr:'',tag:'',sort:'due'};
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36);
const td=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const dd=(a,b)=>Math.round((new Date(b)-new Date(a))/864e5);
const addD=(d,n)=>{const x=new Date(d);x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
const sent=p=>(p.emails||[]).filter(e=>e.kind==='sent').sort((a,b)=>a.date<b.date?-1:1);
const last=p=>{const s=sent(p);return s.length?s[s.length-1].date:null};
const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2200)};
function fu(p){const s=sent(p);if(!s.length||DONE.includes(p.status))return null;const f=S.followDays;if(s.length>f.length)return{done:1};let d=addD(s[s.length-1].date,f[s.length-1]);if(p.snooze&&p.snooze>d)d=p.snooze;return{date:d,days:dd(td(),d)}}
const fuB=f=>!f?'—':f.done?'<small>No more follow-ups</small>':f.days<0?`<span class="late">Overdue ${-f.days}d</span><small>${f.date}</small>`:f.days===0?'<span class="soon">Due today</span>':`<span class="${f.days<=2?'soon':''}">In ${f.days}d</span><small>${f.date}</small>`;
function setup(){const e=!C.apiKey||C.apiKey.startsWith('PASTE');$('#setup').hidden=!e;return !e}
// ---------- Firebase ----------
let A,D,auth,db;
if(setup()){
 const [{initializeApp},a,d]=await Promise.all([import(G+'firebase-app.js'),import(G+'firebase-auth.js'),import(G+'firebase-firestore.js')]);
 A=a;D=d;const app=initializeApp(C);auth=A.getAuth(app);
 db=D.initializeFirestore(app,{localCache:D.persistentLocalCache({tabManager:D.persistentMultipleTabManager()})});
 A.onAuthStateChanged(auth,u=>{
  user=u;unsubs.forEach(f=>f());unsubs=[];
  $('#auth').hidden=!!u;$('#app').hidden=!u;if(!u){P=[];return}
  unsubs.push(D.onSnapshot(D.collection(db,'users',u.uid,'profs'),s=>{P=s.docs.map(x=>x.data());render()}));
  unsubs.push(D.onSnapshot(D.doc(db,'users',u.uid,'meta','settings'),s=>{if(s.exists())S={...S,...s.data()};render()}));
 });
}else{$('#auth').hidden=false}
const saveP=p=>D.setDoc(D.doc(db,'users',user.uid,'profs',p.id),p);
const saveS=()=>D.setDoc(D.doc(db,'users',user.uid,'meta','settings'),S);
const authMsg=m=>$('#authMsg').textContent=m;
async function authAct(act){
 if(!auth)return;const e=$('#em').value.trim(),p=$('#pw').value;authMsg('');
 try{
  if(act==='signin')await A.signInWithEmailAndPassword(auth,e,p);
  else if(act==='signup')await A.createUserWithEmailAndPassword(auth,e,p);
  else if(act==='reset'){if(!e)return authMsg('Enter your email first.');await A.sendPasswordResetEmail(auth,e);authMsg('Password reset email sent.')}
 }catch(x){authMsg(x.code==='auth/invalid-credential'?'Wrong email or password.':x.code==='auth/email-already-in-use'?'Account exists. Use Sign in.':x.code==='auth/weak-password'?'Password needs 6+ characters.':x.message)}
}
$('#authForm').addEventListener('submit',e=>{e.preventDefault();authAct('signin')});
// ---------- Helpers ----------
function fill(t,p){const nm=(p.name||'').replace(/^(prof\.?|professor|dr\.?)\s+/i,'').trim();const area=(p.areas||'').split(',')[0].trim();
 const m={ProfName:p.name,LastName:nm.split(/\s+/).pop(),University:p.uni,Area:area||'your research area',Paper:p.paper||'[paper title]',MyName:S.myName||ME.name,MyUni:S.myUni||ME.uni};
 return {subject:t.subject.replace(/\{(\w+)\}/g,(x,k)=>m[k]??x),body:t.body.replace(/\{(\w+)\}/g,(x,k)=>m[k]??x)}}
function applyLog(p,e){const n=sent(p).length;if(e.kind==='sent'&&OPEN.includes(p.status))p.status=n>1?'Follow-up sent':'Emailed';if(e.kind==='reply'&&OPEN.includes(p.status))p.status='Replied'}
const dup=p=>P.find(x=>x.id!==p.id&&((p.email&&x.email&&x.email.toLowerCase()===p.email.toLowerCase())||(x.name.toLowerCase()===p.name.toLowerCase()&&(x.uni||'').toLowerCase()===(p.uni||'').toLowerCase())));
function csvParse(t){const r=[];let row=[],c='',q=false;for(let i=0;i<t.length;i++){const h=t[i];if(q){if(h=='"'){if(t[i+1]=='"'){c+='"';i++}else q=false}else c+=h}else if(h=='"')q=true;else if(h==','){row.push(c);c=''}else if(h=='\n'||h=='\r'){if(h=='\r'&&t[i+1]=='\n')i++;row.push(c);c='';if(row.some(x=>x))r.push(row);row=[]}else c+=h}row.push(c);if(row.some(x=>x))r.push(row);return r}
const cell=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
function dl(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
// ---------- Views ----------
const NAV=[['dash','Dashboard'],['list','Professors'],['board','Board'],['tpl','Templates'],['set','Settings']];
function render(){
 if(!user)return;
 $('#nav').innerHTML=NAV.map(([k,l])=>`<button data-act="view" data-v="${k}" class="${view===k?'on':''}">${l}</button>`).join('');
 const m=$('#main');
 m.innerHTML=({dash:vDash,list:vList,board:vBoard,tpl:vTpl,set:vSet})[view]();
 if(view==='list')rows();
}
function bars(items){const mx=Math.max(1,...items.map(i=>i[1]));return items.length?items.map(([l,n])=>`<div class="bar"><span>${esc(l)}</span><i style="width:${n/mx*60}%"></i><span>${n}</span></div>`).join(''):'<p class="empty">No data yet.</p>'}
function vDash(){
 const n=P.length,c=P.filter(p=>sent(p).length),r=P.filter(p=>(p.emails||[]).some(e=>e.kind==='reply')||DONE.includes(p.status));
 const dueL=P.map(p=>({p,f:fu(p)})).filter(x=>x.f&&!x.f.done&&x.f.days<=7).sort((a,b)=>a.f.days-b.f.days);
 const dl=P.filter(p=>p.deadline&&p.deadline>=td()).sort((a,b)=>a.deadline<b.deadline?-1:1).slice(0,6);
 const wk=[...Array(8)].map((_,i)=>[i===0?'This week':i+'w ago',0]);P.forEach(p=>sent(p).forEach(e=>{const w=Math.floor(dd(e.date,td())/7);if(w>=0&&w<8)wk[w][1]++}));
 const co={};P.forEach(p=>{if(p.country)co[p.country]=(co[p.country]||0)+1});
 const stc=STATUS.map(s=>[s,P.filter(p=>p.status===s).length]);
 return `<h2>Did I already email them?</h2><div class="panel"><input id="qc" placeholder="Type a name, university or email" autocomplete="off"><div id="qcr"></div></div>
 <h2>Overview</h2><div class="grid">
 <div class="stat"><b>${n}</b><span>Professors saved</span></div>
 <div class="stat"><b>${P.filter(p=>p.status==='Not contacted').length}</b><span>Not contacted yet</span></div>
 <div class="stat"><b>${c.length}</b><span>Emailed</span></div>
 <div class="stat"><b>${dueL.filter(x=>x.f.days<=0).length}</b><span>Follow-ups due now</span></div>
 <div class="stat"><b>${r.length}</b><span>Replies</span></div>
 <div class="stat"><b>${c.length?Math.round(r.length/c.length*100):0}%</b><span>Reply rate</span></div></div>
 <h2>Follow-ups (next 7 days and overdue)</h2><div class="panel">${dueL.length?`<table><tbody>${dueL.map(({p,f})=>`<tr data-act="open" data-id="${p.id}"><td><b>${esc(p.name)}</b><small>${esc(p.uni||'')}</small></td><td>Last email ${last(p)}<small>${dd(last(p),td())} days ago</small></td><td>${fuB(f)}</td></tr>`).join('')}</tbody></table>`:'<p class="empty">Nothing due. Add professors and log the emails you send.</p>'}</div>
 <div class="two"><div><h2>Application deadlines</h2><div class="panel">${dl.length?dl.map(p=>`<div class="log" data-act="open" data-id="${p.id}" style="cursor:pointer"><b>${p.deadline}</b><span>${esc(p.name)}, ${esc(p.uni||'')}</span><small>in ${dd(td(),p.deadline)}d</small></div>`).join(''):'<p class="empty">No upcoming deadlines.</p>'}</div></div>
 <div><h2>Emails sent per week</h2><div class="panel">${bars(wk)}</div></div>
 <div><h2>Pipeline</h2><div class="panel">${bars(stc)}</div></div>
 <div><h2>By country</h2><div class="panel">${bars(Object.entries(co).sort((a,b)=>b[1]-a[1]).slice(0,8))}</div></div></div>`;
}
function vList(){
 const co=[...new Set(P.map(p=>p.country).filter(Boolean))].sort(),tg=[...new Set(P.flatMap(p=>(p.tags||'').split(',').map(t=>t.trim()).filter(Boolean)))].sort();
 const o=(a,v,l)=>`<option value="">${l}</option>`+a.map(x=>`<option ${x===v?'selected':''}>${esc(x)}</option>`).join('');
 return `<h2>Professors</h2><div class="filters">
 <input id="fq" placeholder="Search" value="${esc(F.q)}">
 <select id="fst">${o(STATUS,F.st,'All statuses')}</select><select id="fco">${o(co,F.co,'All countries')}</select>
 <select id="fpr">${o(['A','B','C'],F.pr,'All priorities')}</select><select id="ftag">${o(tg,F.tag,'All tags')}</select>
 <select id="fso">${[['due','Sort: follow-up date'],['name','Sort: name'],['last','Sort: last emailed'],['prio','Sort: priority']].map(([k,l])=>`<option value="${k}" ${F.sort===k?'selected':''}>${l}</option>`).join('')}</select></div>
 <div class="panel"><table class="rs"><thead><tr><th>Professor</th><th>University</th><th>Status</th><th>Last emailed</th><th>Follow-up</th><th>Priority</th></tr></thead><tbody id="rows"></tbody></table></div>`;
}
function rows(){
 const q=F.q.toLowerCase();
 let L=P.filter(p=>(!q||[p.name,p.uni,p.email,p.areas,p.tags,p.notes].join(' ').toLowerCase().includes(q))&&(!F.st||p.status===F.st)&&(!F.co||p.country===F.co)&&(!F.pr||p.priority===F.pr)&&(!F.tag||(p.tags||'').split(',').map(t=>t.trim()).includes(F.tag)));
 const key={due:p=>{const f=fu(p);return f&&!f.done?f.date:'9999'},name:p=>p.name.toLowerCase(),last:p=>last(p)?''+(99999999-parseInt(last(p).replace(/-/g,''))):'~',prio:p=>p.priority||'Z'}[F.sort];
 L.sort((a,b)=>key(a)<key(b)?-1:key(a)>key(b)?1:0);
 $('#rows').innerHTML=L.length?L.map(p=>{const l=last(p);return `<tr data-act="open" data-id="${p.id}"><td><b>${esc(p.name)}</b><small>${esc(p.email||'')}</small></td><td>${esc(p.uni||'')}<small>${esc(p.country||'')}</small></td><td><span class="b s${STATUS.indexOf(p.status)}">${p.status}</span></td><td>${l?`${l}<small>${dd(l,td())}d ago</small>`:'—'}</td><td>${fuB(fu(p))}</td><td>${p.priority||''}</td></tr>`}).join(''):'<tr><td colspan="6" class="empty">No professors match. Use "Add professor" to start your list.</td></tr>';
}
function vBoard(){
 return `<h2>Board</h2><p class="empty" style="padding:0 0 8px">Drag a card to change its status (on mobile, open a card and change the status there).</p><div class="board">${STATUS.map(s=>`<div class="col" data-st="${s}"><h3>${s} (${P.filter(p=>p.status===s).length})</h3>${P.filter(p=>p.status===s).map(p=>`<div class="card" draggable="true" data-act="open" data-id="${p.id}"><b>${esc(p.name)}</b><small>${esc(p.uni||'')} ${p.priority?'· '+p.priority:''}</small>${last(p)?`<small>Emailed ${last(p)}</small>`:''}</div>`).join('')}</div>`).join('')}</div>`;
}
function vTpl(){
 return `<h2>Email templates</h2><p class="empty" style="padding:0 0 8px">Placeholders: {ProfName} {LastName} {University} {Area} {Paper} {MyName} {MyUni}</p>
 ${S.templates.map((t,i)=>`<div class="panel" style="margin-bottom:10px"><label>Name<input id="tn${i}" value="${esc(t.name)}"></label><label>Subject<input id="ts${i}" value="${esc(t.subject)}"></label><label>Body<textarea id="tb${i}" style="min-height:170px">${esc(t.body)}</textarea></label><p><button class="danger" data-act="deltpl" data-i="${i}">Delete template</button></p></div>`).join('')}
 <div class="row"><button class="primary" data-act="savetpl">Save templates</button><button data-act="addtpl">Add template</button><button data-act="resettpl">Reset to default templates</button></div>`;
}
function vSet(){
 return `<h2>Settings</h2><div class="panel"><div class="fg"><label>Your name (used in templates)<input id="sn" value="${esc(S.myName||ME.name)}"></label><label>Your university<input id="su" value="${esc(S.myUni||ME.uni)}"></label>
 <label>Follow-up gaps in days<input id="sf" value="${S.followDays.join(', ')}"><small>7, 14, 21 means: follow up 7 days after the 1st email, 14 days after the 2nd, 21 after the 3rd, then stop.</small></label></div><button class="primary" data-act="saveset">Save settings</button></div>
 <h2>AI screenshot import</h2><div class="panel"><div class="fg"><label>Provider<select id="ap"><option value="gemini" ${ai().provider==='gemini'?'selected':''}>Google Gemini (free key)</option><option value="anthropic" ${ai().provider==='anthropic'?'selected':''}>Anthropic Claude (paid key)</option></select></label>
 <label>API key<input id="ak" type="password" value="${esc(ai().key)}" autocomplete="off"></label><label>Model (optional)<input id="am" value="${esc(ai().model)}" placeholder="${ai().provider==='anthropic'?'claude-sonnet-4-6':'gemini-2.5-flash'}"></label></div>
 <label>About me (the AI uses this to personalize drafts: degree, GPA, projects, skills, research interests)<textarea id="aa" style="min-height:120px">${esc(ai().about)}</textarea></label>
 <small style="margin-top:6px">Screenshots are sent to the provider you choose. Your key is saved in your private account so it works on all devices. Use a key with a low spending limit. Gemini keys: aistudio.google.com/apikey. Anthropic keys: console.anthropic.com.</small></div>
 <h2>Backup and import</h2><div class="panel"><div class="row"><button data-act="expcsv">Export CSV</button><button data-act="expjson">Export JSON backup</button><button data-act="expics">Export follow-ups to calendar (.ics)</button>
 <label style="margin:0"><button type="button" onclick="this.nextElementSibling.click()">Import CSV or JSON</button><input type="file" id="imp" accept=".csv,.json" hidden></label></div>
 <small style="margin-top:8px">CSV columns: name, university, country, department, email, website, scholar, areas, paper, status, priority, tags, deadline, funding, notes. Existing emails are skipped.</small></div>
 <h2>Account</h2><div class="panel">Signed in as <b>${esc(user.email)}</b>. Your data is stored in your account and stays until you delete it.</div>`;
}
// ---------- Modal ----------
function modal(){
 const p=M,l=(p.emails||[]).slice().sort((a,b)=>a.date<b.date?1:-1),t=S.templates;
 const inp=(k,lb,ty='text')=>`<label>${lb}<input id="f_${k}" type="${ty}" value="${esc(p[k])}"></label>`;
 const f=fu(p);
 $('#modal').hidden=false;
 $('#modal').innerHTML=`<div class="sheet"><div class="row" style="justify-content:space-between"><h2 style="margin:0">${p.isNew?'Add professor':esc(p.name)}</h2><button data-act="close">Close</button></div>
 ${p.isNew?'':`<p>${f&&!f.done?`Next follow-up: ${fuB(f)}`:''}</p>`}
 <div class="fg">${inp('name','Name *')}${inp('uni','University')}${inp('country','Country')}${inp('dept','Department / lab')}${inp('email','Email','email')}${inp('web','Website','url')}${inp('scholar','Google Scholar link','url')}${inp('areas','Research areas (comma separated)')}${inp('paper','Paper to mention in email')}${inp('tags','Tags (comma separated)')}${inp('deadline','Application deadline','date')}${inp('funding','Funding / scholarship info')}
 <label>Status<select id="f_status">${STATUS.map(s=>`<option ${s===p.status?'selected':''}>${s}</option>`).join('')}</select></label>
 <label>Priority<select id="f_priority">${['A','B','C'].map(s=>`<option ${s===p.priority?'selected':''}>${s}</option>`).join('')}</select></label></div>
 <label>Notes<textarea id="f_notes">${esc(p.notes)}</textarea></label>
 <h3 style="margin-top:14px">Documents sent</h3><div class="chk">${DOCS.map((d,i)=>`<label><input type="checkbox" id="d_${i}" ${p.docs?.[d]?'checked':''}>${d}</label>`).join('')}</div>
 <h3 style="margin-top:16px">Compose email</h3><div class="fg"><label>Template<select id="ct">${p._draft?'<option value="ai" selected>AI draft</option>':''}${t.map((x,i)=>`<option value="${i}">${esc(x.name)}</option>`).join('')}</select></label></div>
 <label>Subject<input id="csu"></label><label>Body<textarea id="cb" style="min-height:200px"></textarea></label>
 <div class="row" style="margin-top:8px"><button data-act="gmail">Open in Gmail</button><button data-act="mailto">Open in mail app</button><button data-act="copy">Copy text</button><button data-act="aidraft">Write AI draft</button><button class="primary" data-act="marksent">Mark as sent today</button></div>
 <h3 style="margin-top:16px">Email history</h3>${l.length?l.map(e=>`<div class="log"><b>${e.date}</b><span class="b ${e.kind==='sent'?'s1':'s3'}">${e.kind==='sent'?'Sent':'Reply'}</span><span style="flex:1">${esc(e.subject||'')}<small>${esc(e.note||'')}</small></span><button data-act="dellog" data-id="${e.id}">Remove</button></div>`).join(''):'<p class="empty">Nothing logged yet.</p>'}
 <div class="fg"><label>Type<select id="lk"><option value="sent">Sent</option><option value="reply">Reply received</option></select></label><label>Date<input id="ld" type="date" value="${td()}"></label><label>Subject / note<input id="ln"></label></div><button data-act="addlog">Add to history</button>
 <div class="sticky"><button class="primary" data-act="saveprof">Save</button><button data-act="snooze">Snooze follow-up 3 days</button>${p.isNew?'':'<button class="danger" data-act="delprof">Delete professor</button>'}</div></div>`;
 compose();
}
function rd(){const g=k=>$('#f_'+k).value.trim();['name','uni','country','dept','email','web','scholar','areas','paper','tags','deadline','funding','status','priority','notes'].forEach(k=>M[k]=g(k));M.docs={};DOCS.forEach((d,i)=>M.docs[d]=$('#d_'+i).checked);return M}
function compose(){if($('#ct').value==='ai'&&M._draft){$('#csu').value=M._draft.subject;$('#cb').value=M._draft.body;return}const t=S.templates[+$('#ct').value];if(!t)return;const x=fill(t,rd());$('#csu').value=x.subject;$('#cb').value=x.body}
async function commit(){const p=rd();if(!p.name){toast('Name is required');return false}
 if(p.isNew){const d=dup(p);if(d&&!confirm(`You already have "${d.name}" (${d.uni||''}) in your list. Save anyway?`))return false}
 const o={...p};delete o.isNew;delete o._draft;try{await saveP(o);p.isNew=false;return true}catch(e){toast('Could not save: '+e.message);return false}}
const close=()=>{$('#modal').hidden=true;M=null};
const mail=()=>({to:$('#f_email').value.trim(),su:$('#csu').value,b:$('#cb').value});
// ---------- AI screenshot ----------
const ai=()=>{const a={provider:'gemini',key:'',model:'',about:'',...(S.ai||{})};a.about=a.about||CV_ABOUT;return a};
async function shrink(file){const b=await createImageBitmap(file),k=Math.min(1,1800/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);c.getContext('2d').drawImage(b,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.85).split(',')[1]}
async function callAI(img,p){
 const a=ai();if(!a.key)throw new Error('Add your AI key in Settings first.');
 const me=`Student: ${S.myName||ME.name}, ${S.myUni||ME.uni}. Background: ${a.about||'(not provided)'}`;
 const known=p?`\nKnown professor info: ${JSON.stringify({name:p.name,university:p.uni,country:p.country,department:p.dept,areas:p.areas,paper:p.paper,notes:p.notes})}`:'';
 const prompt=`You help a student write cold emails to professors about MS positions.${img?' The image is a screenshot of a professor page or profile. Read it carefully.':''}${known}
${me}
Return ONLY a JSON object with these keys: name, university, country, department, email, website, areas (comma separated research topics), paper (one recent paper title only if clearly visible, else empty), notes (one line summary of the research), subject, body.
Rules: copy the email exactly as shown, empty string if not visible. Never invent facts, emails or paper titles. The email draft: 170-220 words, polite and specific to the professor's research topics. From the student's background, pick the 2 or 3 items most relevant to this professor's research and connect them explicitly (for example PEFT and efficient model adaptation, edge deployment, medical imaging, computer vision); do not list everything. Use only facts from the student's background above. Papers that are in preparation must be described as in preparation, never as published or accepted. Do not mention labs or projects that are not on the screenshot or in the professor info. Ask whether MS positions are available, say the CV is attached, address "Dear Professor <LastName>", and end with the student's name and university. Plain text, no markdown.`;
 let txt;
 if(a.provider==='anthropic'){
  const content=[...(img?[{type:'image',source:{type:'base64',media_type:'image/jpeg',data:img}}]:[]),{type:'text',text:prompt}];
  const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':a.key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:a.model||'claude-sonnet-4-6',max_tokens:1500,messages:[{role:'user',content}]})});
  const j=await r.json();if(!r.ok)throw new Error(j.error?.message||'AI request failed');txt=j.content.map(x=>x.text||'').join('');
 }else{
  const parts=[...(img?[{inline_data:{mime_type:'image/jpeg',data:img}}]:[]),{text:prompt}];
  const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${a.model||'gemini-2.5-flash'}:generateContent?key=${encodeURIComponent(a.key)}`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({contents:[{parts}],generationConfig:{responseMimeType:'application/json'}})});
  const j=await r.json();if(!r.ok)throw new Error(j.error?.message||'AI request failed');txt=(j.candidates?.[0]?.content?.parts||[]).map(x=>x.text||'').join('');
 }
 const m=txt.match(/\{[\s\S]*\}/);if(!m)throw new Error('AI did not return a readable answer. Try again.');return JSON.parse(m[0]);
}
async function fromShot(file){
 if(!ai().key){toast('Add your AI key in Settings first');view='set';return render()}
 toast('Reading screenshot…');
 try{
  const r=await callAI(await shrink(file),null),areas=Array.isArray(r.areas)?r.areas.join(', '):(r.areas||'');
  let p={id:uid(),status:'Not contacted',priority:'B',emails:[],docs:{},isNew:true,name:r.name||'',uni:r.university||'',country:r.country||'',dept:r.department||'',email:r.email||'',web:r.website||'',areas,paper:r.paper||'',notes:r.notes||''};
  const d=p.name?dup(p):null;
  if(d){p=JSON.parse(JSON.stringify(d));toast(`Already in your list. Status: ${d.status}`)}else toast('Review the details, then save');
  p._draft={subject:r.subject||'',body:r.body||''};M=p;modal();
 }catch(x){toast(x.message)}
}
// ---------- Events ----------
document.addEventListener('click',async e=>{
 const t=e.target.closest('[data-act]');if(!t)return;const a=t.dataset.act;
 if(a==='signin'||a==='signup'||a==='reset'){if(a!=='signin'){e.preventDefault();authAct(a)}return}
 if(a==='out')return A.signOut(auth);
 if(a==='shot')return $('#shot').click();
 if(a==='aidraft'){rd();if(!M.name)return toast('Add the professor name first');toast('Writing draft…');try{const r=await callAI(null,M);M._draft={subject:r.subject||'',body:r.body||''};modal()}catch(x){toast(x.message)}return}
 if(a==='theme'){const n=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=n;localStorage.setItem('theme',n);return}
 if(a==='view'){view=t.dataset.v;return render()}
 if(a==='new'){M={id:uid(),status:'Not contacted',priority:'B',emails:[],docs:{},isNew:true};return modal()}
 if(a==='open'){M=JSON.parse(JSON.stringify(P.find(x=>x.id===t.dataset.id)));return modal()}
 if(a==='close')return close();
 if(a==='saveprof'){if(await commit()){toast('Saved');close()}return}
 if(a==='delprof'){if(confirm('Delete this professor and all their email history? This cannot be undone.')){await D.deleteDoc(D.doc(db,'users',user.uid,'profs',M.id));close();toast('Deleted')}return}
 if(a==='addlog'||a==='marksent'){rd();const k=a==='marksent'?'sent':$('#lk').value,e2={id:uid(),kind:k,date:a==='marksent'?td():$('#ld').value||td(),subject:a==='marksent'?$('#csu').value:$('#ln').value,note:''};
  M.emails=[...(M.emails||[]),e2];applyLog(M,e2);if(k==='sent')M.snooze='';if(await commit()){toast(k==='sent'?'Logged as sent':'Reply logged');modal()}return}
 if(a==='dellog'){rd();M.emails=M.emails.filter(x=>x.id!==t.dataset.id);if(await commit())modal();return}
 if(a==='snooze'){rd();M.snooze=addD(td(),3);if(await commit()){toast('Snoozed 3 days');modal()}return}
 if(a==='gmail'){const m=mail();window.open(`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(m.to)}&su=${encodeURIComponent(m.su)}&body=${encodeURIComponent(m.b)}`,'_blank');return}
 if(a==='mailto'){const m=mail();location.href=`mailto:${encodeURIComponent(m.to)}?subject=${encodeURIComponent(m.su)}&body=${encodeURIComponent(m.b)}`;return}
 if(a==='copy'){await navigator.clipboard.writeText($('#csu').value+'\n\n'+$('#cb').value);return toast('Copied')}
 if(a==='resettpl'){if(confirm('Replace all templates with the defaults?')){S.templates=JSON.parse(JSON.stringify(DEFT));await saveS()}return}
 if(a==='addtpl'){S.templates.push({id:uid(),name:'New template',subject:'',body:''});return saveS()}
 if(a==='deltpl'){if(confirm('Delete this template?')){S.templates.splice(+t.dataset.i,1);saveS()}return}
 if(a==='savetpl'){S.templates=S.templates.map((x,i)=>({id:x.id,name:$('#tn'+i).value,subject:$('#ts'+i).value,body:$('#tb'+i).value}));await saveS();return toast('Templates saved')}
 if(a==='saveset'){const f=$('#sf').value.split(',').map(x=>parseInt(x)).filter(x=>x>0);if(!f.length)return toast('Enter at least one number of days');S.ai={provider:$('#ap').value,key:$('#ak').value.trim(),model:$('#am').value.trim(),about:$('#aa').value.trim()};S.myName=$('#sn').value.trim();S.myUni=$('#su').value.trim();S.followDays=f;await saveS();return toast('Settings saved')}
 if(a==='expjson')return dl('outreach-backup.json',JSON.stringify({profs:P,settings:{...S,ai:{...ai(),key:''}}},null,1),'application/json');
 if(a==='expcsv'){const h=['name','university','country','department','email','website','scholar','areas','paper','status','priority','tags','deadline','funding','notes','last_sent','emails_sent'];
  const r=P.map(p=>[p.name,p.uni,p.country,p.dept,p.email,p.web,p.scholar,p.areas,p.paper,p.status,p.priority,p.tags,p.deadline,p.funding,p.notes,last(p),sent(p).length].map(cell).join(','));return dl('professors.csv',[h.join(','),...r].join('\n'),'text/csv')}
 if(a==='expics'){const ev=P.map(p=>({p,f:fu(p)})).filter(x=>x.f&&!x.f.done).map(({p,f})=>`BEGIN:VEVENT\nUID:${p.id}@outreach\nDTSTAMP:${td().replace(/-/g,'')}T000000Z\nDTSTART;VALUE=DATE:${f.date.replace(/-/g,'')}\nSUMMARY:Follow up: ${p.name.replace(/[,;\n]/g,' ')}\nEND:VEVENT`);
  return dl('follow-ups.ics',`BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//outreach//EN\n${ev.join('\n')}\nEND:VCALENDAR`,'text/calendar')}
});
document.addEventListener('input',e=>{
 const i=e.target.id;
 if(i==='fq'||i==='fst'||i==='fco'||i==='fpr'||i==='ftag'||i==='fso'){F[{fq:'q',fst:'st',fco:'co',fpr:'pr',ftag:'tag',fso:'sort'}[i]]=e.target.value;rows()}
 if(i==='qc'){const q=e.target.value.toLowerCase().trim();$('#qcr').innerHTML=!q?'':(P.filter(p=>[p.name,p.uni,p.email].join(' ').toLowerCase().includes(q)).slice(0,6).map(p=>`<div class="log" data-act="open" data-id="${p.id}" style="cursor:pointer"><b>${esc(p.name)}</b><span>${esc(p.uni||'')}</span><span class="b s${STATUS.indexOf(p.status)}">${p.status}</span><small>${last(p)?'Emailed '+last(p):'Never emailed'}</small></div>`).join('')||'<p class="empty">Not in your list yet. Safe to add.</p>')}
});
document.addEventListener('change',async e=>{
 if(e.target.id==='ct')compose();
 if(e.target.id==='shot'){const f=e.target.files[0];e.target.value='';if(f)fromShot(f);return}
 if(e.target.id==='imp'){const f=e.target.files[0];if(!f)return;const t=await f.text();let n=0;
  try{
   if(f.name.endsWith('.json')){const j=JSON.parse(t);for(const p of j.profs||[]){await saveP(p);n++}if(j.settings){S={...S,...j.settings};await saveS()}}
   else{const r=csvParse(t),h=r[0].map(x=>x.trim().toLowerCase()),ix=k=>h.indexOf(k),map={uni:'university',dept:'department',web:'website'};
    for(const row of r.slice(1)){const g=k=>(row[ix(map[k]||k)]||'').trim();const p={id:uid(),name:g('name'),uni:g('uni'),country:g('country'),dept:g('dept'),email:g('email'),web:g('web'),scholar:g('scholar'),areas:g('areas'),paper:g('paper'),status:STATUS.includes(g('status'))?g('status'):'Not contacted',priority:['A','B','C'].includes(g('priority'))?g('priority'):'B',tags:g('tags'),deadline:g('deadline'),funding:g('funding'),notes:g('notes'),emails:[],docs:{}};
     if(!p.name||dup(p))continue;await saveP(p);P.push(p);n++}}
   toast(`Imported ${n} professors`)}catch(x){toast('Import failed: '+x.message)}e.target.value=''}
});
document.addEventListener('dragstart',e=>{const c=e.target.closest('.card');if(c)e.dataTransfer.setData('text/plain',c.dataset.id)});
document.addEventListener('dragover',e=>{const c=e.target.closest('.col');if(c){e.preventDefault();c.classList.add('over')}});
document.addEventListener('dragleave',e=>{const c=e.target.closest('.col');if(c)c.classList.remove('over')});
document.addEventListener('drop',async e=>{const c=e.target.closest('.col');if(!c)return;e.preventDefault();const p=P.find(x=>x.id===e.dataTransfer.getData('text/plain'));if(p&&p.status!==c.dataset.st){await saveP({...p,status:c.dataset.st});toast('Moved to '+c.dataset.st)}});
document.addEventListener('paste',e=>{if(!user||M)return;const f=[...(e.clipboardData?.files||[])].find(x=>x.type.startsWith('image/'));if(f){e.preventDefault();fromShot(f)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&M)close()});
document.documentElement.dataset.theme=localStorage.getItem('theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
