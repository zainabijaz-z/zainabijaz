(function(){
var $=function(i){return document.getElementById(i)};
var MAX_VIDEO_BYTES=2.8*1024*1024;
var VENTURE_STATUSES=['Live','Beta','In Development','Coming Soon'];
var VENTURE_CTAS=['Book a Demo','Book a Consultation','Get Early Access','Contact on WhatsApp','None'];
var SOCIAL_PLATFORMS=['Instagram','Facebook','YouTube','X','LinkedIn','WhatsApp','GitHub','Telegram','TikTok','Website'];
var SCH={
site:{n:'Site',one:1,f:[
  ['monogram','Header logo initials (e.g. ZI)'],
  ['brand','Header brand name (e.g. ZAINAB IJAZ)'],
  ['roleTitle','Footer role title (e.g. Technology Innovator)'],
  ['heroPrimaryLabel','Hero main button label'],
  ['heroSecondaryLabel','Hero second button label'],
  ['heroContactLabel','Hero contact button label'],
  ['skillsLabel','Skills section label'],
  ['aboutLabel','About section label'],
  ['aboutHeading','About heading'],
  ['venturesLabel','Tech Innovations section label'],
  ['venturesHeading','Tech Innovations heading'],
  ['venturesSub','Tech Innovations subtitle'],
  ['projectsLabel','Project Highlights section label'],
  ['projectsHeading','Project Highlights heading'],
  ['projectsSub','Project Highlights subtitle'],
  ['expLabel','Experience section label'],
  ['expHeading','Experience heading'],
  ['certsLabel','Certifications section label'],
  ['certsHeading','Certifications heading'],
  ['contactLabel','Contact section label'],
  ['footerExploreHeading','Footer Explore heading'],
  ['footerCredsHeading','Footer Credentials heading'],
  ['footerContactHeading','Footer Contact heading'],
  ['footerContactLabel','Footer email link text'],
  ['copyright','Footer copyright line']
]},
profile:{n:'Profile',one:1,f:[
  ['name','Your name'],
  ['tag','Small greeting above the name'],
  ['roles','Typing roles (one per line)','l'],
  ['lead','Intro paragraph','a'],
  ['tagline','Footer tagline'],
  ['photo','Profile photo','i']
]},
about:{n:'About',one:1,f:[['text','About text (blank line = new paragraph)','a']]},
skills:{n:'Skills',one:1,f:[['groups','Skill groups: one group per line, skills separated by commas','g']]},
ventures:{n:'Tech Innovations',top:1,f:[
  ['title','App / Innovation name'],
  ['category','Category (e.g. AI Workflow Automation)'],
  ['status','Status','s',VENTURE_STATUSES],
  ['summary','Short description','a'],
  ['body','Full details (shown when Details is clicked)','a'],
  ['points','Key features / highlights (one per line)','l'],
  ['tools','Tech stack badges (comma separated)','c'],
  ['tags','Tags (comma separated)','c'],
  ['liveUrl','Live App URL (https://)'],
  ['downloadUrl','Download / Docs URL (https://)'],
  ['githubUrl','GitHub URL (https://)'],
  ['ctaLabel','WhatsApp action button','s',VENTURE_CTAS],
  ['ctaWhatsapp','Button WhatsApp link or number (blank = use Contact default)'],
  ['ctaMessage','Automatic WhatsApp message','a'],
  ['videoUrl','Demo video link — YouTube, Loom, or Vimeo (https://)'],
  ['videoFile','OR upload a short demo video (.mp4 / .webm, max 2.8 MB)','v'],
  ['image','Cover image / screenshot','i']
]},
projects:{n:'Project Highlights',top:1,f:[
  ['title','Title'],
  ['category','Category label (e.g. Cloud Security)'],
  ['summary','Short description','a'],
  ['meta','Sub-heading line'],
  ['link','Optional external link (https://)'],
  ['tools','Tool badges (comma separated)','c'],
  ['body','Details paragraph (Details button)','a'],
  ['points','Detail bullets (one per line)','l'],
  ['tags','Tags (comma separated)','c'],
  ['image','Project picture','i']
]},
experience:{n:'Experience',top:1,f:[
  ['title','Role'],
  ['org','Company / place'],
  ['period','Period (e.g. 2026 – Present)'],
  ['status','Badge (Active / Past / Completed)'],
  ['summary','Description','a'],
  ['points','Bullets (one per line)','l'],
  ['tags','Tags (comma separated)','c']
]},
certs:{n:'Certifications',f:[
  ['title','Name'],
  ['issuer','Issuer'],
  ['link','Verify link (https://)'],
  ['image','Certificate picture','i']
]},
contact:{n:'Contact',one:1,f:[
  ['heading','Heading'],
  ['text','Text','a'],
  ['email','Email'],
  ['linkedin','LinkedIn URL (https://)'],
  ['whatsapp','Default WhatsApp for Tech Innovations buttons (https://wa.me/...) — not shown in Get in Touch']
]},
socials:{n:'Social Links',labelKey:'platform',f:[
  ['platform','Platform','s',SOCIAL_PLATFORMS],
  ['url','Profile URL (https://)']
]}};
var URL_FIELDS=/^(link|linkedin|whatsapp|liveUrl|downloadUrl|githubUrl|videoUrl|url)$/;
var data=null,type='site',editing=null,busy=false,preview=false,form=$('edit'),login=$('login');
function say(m,bad){var s=$('status');s.textContent=m;s.className=m?'note '+(bad?'err':'ok'):''}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
function api(path,o){o=o||{};return fetch('/api/gh?p='+encodeURIComponent(path),{method:o.method||'GET',cache:'no-store',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Admin':'1'},body:o.body&&JSON.stringify({message:o.body.message,content:o.body.content,sha:o.body.sha})}).then(function(r){if(r.ok)return r.json();return r.json().catch(function(){return{}}).then(function(j){throw new Error(j.error||({401:'Session expired. Please sign in again.',409:'The file changed meanwhile. Please try again.',422:'GitHub rejected the change.'}[r.status])||'Error '+r.status)})})}
function b64(b){var s='';for(var i=0;i<b.length;i+=32768)s+=String.fromCharCode.apply(null,b.subarray(i,i+32768));return btoa(s)}
function read(){return api('/contents/data/content.json').then(function(f){var d=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(f.content.replace(/\n/g,'')),function(c){return c.charCodeAt(0)})));Object.keys(SCH).forEach(function(k){if(d[k]==null)d[k]=SCH[k].one?{}:[]});return{d:d,sha:f.sha}})}
function put(path,content,msg,sha){return api('/contents/'+path,{method:'PUT',body:{message:msg,content:content,sha:sha}})}
function commit(change,msg){return read().then(function(x){change(x.d);return put('data/content.json',b64(new TextEncoder().encode(JSON.stringify(x.d,null,2))),msg,x.sha).then(function(){data=x.d})})}
function run(fn,done){if(busy)return;busy=true;say('Saving…');fn().then(function(){render();say(done)}).catch(function(e){say(e.message,true)}).then(function(){busy=false})}
function uploadImg(file,key){if(!file)return Promise.resolve(null);var sk=String(key||'image').toLowerCase().replace(/[^a-z0-9_-]/g,'')||'image';return createImageBitmap(file).then(function(img){var k=Math.min(1,1200/img.width),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);var u=c.toDataURL('image/webp',.85),ext=u.indexOf('data:image/webp')===0?'webp':'png',p='assets/uploads/'+sk+'-'+Date.now()+'.'+ext;return put(p,u.split(',')[1],'Upload picture').then(function(){return p})})}
function uploadVid(file,key){if(!file)return Promise.resolve(null);var sk=String(key||'video').toLowerCase().replace(/[^a-z0-9_-]/g,'')||'video';
var okType=/^video\/(mp4|webm)$/i.test(file.type)||/\.(mp4|webm)$/i.test(file.name||'');
if(!okType)return Promise.reject(new Error('Only .mp4 or .webm video clips are supported.'));
if(file.size>MAX_VIDEO_BYTES)return Promise.reject(new Error('Video file is too large (max 2.8 MB for direct upload). Upload bigger videos to YouTube or Loom and paste the link instead.'));
var ext=(/\.webm$/i.test(file.name||'')||file.type==='video/webm')?'webm':'mp4';
var p='assets/uploads/'+sk+'-'+Date.now()+'.'+ext;
return file.arrayBuffer().then(function(buf){return put(p,b64(new Uint8Array(buf)),'Upload video clip').then(function(){return p})})}
var get={t:function(v){return v||''},a:function(v){return v||''},s:function(v){return v||''},l:function(v){return(v||[]).join('\n')},c:function(v){return(v||[]).join(', ')},g:function(v){return(v||[]).map(function(x){return x.join(', ')}).join('\n')}};
var set={t:function(v){return v.trim()},a:function(v){return v.trim()},s:function(v){return v.trim()},l:function(v){return v.split('\n').map(function(x){return x.trim()}).filter(Boolean)},c:function(v){return v.split(',').map(function(x){return x.trim()}).filter(Boolean)},g:function(v){return v.split('\n').map(function(r){return set.c(r)}).filter(function(r){return r.length})}};
function rowTitle(s,i){return (s.labelKey?i[s.labelKey]:i.title)||'Untitled'}
function open(i){editing=i;var s=SCH[type];$('fields').textContent='';
s.f.forEach(function(f){var k=f[0],t=f[2]||'t',lb=el('label','',f[1]),inp;
if(t==='i'){inp=el('input');inp.type='file';inp.accept='image/png,image/jpeg,image/webp';lb.appendChild(inp);
if(i&&i[k]&&/^assets\/uploads\/[\w.\-]+\.(webp|png|jpe?g)$/i.test(i[k])){var pv=el('img','prev');pv.src='/'+i[k];pv.alt='';lb.appendChild(pv);
var r=el('label','chk'),cb=el('input');cb.type='checkbox';cb.name='rm_'+k;r.appendChild(cb);r.appendChild(document.createTextNode(' Remove current picture'));lb.appendChild(r)}}
else if(t==='v'){inp=el('input');inp.type='file';inp.accept='video/mp4,video/webm';lb.appendChild(inp);
lb.appendChild(el('span','hint','Tip: Direct upload works for short clips under 2.8 MB. For longer demos, use the YouTube/Loom/Vimeo link field above.'));
if(i&&i[k]&&/^assets\/uploads\/[\w.\-]+\.(mp4|webm)$/i.test(i[k])){var vp=el('video','vprev');vp.src='/'+i[k];vp.controls=true;lb.appendChild(vp);
var rv=el('label','chk'),cbv=el('input');cbv.type='checkbox';cbv.name='rm_'+k;rv.appendChild(cbv);rv.appendChild(document.createTextNode(' Remove current video ('+i[k].split('/').pop()+')'));lb.appendChild(rv)}}
else if(t==='s'){inp=el('select');(f[3]||[]).forEach(function(opt){var o=el('option','',opt);o.value=opt;inp.appendChild(o)});inp.value=(i&&i[k])||(f[3]&&f[3][0])||'';lb.appendChild(inp)}
else{inp=t==='t'?el('input'):el('textarea');inp.value=get[t](i&&i[k]);if(t==='l'||t==='g')inp.rows=4;lb.appendChild(inp)}
inp.name=k;$('fields').appendChild(lb)});
form.elements.hidden.checked=!!(i&&i.hidden);$('hidebox').hidden=!!s.one;
$('formtitle').textContent=s.one?'Edit '+s.n:(i?'Edit: '+rowTitle(s,i):'Add new')}
function btn(t,fn,c){var b=el('button','btn sm '+(c||''),t);b.type='button';b.addEventListener('click',fn);return b}
function moveRow(i,st){if(preview){say('Preview mode is read-only. Sign in with admin credentials to reorder items.',true);return}run(function(){return commit(function(d){var x=d[type].findIndex(function(y){return y.id===i.id}),y=x+st;if(x<0||y<0||y>=d[type].length)return;var t=d[type][x];d[type][x]=d[type][y];d[type][y]=t},'Reorder '+type)},'Order saved.')}
function render(){$('tabs').textContent='';$('pvbanner').hidden=!preview;$('out').hidden=preview;
Object.keys(SCH).forEach(function(k){var b=btn(SCH[k].n,function(){type=k;say('');editing=null;render()});b.setAttribute('aria-selected',k===type);$('tabs').appendChild(b)});
var s=SCH[type];$('heading').textContent=s.n;var rows=$('rows');rows.textContent='';$('listbox').hidden=!!s.one;
if(!s.one){var list=data[type];list.forEach(function(i){var nm=rowTitle(s,i),sub=s.labelKey?(i.url||''):(i.status||i.category||'');
var tr=el('tr'),td=el('td','',nm+(sub?' — '+sub:'')+(i.hidden?' (hidden)':'')),c=el('td'),a=el('div','acts');
a.appendChild(btn('Edit',function(){open(i);form.scrollIntoView()}));a.appendChild(btn('↑',function(){moveRow(i,-1)}));a.appendChild(btn('↓',function(){moveRow(i,1)}));
a.appendChild(btn('Delete',function(){if(preview){say('Preview mode is read-only. Sign in with admin credentials to delete items.',true);return}if(!confirm('Delete "'+nm+'"?'))return;run(function(){return commit(function(d){d[type]=d[type].filter(function(y){return y.id!==i.id})},'Delete from '+type).then(function(){editing=null})},'Deleted.')},'danger'));
c.appendChild(a);tr.appendChild(td);tr.appendChild(c);rows.appendChild(tr)});
if(!list.length){var tr=el('tr');tr.appendChild(el('td','','Nothing here yet. Use the form below.'));rows.appendChild(tr)}}
open(s.one?data[type]:editing&&data[type].some(function(y){return y.id===editing.id})?editing:null)}
form.addEventListener('submit',function(e){e.preventDefault();
if(preview){say('Preview mode is read-only. Sign in with admin credentials to save and publish changes.',true);return}
var s=SCH[type],t=type,old=editing,vals={},files={},bad=null;
s.f.forEach(function(f){var k=f[0],ty=f[2]||'t',n=form.elements[k];
if(ty==='i'||ty==='v'){files[k]={file:n.files[0],kind:ty};vals['rm_'+k]=form.elements['rm_'+k]&&form.elements['rm_'+k].checked}
else{vals[k]=set[ty](n.value);if(URL_FIELDS.test(k)&&vals[k]&&!/^https:\/\//i.test(vals[k]))bad='"'+f[1]+'" must start with https://';
if(k==='ctaWhatsapp'&&vals[k]&&!/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(vals[k])&&!/^[\d\s+\-()]{7,20}$/.test(vals[k]))bad='"'+f[1]+'" must be a phone number or https://wa.me/ link'}});
if(bad){say(bad,true);return}
run(function(){var keys=Object.keys(files),ups=keys.map(function(k){return files[k].kind==='v'?uploadVid(files[k].file,k):uploadImg(files[k].file,k)});
return Promise.all(ups).then(function(paths){var label=vals.title||vals.platform||'item';
var item=s.one?{}:Object.assign({},old||{id:label.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'-'+Date.now().toString(36)});
s.f.forEach(function(f){var k=f[0],ty=f[2]||'t';if(ty==='i'||ty==='v'){var p=paths[keys.indexOf(k)];if(p){item[k]=p}else if(vals['rm_'+k]){item[k]=''}}else item[k]=vals[k]});
if(!s.one){item.hidden=form.elements.hidden.checked;if(!old&&item.title&&!item.alt)item.alt=item.title}
return commit(function(d){if(s.one)d[t]=Object.assign(d[t]||{},item);else{var a=d[t].findIndex(function(y){return y.id===item.id});if(a>=0)d[t][a]=item;else if(s.top)d[t].unshift(item);else d[t].push(item)}},'Update '+t).then(function(){if(!s.one)editing=null})})},'Saved. The site updates in a minute or two.')});
$('cancel').addEventListener('click',function(){open(SCH[type].one?data[type]:null)});
function enterPreview(){fetch('/data/content.json',{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('Could not load site content for preview.');return r.json()}).then(function(d){Object.keys(SCH).forEach(function(k){if(d[k]==null)d[k]=SCH[k].one?{}:[]});preview=true;data=d;type='ventures';editing=d.ventures&&d.ventures[0]||null;login.hidden=true;$('dash').hidden=false;say('');render()}).catch(function(e){say(e.message,true)})}
function enter(){read().then(function(x){preview=false;data=x.d;login.hidden=true;$('dash').hidden=false;say('');render()}).catch(function(e){preview=false;login.hidden=false;$('dash').hidden=true;if(!/Session expired/.test(e.message))say(e.message,true)})}
$('previewBtn').addEventListener('click',enterPreview);
$('exitPreview').addEventListener('click',function(){preview=false;editing=null;say('');login.hidden=false;$('dash').hidden=true});
login.addEventListener('submit',function(e){e.preventDefault();var f=login.elements;say('Signing in…');fetch('/api/login',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Admin':'1'},body:JSON.stringify({password:f.password.value,code:f.code.value})}).then(function(r){return r.json().catch(function(){return{}}).then(function(j){if(!r.ok)throw new Error(j.error||'Sign-in failed.');f.password.value='';f.code.value='';enter()})}).catch(function(e){say(e.message,true)})});
$('out').addEventListener('click',function(){fetch('/api/logout',{method:'POST',credentials:'same-origin',headers:{'X-Admin':'1'}}).then(function(){location.reload()})});
if(/[?&]preview=1\b/.test(location.search))enterPreview();else enter();
})();
