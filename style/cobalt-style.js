/* =====================================================================
   COBALT STYLE KIT v1  (cobalt-style.js)
   Live hex effects + theme switcher for pages that use cobalt-style.css.
   - Adds the header glow (.hexglow) and an effects canvas (.hexfx) if the page lacks them.
   - Lights hexes on the same grid as the CSS honeycomb: brighter under the glow,
     an occasional slow pulse, a scan line every ~13 s, and a faint cursor glow.
   - Pulses, scan line and cursor glow turn off with prefers-reduced-motion;
     the cursor glow is mouse/trackpad only. The canvas sleeps when nothing is lit.
   - Theme API: CobaltStyle.setTheme("dark"|"forest"|"ruby"|"light"), .cycleTheme(), .getTheme()
     Any element with a data-cs-theme attribute becomes a theme button (click cycles, label updates).
     The choice is remembered per site in localStorage ("cobalt-style.theme").
   Watermark (opt-in): <html data-cs-watermark>. Logo from an inline <svg data-cs-logo> or CobaltStyle.setWatermark(svg).
   Opt-outs on <html>: data-cs-fx="off" (no canvas), data-cs-remember="off" (don't save theme).
   ===================================================================== */
(function(){
  "use strict";
  var THEMES=["dark","forest","ruby","light"];
  var NAMES={dark:"⬢ Cobalt",forest:"⬢ Forest",ruby:"⬢ Ruby",light:"☀ Light"};
  var KEY="cobalt-style.theme", root=document.documentElement;
  function remember(){return root.getAttribute("data-cs-remember")!=="off"}
  function getTheme(){var t=root.getAttribute("data-theme");return THEMES.indexOf(t)>=0?t:(t==="cobalt"?"dark":"dark")}
  function labelButtons(){
    var t=getTheme(), els=document.querySelectorAll("[data-cs-theme]");
    for(var i=0;i<els.length;i++){els[i].textContent=NAMES[t];els[i].setAttribute("aria-label","Theme: "+NAMES[t].slice(2)+". Click to change.")}
  }
  function setTheme(t){
    if(THEMES.indexOf(t)<0) t="dark";
    root.setAttribute("data-theme",t);
    if(remember()) try{localStorage.setItem(KEY,t)}catch(e){}
    labelButtons();
    try{document.dispatchEvent(new CustomEvent("cobalt-theme",{detail:{theme:t}}))}catch(e){}
    return t;
  }
  function cycleTheme(){return setTheme(THEMES[(THEMES.indexOf(getTheme())+1)%THEMES.length])}
  // restore a saved theme before first paint as far as possible (script in <head> is best)
  if(remember()){try{var saved=localStorage.getItem(KEY);if(saved&&THEMES.indexOf(saved)>=0)root.setAttribute("data-theme",saved)}catch(e){}}
  if(!root.getAttribute("data-theme")) root.setAttribute("data-theme","dark");
  root.classList.add("cs-js");
  addEventListener("beforeprint",function(){var r=document.querySelectorAll(".reveal");for(var i=0;i<r.length;i++)r[i].classList.add("in")});
  // Watermark: turn it on and (optionally) use this tool's own logo. svg = an SVG element or an SVG markup string.
  function setWatermark(svg){
    if(svg===false){root.removeAttribute("data-cs-watermark");return}
    root.setAttribute("data-cs-watermark","");
    if(!svg) return;
    var txt=typeof svg==="string"?svg:new XMLSerializer().serializeToString(svg);
    txt=txt.trim();
    if(!/^<svg[\s>]/i.test(txt)) return;
    if(!/xmlns=/.test(txt)) txt=txt.replace(/^<svg/i,'<svg xmlns="http://www.w3.org/2000/svg"');
    txt=txt.replace(/\sdata-cs-logo(="[^"]*")?/i,"");
    root.style.setProperty("--watermark",'url("data:image/svg+xml,'+encodeURIComponent(txt)+'")');
  }
  window.CobaltStyle={THEMES:THEMES.slice(),setTheme:setTheme,cycleTheme:cycleTheme,getTheme:getTheme,setWatermark:setWatermark,version:"1.1"};

  function onReady(fn){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fn);else fn()}
  onReady(function(){
    document.addEventListener("click",function(e){
      var b=e.target.closest&&e.target.closest("[data-cs-theme]"); if(b){e.preventDefault();cycleTheme()}
    });
    labelButtons();
    var logo=document.querySelector("svg[data-cs-logo]"); if(logo&&root.hasAttribute("data-cs-watermark")) setWatermark(logo);
    setTimeout(function(){root.classList.add("cs-booted")},1800);
    // reveal-on-scroll for elements with .reveal
    var rv=document.querySelectorAll(".reveal");
    if(rv.length){
      if("IntersectionObserver" in window){
        var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add("in");io.unobserve(x.target)}})},{rootMargin:"0px 0px -8% 0px"});
        rv.forEach(function(el){io.observe(el)});
      } else rv.forEach(function(el){el.classList.add("in")});
    }
    if(root.getAttribute("data-cs-fx")==="off") return;
    if(!document.querySelector(".hexglow")){var g=document.createElement("div");g.className="hexglow";g.setAttribute("aria-hidden","true");document.body.insertBefore(g,document.body.firstChild)}
    var cv=document.querySelector("canvas.hexfx");
    if(!cv){cv=document.createElement("canvas");cv.className="hexfx";cv.setAttribute("aria-hidden","true");document.body.insertBefore(cv,document.body.firstChild)}
    if(cv.getContext) hexFX(cv);
  });

  /* Grid matches the CSS honeycomb: flat-top hexes, side 18, columns 27px apart, odd columns shifted half a hex. */
  function hexFX(cv){
    var ctx=cv.getContext("2d"), S=18, H=62.35/4, CW=27, STRIP=560;
    var mqMotion=matchMedia("(prefers-reduced-motion: reduce)"), mqFine=matchMedia("(hover: hover) and (pointer: fine)");
    var W=0,VH=0,dpr=1,rgb="30,111,217",boost=1,lit=null,pulses=[],mouse=null,mi=0,raf=0,nextPulse=0,sweep=null,nextSweep=0,timer=0;
    function center(k,j){return [k*CW,j*2*H+(k&1?H:0)]}
    function stripFade(y){return y<=STRIP*.55?1:Math.max(0,1-(y-STRIP*.55)/(STRIP*.45))}
    function hexPath(c,x,y){c.moveTo(x+S,y);c.lineTo(x+S/2,y+H);c.lineTo(x-S/2,y+H);c.lineTo(x-S,y);c.lineTo(x-S/2,y-H);c.lineTo(x+S/2,y-H);c.closePath()}
    function readTheme(){
      var cs=getComputedStyle(root);
      var hex=(cs.getPropertyValue("--accent").trim()||"#1E6FD9").replace("#","");
      var n=parseInt(hex.length===3?hex.replace(/./g,"$&$&"):hex,16); rgb=[(n>>16)&255,(n>>8)&255,n&255].join(",");
      boost=parseFloat(cs.getPropertyValue("--fx-boost"))||1;
    }
    function buildLit(){
      lit=document.createElement("canvas"); lit.width=Math.ceil(W*dpr); lit.height=Math.ceil(STRIP*dpr);
      var c=lit.getContext("2d"); c.scale(dpr,dpr); c.lineWidth=.8;
      for(var k=-1;k<=W/CW+1;k++)for(var j=-1;j<=STRIP/(2*H)+1;j++){
        var p=center(k,j), dx=(p[0]-W/2)/430, dy=(p[1]+40)/400, f=1-dx*dx-dy*dy; if(f<=0) continue;
        c.beginPath();hexPath(c,p[0],p[1]);c.strokeStyle="rgba("+rgb+","+(.16*f*f*boost).toFixed(3)+")";c.stroke();
      }
    }
    function resize(){dpr=Math.min(window.devicePixelRatio||1,2);W=innerWidth;VH=innerHeight;cv.width=Math.ceil(W*dpr);cv.height=Math.ceil(VH*dpr);buildLit();draw()}
    function drawHex(x,y,a,fill){
      ctx.beginPath();hexPath(ctx,x,y);
      if(fill){ctx.fillStyle="rgba("+rgb+","+(a*fill).toFixed(3)+")";ctx.fill()}
      ctx.strokeStyle="rgba("+rgb+","+a.toFixed(3)+")";ctx.stroke();
    }
    function draw(now){
      now=now||performance.now(); var sy=scrollY, k, j, p, d, f, a;
      ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,W,VH); ctx.lineWidth=.9;
      if(sy<STRIP&&lit) ctx.drawImage(lit,0,-sy,W,STRIP);
      pulses=pulses.filter(function(q){return now-q.t0<q.dur});
      pulses.forEach(function(q){
        if(now<q.t0) return; var t=(now-q.t0)/q.dur, al=Math.pow(Math.sin(Math.PI*t),2)*.42*boost*stripFade(q.y);
        if(al>.004) drawHex(q.x,q.y-sy,al,.28);
      });
      if(sweep){
        var t=(now-sweep.t0)/sweep.dur;
        if(t>=1) sweep=null;
        else if(t>0){
          var B=90, by=-B+t*(VH+2*B), py=by+sy, edge=Math.pow(Math.sin(Math.PI*t),.5);
          for(k=-1;k<=W/CW+1;k++)for(j=Math.floor((py-B)/(2*H))-1;j<=Math.ceil((py+B)/(2*H));j++){
            p=center(k,j); d=Math.abs(p[1]-py); if(d>=B) continue;
            var n=((k*73856093)^(j*19349663))>>>0, jitter=.55+.45*((n%997)/997);
            f=1-d/B; a=f*f*.3*boost*edge*jitter;
            if(a>.004) drawHex(p[0],p[1]-sy,a,.18);
          }
        }
      }
      if(mouse&&mi>.01){
        var R=130, mx=mouse.x, my=mouse.y+sy;
        for(k=Math.floor((mx-R)/CW);k<=Math.ceil((mx+R)/CW);k++)for(j=Math.floor((my-R)/(2*H))-1;j<=Math.ceil((my+R)/(2*H));j++){
          p=center(k,j); d=Math.hypot(p[0]-mx,p[1]-my); if(d>=R) continue;
          f=1-d/R; a=f*f*.34*boost*mi*(.55+.45*stripFade(p[1]));
          if(a>.004) drawHex(p[0],p[1]-sy,a,.22);
        }
      }
    }
    function tick(now){
      raf=0;
      if(mouse){mi+=((mouse.on?1:0)-mi)*.12; if(!mouse.on&&mi<.01){mi=0;mouse=null}}
      if(!mqMotion.matches&&!document.hidden&&now>=nextPulse){
        nextPulse=now+2600+Math.random()*3400;
        if(scrollY<STRIP*.8){
          for(var i=0,n=Math.random()<.35?2:1;i<n;i++){
            var p=center(Math.floor(Math.random()*(W/CW)),Math.floor(Math.random()*((Math.min(STRIP*.75,scrollY+VH))/(2*H))));
            if(p[1]<scrollY) continue; pulses.push({x:p[0],y:p[1],t0:now+i*450,dur:2600+Math.random()*1200});
          }
        }
      }
      if(!mqMotion.matches&&!document.hidden&&!sweep&&now>=nextSweep){
        sweep={t0:now,dur:Math.max(3200,VH*5.5)}; nextSweep=now+sweep.dur+9000+Math.random()*5000;
      }
      draw(now);
      if(pulses.length||mouse||sweep||!mqMotion.matches) schedule();
    }
    function schedule(){
      if(raf||timer) return;
      if(pulses.length||mouse||sweep){raf=requestAnimationFrame(tick);return}
      if(mqMotion.matches||document.hidden) return;
      timer=setTimeout(function(){timer=0;raf=requestAnimationFrame(tick)},Math.max(16,Math.min(nextPulse,nextSweep)-performance.now()));
    }
    addEventListener("pointermove",function(e){
      if(e.pointerType!=="mouse"||!mqFine.matches||mqMotion.matches) return;
      mouse={x:e.clientX,y:e.clientY,on:true}; schedule();
    },{passive:true});
    root.addEventListener("mouseleave",function(){if(mouse){mouse.on=false;schedule()}});
    addEventListener("blur",function(){if(mouse){mouse.on=false;schedule()}});
    addEventListener("scroll",function(){if(!raf)raf=requestAnimationFrame(tick)},{passive:true});
    addEventListener("resize",resize);
    document.addEventListener("visibilitychange",function(){if(!document.hidden)schedule()});
    if(mqMotion.addEventListener) mqMotion.addEventListener("change",function(){pulses=[];sweep=null;mouse=null;mi=0;draw();schedule()});
    new MutationObserver(function(){readTheme();buildLit();draw()}).observe(root,{attributes:true,attributeFilter:["data-theme"]});
    readTheme(); resize(); nextPulse=performance.now()+1500; nextSweep=performance.now()+3500; schedule();
  }
})();
