(() => {
  const archive = document.body.classList.contains('legacy');
  function navigate() {
    const key = location.hash.slice(1);
    if (!key) return;
    if (!archive && /^(overview|demos|method|system|results|citation|tab-(interruption|proactive|delegation)|demo-[\w-]+|method-title|project-title|demos-title|bibtex|copy-citation|copy-status)$/.test(key)) {
      location.replace('./v1.html' + location.search + location.hash);
      return;
    }
    const target = document.getElementById(key);
    if (!target) return;
    if (archive && key.startsWith('tab-')) target.click();
    const detail = target.closest('details') || target.querySelector(':scope > details');
    if (detail) {detail.open = true; requestAnimationFrame(() => target.scrollIntoView());}
  }
  navigate();
  window.addEventListener('hashchange', navigate);
  if (archive) return;
  if (document.querySelector('.trace-box')) {
    const tabs = [...document.querySelectorAll('.trace-box [role=tab]')];
    const select = (index) => tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = i !== index;
    });
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => {
        select(i);
        history.replaceState(null,'','#'+tab.id);
      });
      tab.addEventListener('keydown', (event) => {
        const dest = {ArrowLeft:i-1, ArrowRight:i+1, Home:0, End:tabs.length-1}[event.key];
        if (dest === undefined) return;
        event.preventDefault();
        const index = (dest + tabs.length) % tabs.length;
        select(index);tabs[index].focus();history.replaceState(null,'','#'+tabs[index].id);
      });
    });
    document.querySelector('.trace-box [role=tablist]').hidden = false;
    function openCase(){
      const index=tabs.findIndex(tab=>location.hash==='#'+tab.id);
      if(index<0)return;
      select(index);
      document.getElementById('examples').scrollIntoView({behavior:'instant'});
    }
    select(0);
    openCase();
    window.addEventListener('hashchange',openCase);
  }
  document.querySelectorAll('.evidence-cards a').forEach(link=>link.addEventListener('click',()=>{
    document.querySelector(link.hash+' details').open = true;
  }));
  for(const script of document.querySelectorAll('.script')){
    const rows = [...script.querySelectorAll('li')];
    const steps = script.querySelector('.steps'), jump = script.querySelector('.jump');
    const back = steps.querySelector('.back'), next = steps.querySelector('.forward');
    let step = 0;
    function move(index){
      step = Math.max(0, Math.min(index, rows.length-1));
      rows.forEach((row,i) => {
        if(i===step) row.setAttribute('aria-current','step');
        else row.removeAttribute('aria-current');
      });
      steps.querySelector('span').textContent = 'Step '+(step+1)+' of '+rows.length;
      back.disabled = step===0;
      next.disabled = step===rows.length-1;
    }
    jump.hidden = steps.hidden = false;
    jump.onclick = () => move(rows.findIndex(r=>r.classList.contains('moment')));
    back.onclick = () => move(step-1);
    next.onclick = () => move(step+1);
    move(0);
  }
  const chart = document.querySelector('.chart-view');
  const chartNav = document.querySelector('.chart-nav');
  const buttons = [...chartNav.children];
  chartNav.hidden = false;
  function positions(){
    const last = chart.scrollWidth-chart.clientWidth;
    return [0,Math.min(last,Math.max(0,chart.scrollWidth*.438-chart.clientWidth/2)),last];
  }
  function track(){
    const distances = positions().map(pos=>Math.abs(chart.scrollLeft-pos));
    const current = distances.indexOf(Math.min(...distances));
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
  }
  buttons.forEach((button,i)=>button.onclick=()=>chart.scrollTo({
    left:positions()[i],behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
  }));
  chart.addEventListener('scroll',track,{passive:true});
  window.addEventListener('resize',track);
  track();
  const code=document.getElementById('bibtex'), status=document.getElementById('copy-status');
  document.getElementById('copy-citation').addEventListener('click',async()=>{
    try { await navigator.clipboard.writeText(code.textContent);status.textContent='Citation copied.'; }
    catch {const range=document.createRange();range.selectNodeContents(code);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);status.textContent='Citation selected. Press Ctrl+C or ⌘C to copy.';}
  });
})();
