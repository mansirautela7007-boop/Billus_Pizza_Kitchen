/* BILLU'S PIZZA KITCHEN — focus: a spotlight on what matters now, and no voice line repeated within a level.
   Loaded last on both pages (after design.js). Game logic is untouched: this only wraps the game's own cues. */
(()=>{ "use strict";
const $=id=>document.getElementById(id), PAGE=/level2/.test(location.pathname)?"l2":"l1";
const RM=matchMedia("(prefers-reduced-motion: reduce)");
const inGame=()=>{ const st=$("story"), tu=$("tut"), sp=$("start"); return (!st||st.hidden)&&(!tu||tu.hidden)&&(!sp||sp.hidden); };
const paused=()=>typeof PAUSE==="object"&&PAUSE&&(PAUSE.menu||PAUSE.on);

/* =====================================================================================
   1. SPOTLIGHT: a warm dim over the table with soft holes, and a glowing cheese-yellow ring
      (with two twinkles) round each thing to look at. It follows its target while it moves,
      never blocks a tap, and clears on the next tap or after its time is up.
   ===================================================================================== */
/* a group (the bowls) is ringed as one: the box round all its visible children */
const rectOf=el=>{ if(el.id==="slots"){ const rs=[...el.querySelectorAll(".katori")].map(k=>k.getBoundingClientRect()).filter(r=>r.width);
    if(rs.length){ const l=Math.min(...rs.map(r=>r.left)), t=Math.min(...rs.map(r=>r.top)), R=Math.max(...rs.map(r=>r.right)), B=Math.max(...rs.map(r=>r.bottom)); return {left:l,top:t,width:R-l,height:B-t}; } }
  return el.getBoundingClientRect(); };
const veil=document.createElement("div"); veil.className="dsVeil"; veil.setAttribute("aria-hidden","true"); document.body.appendChild(veil);
function makeSpot(dimByDefault,withHand){
  let els=[], rings=[], until=0, shown=0, dim=dimByDefault, raf=0, token=0;
  const ringFor=el=>{ const r=document.createElement("div"); r.className="dsRing"; r.setAttribute("aria-hidden","true"); document.body.appendChild(r); return r; };
  function place(){
    if(!els.length) return;
    if(until&&performance.now()>until||paused()||withHand&&!$("phand")&&performance.now()-shown>400){ hide(); return; }   // the hand's ring goes with the hand
    els=els.filter(e=>e&&e.isConnected&&e.getClientRects().length);
    if(!els.length){ hide(); return; }
    const holes=[];
    els.forEach((el,k)=>{ const r=rectOf(el), ring=rings[k]; if(!ring) return;
      const pad=Math.max(6,Math.min(14,Math.min(r.width,r.height)*.08)), cs=getComputedStyle(el), rad=parseFloat(cs.borderTopLeftRadius)||0;
      const round=el.id!=="slots"&&rad>=Math.min(r.width,r.height)*.4;
      ring.style.left=(r.left-pad)+"px"; ring.style.top=(r.top-pad)+"px"; ring.style.width=(r.width+2*pad)+"px"; ring.style.height=(r.height+2*pad)+"px";
      ring.classList.toggle("round",round); if(!round) ring.style.borderRadius=(Math.max(16,el.id==="slots"?24:rad+pad))+"px"; else ring.style.removeProperty("border-radius");
      if(dim){ const rx=r.width/2+pad+28, ry=r.height/2+pad+28;
        holes.push(`radial-gradient(${rx.toFixed(0)}px ${ry.toFixed(0)}px at ${(r.left+r.width/2).toFixed(0)}px ${(r.top+r.height/2).toFixed(0)}px,transparent 0 72%,#000 100%)`); } });
    if(dim){ const card=document.querySelector("#app>.card,.tut .talk");   // the instruction banner stays bright: it says what to look at
      // the whole banner stays evenly bright: the dim begins just below it and fades in (an oval hole looked like a second spotlight on the panel)
      if(card&&card.getClientRects().length){ const r=card.getBoundingClientRect(), y=Math.max(0,r.bottom+10);
        holes.push(`linear-gradient(to bottom,transparent 0 ${y.toFixed(0)}px,#000 ${(y+36).toFixed(0)}px)`); }
      veil.style.setProperty("--holes",holes.join(",")); veil.classList.add("on"); veil._owner=token; }
    raf=requestAnimationFrame(place); }
  function show(list,{ms=2200,dim:d=dimByDefault}={}){
    hide(true); els=(Array.isArray(list)?list:[list]).filter(Boolean); if(!els.length) return;
    token=Math.random(); shown=performance.now(); dim=d; until=ms?performance.now()+ms:0;
    rings=els.map(ringFor); requestAnimationFrame(()=>rings.forEach(r=>r.classList.add("on")));
    place(); }
  function hide(quick){ cancelAnimationFrame(raf); raf=0; els=[];
    const old=rings; rings=[]; old.forEach(r=>{ r.classList.remove("on"); setTimeout(()=>r.remove(),quick?0:400); });
    if(veil._owner===token){ veil.classList.remove("on"); veil._owner=null; } }
  /* show once the current spotlight is over (if `still()` says it is still worth showing) */
  function next(list,opts,still){ const t0=performance.now(); (function w(){ if(performance.now()-t0>6000) return; if(els.length){ setTimeout(w,150); return; } if(!still||still()) show(list,opts); })(); }
  return {show,hide,next,get on(){ return els.length>0; }};
}
const cue=makeSpot(true), hand=makeSpot(false,true);
/* review 8: the FUN spotlight, for a NEW interaction in a tutorial question. A soft dim with a hole, a spinning candy-striped
   ring that pops in, twinkling stars round it and a bouncing tag ("Pick a topping!"). It follows its target, never blocks a tap,
   and goes when until() says the step is done, when the time is up, or when show()/stop() is called again.
   DSSpot.fun.show(elOrList,{tag,ms,until,dim}) / DSSpot.fun.stop() */
const fun=(()=>{ let cur=null;
  function stop(){ const c=cur; if(!c) return; cur=null; cancelAnimationFrame(c.raf);
    c.nodes.forEach(n=>{ n.classList.remove("on"); n.classList.add("off"); setTimeout(()=>n.remove(),400); });
    if(veil._owner===c.tok){ veil.classList.remove("on","fun"); veil._owner=null; } }
  function show(list,{ms=7000,tag="",until=null,dim=true}={}){
    stop(); const els=(Array.isArray(list)?list:[list]).filter(Boolean); if(!els.length) return;
    const tok=Math.random(), t0=performance.now();
    const nodes=els.map((el,k)=>{ const d=document.createElement("div"); d.className="dsFun"; d.setAttribute("aria-hidden","true");
      d.innerHTML=`<i class="fr"></i>${tag&&k===0?`<span class="ftag">${tag}</span>`:""}`;
      document.body.appendChild(d); return d; });
    const c=cur={nodes,tok,raf:0}; requestAnimationFrame(()=>{ if(cur===c) nodes.forEach(n=>n.classList.add("on")); });
    (function place(){ if(cur!==c) return;
      if(ms&&performance.now()-t0>ms||paused()||(until&&(()=>{ try{ return until(); }catch(e){ return true; } })())){ stop(); return; }
      const holes=[];
      els.forEach((el,k)=>{ const n=nodes[k]; if(!el.isConnected||!el.getClientRects().length){ n.style.visibility="hidden"; return; } n.style.visibility="";
        let r=rectOf(el); if(!r.width) return; if(el.id==="slots"){ const L=[...el.querySelectorAll(".bowl-label")].map(x=>x.getBoundingClientRect()).filter(x=>x.width);   // the bowls' names are inside the ring too
          if(L.length){ const l=Math.min(r.left,...L.map(x=>x.left)), t=Math.min(r.top,...L.map(x=>x.top)), R=Math.max(r.left+r.width,...L.map(x=>x.right)), B=Math.max(r.top+r.height,...L.map(x=>x.bottom)); r={left:l,top:t,width:R-l,height:B-t}; } }
        const pad=Math.max(10,Math.min(20,Math.min(r.width,r.height)*.1));
        n.style.left=(r.left-pad)+"px"; n.style.top=(r.top-pad)+"px"; n.style.width=(r.width+2*pad)+"px"; n.style.height=(r.height+2*pad)+"px";
        n.style.borderRadius=Math.min(r.width,r.height)/2+pad+"px"; n.classList.toggle("below",r.top<70);
        const br=1+.035*Math.sin(performance.now()/420); if(n.firstChild) n.firstChild.style.scale=br.toFixed(4);   // the light's rim breathes with the pool
        if(dim){ const rx=(r.width/2+pad+44)*br, ry=(r.height/2+pad+44)*br;   // review 9: a soft pool of light that breathes
          holes.push(`radial-gradient(${rx.toFixed(0)}px ${ry.toFixed(0)}px at ${(r.left+r.width/2).toFixed(0)}px ${(r.top+r.height/2).toFixed(0)}px,transparent 0 64%,#000 100%)`); } });
      if(dim&&holes.length){ const card=[...document.querySelectorAll("#app>.card,.tut .talk")].find(e=>e.getClientRects().length);   // the instruction banner stays bright
        if(card&&card.getClientRects().length){ const y=card.getBoundingClientRect().bottom+10; holes.push(`linear-gradient(to bottom,transparent 0 ${y.toFixed(0)}px,#000 ${(y+36).toFixed(0)}px)`); }
        veil.style.setProperty("--holes",holes.join(",")); veil.classList.add("on","fun"); veil._owner=tok; }
      c.raf=requestAnimationFrame(place); })(); }
  return {show,stop,get on(){ return !!cur; }}; })();
window.DSSpot={cue,hand,fun};
/* any tap clears the dim (the child has seen it); the hand's ring stays while the hand does */
document.addEventListener("pointerdown",()=>{ if(cue.on) cue.hide(); },true);

/* review 4: no ring round what the hand points at (the hand is enough) */


const once=new Set();   // a cue that should only spotlight the first time it comes up for this question
const qkey=()=>typeof S==="object"&&S?(S.lv||"")+":"+S.i:"";

if(PAGE==="l1"){
  const tile=()=>document.querySelector("#slip .oc-fr");
  /* review 4: no spotlight for a new order or a number being read out: only when the child needs help */
  /* "Pick a topping first!": the bowls */
  { const f=window.showHint; if(typeof f==="function") window.showHint=function(...a){ const r=f.apply(this,a); if(inGame()) cue.next([$("slots")],{ms:2400},()=>inGame()&&S.phase==="top"&&!S.topping); return r; }; }
  /* a second wrong try: back to the order's top number */
  { const f=window.miss; if(typeof f==="function") window.miss=function(...a){ const r=f.apply(this,a); if(typeof S==="object"&&S.tw>=2) setTimeout(()=>cue.show([tile()],{ms:2600}),200); return r; }; }
}
if(PAGE==="l2"){
  const tileOf=x=>{ const s=$("side-"+x); return s&&(s.querySelector(".eat>span.ate")||s.querySelector(".eat")); };
  /* a wrong plate: the number to look at again (both sides' cues gather into one spotlight) */
  { const f=window.bump; let pend=[], tm=0;
    if(typeof f==="function") window.bump=function(el,cls,...a){ const r=f.call(this,el,cls,...a);
      if(cls==="blink"&&el&&inGame()){ pend.push(el.closest(".eat>span.ate")||el); clearTimeout(tm); tm=setTimeout(()=>{ cue.show([...new Set(pend)],{ms:2200}); pend=[]; },60); } return r; }; }
}
/* review 4: no spotlights in the lessons (the lesson's own highlights are enough) */

/* =====================================================================================
   2. VOICE: within one level, a line's voice plays only the first time it comes up.
      After that the words still appear in the banner, but they aren't spoken again.
      Lessons and the story are left as they are; tapping Noori (or the read-aloud key)
      always plays the line again.
   ===================================================================================== */
{ const s0=window.speak; if(typeof s0==="function"){
    const heard=new Set(); let replayUntil=0;
    document.addEventListener("pointerdown",e=>{ if(e.target instanceof Element&&e.target.closest("#guide,.dsSay,#say,#app>.card")) replayUntil=performance.now()+900; },true);
    const key=t=>String(t||"").replace(/<[^>]+>/g," ").toLowerCase().replace(/[^a-z0-9\/]+/g," ").trim();   // "⭐" and punctuation don't make a line new
    let q=null;   // lines said in the same instant: only the last one is voiced (no clipped half-line before it)
    /* review 6: "heard" belongs to one question: a new order, a restart or a jump to another section starts it afresh
       (going to a section used to leave its lines silent). A repeat that is not voiced leaves the line still talking alone
       (it used to stop it, which cut lines off mid-sentence). */
    let scope="";
    const here=()=>{ try{ return PAGE==="l1"?(S.tut?"t:"+(S.tut.cust||""):S.lv+":"+S.i):String(S.i)+":"+(S.phase||""); }catch(e){ return ""; } };
    ["loadOrder","startLevel","jumpTo"].forEach(n=>{ const f=window[n]; if(typeof f==="function") window[n]=function(...a){ heard.clear(); return f.apply(this,a); }; });
    window.speak=function(text,...a){
      const replay=performance.now()<=replayUntil, k=key(text), sc=here(); if(sc!==scope){ scope=sc; heard.clear(); }
      if(inGame()&&!replay&&k&&heard.has(k)){ q=null; return; }
      const job={ctx:this,text,a,k,game:inGame()&&!replay}; q=job;
      Promise.resolve().then(()=>{ if(q!==job) return; q=null; if(job.game&&job.k) heard.add(job.k); s0.call(job.ctx,job.text,...job.a); }); }; } }

/* =====================================================================================
   3. REVIEW 10: a voice line is never cut off mid-sentence by the next one. A new line that comes while a clip is still
      playing waits for it to finish (only the newest waiting line is kept), unless the clip still has a long way to go.
      Stopping the voice on purpose (Skip, NEXT, leaving a screen) still stops it at once and drops the waiting line.
   ===================================================================================== */
try{ if(typeof VOICE==="object"&&VOICE&&VOICE.el&&!VOICE._q){ const V=VOICE, el=V.el, p0=V.play, s0=V.stop, b0=V.busy; let have=null, pend=null;
  V._q=true;
  fetch("assets/vo/manifest.json",{cache:"no-cache"}).then(r=>r.ok?r.json():{}).then(m=>{ have=new Map(Object.entries(m||{})); }).catch(()=>{});
  const talking=()=>!!el.src&&!el.paused&&!el.ended;
  const left=()=>{ const d=el.duration; return isFinite(d)&&d>0?d-el.currentTime:0; };
  el.addEventListener("ended",()=>{ const j=pend; pend=null; if(j) p0.call(V,j.w,j.t,j.done,j.keep); });
  el.addEventListener("pause",()=>{ if(!el._held&&!el.ended) pend=null; });   // stopped on purpose (not the game's Pause): the waiting line goes too
  V.play=function(w,t,done,keep){
    const k=V.key(w,t);
    if(!keep&&talking()&&left()<7&&have&&have.has(k)&&!el.src.endsWith("/"+have.get(k))){
      pend={w,t,done,keep}; return true; }   // it will be said as soon as the current line ends
    pend=null; return p0.call(V,w,t,done,keep); };
  V.stop=function(...a){ pend=null; return s0.apply(V,a); };
  V.busy=()=>!!pend||b0(); } }catch(e){}
})();
