/* Integrated light / form tour with local-only enquiry. */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s), $$ = (s) => Array.from(document.querySelectorAll(s));
  const chapters = [
    { title:"Fasadų erdvė", number:"01", label:"01 / FASADINIAI PASTOLIAI", text:"Susipažinkite su fasadų darbams skirta įrangos kategorija.", equipment:"Fasadiniai pastoliai" },
    { title:"Tūrinė erdvė", number:"02", label:"02 / MODULINIAI PASTOLIAI", text:"Pažvelkite į modulinės įrangos kategoriją iš kelių perspektyvų.", equipment:"Moduliniai pastoliai" },
    { title:"Vertikali erdvė", number:"03", label:"03 / MOBILŪS BOKŠTELIAI", text:"Atraskite mobiliųjų bokštelių kategoriją statybos ir remonto darbams.", equipment:"Mobilūs bokšteliai" },
    { title:"Formų erdvė", number:"04",label:"04 / KLOJINIAI",text:"Susipažinkite su klojinių įrangos kategorija.",equipment:"Klojiniai" },
    { title:"Detalių erdvė", number:"05",label:"05 / UNIVERSALIOS DALYS",text:"Atraskite papildomų komponentų ir įrangos dalių kategoriją.",equipment:"Universalios dalys" }
  ];
  const days=["rytas","vidurdienis","popiete","vakaras"];
  const webgl=$("#webgl-model"),canvas=$("#model"),fallback=$("#fallback"),wrap=$(".canvas-wrap"),tabs=$("#scene-tabs"),controls=$("#stage-controls"),timeTabs=$("#time-tabs"),return3d=$("#return-3d");
  let viewer=null,activeScene=0,activeDay="rytas",wallChanged=false,previousView=null;
  function showScene(i) {
    const data=chapters[i];if(!data)return;
    activeScene=i;
    $("#showroom-title").textContent=data.title;
    $("#scene-index").textContent=data.number;
    $("#scene-category").textContent=data.label;
    $("#scene-copy").textContent=data.text;
    $("#scene-pick").dataset.equipment=data.equipment;
    $$("[data-scene]").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.scene)===i)));
  }
  function showDay(day){
    if(!days.includes(day))return;
    activeDay=day;wrap.dataset.day=day;
    $$("button[data-day]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.day===day)));
    viewer?.setDay?.(day);
  }
  function activateControls(){
    tabs.hidden=false;controls.hidden=false;timeTabs.hidden=false;fallback.hidden=true;
  }
  function fallbackMode(){
    webgl.hidden=true;canvas.hidden=false;wrap.dataset.mode="fallback";return3d.hidden=true;
    try{viewer=window.Pastoliai3D?.create(canvas,showScene)||null;}catch{viewer=null}
    if(viewer){activateControls();viewer.setScene(activeScene);showDay(activeDay);}
    else{canvas.hidden=true;fallback.hidden=false;tabs.hidden=true;controls.hidden=true;timeTabs.hidden=true;}
  }
  try{
    webgl.hidden=false;
    viewer=window.PastoliaiWebGL?.create(webgl,showScene,fallbackMode)||null;
    if(viewer){wrap.dataset.mode="webgl";activateControls();}
    else fallbackMode();
  } catch {fallbackMode()}
  if(viewer){
    $$("[data-scene]").forEach((b,i)=>{
      b.addEventListener("click",()=>viewer?.setScene(i));
      b.addEventListener("keydown",e=>{
        if(e.altKey||e.ctrlKey||e.metaKey)return;
        let next;
        if(e.key==="ArrowRight")next=(i+1)%chapters.length;
        else if(e.key==="ArrowLeft")next=(i+chapters.length-1)%chapters.length;
        else if(e.key==="Home")next=0;
        else if(e.key==="End")next=chapters.length-1;
        else return;
        e.preventDefault();viewer?.setScene(next);$$("[data-scene]")[next].focus();
      });
    });
    $$("button[data-day]").forEach((b,i)=>{
      b.addEventListener("click",()=>showDay(b.dataset.day));
      b.addEventListener("keydown",e=>{
        if(e.altKey||e.ctrlKey||e.metaKey)return;
        let next;
        if(e.key==="ArrowRight")next=(i+1)%days.length;
        else if(e.key==="ArrowLeft")next=(i+days.length-1)%days.length;
        else if(e.key==="Home")next=0;
        else if(e.key==="End")next=days.length-1;
        else return;
        e.preventDefault();showDay(days[next]);$$("button[data-day]")[next].focus();
      });
    });
    $("#rotate-left").addEventListener("click",()=>viewer?.turn(-Math.PI/12));
    $("#rotate-right").addEventListener("click",()=>viewer?.turn(Math.PI/12));
    $("#reset-view").addEventListener("click",()=>viewer?.reset());
    controls.addEventListener("keydown",e=>{
      if(e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.key==="ArrowLeft"){e.preventDefault();viewer?.turn(-Math.PI/12)}
      else if(e.key==="ArrowRight"){e.preventDefault();viewer?.turn(Math.PI/12)}
      else if(e.key==="ArrowUp"){e.preventDefault();viewer?.tilt(.10)}
      else if(e.key==="ArrowDown"){e.preventDefault();viewer?.tilt(-.10)}
    });
  }
  const equipment=$("#equipment"),duration=$("#duration"),summary=$("#summary"),preview=$("#preview");
  function hideSummary(){
    summary.hidden=true;return3d.hidden=true;
    if(wallChanged){viewer?.setWallText?.("Pastoliai","iš arti"); if(previousView){viewer?.setScene(previousView.scene);showDay(previousView.day);}wallChanged=false;previousView=null;}
  }
  function chooseService(value){
    const radio=$$("input[name=service]").find(r=>r.value===value);
    if(radio)radio.checked=true;
  }
  function chooseEquipment(value){
    if(Array.from(equipment.options).some(o=>o.value===value))equipment.value=value;
  }
  $$(".pick,#scene-pick").forEach(a=>a.addEventListener("click",()=>{
    if(a.dataset.service)chooseService(a.dataset.service);
    if(a.dataset.equipment)chooseEquipment(a.dataset.equipment);
    hideSummary();
  }));
  [...$$("input[name=service]"),equipment,duration].forEach(el=>el.addEventListener("change",hideSummary));
  preview.disabled=false;
  preview.addEventListener("click",()=>{
    const service=$("input[name=service]:checked").value;
    $("#out-service").textContent=service;
    $("#out-equipment").textContent=equipment.value;
    $("#out-duration").textContent=duration.value;
    const selected=chapters.findIndex(c=>c.equipment===equipment.value);
    if(viewer?.isWebGL&&selected>=0){if(!wallChanged)previousView={scene:activeScene,day:activeDay};viewer.setScene(selected);viewer.setWallText(service,equipment.value);wallChanged=true;showDay("vakaras");return3d.hidden=false;}else{return3d.hidden=true;}
    summary.hidden=false;summary.focus({preventScroll:true});summary.scrollIntoView({block:"nearest",behavior:"auto"});
  });
  $("#edit").addEventListener("click",()=>{
    hideSummary();equipment.focus({preventScroll:true});equipment.scrollIntoView({block:"nearest",behavior:"auto"});
  });
})();