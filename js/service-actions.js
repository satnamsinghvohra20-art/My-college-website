// Local documents contain only the selected record. Never send user input to
// an external document service or interpolate it into markup.
(() => {
  const $=s=>document.querySelector(s);
  const all=s=>[...document.querySelectorAll(s)];
  const page=location.pathname.split('/').pop().replace(/\.html$/,'');
  const panel=document.createElement('dialog');
  panel.className='service-sheet';
  panel.innerHTML='<form method="dialog"><button aria-label="Close document">×</button></form><article><small>CHM COLLEGE · DEMONSTRATION</small><h2></h2><pre></pre><p>Browser copy for reference only. No official record was issued or submitted.</p></article><div><button class="btn-primary">Print / Save PDF</button> <button class="btn-secondary">Save text</button></div>';
  document.body.append(panel);
  function documentView(title,body){
    panel.querySelector('h2').textContent=title;
    panel.querySelector('pre').textContent=body;
    panel.querySelector('.btn-primary').onclick=()=>window.print();
    panel.querySelector('.btn-secondary').onclick=()=>{
      const a=document.createElement('a');
      a.download='CHM-'+title.replace(/[^a-z0-9]+/gi,'-').slice(0,55)+'.txt';
      a.href=URL.createObjectURL(new Blob([panel.querySelector('article').innerText],{type:'text/plain;charset=utf-8'}));
      a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
    };
    panel.showModal();panel.scrollTop=0;
  }
  window.campusDocument=documentView;
  const actions={
    'exams':()=>{
      all('#timetable button').forEach(b=>{
        b.textContent='Save schedule';
        b.onclick=()=>documentView('Exam schedule · 2026',b.previousElementSibling.innerText);
      });
      all('#revaluation button').forEach((b,i)=>{
        b.textContent=i?'Request a photocopy':'Request revaluation';
        b.onclick=()=>request(b.textContent,'Subject and semester');
      });
    },
    'portal':()=>{
      const b=$('button[onclick*="Downloading"]');
      b.textContent='Save schedule';
      b.onclick=()=>documentView('Weekly timetable',all('select[id^="tt-"]').map(s=>s.selectedOptions[0].text).join(' · ')+'\n\n'+$('#timetable-slots-container').innerText);
      if(location.hash==='#qr-attendance-hud')window.launchProjectorAttendance();
      if(location.hash==='#hall-ticket')window.generateHallTicketModal();
    },
    'question-bank':()=>{
      all('button[onclick*="downloadPaper"]').forEach(b=>{
        b.textContent='Save questions';
        b.onclick=()=>{
          b.previousElementSibling.click();
          const title=$('#modal-paper-title').textContent;
          const questions=$('#modal-paper-content').textContent;
          window.closePreviewModal();documentView(title,questions);
        };
      });
    },
    'assessment-tools':()=>{
      const questions=()=>all('.question-row');
      const marks=r=>Number(r.textContent.match(/\[(\d+) Marks?\]/i)?.[1]||0);
      const sum=()=>questions().reduce((n,r)=>n+marks(r),0);
      const total=$('#current-total-marks');
      function recount(){total.textContent=sum();total.nextSibling.textContent=' marks';}
      new MutationObserver(recount).observe($('#questions-list'),{childList:true});recount();
      const b=$('button[onclick*="Attainment"]');
      b.textContent='View outcome distribution';
      b.onclick=()=>{
        const totals={};
        for(const r of questions()){
          const key=r.querySelector('.paper-meta-tag').textContent+' · '+r.querySelector('.level-badge').textContent;
          totals[key]=(totals[key]||0)+marks(r);
        }
        documentView('Outcome distribution',Object.entries(totals).map(([k,v])=>k+' — '+v+' marks').join('\n'));
      };
      const generate=$('button[onclick*="generateOfficialPaper"]');
      generate.textContent='Save question paper';
      generate.onclick=()=>documentView($('#cfg-subject').value,all('select[id^="cfg-"]').map(s=>s.selectedOptions[0].text).join(' · ')+'\nTotal marks: '+sum()+'\n\n'+questions().map((r,i)=>(i+1)+'. '+r.querySelector('p').innerText+' ['+marks(r)+' marks]').join('\n\n'));
    },
    'clubs':()=>{const b=$('#vol-res-box button');b.onclick=()=>documentView('Volunteer hours',b.closest("#vol-res-box").firstElementChild.innerText)},
    'scholarships':()=>{
      const b=$('#sch-results-box button');
      b.onclick=()=>documentView('Scholarship checklist',$('#sch-res-title').innerText+'\n'+$('#sch-res-desc').innerText+'\n\nConfirm the current list on MahaDBT.\n□ Previous marksheet\n□ Admission and fee receipt\n□ Current income certificate\n□ Category certificate, if applicable\n□ Bank details for the applicant');
    },
    'green-campus':()=>all('.audit-row button').forEach(b=>{
      b.textContent='Save summary';
      b.onclick=()=>documentView(b.parentElement.querySelector('strong').innerText,$('.telemetry-grid').innerText);
    }),
    'alumni':()=>{$('button[onclick*="Membership"]').onclick=()=>request('Alumni membership','Programme and graduation year')},
    'alumni-jobs':()=>{
      const b=$('button[onclick*="Viewing"]');b.textContent='Browse openings';
      b.onclick=()=>$('#filter-keyword').scrollIntoView({block:'center'});
    },
    'gymkhana':()=>{
      const [pass,loan]=all('.sports-card button[onclick*="alert"]');
      pass.textContent='View sample pass';
      pass.onclick=()=>documentView('Gymkhana pass',pass.previousElementSibling.innerText);
      const gear=$('#gearSelect');
      const update=()=>{loan.textContent=localStorage.getItem('chm-loan:'+gear.value)?'Return equipment':'Check out equipment'};
      gear.onchange=update;update();
      loan.onclick=()=>{
        const key='chm-loan:'+gear.value;
        const returned=localStorage.getItem(key);
        const due=new Date(Date.now()+7200000).toLocaleString();
        if(returned)localStorage.removeItem(key);else localStorage.setItem(key,due);
        update();documentView('Equipment loan',gear.value+'\n'+(returned?'Returned':'Due: '+due));
      };
    },
    'naac-iqac':()=>{
      const b=$('button[onclick*="AQAR"]');
      b.textContent='Request AQAR report';
      b.onclick=()=>request('AQAR report request','Academic year');
    },
    'college-services':()=>{
      const b=$('#prospectus a');b.textContent='Save programme guide';
      b.onclick=e=>{e.preventDefault();documentView('Programme guide',all('#academics h3,#academics h4').map(e=>e.textContent.trim()).join('\n')+'\n\nFor the official prospectus call +91 73856 87818.')};
    }
  };
  function request(title,detail){
    const d=document.createElement('dialog');
    d.className='service-sheet';
    d.innerHTML='<form><button type="button" aria-label="Close form">×</button><h2></h2><label>Applicant name<input required maxlength="100"></label><label><span></span><input required maxlength="140"></label><p>Create a local draft. Contact the college to submit it.</p><button class="btn-primary">Create draft</button></form>';
    d.querySelector('h2').textContent=title;d.querySelector('span').textContent=detail;
    d.querySelector('button').onclick=()=>d.close();
    d.querySelector('form').onsubmit=e=>{
      e.preventDefault();
      const [name,value]=[...d.querySelectorAll('input')].map(el=>el.value.trim());
      if(!name||!value)return;
      d.close();documentView(title+' · Draft',name+'\n'+detail+': '+value+'\n\nCollege contact: principal@chmcollege.in');
    };
    d.onclose=()=>d.remove();document.body.append(d);d.showModal();
  }
  actions[page]?.();
})();

