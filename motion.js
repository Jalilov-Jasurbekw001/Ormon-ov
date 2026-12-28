// Progressive enhancement: native scrolling and fully visible content remain available.
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const scrollDestination = (top, headerHeight, gap=16) => Math.max(0, top-headerHeight-gap);
export const scrollProgress = (top, height, viewport) => Math.min(1,Math.max(0,top/Math.max(1,height-viewport)));
let lenis=null, gsapContext=null, tick=null, menuTween=null;
const header=()=>document.querySelector('header');
export function scrollToTarget(target,{focus=false,immediate=false}={}){
  if(target==null)return;
  const element=typeof target==='number'?null:target;
  const top=element?(element.id==='home'||element.id==='main'?0:scrollDestination(element.getBoundingClientRect().top+window.scrollY,header()?.offsetHeight||0)):target;
  const complete=()=>{if(focus&&element){if(!element.hasAttribute('tabindex')&&!element.matches('a,button,input,select,textarea'))element.setAttribute('tabindex','-1');element.focus({preventScroll:true});}};
  if(lenis&&!reduced())lenis.scrollTo(top,{immediate, duration:0.92, onComplete:complete});
  else{window.scrollTo({top,behavior:immediate||reduced()?'instant':'smooth'});complete();}
}
export function animateMenu(nav,open){
  if(menuTween){menuTween.kill();menuTween=null;window.gsap?.set(nav,{clearProps:'opacity,transform'});}
  if(!open||reduced()||!window.gsap)return;
  menuTween=window.gsap.fromTo(nav,{opacity:0.65,y:-7},{opacity:1,y:0,duration:0.24,ease:'power2.out',clearProps:'opacity,transform'});
}
export function initMotion(){
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const g=window.gsap, st=window.ScrollTrigger;
  const setHeaderHeight=()=>document.documentElement.style.setProperty('--header-height',String(header()?.offsetHeight||110)+'px');
  setHeaderHeight();
  if('ResizeObserver' in window&&header())new ResizeObserver(setHeaderHeight).observe(header());
  const update=()=>{
    const y=window.scrollY;
    header()?.classList.toggle('is-scrolled',y>12);
    document.documentElement.style.setProperty('--reading-progress',String(scrollProgress(y,document.documentElement.scrollHeight,window.innerHeight)));
  };
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update,{passive:true});update();
  function stop(){
    if(tick&&g)g.ticker.remove(tick);tick=null;
    if(lenis){lenis.destroy();lenis=null;}
    if(gsapContext){gsapContext.revert();gsapContext=null;}
    if(menuTween){menuTween.kill();menuTween=null;g?.set('#nav-links',{clearProps:'opacity,transform'});}
    document.documentElement.classList.remove('motion-enhanced');
  }
  function start(){
    stop();if(media.matches)return;
    if(g&&st)g.registerPlugin(st);
    if(window.Lenis){
      lenis=new window.Lenis({autoRaf:!g,smoothWheel:true,syncTouch:false,lerp:0.105,allowNestedScroll:true,
        prevent:node=>node instanceof Element&&Boolean(node.closest('dialog, [data-lenis-prevent], .map-view.expanded'))});
      document.documentElement.classList.add('motion-enhanced');
      lenis.on('scroll',()=>{update();st?.update();});
      if(g){tick=time=>lenis?.raf(time*1000);g.ticker.add(tick);}
    }
    if(g){
      const compact=window.matchMedia("(max-width: 700px)").matches;
      gsapContext=g.context(()=>{
        // Short intro and once-only reveals; nothing is hidden by default in CSS.
        if(window.scrollY<80&&!location.hash.replace('#home','')){
          g.fromTo('.hero-inner > .eyebrow, .hero-inner > h1, .hero-inner > p, .hero-inner > .actions',
            {opacity:compact?0.7:0.35,y:compact?10:15},{opacity:1,y:0,duration:compact?0.42:0.65,stagger:compact?0.045:0.085,ease:'power2.out',clearProps:'opacity,transform'});
          g.fromTo('.stats article',{opacity:compact?0.75:0.45,y:compact?8:12},{opacity:1,y:0,duration:compact?0.4:0.55,stagger:0.08,delay:compact?0.08:0.2,ease:'power2.out',clearProps:'opacity,transform'});
        }
        if(st){
          for(const node of document.querySelectorAll('.section .heading-row, .wildlife-feature, .direction-grid, .publication-card, .about-media, .team-photo')){
            // Deep-link navigation and already-visible content should never be obscured.
            if(node.getBoundingClientRect().top<window.innerHeight+40)continue;
            g.fromTo(node,{opacity:compact?0.75:0.35,y:compact?8:18},{opacity:1,y:0,duration:compact?0.4:0.55,ease:'power2.out',clearProps:'opacity,transform',
              scrollTrigger:{trigger:node,start:'top 92%',once:true}});
          }
          st.refresh();
        }
      });
    }
  }
  media.addEventListener('change',start);start();
  // Preserve ordinary fragment links and history; no scroll hijacking for modifier clicks.
  document.addEventListener('click',event=>{
    if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
    const link=event.target instanceof Element?event.target.closest('a[href^="#"]'):null;
    const href=link?.getAttribute('href');if(!href||href==='#')return;
    const target=document.getElementById(href.slice(1));if(!target)return;
    event.preventDefault();
    if(location.hash!==href)history.pushState(null,'',href);
    scrollToTarget(target,{focus:event.detail===0||link.classList.contains('skip')});
  });
  window.addEventListener('hashchange',()=>{
    const target=document.getElementById(location.hash.slice(1));
    if(target)scrollToTarget(target,{immediate:true});
  });
  // A direct link may arrive before the CMS cards and header are fully laid out.
  const initial=document.getElementById(location.hash.slice(1));
  if(initial&&initial.id!=='home')requestAnimationFrame(()=>scrollToTarget(initial,{immediate:true}));
}
