// Shared navigation and document actions. Resolve paths relative to this script
// so the same bundle works on Pages, Vercel and the legacy root routes.
(() => {
  const base = new URL('../', document.currentScript.src);
  const url = path => new URL(path,base).href;
  const page = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
  const groups = {
    'Study': {'admission':'Admissions','scholarships':'Scholarships','curriculum-planner':'Curriculum planner','faculty':'Faculty directory','research':'Research','assessment-tools':'Assessment builder'},
    'Examinations': {'exams':'Results & timetables','exam-seating':'Exam seating','question-bank':'Question bank','verify':'Document verification'},
    'Student services': {'portal':'Student portal','parent-portal':'Parent portal','fee-payment':'Fees & receipts','digital-library':'Digital library','library-kiosk':'Library kiosk','railway-concession':'Railway concession','grievance':'Grievances'},
    'Campus life': {'campus-tour':'Campus tour','events':'College events','clubs':'Clubs & volunteering','gymkhana':'Sports & gymkhana','sindhi-heritage':'Sindhi heritage','green-campus':'Green campus'},
    'Careers': {'placement':'Placements','alumni':'Alumni network','alumni-jobs':'Jobs & referrals'},
    'College': {'college-services':'College services','governance':'Governance & RTI','naac-iqac':'NAAC & IQAC','analytics':'Academic analytics','pitch-deck':'Board presentation'}
  };
  const pages = Object.assign({}, ...Object.values(groups));
  const link = (key,label) => '<a '+(key===page?'aria-current="page" ':'')+'href="'+url((key==='college-services'||key==='index'?'':'pages/')+key+'.html')+'">'+(label||pages[key])+'</a>';
  const $ = s=>document.querySelector(s);
  const each = (s,cb)=>document.querySelectorAll(s).forEach(cb);
  const directory = document.createElement('dialog');
  directory.id='campus-directory';
  directory.setAttribute('aria-label','College directory');
  directory.innerHTML='<div class="cd-top"><strong>College directory</strong><button aria-label="Close menu">×</button></div><input type="search" placeholder="Find a page or service" aria-label="Find a service"><div class="cd-list">'+
    Object.entries(groups).map(([title,items])=>'<section><b>'+title+'</b>'+Object.keys(items).map(k=>link(k)).join('')+'</section>').join('')+'</div><p hidden>No matching services. Try “library” or “fees”.</p>';
  document.body.append(directory);
  const search=directory.querySelector('input');
  search.oninput=()=>{
    const term=search.value.trim().toLowerCase();
    each('.cd-list section',section=>{
      section.querySelectorAll('a').forEach(a=>a.hidden=!(a.textContent+' '+a.href.split('/').pop()+' '+section.firstChild.textContent).toLowerCase().includes(term));
      section.hidden=!section.querySelector('a:not([hidden])');
    });
    directory.querySelector('p').hidden=!!directory.querySelector('section:not([hidden])');
  };
  directory.querySelector('button').onclick=()=>directory.close();
  directory.onclick=e=>{if(e.target===directory)directory.close()};
  function openDirectory(){
    search.value='';search.oninput();directory.showModal();directory.scrollTop=0;search.focus();
  }
  if(page==='index'){
    const original=window.openPanel;
    window.openPanel=function(k){
      original(k);
      if(k==='Menu'||k==='Search'){
        const more=document.createElement('button');
        more.className='item';more.textContent='Browse all college services →';
        more.onclick=()=>{$('#content').closest('dialog').close();openDirectory()};
        $('#content').prepend(more);
      }
    };
    const footer=$('footer button');
    footer.removeAttribute('data-open');footer.onclick=openDirectory;
    return;
  }
  document.body.dataset.campus=page;
  const shell=document.createElement('div');
  shell.className='campus-shell';
  shell.innerHTML='<div class="cs-strip"><div><span>Ulhasnagar, Maharashtra</span>'+link('exams','Examinations')+link('digital-library','Library')+'<a href="tel:+917385687818">Contact us</a></div></div>'+
    '<div class="cs-main"><a class="cs-brand" href="'+url('index.html')+'"><i></i><span>CHM College<small>ULHASNAGAR</small></span></a><div class="cs-links">'+link('index','Home')+link('admission')+link('exams','Examinations')+link('campus-tour','Campus life')+'</div>'+link('portal')+'<button aria-label="Open college directory"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M3 12h18M3 18h18"/></svg>Menu</button></div>';
  if(page!=='offline'&&page!=='pitch-deck'){
    document.body.prepend(shell);
    shell.querySelector('button').onclick=openDirectory;
    const trail=document.createElement('div');
    trail.className='cs-trail';
    trail.innerHTML=link('index','Home')+'<span>›</span>'+(pages[page]||'College')+'<button>All services →</button>';
    shell.after(trail);
    trail.querySelector('button').onclick=openDirectory;
    const note=document.createElement('div');
    note.className='cs-note';
    note.textContent='Demo site · Use sample details only. Records, payments and submissions are simulated.';
    trail.after(note);
    const tools=document.createElement('div');
    tools.className='cs-tools';
    for(const [id,label] of [['chandibot-launcher','Campus help'],['chmHudToggle','Switch role'],['chm-cmd-trigger-btn','Shortcuts']]){
      const button=document.createElement('button');
      button.textContent=label;
      button.onclick=e=>{e.stopPropagation();directory.close();document.getElementById(id)?.click()};
      button.dataset.target=id;tools.append(button);
    }
    const size=document.createElement('button');
    size.textContent='Larger text';
    size.onclick=()=>{
      const large=document.documentElement.classList.toggle('cs-large');
      size.textContent=large?'Standard text':'Larger text';
      localStorage.setItem('campus-size',large?'large':'normal');
    };
    tools.append(size);if(localStorage.getItem('campus-size')==='large')size.click();
    directory.insertBefore(tools,search.nextSibling);
    directory.addEventListener('toggle',()=>each('.cs-tools [data-target]',b=>b.hidden=!document.getElementById(b.dataset.target)));
    const footer=document.createElement('div');
    footer.className='cs-end';
    footer.innerHTML=link('index','CHM College · Home')+'<button>Back to top ↑</button>';
    footer.querySelector('button').onclick=()=>window.scrollTo(0,0);
    document.body.append(footer);
    const banner=$('body > section[class$="-hero"],.hero-banner,.verify-hero');
    const intro=banner||$('main.container > div:first-child:has(.section-eyebrow)');
    if(intro)intro.classList.add('cs-intro');
    if(page==='portal'){
      const title=document.createElement('h1');title.textContent='Student portal';title.className='cs-title';
      $('main').prepend(title);
    }
  }
  // Keep wide tables scrollable independently of the document.
  function tables(){
    each('table',table=>{
      if(table.closest('.cs-table')||table.parentElement.tagName==='TD')return;
      const region=document.createElement('div');
      region.className='cs-table';region.tabIndex=0;region.setAttribute('role','region');
      region.setAttribute('aria-label','Scrollable data table');
      table.before(region);region.append(table);
    });
  }
  tables();
  new MutationObserver(changes=>{
    if(changes.some(c=>[...c.addedNodes].some(el=>el.nodeType===1&&(el.matches('table')||el.querySelector('table')))))tables();
  }).observe(document.body,{childList:true,subtree:true});
  each('label:not([for])',l=>{const control=l.nextElementSibling;if(control?.matches('input,select,textarea')&&control.id)l.htmlFor=control.id});
  each('[onclick]:is(div,span,li):not([tabindex])',el=>{
    if(el.querySelector('button,input,a'))return;
    el.tabIndex=0;el.setAttribute('role','button');
    el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();el.click()}};
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!directory.open){
      const close=[...document.querySelectorAll('[id*="modal"] button')].find(b=>b.offsetWidth&&/close|×|✕/i.test(b.innerText));
      close?.click();
    }
  });
  if(location.hash==='#merit'&&$('details#merit'))$('details#merit').open=true;
  if(location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
})();
