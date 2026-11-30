(function(){
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var sleep=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
var esc=function(x){return String(x).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})};

var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('live',e.isIntersecting);if(e.target._vis)e.target._vis(e.isIntersecting)})},{rootMargin:'80px 0px'});
$$('[data-anim]').forEach(function(s){io.observe(s)});

function Player(term){
  var b=$('.term-b',term),run=0,vis=false,waiters=[];
  var sec=term.closest('[data-anim]');
  function setVis(v){vis=v;if(v)waiters.splice(0).forEach(function(f){f()})}
  if(sec){var prev=sec._vis;sec._vis=function(v){prev&&prev(v);setVis(v)}} else setVis(true);
  document.addEventListener('visibilitychange',function(){if(!document.hidden&&vis)waiters.splice(0).forEach(function(f){f()})});
  async function w(ms,id){
    await sleep(ms);
    while(id===run&&(!vis||document.hidden))await new Promise(function(r){waiters.push(r)});
    return id===run;
  }
  function add(cls,html,fast){
    var d=document.createElement('div');d.className='ln '+(cls||'');d.innerHTML=html;b.appendChild(d);
    if(fast)d.classList.add('on');else requestAnimationFrame(function(){requestAnimationFrame(function(){d.classList.add('on')})});
    while(b.children.length>40)b.removeChild(b.firstChild);
    b.scrollTop=b.scrollHeight;
    return d;
  }
  async function exec(ops,fast,id){
    for(var k=0;k<ops.length;k++){
      var o=ops[k],t=o[0],d,i;
      if(t==='in'){
        d=add('pr','<span class="g">&gt;</span> <span class="t"></span><span class="caret"></span>',fast);
        var tx=$('.t',d);
        if(fast){tx.textContent=o[1];$('.caret',d).remove()}
        else{for(i=0;i<o[1].length;i++){tx.textContent+=o[1][i];if(i%2&&!await w(22,id))return false}$('.caret',d).remove()}
      }else if(t==='ty'){
        d=add('',(fast?o[2]:'<span class="t"></span><span class="caret"></span>'),fast);
        if(!fast){var tx2=$('.t',d);for(i=0;i<o[1].length;i++){tx2.textContent+=o[1][i];if(!await w(30+(i%3)*4,id))return false}d.innerHTML=o[2];if(!await w(o[3]||600,id))return false}
      }else if(t==='mh'){add('mh','* MASON',fast);
      }else if(t==='cmd'){add('dim','<span class="g">$</span> '+esc(o[1]),fast);if(!fast&&!await w(o[2]||550,id))return false;
      }else if(t==='df'){
        var box=document.createElement('div');box.className='diff ln on';
        box.insertAdjacentHTML('afterbegin','<div class="c on">'+esc(o[1])+'</div>');b.appendChild(box);
        for(i=0;i<o[2].length;i++){var rr=document.createElement('div');rr.className=o[2][i][0];rr.textContent=o[2][i][1];box.appendChild(rr);
          if(fast)rr.classList.add('on');else{await sleep(0);rr.classList.add('on');b.scrollTop=b.scrollHeight;if(!await w(110,id))return false}}
        if(!fast&&!await w(450,id))return false;
      }else if(t==='ln'){add(o[1],o[2],fast);if(!fast&&!await w(o[3]||650,id))return false}
      else if(t==='st'){
        d=add('say','',fast);
        if(fast)d.textContent=o[1];
        else{var ws=o[1].split(' '),cur='';for(i=0;i<ws.length;i+=3){cur+=(i?' ':'')+ws.slice(i,i+3).join(' ');d.textContent=cur;b.scrollTop=b.scrollHeight;if(!await w(45,id))return false}}
        if(!fast&&!await w(650,id))return false;
      }
    }
    return true;
  }
  return {
    stop:function(){run++;b.innerHTML=''},
    async play(ops,o){
      o=o||{};var id=++run;b.classList.remove('out');b.innerHTML='';
      if(RM){await exec(ops,true,id);return id===run}
      for(;;){
        if(!await w(200,id))return false;
        if(!await exec(ops,false,id))return false;
        if(!o.loop)return true;
        if(!await w(o.hold||3500,id))return false;
        b.classList.add('out');if(!await w(450,id))return false;
        b.innerHTML='';b.classList.remove('out');
      }
    }
  };
}

