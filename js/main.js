(function(){
  // Papel picado flags
  var colors=['#F2A93B','#B8372A','#FFF9F0','#3E8E7E','#E8643A'];
  var flag=function(c,i){return '<span class="flag" style="color:'+c+';animation-delay:'+(i*0.06)+'s,'+(-(i%5)*0.7)+'s"><svg viewBox="0 0 64 80"><path fill="currentColor" fill-rule="evenodd" d="M0 0H64V66L56 74 48 66 40 74 32 66 24 74 16 66 8 74 0 66Z M22 26a10 10 0 1 0 20 0a10 10 0 1 0 -20 0Z M9 46a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z M45 46a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z M32 44 L40 52 32 60 24 52Z M8 10h6v6h-6Z M50 10h6v6h-6Z"/></svg></span>';};
  var row=document.getElementById('picado'), html='';
  for(var i=0;i<30;i++){html+=flag(colors[i%colors.length],i);}
  row.innerHTML=html;

  // Mobile nav
  var toggle=document.querySelector('.nav-toggle'), links=document.getElementById('nav-links');
  toggle.addEventListener('click',function(){
    var open=toggle.getAttribute('aria-expanded')==='true';
    toggle.setAttribute('aria-expanded',String(!open));
    toggle.setAttribute('aria-label',open?'Open menu':'Close menu');
    links.classList.toggle('open',!open);
  });
  links.addEventListener('click',function(e){
    if(e.target.closest('a')){toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Open menu');links.classList.remove('open');}
  });

  // Menu tabs
  var tabs=[].slice.call(document.querySelectorAll('.tab'));
  var notes={'tab-breakfast':'Served from 6 AM','tab-lunch':'Served until 3 PM'};
  function select(tab){
    tabs.forEach(function(t){
      var on=t===tab, panel=document.getElementById(t.getAttribute('aria-controls'));
      t.setAttribute('aria-selected',String(on)); t.tabIndex=on?0:-1;
      panel.hidden=!on; panel.classList.remove('enter');
      if(on){void panel.offsetWidth; panel.classList.add('enter');}
    });
    document.getElementById('tab-note').textContent=notes[tab.id];
  }
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){select(t);});
    t.addEventListener('keydown',function(e){
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        var n=tabs[(i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length]; n.focus(); select(n);
      }
    });
  });

  // Open / closed status in San Antonio time
  var days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  var now=new Date(), h=now.getHours(), day=now.getDay();
  try{
    var parts=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',hour:'numeric',hourCycle:'h23',weekday:'long'}).formatToParts(now);
    parts.forEach(function(p){if(p.type==='hour')h=parseInt(p.value,10);if(p.type==='weekday')day=days.indexOf(p.value);});
  }catch(e){}
  var open=h>=6&&h<15, dot=document.getElementById('dot');
  document.getElementById('status').textContent=open?'Open now, until 3 PM today':'Closed now, opens at 6 AM';
  if(!open)dot.classList.add('closed');
  var hoursEl=document.getElementById('hours'), order=[1,2,3,4,5,6,0], out='';
  order.forEach(function(d){out+='<div class="hours-row'+(d===day?' today':'')+'"><span>'+days[d]+(d===day?' (today)':'')+'</span><span>6 AM – 3 PM</span></div>';});
  hoursEl.innerHTML=out;

  // Count-up and map pin when they come into view
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function countUp(el){
    var end=parseInt(el.getAttribute('data-count'),10), suf=el.getAttribute('data-suffix')||'', t0=null;
    function step(t){if(!t0)t0=t;var p=Math.min((t-t0)/1200,1);el.textContent=Math.round(end*(1-Math.pow(1-p,3)))+suf;if(p<1)requestAnimationFrame(step);}
    requestAnimationFrame(step);
  }
  var map=document.getElementById('map');
  if('IntersectionObserver' in window && !reduce){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(!en.isIntersecting)return;
        if(en.target===map){map.classList.add('seen');}
        else{countUp(en.target);}
        io.unobserve(en.target);
      });
    },{threshold:.5});
    document.querySelectorAll('[data-count]').forEach(function(el){el.textContent='0';io.observe(el);});
    io.observe(map);
  }else{map.classList.add('seen');}

  // Splash screen: stays at least ~1.8s, leaves once the page has loaded
  var splash=document.getElementById('splash'), root=document.documentElement, left=false;
  function leave(){
    if(left||!splash)return; left=true;
    root.classList.remove('splash-hold'); splash.classList.add('leave');
    setTimeout(function(){root.classList.remove('splashing'); if(splash.parentNode)splash.parentNode.removeChild(splash);}, reduce?0:950);
  }
  function ready(){var wait=Math.max(0,(reduce?300:1800)-(Date.now()-(window.__splashStart||Date.now())));setTimeout(leave,wait);}
  if(splash){
    if(document.readyState==='complete'){ready();}else{window.addEventListener('load',ready);}
    setTimeout(leave,5000);
    splash.addEventListener('click',leave);
  }
})();