// Keep only non-personal reference numbers on the device, never form fields.
(() => {
  const key='campus-references-v1';
  const history=JSON.parse(localStorage.getItem(key)||'[]');
  const menu=document.querySelector('.cs-tools');
  const view=document.createElement('button');
  view.textContent='Saved references';
  view.onclick=()=>{
    menu.closest('dialog').close();
    campusDocument('Saved references',history.map(r=>r.date+' · '+r.title+'\n'+r.id).join('\n\n')||'No references saved on this device yet.');
  };
  menu?.append(view);
  window.campusDraft=(title,ref,info)=>{
    const id=ref||'CHM-'+Date.now().toString(36).toUpperCase();
    history.unshift({title,id,date:new Date().toLocaleDateString()});
    history.splice(30);
    localStorage.setItem(key,JSON.stringify(history));
    campusDocument(title+' · Demo',info+'\n\nReference: '+id+'\nSaved on this device. Open Menu → Saved references to find this number.');
    if(title==='Event registration'){
      const qr=qrcode(0,'M');
      qr.addData('DEMO:'+id);
      qr.make();
      const panel=document.querySelector('.service-sheet article');
      panel.insertAdjacentHTML('beforeend',qr.createSvgTag(5,20));
      panel.closest('dialog').addEventListener('close',()=>panel.querySelector('svg')?.remove(),{once:true});
    }
  };
})();
