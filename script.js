(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)').matches;
  if (!reducedMotion) document.documentElement.classList.add('motion-ready');
  $$('[data-year]').forEach(el => el.textContent = String(new Date().getFullYear()));
  // Fine copper scroll tracer, updated once per animation frame.
  const progress = document.createElement('div');
  progress.className = 'motion-progress';
  progress.setAttribute('aria-hidden','true');
  document.body.append(progress);
  let progressQueued = false;
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    progressQueued = false;
  };
  addEventListener('scroll', () => { if (!progressQueued) { progressQueued = true; requestAnimationFrame(updateProgress); } }, {passive:true});
  updateProgress();
  // A two-panel wipe only runs when a visitor follows an internal page link.
  if (!reducedMotion) {
    const curtain = document.createElement('div');
    curtain.className = 'page-curtain';
    curtain.setAttribute('aria-hidden','true');
    curtain.innerHTML = '<span></span><span></span>';
    document.body.append(curtain);
    document.addEventListener('click', e => {
      const link=e.target.closest('a');
      if (!link || e.defaultPrevented || e.button!==0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target || link.hasAttribute('download')) return;
      const url=new URL(link.href,location.href);
      if (url.origin!==location.origin || !/\.html$/.test(url.pathname) || (url.pathname===location.pathname && url.search===location.search)) return;
      e.preventDefault(); curtain.classList.add('is-exiting');
      setTimeout(()=>location.href=url.href,520);
    });
  }
  // Magnetic attraction and a short, springy 3D tilt on desktop pointers only.
  if (finePointer && !reducedMotion) {
    $$('a.text-link, .nav-book, .submit-btn, .slider-controls button').forEach(el=>{
      el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect();const x=e.clientX-r.left-r.width/2;const y=e.clientY-r.top-r.height/2;el.style.setProperty('--mag-x',`${x*.12}px`);el.style.setProperty('--mag-y',`${y*.16}px`);});
      el.addEventListener('pointerleave',()=>{el.style.setProperty('--mag-x','0px');el.style.setProperty('--mag-y','0px');});
    });
    $$('.work-card, .portfolio-item, .price-card').forEach(card=>{
      card.addEventListener('pointermove',e=>{const r=card.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5;const y=(e.clientY-r.top)/r.height-.5;card.style.setProperty('--tilt-x',`${-y*4.5}deg`);card.style.setProperty('--tilt-y',`${x*4.5}deg`);card.style.setProperty('--shine-x',`${(x+.5)*100}%`);card.style.setProperty('--shine-y',`${(y+.5)*100}%`);});
      card.addEventListener('pointerleave',()=>{card.style.setProperty('--tilt-x','0deg');card.style.setProperty('--tilt-y','0deg');});
    });
    const hero=$('.hero');
    hero?.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();hero.style.setProperty('--hero-drift-x',`${(.5-(e.clientX-r.left)/r.width)*12}px`);hero.style.setProperty('--hero-drift-y',`${(.5-(e.clientY-r.top)/r.height)*10}px`);});
  }
  // Count the existing homepage metrics up once when they enter view.
  const counters=$$('.stat strong');
  if (counters.length) {
    const animateCounter=el=>{const end=Number(el.textContent.trim());if(!Number.isFinite(end))return;const start=performance.now(),duration=1500;const tick=now=>{const p=Math.min((now-start)/duration,1);const eased=1-Math.pow(1-p,4);el.textContent=String(Math.round(end*eased)).padStart(2,'0');if(p<1)requestAnimationFrame(tick);};requestAnimationFrame(tick);};
    if ('IntersectionObserver' in window && !reducedMotion) {const counterObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){animateCounter(entry.target);counterObserver.unobserve(entry.target);}}),{threshold:.7});counters.forEach(el=>counterObserver.observe(el));}
    else counters.forEach(el=>{if(!reducedMotion)animateCounter(el);});
  }
  const menu = $('.menu-toggle'), nav = $('.main-nav');
  if (menu && nav) {
    menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', String(open)); nav.classList.toggle('open', open); });
    $$('.main-nav a').forEach(a => a.addEventListener('click', () => { menu.setAttribute('aria-expanded','false'); nav.classList.remove('open'); }));
  }
  const reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('in-view'); observer.unobserve(entry.target); } }), {threshold:.12});
    reveals.forEach((el,index) => {el.style.setProperty('--reveal-delay',`${Math.min(index%4,3)*90}ms`);observer.observe(el);});
  } else reveals.forEach(el => el.classList.add('in-view'));
  // Gentle image parallax; only on non-touch pointers and outside reduced-motion mode.
  if (finePointer && !reducedMotion) {
    let parallaxQueued=false;
    addEventListener('scroll', () => {if(parallaxQueued)return;parallaxQueued=true;requestAnimationFrame(()=>{$$('.parallax').forEach(el => { const r=el.getBoundingClientRect(); if(r.bottom>0&&r.top<innerHeight) el.style.setProperty('--parallax-y',`${Math.round((r.top-innerHeight/2)*-.035)}px`); });parallaxQueued=false;});}, {passive:true});
  }
  const slides = $$('.hero-slide');
  if (slides.length > 1) { let i=0; setInterval(() => { slides[i].classList.remove('active'); i=(i+1)%slides.length; slides[i].classList.add('active'); const n=$('.slide-current'); if(n)n.textContent=String(i+1).padStart(2,'0'); }, 6500); }
  // Portfolio category filters
  const filters = $$('.filter-btn'), items = $$('.portfolio-item');
  filters.forEach(btn => btn.addEventListener('click', () => { filters.forEach(f=>f.setAttribute('aria-pressed','false')); btn.setAttribute('aria-pressed','true'); const cat=btn.dataset.filter; items.forEach(item=>{item.hidden=cat!=='all'&&item.dataset.category!==cat;}); }));
  // Accessible lightbox with keyboard navigation, escape-to-close and click-to-zoom.
  const box=$('.lightbox');
  if(box){const img=$('img',box), caption=$('.lightbox-caption',box); let active=0, visible=[];
    const open=(item)=>{visible=items.filter(i=>!i.hidden);active=visible.indexOf(item);show();box.classList.add('open');box.setAttribute('aria-hidden','false');document.body.classList.add('locked');$('.lightbox-close',box).focus();};
    const show=()=>{const card=visible[active];if(!card)return;const source=$('img',card);img.src=source.dataset.full||source.src;img.alt=source.alt;caption.textContent=card.dataset.title+' — '+card.dataset.category;box.classList.remove('zoomed');};
    const close=()=>{box.classList.remove('open','zoomed');box.setAttribute('aria-hidden','true');document.body.classList.remove('locked');};
    items.forEach(item=>item.addEventListener('click',()=>open(item)));
    $('.lightbox-close',box).addEventListener('click',close);$('.lightbox-prev',box).addEventListener('click',()=>{active=(active-1+visible.length)%visible.length;show();});$('.lightbox-next',box).addEventListener('click',()=>{active=(active+1)%visible.length;show();});
    img.addEventListener('click',()=>box.classList.toggle('zoomed'));box.addEventListener('click',e=>{if(e.target===box)close();});
    addEventListener('keydown',e=>{if(!box.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowRight'){active=(active+1)%visible.length;show();}if(e.key==='ArrowLeft'){active=(active-1+visible.length)%visible.length;show();}});
  }
  // Testimonial slider: no auto-advance so readers stay in control.
  const quotes=$$('.quote-slide');
  if(quotes.length){let qi=0;const render=()=>quotes.forEach((q,i)=>{q.hidden=i!==qi;});render();$('.quote-prev')?.addEventListener('click',()=>{qi=(qi-1+quotes.length)%quotes.length;render();});$('.quote-next')?.addEventListener('click',()=>{qi=(qi+1)%quotes.length;render();});}
  // In-browser inquiry validation. This demo reports success locally; connect a form endpoint to receive submissions.
  const form=$('#booking-form');
  if(form){const date=$('#shoot-date');const localToday=()=>{const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10);};if(date)date.min=localToday();
    const requestedService=new URLSearchParams(location.search).get('service');if(requestedService&&$('#service'))$('#service').value=requestedService;
    const validators={name:v=>v.trim().length>1?'':'Please enter your name.',email:v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)?'':'Please enter a valid email address.',service:v=>v?'':'Please select a session type.',date:v=>v&&v>=localToday()?'':'Please choose today or a future preferred date.',message:v=>v.trim().length>9?'':'Please share a little more about your project.'};
    const fieldFor=key=>key==='date'?$('#shoot-date'):$(`#${key}`);
    const showError=(key,msg)=>{const el=$(`[data-error="${key}"]`);if(el)el.textContent=msg;const field=fieldFor(key);if(field)field.setAttribute('aria-invalid',String(!!msg));};
    Object.keys(validators).forEach(key=>{const field=fieldFor(key);field?.addEventListener('input',()=>showError(key,validators[key](field.value)));field?.addEventListener('change',()=>showError(key,validators[key](field.value)));});
    form.addEventListener('submit',e=>{e.preventDefault();let good=true;Object.keys(validators).forEach(key=>{const field=fieldFor(key);const msg=validators[key](field?.value||'');showError(key,msg);if(msg)good=false;});if(!good){$('[aria-invalid="true"]')?.focus();return;}$('#form-success').classList.add('visible');$('#form-success').focus();form.reset();if(date)date.min=localToday();});
  }
  // Custom cursor only on fine pointers.
  if(matchMedia('(hover:hover) and (pointer:fine)').matches){const c=$('.custom-cursor');if(c){addEventListener('mousemove',e=>{c.style.left=e.clientX+'px';c.style.top=e.clientY+'px';});$$('a,button,.portfolio-item').forEach(el=>{el.addEventListener('mouseenter',()=>c.classList.add('active'));el.addEventListener('mouseleave',()=>c.classList.remove('active'));});}}
})();