var G='<span class="g">●</span> ';
var HERO=[
  ['in','Fix the interest rounding issue: docs/policy.md says round half up. Add a regression test and commit on a new local branch. Do not push.'],
  ['ln','dim',G+'Recalling project memory',380],
  ['ln','dim',G+'read  src/ledger/interest.py',300],
  ['ln','dim',G+'read  tests/test_interest.py',300],
  ['ln','dim',G+'read  docs/policy.md',300],
  ['mh'],
  ['st',"src/ledger/interest.py uses Python's round(), which does banker's rounding instead of the policy's half-up. Fixing with pure Decimal arithmetic and ROUND_HALF_UP."],
  ['cmd','git checkout -b fix/interest-half-up-rounding',450],
  ['df','edit  src/ledger/interest.py',[
    ['m','-from decimal import Decimal'],
    ['p','+from decimal import Decimal, ROUND_HALF_UP'],
    ['c','   …']]],
  ['df','edit  tests/test_interest.py',[
    ['p','+def test_half_up_rounding():'],
    ['c','   …']]],
  ['cmd','uv run --with pytest python -m pytest -q',650],
  ['mh'],
  ['st','All tests pass, including the new regression test. Committing on the new branch.'],
  ['ln','dim',G+'git_commit  Round interest half up with Decimal instead of float round()',500],
  ['ln','hd','◆ harness: files changed and no done call yet, asked the model to finish with done',550],
  ['mh'],
  ['st','Done. The fix is committed locally on the new branch fix/interest-half-up-rounding, not pushed, no PR opened.'],
  ['ln','hd','◆ status unverified',0]
];
var WORK=[
  [
    ['in','Where did we get to? Check the branch against the repository and run the tests again, then list only what is left.'],
    ['ln','dim',G+'Recalling project memory',380],
    ['cmd','git status && git branch && git log --oneline main..HEAD',550],
    ['cmd','uv run --with pytest python -m pytest -q',700],
    ['mh'],
    ['st','Branch fix/interest-half-up-rounding, one commit ahead of main, touching exactly src/ledger/interest.py and tests/test_interest.py, nothing else. Tests: re-ran the full suite just now, all passed.'],
    ['st',"What's left: nothing required."],
    ['ln','hd','◆ answered · no files changed',0]
  ],
  [
    ['in','How are fees calculated in this package, and where could a transfer leave an account with a negative balance? Do not change any files.'],
    ['ln','dim',G+'Recalling project memory',380],
    ['ln','dim',G+'read  src/ledger/fees.py',320],
    ['ln','dim',G+'read  src/ledger/accounts.py',320],
    ['mh'],
    ['st','Fees: src/ledger/fees.py, class FeeSchedule. An unknown kind returns zero rather than raising.'],
    ['st',"Note: nothing in the package ever applies a fee to an account. fee() has no callers in src/ledger."],
    ['st','Negative balance: the unguarded path is Account.post. It adds amount to self.balance with no floor check.'],
    ['ln','hd','◆ answered · no files changed',0]
  ]
];
var WAY=[
  ['in','Where did we get to?'],
  ['ln','dim',G+'Recalling project memory',380],
  ['cmd','git status && git branch && git log --oneline main..HEAD',550],
  ['cmd','uv run --with pytest python -m pytest -q',700],
  ['mh'],
  ['st',"What's left: nothing required."],
  ['ln','hd','◆ answered',0]
];


function Tabs(list,tabs,onShow){
  var cur=0;
  function show(i,user){
    cur=i;
    tabs.forEach(function(t,j){t.setAttribute('aria-selected',j===i?'true':'false');t.tabIndex=j===i?0:-1});
    onShow(i,user);
  }
  tabs.forEach(function(t,j){t.addEventListener('click',function(){show(j,true)})});
  list.addEventListener('keydown',function(e){
    var n=tabs.length,k=e.key,j=cur;
    if(k==='ArrowRight'||k==='ArrowDown')j=(cur+1)%n;
    else if(k==='ArrowLeft'||k==='ArrowUp')j=(cur+n-1)%n;
    else if(k==='Home')j=0;else if(k==='End')j=n-1;else return;
    e.preventDefault();show(j,true);tabs[j].focus();
  });
  return {show:show};
}

(function(){
  var s=$('#scr');if(!s)return;
  var p=Player(s),tasks=$$('.task',s),again=$('#again'),touched=false,S=[HERO,WORK[0],WORK[1]],live=$('#scr-live'),why=$('#why');
  function go(i,user){
    if(user)touched=true;
    s.classList.remove('end');s.classList.add('run');
    live.textContent='Playing: '+tasks[i].textContent;
    why.classList.remove('on');
    p.play(S[i]).then(function(done){if(done){s.classList.add('end');live.textContent='Session finished.';if(i===0){why.classList.add('on');live.textContent='Session finished: status unverified. '+why.textContent}}});
  }
  tasks.forEach(function(b,i){b.addEventListener('click',function(){go(i,true)})});
  again.addEventListener('click',function(){touched=true;p.stop();why.classList.remove('on');s.classList.remove('run','end');live.textContent='';tasks[0].focus()});
  if(!RM)setTimeout(function(){if(!touched&&!s.classList.contains('run'))go(0,false)},6500);
})();

