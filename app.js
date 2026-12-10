const main=document.querySelector('#main');
const theme=document.querySelector('#theme');
let curriculum;
const share=document.querySelector('#share');
share.onclick=async()=>{const url=location.href;try{await navigator.clipboard.writeText(url);share.textContent='Copied!'}catch{window.prompt('Copy this page link:',url);return}setTimeout(()=>{share.textContent='Share'},1800)};
if(!location.hash)history.replaceState(null,'',location.pathname+location.search+'#home');
try{document.documentElement.dataset.theme=localStorage.getItem('math-theme')==='dark'?'dark':'light'}catch{}
theme.textContent=document.documentElement.dataset.theme==='dark'?'Light mode':'Dark mode';
theme.onclick=()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=next;theme.textContent=next==='dark'?'Light mode':'Dark mode';try{localStorage.setItem('math-theme',next)}catch{}};
let renderId=0;
async function render(){
 const request=++renderId;
 const [routePath,query='']=location.hash.slice(1).split('?');
 const [page='home',id,sectionId]=routePath.split('/');
 const params=new URLSearchParams(query);
 const route=page==='about'?'home':page||'home';
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+(route==='lesson'||route==='level'?'learn':route))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 main.replaceChildren();
 if(!curriculum){main.textContent='Loading library…';try{const res=await fetch('data/curriculum.json');if(!res.ok)throw Error('Index unavailable');curriculum=await res.json()}catch{if(request===renderId)main.textContent='Unable to load the library. Please refresh to try again.';return}if(request!==renderId)return;main.replaceChildren()}
 const levels=curriculum.levels, topics=curriculum.topics;
 const pageTitle=route==='lesson'?topics.find(t=>t.id===id)?.title:route==='level'?levels.find(l=>l.id===id)?.title:route==='home'?'':route.charAt(0).toUpperCase()+route.slice(1);
 document.title=(pageTitle?pageTitle+' | ':'')+'Learniversity | Mathematics';
 if(route==='home'||route==='about'){
 main.innerHTML='<div class="hero"><h1>Mathematics for everyone.</h1><p>Mathematics is the study of numbers, quantities, shapes, patterns, structures and change. It helps us describe the world, solve problems and develop logical reasoning.</p><p>Explore mathematics at your own pace, from the first steps in counting to advanced mathematical ideas.</p></div><h2>What you will learn</h2><div class="overview"><section><h3>Preschool</h3><p>Recognise numbers, count objects, compare quantities, identify shapes and discover patterns.</p></section><section><h3>Primary School · Years 1–6</h3><p>Build confidence in arithmetic, fractions, decimals, percentages, measurement, geometry and everyday problem solving.</p></section><section><h3>Secondary School · Years 1–5</h3><p>Explore algebra, equations, functions, geometry, trigonometry, probability and statistics.</p></section><section><h3>Pre-University</h3><p>Develop higher mathematical foundations through advanced algebra, functions, sequences, calculus and probability.</p></section><section><h3>University</h3><p>Study calculus, linear algebra, differential equations, discrete mathematics, statistics and mathematical modelling.</p></section><section><h3>Advanced Mathematics</h3><p>Explore rigorous proofs, analysis, abstract algebra, topology and specialised branches of mathematics.</p></section></div><h2>About this library</h2><p>Learniversity is an independent, free mathematics learning library. Definitions, formulas, worked examples and exercises are presented progressively using original explanations. Our levels are a suggested learning pathway, not an official national syllabus. No registration is required.</p><p class="muted">The library is growing. Not all stages have published lessons yet.</p><a href="#learn">Explore all topics →</a>';
 return
 }
 if(route==='learn'||route==='level'){
 main.innerHTML='<h1>Learn mathematics</h1><p class="muted">Choose your learning stage or search the entire topic library.</p><div class="filters learn-filters"><label>Learning level <select id="learn-level"></select></label><label>Search topics <input id="search" type="search" placeholder="Search by topic"></label></div><div id="topics"></div>';
 const select=main.querySelector('#learn-level'),search=main.querySelector('#search'),list=main.querySelector('#topics');
 select.add(new Option('All levels',''));for(const l of levels)select.add(new Option(l.title,l.id));if(route==='level'&&levels.some(l=>l.id===id))select.value=id;search.value=params.get('q')||'';
 const groups=[
 {title:'Preschool',description:'First steps in mathematics',levels:levels.filter(l=>l.id==='preschool')},
 {title:'Primary School',description:'Build strong mathematical foundations',levels:levels.filter(l=>l.id.startsWith('primary-'))},
 {title:'Secondary School',description:'Develop mathematical reasoning and problem solving',levels:levels.filter(l=>l.id.startsWith('secondary-'))},
 {title:'Higher Mathematics',description:'Explore higher-level and specialised mathematics',levels:levels.filter(l=>['pre-university','university','advanced'].includes(l.id))}
 ];
 const draw=()=>{
 list.replaceChildren();
 const q=search.value.trim().toLowerCase(), chosen=select.value;
 if(q||chosen){
 const matches=topics.filter(t=>(!chosen||t.level===chosen)&&(!q||t.title.toLowerCase().includes(q)));
 const heading=document.createElement('h2');heading.textContent=q?'Search results':levels.find(l=>l.id===chosen)?.title||'Topics';list.append(heading);
 const meta=document.createElement('p');meta.className='muted';meta.textContent=matches.length+' published '+(matches.length===1?'topic':'topics');list.append(meta);
 if(chosen){const back=document.createElement('button');back.type='button';back.textContent='← All learning stages';back.onclick=()=>{location.hash='#learn';select.value='';search.value='';draw()};list.append(back)}
 if(!matches.length){const p=document.createElement('p');p.textContent=q?'No matching topics.':'Lessons for this level are coming later.';list.append(p);return}
 const grid=document.createElement('div');grid.className='grid topic-grid';
 for(const t of matches){const a=document.createElement('a');a.className='tile topic-card';a.dataset.level=t.level;a.href='#lesson/'+t.id;const small=document.createElement('p');small.textContent=levels.find(l=>l.id===t.level)?.title||'';const h=document.createElement('h3');h.textContent=t.title;const open=document.createElement('span');open.className='card-link';open.textContent='Read lesson →';a.append(small,h,open);grid.append(a)}list.append(grid);return
 }
 for(const group of groups){if(!group.levels.length)continue;const section=document.createElement('section');section.className='stage-group';const h=document.createElement('h2');h.textContent=group.title;const p=document.createElement('p');p.className='muted stage-description';p.textContent=group.description;section.append(h,p);const grid=document.createElement('div');grid.className='grid stage-grid';for(const l of group.levels){const n=topics.filter(t=>t.level===l.id).length;const a=document.createElement('a');a.href='#level/'+l.id;a.className='tile stage-card';a.dataset.level=l.id;const title=document.createElement('h3');title.textContent=l.title;const meta=document.createElement('p');meta.textContent=n?n+' published '+(n===1?'topic':'topics'):'Not yet published';const bottom=document.createElement('span');bottom.className='card-link';bottom.textContent=n?'Explore topics →':'View stage →';a.append(title,meta,bottom);grid.append(a)}section.append(grid);list.append(section)}
 };
 select.onchange=()=>{const q=search.value.trim();location.hash=(select.value?'#level/'+select.value:'#learn')+(q?'?q='+encodeURIComponent(q):'');draw()};search.oninput=()=>{const q=search.value.trim();history.replaceState(null,'',location.pathname+location.search+(select.value?'#level/'+select.value:'#learn')+(q?'?q='+encodeURIComponent(q):''));draw()};draw();return
 }
 if(route==='formulas'||route==='practice'){
 main.innerHTML='<h1>'+ (route==='formulas'?'Formulas':'Practice')+'</h1><p class="muted">'+(route==='formulas'?'Quick reference to formulas in published lessons. Open a linked formula to study its topic.':'Create a random test paper from the published exercise bank, or practise every question in your selection.')+'</p><div class="filters"><label>Learning level <select id="bank-level"></select></label><label>Topic <select id="bank-topic"></select></label></div><div id="bank"></div>';
 const level=main.querySelector('#bank-level'),topic=main.querySelector('#bank-topic'),bank=main.querySelector('#bank');
 level.add(new Option('All published levels',''));for(const l of levels.filter(l=>topics.some(t=>t.level===l.id)))level.add(new Option(l.title,l.id));
 const setTopics=()=>{topic.replaceChildren(new Option('All topics',''));for(const t of topics.filter(t=>!level.value||t.level===level.value))topic.add(new Option(t.title,t.id))};if(levels.some(l=>l.id===params.get('level')))level.value=params.get('level');setTopics();if([...topic.options].some(o=>o.value===params.get('topic')))topic.value=params.get('topic');
 const saveBankRoute=()=>{const p=new URLSearchParams();if(level.value)p.set('level',level.value);if(topic.value)p.set('topic',topic.value);history.replaceState(null,'',location.pathname+location.search+'#'+route+(p.size?'?'+p.toString():''))};
 const pageSize=20;
 let run=0;
 const load=async()=>{const token=++run;bank.textContent='Loading selected content…';const selection=topics.filter(t=>(!level.value||t.level===level.value)&&(!topic.value||t.id===topic.value));const results=await Promise.allSettled(selection.map(async t=>{const res=await fetch(t.path);if(!res.ok)throw Error();return {t,d:await res.json()}}));if(request!==renderId||token!==run)return;bank.replaceChildren();const good=results.filter(x=>x.status==='fulfilled').map(x=>x.value);if(good.length!==selection.length){const p=document.createElement('p');p.textContent='Some lessons could not be loaded. Results may be incomplete. Change the selection or refresh to retry.';bank.append(p)}
 if(route==='formulas'){
 const entries=good.flatMap(({t,d})=>(d.formulas||[]).map(f=>({t,f})));
 if(!entries.length){bank.append('No formulas in this selection.');return}
 let page=1;const pages=Math.ceil(entries.length/pageSize);
 const top=document.createElement('div'),list=document.createElement('div'),bottom=document.createElement('div');
 top.className=bottom.className='bank-pagination';bank.append(top,list,bottom);
 const draw=()=>{
 const first=(page-1)*pageSize,last=Math.min(first+pageSize,entries.length);
 list.replaceChildren();
 for(const {t,f} of entries.slice(first,last)){const block=document.createElement('div');block.className='formula';const a=document.createElement('a');a.href='#lesson/'+t.id+'/formulas';const strong=document.createElement('strong');strong.textContent=f.expression;a.append(strong);const p=document.createElement('p');p.textContent=f.description||'';const source=document.createElement('small');source.className='muted';source.textContent=levels.find(l=>l.id===t.level).title+' · '+t.title;block.append(a,p,source);list.append(block)}
 for(const bar of [top,bottom]){
 bar.replaceChildren();bar.hidden=bar===bottom&&pages===1;
 const info=document.createElement('span');info.className='muted';info.setAttribute('aria-live','polite');info.textContent='Showing '+(first+1)+'–'+last+' of '+entries.length+' formulas';
 const buttons=document.createElement('div');buttons.className='bank-page-buttons';
 const prev=document.createElement('button');prev.type='button';prev.textContent='‹ Previous';prev.disabled=page===1;
 const select=document.createElement('select');select.setAttribute('aria-label','Formula page');for(let i=1;i<=pages;i++)select.add(new Option('Page '+i+' of '+pages,String(i)));select.value=String(page);
 const next=document.createElement('button');next.type='button';next.textContent='Next ›';next.disabled=page===pages;
 prev.onclick=()=>{page--;draw();top.scrollIntoView({block:'start'});top.querySelector('select').focus({preventScroll:true})};next.onclick=()=>{page++;draw();top.scrollIntoView({block:'start'});top.querySelector('select').focus({preventScroll:true})};select.onchange=()=>{page=Number(select.value);draw();top.scrollIntoView({block:'start'});top.querySelector('select').focus({preventScroll:true})};
 if(pages>1)buttons.append(prev,select,next);bar.append(info,buttons);
 }
 };draw();return
 }
 const pool=good.flatMap(({t,d})=>(d.exercises||[]).map(q=>({...q,topicId:t.id,topicTitle:t.title,level:t.level})));
 if(!pool.length){bank.append('No exercises in this selection.');return}
 const meta=document.createElement('p');meta.textContent=pool.length+' available questions';bank.append(meta);
 const controls=document.createElement('div');controls.className='filters';const label=document.createElement('label');label.textContent='Questions ';const amount=document.createElement('select');for(const n of [5,10,20,30,50].filter(n=>n<pool.length))amount.add(new Option(String(n),String(n)));amount.add(new Option('All ('+pool.length+')',String(pool.length)));amount.value=String(Math.min(10,pool.length));if(!amount.value)amount.selectedIndex=0;label.append(amount);const generate=document.createElement('button');generate.type='button';generate.className='primary';generate.textContent='Generate random paper';const all=document.createElement('button');all.type='button';all.textContent='Practise all';controls.append(label,generate,all);bank.append(controls);
 const paper=document.createElement('section');paper.className='test-paper';bank.append(paper);
 const show=(random)=>{const chosen=[...pool];if(random){for(let i=chosen.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[chosen[i],chosen[j]]=[chosen[j],chosen[i]]}chosen.length=Number(amount.value)}paper.replaceChildren();const h=document.createElement('h2');h.textContent=random?'Random test paper':'All exercises';const desc=document.createElement('p');desc.className='muted';desc.textContent=chosen.length+' questions · '+(level.options[level.selectedIndex].text)+' · '+topic.options[topic.selectedIndex].text;paper.append(h,desc);const form=document.createElement('form');form.noValidate=true;const fields=[];const questionList=document.createElement('div');questionList.className='bank-question-list';for(const [i,q] of chosen.entries()){const row=document.createElement('div');row.className='question';const lab=document.createElement('label');lab.htmlFor='paper-'+i;lab.textContent=(i+1)+'. '+q.question;const input=document.createElement('input');input.id=lab.htmlFor;input.autocomplete='off';if(q.type==='numeric')input.inputMode='decimal';const status=document.createElement('span');status.className='feedback';const detail=document.createElement('details');detail.hidden=true;const summary=document.createElement('summary');summary.textContent='Solution & answer';const p=document.createElement('p');p.textContent=q.solution?'Solution: '+q.solution:'';const answer=document.createElement('p');const final=document.createElement('strong');final.textContent='Answer: '+(q.answer===undefined||q.answer===null?'See solution above.':String(q.answer));answer.append(final);const a=document.createElement('a');a.href='#lesson/'+q.topicId;a.textContent='Learn: '+q.topicTitle;detail.append(summary);if(q.solution)detail.append(p);detail.append(answer,a);row.append(lab,input,status,detail);questionList.append(row);fields.push({q,input,status,detail,row})}
 let page=1;const pages=Math.ceil(fields.length/pageSize);
 const top=document.createElement('div'),bottom=document.createElement('div');top.className=bottom.className='bank-pagination';form.append(top,questionList,bottom);
 const drawPage=()=>{
 const first=(page-1)*pageSize,last=Math.min(first+pageSize,fields.length);
 for(const [i,f] of fields.entries())f.row.toggleAttribute('data-page-hidden',i<first||i>=last);
 for(const bar of [top,bottom]){
 bar.replaceChildren();bar.hidden=bar===bottom&&pages===1;
 const info=document.createElement('span');info.className='muted';info.setAttribute('aria-live','polite');info.textContent='Showing '+(first+1)+'–'+last+' of '+fields.length+' questions';
 const buttons=document.createElement('div');buttons.className='bank-page-buttons';
 const prev=document.createElement('button');prev.type='button';prev.textContent='‹ Previous';prev.disabled=page===1;
 const select=document.createElement('select');select.setAttribute('aria-label','Practice page');for(let i=1;i<=pages;i++)select.add(new Option('Page '+i+' of '+pages,String(i)));select.value=String(page);
 const next=document.createElement('button');next.type='button';next.textContent='Next ›';next.disabled=page===pages;
 prev.onclick=()=>{page--;drawPage();top.scrollIntoView({block:'start'});top.querySelector('select').focus({preventScroll:true})};next.onclick=()=>{page++;drawPage();top.scrollIntoView({block:'start'});top.querySelector('select').focus({preventScroll:true})};select.onchange=()=>{page=Number(select.value);drawPage();top.scrollIntoView({block:'start'});top.querySelector('select').focus({preventScroll:true})};
 if(pages>1)buttons.append(prev,select,next);bar.append(info,buttons);
 }
 };drawPage();
 const actions=document.createElement('div');actions.className='actions';const submit=document.createElement('button');submit.type='submit';submit.className='primary';submit.textContent='Mark entire paper';const reset=document.createElement('button');reset.type='reset';reset.textContent='Reset answers';const print=document.createElement('button');print.type='button';print.textContent='Print entire paper';print.onclick=()=>window.print();const score=document.createElement('p');score.setAttribute('aria-live','polite');actions.append(submit,reset,print);form.append(actions,score);form.onsubmit=e=>{e.preventDefault();let correct=0,blank=0,manual=0;for(const {q,input,status,detail} of fields){const v=input.value.trim();const auto=q.type==='numeric'||q.type==='text';if(!auto){manual++;status.textContent='Review solution';status.dataset.state='review'}else if(!v){blank++;status.textContent='Unanswered';status.dataset.state='blank'}else{const ok=q.type==='numeric'?Number.isFinite(Number(v))&&Number(v)===q.answer:v.toLowerCase()===String(q.answer).trim().toLowerCase();status.textContent=ok?'Correct':'Incorrect';status.dataset.state=ok?'correct':'incorrect';if(ok)correct++}detail.hidden=false}score.textContent='Score: '+correct+' / '+(fields.length-manual)+' automatically marked · '+blank+' unanswered'+(manual?' · '+manual+' self-review':'')};form.onreset=()=>{for(const f of fields){f.status.textContent='';delete f.status.dataset.state;f.detail.hidden=true;f.detail.open=false}score.textContent='';page=1;drawPage()};form.oninput=e=>{if(!e.target.matches('.question input'))return;for(const f of fields){f.status.textContent='';delete f.status.dataset.state;f.detail.hidden=true;f.detail.open=false}score.textContent=''};paper.append(form)};
 generate.onclick=()=>show(true);all.onclick=()=>show(false);show(false);
 };level.onchange=()=>{setTopics();saveBankRoute();load()};topic.onchange=()=>{saveBankRoute();load()};await load();return
 }
 if(route==='lesson'){
 const t=topics.find(t=>t.id===id);if(!t){main.textContent='Lesson not found.';return}
 main.textContent='Loading lesson…';let d;try{const res=await fetch(t.path);if(!res.ok)throw Error();d=await res.json()}catch{if(request===renderId)main.textContent='Unable to load this lesson. Please try again.';return}if(request!==renderId)return;main.replaceChildren();
 const layout=document.createElement('div');layout.className='layout';const aside=document.createElement('aside');const article=document.createElement('article');layout.append(aside,article);main.append(layout);
 const stage=levels.find(l=>l.id===t.level), stageTopics=topics.filter(s=>s.level===t.level), position=stageTopics.findIndex(s=>s.id===id);
 const back=document.createElement('a');back.className='lesson-back';back.href='#level/'+t.level;back.textContent='← '+stage.title;aside.append(back);
 const menu=document.createElement('details');menu.className='topic-menu';
 const toggle=document.createElement('summary');const label=document.createElement('strong');label.textContent='Browse topics';const meta=document.createElement('span');meta.className='muted topic-menu-meta';meta.textContent=stage.title+' · '+(position+1)+' of '+stageTopics.length;toggle.append(label,meta);menu.append(toggle);
 const topicList=document.createElement('nav');topicList.className='topic-list';topicList.setAttribute('aria-label',stage.title+' topics');
 for(const [i,s] of stageTopics.entries()){const a=document.createElement('a');a.href='#lesson/'+s.id;a.textContent=(i+1)+'. '+s.title;if(s.id===id)a.setAttribute('aria-current','page');a.addEventListener('click',()=>{menu.open=false});topicList.append(a)}
 menu.append(topicList);aside.append(menu);
 menu.addEventListener('toggle',()=>{if(menu.open){const current=topicList.querySelector('[aria-current="page"]');if(current)topicList.scrollTop=Math.max(0,current.offsetTop-topicList.offsetTop-topicList.clientHeight/2+current.offsetHeight/2)}});
 const h=document.createElement('h1');h.textContent=d.title;article.append(h);
 const intro=document.createElement('p');intro.textContent=d.introduction;article.append(intro);
 for(const [title,value] of [['Definition',d.definition],['Symbols',d.symbols],['Visual guide',d.visuals],['Formulas',d.formulas],['Rules & Properties',d.rules],['Examples',d.examples],['Common Mistakes',d.commonMistakes],['Exercises',d.exercises],['Summary',d.summary]]){
 if(!value||(Array.isArray(value)&&!value.length))continue;
 const section=document.createElement('section');section.id=title.toLowerCase().replaceAll(' ','-');const heading=document.createElement('h2');heading.textContent=title;const anchor=document.createElement('a');anchor.href='#lesson/'+t.id+'/'+section.id;anchor.textContent=' #';anchor.setAttribute('aria-label','Link to '+title);heading.append(anchor);section.append(heading);article.append(section);
 if(title==='Visual guide'){
 const grid=document.createElement('div');grid.className='visual-grid';
 for(const v of value){const figure=document.createElement('figure');figure.className='visual-card';
 const quantities=Array.isArray(v.count)?v.count:Number.isInteger(v.count)?(v.count===0?[0]:Array.from({length:Math.ceil(v.count/10)},(_,i)=>Math.min(10,v.count-i*10))):null;
 if(quantities&&quantities.length>0&&quantities.length<=10&&quantities.every(n=>Number.isInteger(n)&&n>=0&&n<=30)&&quantities.reduce((a,b)=>a+b,0)<=30){
 figure.classList.add('count-card');
 const emojis=['🍎','🍌','🍐','🍊','🍇','🍓','🍒','🐟','🐱','🐶','⭐','⚽','🌸','🍉','🐢','🐰','🚗','🎈'];
 const emoji=emojis[Math.floor(Math.random()*emojis.length)];
 const count=document.createElement('div');count.className='count-objects';count.setAttribute('role','img');count.setAttribute('aria-label',v.alt||quantities.join(', ')+' objects in groups');
 const grouped=Array.isArray(v.count)||quantities.length>1;
 if(grouped)count.classList.add('count-grouped');
 for(const n of quantities){const group=document.createElement('div');group.className='count-group';if(Array.isArray(v.count)||n===10&&grouped)group.classList.add('count-box');for(let j=0;j<n;j++){const object=document.createElement('span');object.setAttribute('aria-hidden','true');object.textContent=emoji;group.append(object)}count.append(group)}
 const caption=document.createElement('figcaption');const number=document.createElement('strong');number.textContent=v.label??String(v.count);const word=document.createElement('p');word.textContent=v.description||'';caption.append(number,word);figure.append(count,caption);grid.append(figure);continue
 }
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 160 100');svg.setAttribute('role','img');svg.setAttribute('aria-label',v.alt||v.label);
 for(const item of v.elements||[]){if(!['circle','ellipse','rect','polygon','polyline','line','path','text'].includes(item.tag))continue;const el=document.createElementNS('http://www.w3.org/2000/svg',item.tag);for(const [key,val] of Object.entries(item.attrs||{})){if(['x','y','x1','x2','y1','y2','cx','cy','r','rx','ry','width','height','points','d','fill','stroke','stroke-width','font-size','text-anchor','stroke-dasharray'].includes(key))el.setAttribute(key,String(val))}if(item.tag==='text')el.textContent=item.text||'';svg.append(el)}
 const caption=document.createElement('figcaption');const label=document.createElement('strong');label.textContent=v.label;const desc=document.createElement('p');desc.textContent=v.description||'';if(!(v.elements?.length===1&&v.elements[0].tag==='text'&&String(v.elements[0].text).trim()===String(v.label).trim()))caption.append(label);caption.append(desc);figure.append(svg,caption);grid.append(figure)}section.append(grid);continue
 }
 if(title==='Exercises'){
 const form=document.createElement('form');const fields=[];for(const [i,q] of value.entries()){const row=document.createElement('div');row.className='question';const label=document.createElement('label');label.htmlFor='answer-'+i;label.textContent=(i+1)+'. '+q.question;const input=document.createElement('input');input.id=label.htmlFor;input.required=true;input.autocomplete='off';input.type='text';if(q.type==='numeric')input.inputMode='decimal';const status=document.createElement('span');status.className='feedback';status.setAttribute('aria-live','polite');const detail=document.createElement('details');const summary=document.createElement('summary');summary.textContent='Solution & answer';const p=document.createElement('p');p.textContent=q.solution?'Solution: '+q.solution:'';const answer=document.createElement('p');const final=document.createElement('strong');final.textContent='Answer: '+(q.answer===undefined||q.answer===null?'See solution above.':String(q.answer));answer.append(final);detail.append(summary);if(q.solution)detail.append(p);detail.append(answer);row.append(label,input,status,detail);form.append(row);fields.push({q,input,status,detail})}
 const actions=document.createElement('div');actions.className='actions';const check=document.createElement('button');check.className='primary';check.type='submit';check.textContent='Check answers';const reset=document.createElement('button');reset.type='reset';reset.textContent='Reset';const score=document.createElement('p');score.setAttribute('aria-live','polite');actions.append(check,reset);form.append(actions,score);form.onsubmit=e=>{e.preventDefault();let correct=0;for(const {q,input,status} of fields){const v=input.value.trim();const ok=v!==''&&(q.type==='numeric'?Number.isFinite(Number(v))&&Number(v)===q.answer:v.toLowerCase()===String(q.answer).trim().toLowerCase());status.textContent=ok?'Correct':'Try again';status.dataset.state=ok?'correct':'incorrect';if(ok)correct++}score.textContent='Score: '+correct+' / '+fields.length};form.onreset=()=>{fields.forEach(f=>{f.status.textContent='';delete f.status.dataset.state;f.detail.open=false});score.textContent=''};form.oninput=()=>{fields.forEach(f=>f.status.textContent='');score.textContent=''};section.append(form);continue
 }
 if(typeof value==='string'){const p=document.createElement('p');p.textContent=value;section.append(p);continue}
 for(const [i,v] of value.entries()){const block=document.createElement('div');block.className=title==='Formulas'?'formula':'example';if(typeof v==='string'){block.textContent=v}else if(title==='Examples'){const q=document.createElement('h3');q.textContent='Example '+(i+1);const p=document.createElement('p');p.textContent=v.question;block.append(q,p);for(const step of v.steps||[]){const s=document.createElement('p');s.textContent=step;block.append(s)}const a=document.createElement('strong');a.textContent='Answer: '+v.answer;block.append(a)}else{const strong=document.createElement('strong');strong.textContent=v.expression||v.symbol||v.title||'';const p=document.createElement('p');p.textContent=v.description||v.meaning||'';block.append(strong,p)}section.append(block)}
 }
 const related=document.createElement('section');const rh=document.createElement('h2');rh.textContent='Related topics';related.append(rh);for(const key of d.relatedTopics||[]){const item=topics.find(x=>x.id===key);if(item){const p=document.createElement('p');const a=document.createElement('a');a.href='#lesson/'+key;a.textContent=item.title;p.append(a);related.append(p)}}if(related.children.length>1)article.append(related);
 const navigation=document.createElement('nav');navigation.className='lesson-pagination';navigation.setAttribute('aria-label','Lesson navigation');
 for(const [offset,caption] of [[-1,'← Previous'],[0,''],[1,'Next →']]){
 if(!offset){const count=document.createElement('span');count.className='muted';count.textContent=(position+1)+' / '+stageTopics.length;navigation.append(count);continue}
 const item=stageTopics[position+offset];const control=document.createElement(item?'a':'span');control.className='lesson-step';control.textContent=caption;if(item){control.href='#lesson/'+item.id;control.setAttribute('aria-label',caption+': '+item.title);control.title=item.title}else{control.setAttribute('aria-disabled','true')}navigation.append(control)}
 article.append(navigation);
 const target=sectionId;if(target)document.getElementById(target==='practice'?'exercises':target)?.scrollIntoView();return
 }
 main.textContent='Page not found. Use the navigation to return to the library.';
}
window.addEventListener('hashchange',()=>{window.scrollTo(0,0);render()});render();
