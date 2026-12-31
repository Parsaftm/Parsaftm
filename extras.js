// Parsaftm extras: games, progression, terminal, archive. Loads after index.html's script.
(()=>{
const pick=a=>a[Math.random()*a.length|0];
const levels=a=>{const s=el('select',['Easy|آسان','Normal|متوسط','Hard|سخت'].map((n,i)=>`<option value="${i}">${t(n)}</option>`).join(''));s.setAttribute('aria-label',t('Difficulty|سختی'));a.append(s);return s};
const tile=(html,fn)=>{const b=el('button',html,fn);b.style.minHeight='0';return b};

G['✹|Minesweeper|مین‌روب|Open every safe tile. Flag mode or right-click marks mines.|همهٔ خانه‌های امن را باز کنید. با حالت پرچم یا راست‌کلیک مین را نشانه بگذارید.']=(a,s)=>{
 const lv=levels(a),g=el('div','',0,'board');g.style.setProperty('--n',8);let mines,open_,over,flag=false;
 const near=i=>[-1,0,1].flatMap(y=>[-1,0,1].map(x=>[(i%8)+x,(i>>3)+y])).filter(([x,y])=>x>=0&&x<8&&y>=0&&y<8).map(([x,y])=>y*8+x);
 const mark=i=>{if(!over&&!open_.has(i)){const b=g.children[i];b.textContent=b.textContent?'':'⚑'}};
 const dig=i=>{const b=g.children[i];if(over||open_.has(i)||b.textContent=='⚑')return;
  if(!mines){mines=new Set;const safe=near(i);while(mines.size<[8,12,16][lv.value]){const m=Math.random()*64|0;if(!safe.includes(m))mines.add(m)}}
  if(mines.has(i)){over=true;mines.forEach(m=>g.children[m].textContent='✹');s(t('Boom. Game over.|انفجار! باختید.'));return}
  open_.add(i);const n=near(i).filter(k=>mines.has(k)).length;b.textContent=n?num(n):'';b.style.background='var(--bg)';if(!n)near(i).forEach(dig);
  if(!over&&open_.size==64-mines.size){over=true;s(t('Cleared!|پاک شد!'));award(30)}};
 const reset=()=>{mines=null;open_=new Set;over=false;s('');g.replaceChildren(...Array.from({length:64},(_,i)=>{const b=tile('',()=>flag?mark(i):dig(i));b.oncontextmenu=e=>{e.preventDefault();mark(i)};return b}))};
 const f=el('button','',()=>{flag=!flag;label()}),label=()=>{f.textContent='⚑ '+t(flag?'Flag mode on|حالت پرچم روشن':'Flag mode off|حالت پرچم خاموش')};label();lv.onchange=reset;a.append(f,g);reset()};

G['▦|Sudoku|سودوکو|Fill each row, column and box with 1 to 9.|هر سطر، ستون و مربع را با ۱ تا ۹ پر کنید.']=(a,s)=>{
 const lv=levels(a),g=el('div','',0,'board');g.style.setProperty('--n',9);g.style.gap='2px';
 const shuf=v=>v.sort(()=>Math.random()-.5),lines=()=>shuf([0,1,2]).flatMap(b=>shuf([0,1,2]).map(r=>b*3+r));
 const check=()=>{const v=[...g.children].map(e=>e.value);if(v.some(x=>!x))return;
  const ok=[...Array(9).keys()].every(n=>[v.filter((_,i)=>(i/9|0)==n),v.filter((_,i)=>i%9==n),v.filter((_,i)=>((i/27|0)*3+(i%9/3|0))==n)].every(u=>new Set(u).size==9));
  s(t(ok?'Solved!|حل شد!':'Something repeats. Check again.|عدد تکراری هست؛ دوباره ببینید.'));if(ok)award(50)};
 const make=()=>{const R=lines(),C=lines(),N=shuf([1,2,3,4,5,6,7,8,9]),holes=new Set(shuf([...Array(81).keys()]).slice(0,[30,42,52][lv.value]));s('');
  g.replaceChildren(...Array.from({length:81},(_,i)=>{const r=R[i/9|0],c=C[i%9],e=el('input');e.inputMode='numeric';e.maxLength=1;e.setAttribute('aria-label',`${(i/9|0)+1}, ${i%9+1}`);e.style.cssText='min-width:0;min-height:0;width:100%;padding:0;text-align:center';
   if(((i/27|0)+(i%9/3|0))%2)e.style.background='var(--bg)';
   if(!holes.has(i)){e.value=N[(r*3+(r/3|0)+c)%9];e.readOnly=true;e.style.fontWeight=700}else e.oninput=()=>{e.value=e.value.replace(/[^1-9]/g,'');check()};return e}))};
 lv.onchange=make;a.append(g);make()};

G['⌨|Typing Speed|سرعت تایپ|Type the sentence exactly.|جمله را دقیق تایپ کنید.']=(a,s)=>{
 const q=t(pick(['A quiet mind can still build a loud world.|ذهنی آرام هم می‌تواند دنیایی پرهیاهو بسازد.','Every unfinished idea is waiting for one more night.|هر ایدهٔ ناتمام منتظر یک شب دیگر است.','Small experiments turn into worlds worth exploring.|آزمایش‌های کوچک به دنیاهایی دیدنی تبدیل می‌شوند.'])),i=el('input');
 let at=0;i.style.width='100%';i.setAttribute('aria-label',q);i.oninput=()=>{at||=performance.now();if(i.value==q){const w=Math.round(q.length/5/((performance.now()-at)/60000));i.disabled=true;s(`${num(w)} WPM · ${t('Best|رکورد')}: ${num(best('ty',w))}`);award(20)}else s(q.startsWith(i.value)?'':t('Typo|غلط تایپی'))};a.append(el('p',q),i)};

G['Aa|Word Guess|حدس واژه|Find the five-letter English word. ● right place, ○ wrong place.|واژهٔ پنج‌حرفی انگلیسی را پیدا کنید. ● جای درست، ○ جای نادرست.']=(a,s)=>{
 const w=pick('CRAFT WORLD PIXEL QUIET STONE MUSIC NIGHT CLOUD BLOCK LOGIC'.split(' '));let n=0;
 const log=el('div',''),f=el('form','<input maxlength="5" pattern="[A-Za-z]{5}" required autocomplete="off"> <button>OK</button>');log.dir=f.dir='ltr';f[0].setAttribute('aria-label',t('Guess|حدس'));
 f.onsubmit=e=>{e.preventDefault();const v=f[0].value.toUpperCase(),left=[...w].filter((c,i)=>v[i]!=c);
  log.append(el('p',[...v].map((c,i)=>{if(w[i]==c)return c+'●';const k=left.indexOf(c);if(k<0)return c+'·';left.splice(k,1);return c+'○'}).join('  ')));f[0].value='';n++;
  if(v==w||n==6){f[0].disabled=true;s(v==w?t('Correct!|درست!'):`${t('The word was|واژه این بود')}: ${w}`);if(v==w)award(25)}};a.append(log,f)};

// ---------- progression ----------
const ACH={first:['First Contact|اولین تماس','Open the site|سایت را باز کنید'],explorer:['Explorer|کاوشگر','Reach every section|به همهٔ بخش‌ها سر بزنید'],owl:['Night Owl|شب‌زنده‌دار','Visit after midnight|بعد از نیمه‌شب سر بزنید'],arcade:['Arcade Master|استاد بازی','Try all 12 games|هر ۱۲ بازی را امتحان کنید'],terminal:['Terminal User|کاربر ترمینال','Run a command|یک دستور اجرا کنید'],secret:['Secret Finder|رازیاب','???|???']};
S.ach??=[];S.done??=[];S.xp??=0;
const box=el('section','');box.id='dash';$('#arcade').before(box);
function dash(){const lv=1+(S.xp/100|0);box.innerHTML=`<h2>${t('Your progress|پیشرفت شما')}</h2><p>${t('Level|سطح')} ${num(lv)} · ${num(S.xp)} XP · ${t('Games tried|بازی‌های امتحان‌شده')}: ${num(S.done.length)}/${num(Object.keys(G).length)} · ${t('Saved only in this browser|فقط در همین مرورگر ذخیره می‌شود')}</p><progress max="100" value="${S.xp%100}" style="width:100%;accent-color:var(--ac)" aria-label="XP"></progress><div class="grid">${Object.entries(ACH).map(([k,[n,d]])=>`<div class="card" style="opacity:${S.ach.includes(k)?1:.5}"><h3>${S.ach.includes(k)?'✦':'◇'} ${t(n)}</h3><small>${t(d)}</small></div>`).join('')}</div>`}
function award(x){S.xp+=x;store.set();dash()}
function unlock(k){if(S.ach.includes(k))return;S.ach.push(k);award(40);toast('✦ '+t(ACH[k][0]))}
const play0=play;play=k=>{play0(k);const id=k.split('|')[1];if(!S.done.includes(id)){S.done.push(id);award(10);if(S.done.length==Object.keys(G).length)unlock('arcade')}};
const apply0=apply;apply=()=>{apply0();dash()};

// ---------- classified archive ----------
function archive(){open(t('Classified archive|بایگانی محرمانه'),`<p>${t('A playful hidden room, not a secure one.|اتاقی مخفی برای سرگرمی، نه یک جای امن.')}</p><div class="card"><h3>FILE XIII</h3><p>${t('Status: in development. The thirteenth door stays half open.|وضعیت: در حال ساخت. درِ سیزدهم نیمه‌باز می‌ماند.')}</p></div>`);unlock('secret')}
let taps=0;$('nav b').onclick=()=>{if(++taps==5){taps=0;archive()}};

// ---------- terminal ----------
const out=$('#out'),cmd=$('#cmd'),hist=[];let h=0;
const C={help:()=>Object.keys(C).join(', '),about:()=>t(ABOUT[0][1]),skills:()=>t(ABOUT[1][1]),projects:()=>PROJECTS.map(p=>`${p[1]} [${t(p[3])}]`).join('\n'),games:()=>Object.keys(G).map(k=>k.split('|')[S.lang=='fa'?2:1]).join('\n'),socials:()=>Object.entries(LINKS).filter(l=>l[1]).map(l=>l.join(': ')).join('\n'),time:()=>new Date().toLocaleTimeString(S.lang=='fa'?'fa-IR':'en-GB'),date:()=>new Date().toLocaleDateString(S.lang=='fa'?'fa-IR':'en-GB'),version:()=>'Parsaftm 2.0',theme:()=>{theme();return S.theme},language:()=>{lang();return S.lang},stats:()=>`XP ${S.xp} · ${S.ach.length}/${Object.keys(ACH).length}`,secret:()=>{archive();return'✦'},clear:()=>''};
cmd.onkeydown=e=>{const v=cmd.value.trim().toLowerCase();
 if(e.key=='ArrowUp'||e.key=='ArrowDown'){e.preventDefault();h=Math.max(0,Math.min(hist.length,h+(e.key=='ArrowUp'?-1:1)));cmd.value=hist[h]||''}
 else if(e.key=='Tab'&&v){const m=Object.keys(C).find(k=>k.startsWith(v));if(m&&m!=v){e.preventDefault();cmd.value=m}}
 else if(e.key=='Enter'&&v){e.preventDefault();h=hist.push(v);cmd.value='';if(v=='clear'){out.textContent='';return}const f=v=='xiii'?C.secret:Object.hasOwn(C,v)&&C[v];out.textContent+=`\n> ${v}\n${f?f():t('Unknown command. Type help.|دستور ناشناخته. help را بنویسید.')}`;out.scrollTop=out.scrollHeight;unlock('terminal')}};
cmd.setAttribute('list','cmds');cmd.after(el('datalist',Object.keys(C).map(k=>`<option value="${k}">`).join('')));$('#term datalist').id='cmds';

addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.code=='KeyK'){e.preventDefault();search()}});
apply();unlock('first');if(new Date().getHours()<5)unlock('owl');
const seen=new Set,all=document.querySelectorAll('main section'),io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting&&seen.add(e.target));if(seen.size==all.length)unlock('explorer')},{threshold:.2});all.forEach(e=>io.observe(e));
})();