(function(){
  var m=$('#mem');if(!m)return;
  var turns=$$('.turn',m),rec=$$('.mchip.rec',m),ck=$('.mchip.ck',m),view=$$('.view .mchip',m),r=$('#mem-r',m);
  var sBar=$('#mem-s i',m),vBar=$('#mem-v i',m),N=turns.length,touched=false;
  function state(n){
    turns.forEach(function(t,i){t.classList.toggle('on',i<n);t.classList.toggle('folded',n>=6&&i<4)});
    rec.forEach(function(c,i){c.classList.toggle('on',n>i)});
    ck.classList.toggle('on',n>=6);
    view.forEach(function(c){var need=+c.dataset.at;c.classList.toggle('on',n>=need&&(!c.dataset.until||n<+c.dataset.until))});
    sBar.style.transform='scaleX('+(n/N)+')';
    vBar.style.transform='scaleX('+(n>=6?.28:Math.min(.5,n*.08))+')';
    r.value=n;r.setAttribute('aria-valuetext',n>=6?'Older turns folded into a checkpoint':'Turn by turn');
  }
  r.addEventListener('input',function(){touched=true;state(+r.value)});
  state(N);
  if(RM)return;
  var n=N,sec=m.closest('[data-anim]');
  setInterval(function(){
    if(touched||!sec.classList.contains('live')||document.hidden)return;
    n=n>=N+3?1:n+1;state(Math.min(n,N));
  },1000);
})();

(function(){
  var c=$('#ctl');if(!c)return;
  var btns=$$('.pick button',c),out=$('#ctl-out'),df=$('#ctl-diff'),undo=$('#ctl-undo'),applied=false;
  var MSG=[['ok','Allowed once. Mason makes the edit.'],['ok','Allowed always. Mason makes the edit and stops asking for this kind of edit in this session.'],['no','Denied. Mason does not make the edit.'],['no','You type a change. Mason revises the edit.']];
  function pick(i){
    btns.forEach(function(b,j){b.setAttribute('aria-pressed',j===i?'true':'false')});
    out.innerHTML='<div class="'+MSG[i][0]+'">'+MSG[i][1]+'</div>';
    applied=i<2;df.classList.remove('rev');df.classList.toggle('off',!applied);undo.disabled=!applied;
  }
  btns.forEach(function(b,i){b.addEventListener('click',function(){pick(i)})});
  undo.addEventListener('click',function(){
    if(!applied)return;df.classList.add('rev');applied=false;undo.disabled=true;
    out.innerHTML='<div class="ok">Restored src/ledger/interest.py. Shell commands are not reversed.</div>';
  });
})();

(function(){
  var box=$('#stat');if(!box)return;
  var tabs=$$('[role=tab]',box),line=$('#stat-line'),say=$('#stat-say');
  var D=[
    ['complete','Mason has its own evidence that the work passes.'],
    ['partial','A verifier ran and failed.'],
    ['unverified','Mason could not confirm that the work passes, so it does not call it complete. The fix above ended here.'],
    ['failed','The turn hit an error. Stopping a turn shows cancelled.']
  ];
  Tabs($('.stat-tabs',box),tabs,function(i){
    line.innerHTML='◆ status <b class="s-'+D[i][0]+'">'+D[i][0]+'</b>';say.textContent=D[i][1];
  }).show(2,false);
})();

(function(){
  var box=$('#ways');if(!box)return;
  var tabs=$$('[role=tab]',box),panes=$$('.pane',box);
  var pt=Player($('#way-term')),ps=Player($('#sdk-term'));
  var PY=[['ln','','<span class="kw">from</span> mason_sdk <span class="kw">import</span> <span class="fn">run</span>',250],['ln','','',0],['ty','result = run("fix the failing test")','result = <span class="fn">run</span>(<span class="st">"fix the failing test"</span>)',900],['ln','cm','# a typed result: the status, the reply and the session',900],['ln','','',0],['ln','','<span class="kw">import</span> { <span class="fn">run</span> } <span class="kw">from</span> <span class="st">"@lexsi/lexsi-mason"</span>;',250],['ln','','',0],['ty','const result = await run("fix the failing test");','<span class="kw">const</span> result = <span class="kw">await</span> <span class="fn">run</span>(<span class="st">"fix the failing test"</span>);',0]];
  Tabs($('[role=tablist]',box),tabs,function(i){
    panes.forEach(function(p,j){p.classList.toggle('on',j===i)});
    pt.stop();ps.stop();
    if(i===0)pt.play(WAY,{loop:true,hold:3000});
    if(i===2)ps.play(PY,{loop:true,hold:3500});
  }).show(0,false);
})();

(function(){var r=$('#route');if(r&&!RM)io.observe(r)})();

})();
