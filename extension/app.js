
"use strict";
/* ===================================================================== constants */
const TASK_TYPES=["Work Content","Check","Verify","Safety","Quality"];
// "Quality" is a step type the original .soe program doesn't know: it is saved as Safety plus a <customtype> field
// the old program skips. Separately, any other type can be flagged quality-critical (e.g. Check + Quality); that
// flag is saved in a <quality> field the old program also skips.
const CUSTOM_TYPES={Quality:"Safety"};
const isQ=t=>!!t.quality&&t.tasktype!=="Quality";          // the combo flag only counts on non-Quality types
const typeTag=t=>t.tasktype+(isQ(t)?" + Quality":"");
const PAGE_TYPES=["1 Picture Landscape","1 Picture Portrait","2 Picture Portrait","4 Picture Landscape","4 Picture Portrait","6 Picture Landscape","6 Picture Portrait","9 Picture Portrait"];
const WASTES=["overproduction","overprocessing","waiting","transport","inventory","operatormovement","defects"];
const WASTE_NAMES={overproduction:"Overproduction",overprocessing:"Overprocessing",waiting:"Waiting",transport:"Transport",inventory:"Inventory",operatormovement:"Movement",defects:"Defects"};
const SECURITY_FLAGS=["Encrypt128Bit","Encrypt40Bit","AllowPrinting","AllowCopy","AllowFillIn","AllowModifyAnnotation","AllowModifyContent","AllowAssembly","AllowScreenReaders","AllowDegradedPrinting"];
const HEADER_LABELS={udc1:"Title",udc2:"Subtitle",udc3:"Row 2, box 1",udc4:"Row 2, box 2",udc5:"Row 3, box 1",udc6:"Row 3, box 2",udc7:"Footer"};
// Example hints shown as placeholders in the Options header rows (generic, no brand names).
const HEADER_HINTS={udc1:"WORK INSTRUCTION TITLE",udc2:"Subtitle (optional)",udc3:"REVISION DATE: XX/XX/XX",udc4:"OPS-SOP-XXXXXX",udc5:"COMPLETION DATE: XX/XX/XX",udc6:"CREATED BY: Your Name Here",udc7:"This document is intended for internal use only."};
const LAYOUTS={"1 Picture Landscape":[1,1,"L"],"1 Picture Portrait":[1,1,"P"],"2 Picture Portrait":[1,2,"P"],"4 Picture Landscape":[2,2,"L"],"4 Picture Portrait":[2,2,"P"],"6 Picture Landscape":[3,2,"L"],"6 Picture Portrait":[2,3,"P"],"9 Picture Portrait":[3,3,"P"]};
const pageLabel=p=>{ const m=/^(\d) Picture (\w+)$/.exec(p||""); return m?`${m[1]} photo${m[1]==="1"?"":"s"} · ${m[2].toLowerCase()}`:p; };  // display only; files keep the original names
const QUALITY_PX={Low:800,Medium:1400,High:2400,Original:0};
const DEFAULT_COLORS={"Check":"#FF0000","Work Content":"#FFFF00","Verify":"#0000FF","Safety":"#FF6347","Quality":"#00A651","Border":"#000000"};
const VALUE_NAMES={VA:"Value Added",NVA:"Non-Value Added",TQC:"Check & Verify"};
const BOAT_TERMS=["PONTOON", "TOON", "TRITOON", "TUBE", "CENTER TUBE", "LOG", "NOSE CONE", "STRAKE", "LIFTING STRAKE", "KEEL", "KEEL GUARD", "SPLASH GUARD", "UNDERSKIN", "UNDER SKIN", "DECK", "DECKING", "CROSSMEMBER", "CROSS MEMBER", "BRACKET", "GUSSET", "C-CHANNEL", "CHANNEL", "EXTRUSION", "RAIL", "RAIL EXTRUSION", "FRONT RAIL", "REAR RAIL", "SIDE RAIL", "CORNER RAIL", "RAIL TRIM", "TRIM", "DECK TRIM", "RUB RAIL", "TOE RAIL", "END CAP", "CORNER CASTING", "CASTING", "FENCE", "FENCE PANEL", "PANEL", "GATE", "DOGHOUSE", "ARCH", "ARCH CASSETTE", "CASSETTE", "BIMINI", "BIMINI TOP", "POWERSHADE", "POWER SHADE", "POWER SHADE SPORT", "DAY SHADE", "SHADE", "TOWER", "SKI TOW", "SKI TOW BAR", "SKI PYLON", "BOW", "STERN", "TRANSOM", "STBD", "STARBOARD", "PORT", "HELM", "CONSOLE", "HELM CONSOLE", "DASH", "CAPTAIN'S CHAIR", "CAPTAINS CHAIR", "LOUNGE", "CHAISE", "BENCH SEAT", "FURNITURE", "UPHOLSTERY", "VINYL", "WOVEN VINYL", "CARPET", "FLOORING", "SWIM PLATFORM", "BOARDING LADDER", "LADDER", "ESP", "MOTOR POD", "POD", "ENGINE BRACKET", "MOTOR BRACKET", "OUTBOARD", "ENGINE", "MOTOR", "LIVEWELL", "CLEAT", "POP-UP CLEAT", "FUEL FILL", "DIRECT FILL", "FUEL TANK", "GAS TANK", "FUEL LINE", "BILGE", "BATTERY SWITCH", "WIRING HARNESS", "HARNESS", "NAV LIGHTS", "NAVIGATION LIGHTS", "DOCKING LIGHTS", "COURTESY LIGHTS", "LED", "STEREO", "SPEAKER", "SUBWOOFER", "STEERING", "STEERING CABLE", "THROTTLE", "ROD HOLDER", "CUP HOLDER", "MOORING COVER", "COVER", "TRAILER", "JIG", "DRILL JIG", "RAIL TRIM DRILL JIG", "GATE SPACING JIG", "TEMPLATE"];
const TYPE_ES={"Work Content":"Trabajo","Check":"Revisar","Verify":"Verificar","Safety":"Seguridad","Quality":"Calidad"};
const WIDTHS={"Helvetica":[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,761,556,761,222,556,333,1000,556,556,333,1000,667,333,1000,761,611,761,761,222,222,333,333,350,556,1000,333,1000,500,333,944,761,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500],"Helvetica-Bold":[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,761,556,761,278,556,500,1000,556,556,333,1000,667,333,1000,761,611,761,761,278,278,500,500,350,556,1000,333,1000,556,333,944,761,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556]};

/* ===================================================================== settings */
const SETTINGS_KEY="vi-settings-v1";
let ST={es_keep:null,colors:{...DEFAULT_COLORS},image_quality:"Medium",add_date:true,remember_header:false,saved_header:{},ppe_first_step:true,show_code_box:false};   // show_code_box: new key so every device starts with the Code box hidden
try{ const s=JSON.parse(localStorage.getItem(SETTINGS_KEY)||"null"); if(s){ ST={...ST,...s}; ST.colors={...DEFAULT_COLORS,...(s.colors||{})}; } }catch(e){}
function saveSettings(){ try{ localStorage.setItem(SETTINGS_KEY, JSON.stringify(ST)); }catch(e){} }

/* ===================================================================== helpers */
const $=(q,el=document)=>el.querySelector(q);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const num=v=>{const x=parseFloat(String(v??"").trim());return isFinite(x)?x:0;};
function toast(msg,ms=2400){const t=$("#toast");t.textContent=msg;t.classList.add("on");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove("on"),ms);}
function tidy(s){ // Word/Copilot punctuation -> plain characters the .soe format (ISO-8859-1) can hold
  return String(s??"").replace(/[\u2018\u2019\u201B\u2032]/g,"'").replace(/[\u201C\u201D\u2033]/g,'"').replace(/[\u2013\u2014\u2212]/g,"-").replace(/\u2026/g,"...").replace(/\u2022/g,"-").replace(/\u00A0/g," ");
}
function newId(){ const h=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,"0")).join("").toUpperCase();
  const s="ABCDEF"[crypto.getRandomValues(new Uint8Array(1))[0]%6]+h.slice(1);
  return `${s.slice(0,8)}-${s.slice(8,12)}-${s.slice(12,16)}-${s.slice(16,20)}-${s.slice(20)}`; }
function b64ToBytes(b64){ const bin=atob(b64); const a=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) a[i]=bin.charCodeAt(i); return a; }
function bytesToB64(bytes){ let s=""; const CH=0x8000; for(let i=0;i<bytes.length;i+=CH) s+=String.fromCharCode.apply(null,bytes.subarray(i,i+CH)); return btoa(s); }
function latin1(str){ const a=new Uint8Array(str.length); for(let i=0;i<str.length;i++){ const c=str.charCodeAt(i); a[i]=c<256?c:63; } return a; }

/* ===================================================================== document model */
// ---- Step callouts: a step can point at another step ("If it fails, go to Step 32"). Links follow a step's
// permanent id, so the number updates by itself when steps move, and Review & replace keeps ids.
const CALLOUT_KINDS={goto:["Go to","Ir al"],see:["See","Ver"],fail:["If it fails, go to","Si falla, ir al"],diag:["To diagnose, see","Para diagnosticar, ver"],drawing:["Reference drawing:","Plano de referencia:"]};
const newUid=()=>Math.random().toString(36).slice(2,10);
function ensureUids(){ const seen=new Set(); for(const t of D.tasks){ if(!t.uid||seen.has(t.uid)) t.uid=newUid(); seen.add(t.uid); if(!Array.isArray(t.callouts)) t.callouts=[]; } }
const stepIndexOf=uid=>D.tasks.findIndex(t=>t.uid===uid);
function calloutTextIn(d,c,lang){ const i=d.tasks.findIndex(t=>t.uid===c.to), k=CALLOUT_KINDS[c.kind]||CALLOUT_KINDS.see, lab=(c.note||"").trim()||k[lang==="es"?1:0];
  return i<0?null:`${lab} ${lang==="es"?"paso":"Step"} ${i+1}`; }
function calloutText(c,lang){ const i=stepIndexOf(c.to), k=CALLOUT_KINDS[c.kind]||CALLOUT_KINDS.see, lab=(c.note||"").trim()||k[lang==="es"?1:0];
  return i<0?null:`${lab} ${lang==="es"?"paso":"Step"} ${i+1}`; }
const calledBy=uid=>D.tasks.map((t,i)=>(t.callouts||[]).some(c=>c.to===uid)?i:-1).filter(i=>i>=0);
function blankTask(ppp){ return {caption:"",caption_es:"",caption_es_src:"",code:"",tasktype:"Work Content",quality:false,pics_per_page:ppp||"4 Picture Landscape",cycletime:"",image_id:"",image_title:"",image_path:"",font_size:"12",
  wastes:Object.fromEntries(WASTES.map(w=>[w,false])),setup:{selected:false,machine:false,labor:false},work:{selected:true,machine:false,labor:false},value_added:false,non_value_added:true,tqc:false}; }
function blankDoc(){ const d={name:"untitled.soe",url:"",version:"4.0",header:Object.fromEntries(Object.keys(HEADER_LABELS).map(k=>[k,""])),advanced:true,borders:true,shapes:true,template:"Standard",soe_title:true,
  encrypt:false,password:"",security:Object.fromEntries(SECURITY_FLAGS.map(k=>[k,""])),header_es:Object.fromEntries(Object.keys(HEADER_LABELS).map(k=>[k,""])),font:"helvetica",default_ppp:"4 Picture Landscape",logo_path:"",logo_id:"",tasks:[],images:{}};
  if(ST.remember_header && ST.saved_header) Object.assign(d.header, ST.saved_header);
  const first=blankTask(d.default_ppp); if(ST.ppe_first_step){ first.caption="Required PPE"; first.tasktype="Safety"; } d.tasks.push(first); return d; }
const isT=v=>String(v).trim().toLowerCase()==="true";

const KNOWN_SOE=(()=>{ const S=a=>new Set(a); const lr=["selected","machine","labor"];
  return { roots:S(["mainroot","imageroot"]), mainroot:S(["version","FileInfo","FileProperties","isDirty","FileData"]), FileInfo:S(["name","url"]),
    FileProperties:S([...Object.keys(HEADER_LABELS),...Object.keys(HEADER_LABELS).map(k=>k+"_es"),"Advanced","Borders","Shapes","Template","SOETitle","Encrypt","password",...SECURITY_FLAGS,"Font","DefaultPPP","logo"]),
    logo:S(["imagepath","imageid"]), FileData:S(["Task"]),
    Task:S(["VmsInfo","Analysis","cycletime","tasktype","PicsPerPage","caption","customtype","quality","caption_es","caption_es_src","code","markup","section","uid","callouts"]),
    VmsInfo:S(["imagetitle","imagepath","imageid","FontSize"]), Analysis:S(["Muda","Setup","Work","ValueAdded","NonValueAdded","TQC"]),
    Muda:S(WASTES), Setup:S(lr), Work:S(lr) }; })();
function parseSoe(text){
  if(!text || text.length<30 || text.indexOf("<mainroot")===-1)
    throw new Error("This file looks empty or isn't a .soe file. If it's in OneDrive, open it once in the OneDrive app so it finishes downloading, then try again.");
  // Split the heavy <imageroot> (base64 photos) off before building the DOM, so large
  // files open on memory-limited phones. Photos are pulled out by a light text scan below.
  let mainText=text, imagesText="";
  const iStart=text.indexOf("<imageroot");
  if(iStart!==-1){ let iEnd=text.indexOf("</imageroot>"); iEnd=iEnd===-1?text.length:iEnd+12; imagesText=text.slice(iStart,iEnd); mainText=text.slice(0,iStart)+"</roots>"; }
  const x=new DOMParser().parseFromString(mainText,"application/xml");
  if(x.getElementsByTagName("parsererror").length) throw new Error("This file couldn't be read — it may be damaged, or (from OneDrive) may not have finished downloading. Open it in the OneDrive app first, then try again.");
  const kid=(el,name)=>el?[...el.children].find(c=>c.tagName===name):null;
  const g=(el,path,def="")=>{ let e=el; for(const p of path.split("/")){ e=kid(e,p); if(!e) return def; } return e.textContent; };
  const root=x.documentElement, m=kid(root,"mainroot");
  if(!m) throw new Error("This file has no work instruction data in it.");
  const d=blankDoc(); d.tasks=[];
  // Round-trip fidelity: any tag StepSheet doesn't model is kept verbatim (as XML text) under the
  // path of its parent and written back in the same parent on save, so nothing the original
  // program stores is lost. KNOWN_SOE lists the tags StepSheet reads itself.
  const xs=new XMLSerializer(), keep=(el,path,bag)=>{ if(!el) return; const known=KNOWN_SOE[path]; if(!known) return;
    for(const c of el.children) if(!known.has(c.tagName)) (bag[path]||(bag[path]=[])).push(xs.serializeToString(c)); };
  d.extra={}; keep(root,"roots",d.extra);
  if(iStart!==-1){ const ie=text.indexOf("</imageroot>"), re_=text.lastIndexOf("</roots>"); if(ie!==-1&&re_>ie){ const tail=text.slice(ie+12,re_).trim(); if(tail) (d.extra.roots||(d.extra.roots=[])).push(tail); } } keep(m,"mainroot",d.extra); keep(kid(m,"FileInfo"),"FileInfo",d.extra);
  keep(kid(m,"FileProperties"),"FileProperties",d.extra); keep(kid(kid(m,"FileProperties"),"logo"),"logo",d.extra); keep(kid(m,"FileData"),"FileData",d.extra);
  d.version=g(m,"version","4.0"); d.name=g(m,"FileInfo/name","untitled.soe"); d.url=g(m,"FileInfo/url","");
  const p=kid(m,"FileProperties");
  if(p){ for(const k in HEADER_LABELS){ d.header[k]=g(p,k,""); d.header_es[k]=g(p,k+"_es",""); }
    d.advanced=isT(g(p,"Advanced","true")); d.borders=isT(g(p,"Borders","true")); d.shapes=isT(g(p,"Shapes","true"));
    d.template=g(p,"Template","Standard"); d.soe_title=isT(g(p,"SOETitle","true")); d.encrypt=isT(g(p,"Encrypt","false"));
    d.password=g(p,"password",""); for(const k of SECURITY_FLAGS) d.security[k]=g(p,k,"");
    d.font=g(p,"Font","helvetica"); d.default_ppp=g(p,"DefaultPPP","4 Picture Landscape");
    d.logo_path=g(p,"logo/imagepath",""); d.logo_id=g(p,"logo/imageid",""); }
  const fd=kid(m,"FileData");
  for(const t of (fd?[...fd.children].filter(c=>c.tagName==="Task"):[])){
    const a=kid(t,"Analysis"); const task=blankTask(d.default_ppp);
    Object.assign(task,{caption:g(t,"caption"),tasktype:g(t,"tasktype","Work Content"),pics_per_page:g(t,"PicsPerPage",d.default_ppp),cycletime:g(t,"cycletime"),
      image_id:g(t,"VmsInfo/imageid"),image_title:g(t,"VmsInfo/imagetitle"),image_path:g(t,"VmsInfo/imagepath"),font_size:g(t,"VmsInfo/FontSize","12")});
    task.quality=isT(g(t,"quality","false")); const ct=g(t,"customtype").trim(); if(CUSTOM_TYPES[ct]) task.tasktype=ct;
    if(!TASK_TYPES.includes(task.tasktype)) task.tasktype="Work Content";
    task.caption_es=g(t,"caption_es"); task.caption_es_src=g(t,"caption_es_src"); task.code=g(t,"code"); task.section=g(t,"section"); task.uid=g(t,"uid");
      try{ const cj=g(t,"callouts"); task.callouts=cj?JSON.parse(cj).filter(c=>c&&c.to):[]; }catch(e){ task.callouts=[]; }
    { const mj=g(t,"markup"); if(mj){ try{ const m=JSON.parse(mj); if(m&&m.orig&&Array.isArray(m.items)) task.markup=m; }catch(e){} } }
    { const e={}; keep(t,"Task",e); keep(kid(t,"VmsInfo"),"VmsInfo",e); keep(a,"Analysis",e); keep(kid(a,"Muda"),"Muda",e); keep(kid(a,"Setup"),"Setup",e); keep(kid(a,"Work"),"Work",e); if(Object.keys(e).length) task.extra=e; }
    if(a){ task.wastes=Object.fromEntries(WASTES.map(w=>[w,isT(g(a,"Muda/"+w,"false"))]));
      for(const grp of ["Setup","Work"]) task[grp.toLowerCase()]=Object.fromEntries(["selected","machine","labor"].map(k=>[k,isT(g(a,grp+"/"+k,"false"))]));
      task.value_added=isT(g(a,"ValueAdded","false")); task.non_value_added=isT(g(a,"NonValueAdded","false")); task.tqc=isT(g(a,"TQC","false")); }
    d.tasks.push(task); }
  if(imagesText){ const re=/<([A-Fa-f0-9]{8}-[A-Fa-f0-9]{4}-[A-Fa-f0-9]{4}-[A-Fa-f0-9]{4}-[A-Fa-f0-9]{12})>([\s\S]*?)<\/\1>/g; let im;
    while((im=re.exec(imagesText))){ const b=im[2].replace(/\s+/g,""); if(b) d.images[im[1]]=b; } }
  return d;
}
function serializeSoe(d){
  const cdv=v=>String(v??"").replace(/]]>/g,"]]]]><![CDATA[>");
  const cd=(t,v)=>{ v=String(v??""); return v===""?`<${t}/>`:`<${t}><![CDATA[${cdv(tidy(v))}]]></${t}>`; };
  const ck=(t,v)=>`<${t}><![CDATA[${cdv(tidy(v))}]]></${t}>`;
  const b=v=>v?"true":"false";
  const X=(bag,path)=>((bag&&bag[path])||[]).join("");   // unknown tags kept from the opened file
  const o=['<?xml version="1.0" encoding="ISO-8859-1"?><roots><mainroot>'];
  o.push(ck("version",d.version||"4.0"),"<FileInfo>",ck("name",d.name),ck("url",d.url),X(d.extra,"FileInfo"),"</FileInfo><FileProperties>");
  for(const k in HEADER_LABELS) o.push(ck(k,d.header[k]||""));
  o.push(ck("Advanced",b(d.advanced)),ck("Borders",b(d.borders)),ck("Shapes",b(d.shapes)),ck("Template",d.template||"Standard"),ck("SOETitle",b(d.soe_title)),ck("Encrypt",b(d.encrypt)),cd("password",d.password));
  for(const k of SECURITY_FLAGS) o.push(cd(k,d.security[k]||""));
  o.push(ck("Font",d.font||"helvetica"),ck("DefaultPPP",d.default_ppp),"<logo>",cd("imagepath",d.logo_path),cd("imageid",d.logo_id),X(d.extra,"logo"),"</logo>",...Object.keys(HEADER_LABELS).map(k=>(d.header_es&&d.header_es[k]||"").trim()?ck(k+"_es",d.header_es[k]):""),X(d.extra,"FileProperties"),"</FileProperties>",ck("isDirty","false"),"<FileData>");
  for(const t of d.tasks){
    o.push("<Task><VmsInfo>",cd("imagetitle",t.image_title),cd("imagepath",t.image_path),cd("imageid",t.image_id),ck("FontSize",t.font_size||"12"),X(t.extra,"VmsInfo"),"</VmsInfo><Analysis><Muda>");
    for(const w of WASTES) o.push(ck(w,b(t.wastes[w])));
    o.push(X(t.extra,"Muda"),"</Muda><Setup>"); for(const k of ["selected","machine","labor"]) o.push(ck(k,b(t.setup[k])));
    o.push(X(t.extra,"Setup"),"</Setup><Work>"); for(const k of ["selected","machine","labor"]) o.push(ck(k,b(t.work[k])));
    o.push(X(t.extra,"Work"),"</Work>",ck("ValueAdded",b(t.value_added)),ck("NonValueAdded",b(t.non_value_added)),ck("TQC",b(t.tqc)),X(t.extra,"Analysis"),"</Analysis>",
      cd("cycletime",t.cycletime),ck("tasktype",CUSTOM_TYPES[t.tasktype]||t.tasktype),ck("PicsPerPage",t.pics_per_page),ck("caption",t.caption),
      CUSTOM_TYPES[t.tasktype]?ck("customtype",t.tasktype):"",isQ(t)?ck("quality","true"):"",(t.caption_es||"").trim()?ck("caption_es",t.caption_es)+ck("caption_es_src",t.caption_es_src||""):"",(t.code||"").trim()?ck("code",t.code.trim()):"",(t.section||"").trim()?ck("section",t.section.trim()):"",t.uid&&d.tasks.some(q=>(q.callouts||[]).some(c=>c.to===t.uid))?ck("uid",t.uid):"",(t.callouts||[]).length?ck("callouts",JSON.stringify(t.callouts.map(c=>({to:c.to,kind:c.kind||"see",note:c.note||""})))):"",t.markup&&t.markup.orig&&d.images[t.markup.orig]?ck("markup",JSON.stringify(t.markup)):"",X(t.extra,"Task"),"</Task>");
  }
  o.push(X(d.extra,"FileData"),"</FileData>",X(d.extra,"mainroot"),"</mainroot><imageroot><images>");
  const used=new Set(d.tasks.map(t=>t.image_id).filter(Boolean)); if(d.logo_id) used.add(d.logo_id);
  for(const t of d.tasks) for(const id of markupImageIds(t)) used.add(id);
  for(const [id,b64] of Object.entries(d.images)){ if(!used.has(id)) continue; o.push(`<${id}>`,b64.replace(/.{76}/g,"$&\n").replace(/\n$/,""),`\n</${id}>`); }
  o.push("</images></imageroot>",X(d.extra,"roots"),"</roots>");
  return latin1(o.join(""));
}

/* ===================================================================== images */
// On-screen pictures use small preview copies so a long document doesn't hold every
// full-size photo decoded in memory. D.images keeps the originals, and the PDF, the
// .soe file and backups always read from D.images, never from these previews.
const PREVIEW_PX=480, prevCache=new Map(), prevPending=new Set(); let prevQueue=Promise.resolve();
function imgURL(id){ if(!id||!D.images[id]) return ""; const u=prevCache.get(id); if(u) return u; queuePreview(id); return ""; }
function imgTag(id,cls,alt=""){ const u=imgURL(id); return `<img${cls?` class="${cls}"`:""} data-pid="${id}"${u?` src="${u}"`:""} alt="${alt}">`; }
function queuePreview(id){ if(prevPending.has(id)) return; prevPending.add(id);
  prevQueue=prevQueue.then(async()=>{ const b64=D.images[id]; if(!b64) return; let u;
    try{ const bytes=await toJpeg(new Blob([b64ToBytes(b64)],{type:"image/jpeg"}),PREVIEW_PX,0.8); u=URL.createObjectURL(new Blob([bytes],{type:"image/jpeg"})); }
    catch(e){ u=URL.createObjectURL(new Blob([b64ToBytes(b64)],{type:"image/jpeg"})); }
    if(D.images[id]!==b64){ URL.revokeObjectURL(u); return; }
    prevCache.set(id,u); document.querySelectorAll(`img[data-pid="${id}"]`).forEach(im=>{ im.src=u; });
  }).catch(()=>{}).finally(()=>prevPending.delete(id)); }
// Photos a step's markup needs besides its finished photo: the clean original and any inserted pictures.
function markupImageIds(t){ const m=t&&t.markup; if(!m||!m.orig) return []; return [m.orig,...(m.items||[]).filter(i=>i.t==="img"&&i.id).map(i=>i.id)]; }
function sweepPreviews(){ if(!prevCache.size) return; const used=new Set(D.tasks.map(t=>t.image_id)); used.add(D.logo_id);
  for(const [id,u] of prevCache) if(!D.images[id]||!used.has(id)){ URL.revokeObjectURL(u); prevCache.delete(id); } } // a removed photo's preview is freed; it rebuilds if undo brings it back
function clearURLs(){ for(const u of prevCache.values()) URL.revokeObjectURL(u); prevCache.clear(); pdfImgCache.clear(); }
async function toJpeg(blob, maxPx, q=0.85){ // decode any picture, shrink if needed, re-encode as JPEG
  const bmp=await createImageBitmap(blob,{imageOrientation:"from-image"});
  let w=bmp.width,h=bmp.height; if(maxPx && Math.max(w,h)>maxPx){ const k=maxPx/Math.max(w,h); w=Math.round(w*k); h=Math.round(h*k); }
  const c=document.createElement("canvas"); c.width=w; c.height=h; const x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,w,h); x.drawImage(bmp,0,0,w,h); bmp.close?.();
  const out=await new Promise(r=>c.toBlob(r,"image/jpeg",q)); return new Uint8Array(await out.arrayBuffer());
}
// On touch devices the in-app camera capture is usually the only copy of the photo,
// so never downscale it — keep full resolution regardless of the quality setting.
function coarsePointer(){ return !!(window.matchMedia && matchMedia("(pointer:coarse)").matches); }
async function addImage(file){ const full=coarsePointer();
  const bytes=await toJpeg(file, full?0:(QUALITY_PX[ST.image_quality]||1400)+200, full?0.92:0.85);
  const id=newId(); D.images[id]=bytesToB64(bytes); return id; }
function jpegInfo(b){ // width, height, components from the SOF marker
  let i=2; while(i<b.length){ if(b[i]!==0xFF){i++;continue;} const m=b[i+1]; const len=(b[i+2]<<8)|b[i+3];
    if(m>=0xC0&&m<=0xCF&&m!==0xC4&&m!==0xC8&&m!==0xCC) return {h:(b[i+5]<<8)|b[i+6],w:(b[i+7]<<8)|b[i+8],c:b[i+9]};
    if(m===0xD8||m===0x01||(m>=0xD0&&m<=0xD7)){i+=2;continue;} i+=2+len; } return null; }
const pdfImgCache=new Map();
async function pdfImage(id){
  if(!id||!D.images[id]) return null;
  const key=id+"|"+ST.image_quality; if(pdfImgCache.has(key)) return pdfImgCache.get(key);
  let bytes=b64ToBytes(D.images[id]); let info=jpegInfo(bytes); const max=QUALITY_PX[ST.image_quality];
  try{ if(!info || (max && Math.max(info.w,info.h)>max) || info.c===4){ bytes=await toJpeg(new Blob([bytes]),max||0); info=jpegInfo(bytes); } }catch(e){ if(!info) return null; }
  const r=info?{bytes,...info}:null; pdfImgCache.set(key,r); return r;
}

/* ===================================================================== PDF writer */
const CP1252={8364:128,8218:130,402:131,8222:132,8230:133,8224:134,8225:135,710:136,8240:137,352:138,8249:139,338:140,381:142,8216:145,8217:146,8220:147,8221:148,8226:149,8211:150,8212:151,732:152,8482:153,353:154,8250:155,339:156,382:158,376:159};
const code=ch=>{ const c=ch.charCodeAt(0); return c<256?c:(CP1252[c]||63); };
const FONTS={reg:"F1",bold:"F2",zapf:"F3"};
function tw(s,font,size){ if(font==="zapf") return s.length*size*0.79; const t=WIDTHS[font==="bold"?"Helvetica-Bold":"Helvetica"]; let w=0; for(const ch of String(s)){ const c=code(ch); w+= c>=32 ? (t[c-32]??556) : 0; } return w*size/1000; }
function split(text,font,size,width){ const out=[]; for(const para of String(text??"").split(/\r?\n/)){ const words=para.split(/\s+/).filter(Boolean); let line="";
  for(let w of words){ const cand=line?line+" "+w:w; if(tw(cand,font,size)<=width){ line=cand; continue; }
    if(line) out.push(line); line="";
    while(tw(w,font,size)>width && w.length>1){ let k=w.length; while(k>1 && tw(w.slice(0,k),font,size)>width) k--; out.push(w.slice(0,k)); w=w.slice(k); }
    line=w; }
  out.push(line); } while(out.length>1 && out[out.length-1]==="") out.pop(); return out; }
const n2=v=>(Math.round(v*100)/100).toString();
const hexRGB=h=>{ h=String(h).replace("#",""); if(h.length===3) h=h.split("").map(c=>c+c).join(""); return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255); };
const mix=(rgb,a)=>rgb.map(c=>1-(1-c)*a);

class PDF{
  constructor(){ this.pages=[]; this.images=[]; this.imgIndex=new Map(); }
  addPage(w,h){ this.p={w,h,ops:[],links:[]}; this.pages.push(this.p); }
  link(x,y,w,h,page){ this.p.links.push({x,y,w,h,page}); }   // tap area that jumps to another page (1-based)
  o(s){ this.p.ops.push(s); }
  fill(rgb){ this.o(`${rgb.map(n2).join(" ")} rg`); } stroke(rgb){ this.o(`${rgb.map(n2).join(" ")} RG`); } lw(w){ this.o(`${n2(w)} w`); }
  rect(x,y,w,h,mode="S"){ this.o(`${n2(x)} ${n2(y)} ${n2(w)} ${n2(h)} re ${mode}`); }
  line(x1,y1,x2,y2){ this.o(`${n2(x1)} ${n2(y1)} m ${n2(x2)} ${n2(y2)} l S`); }
  poly(pts,mode="B"){ this.o(pts.map((p,i)=>`${n2(p[0])} ${n2(p[1])} ${i?"l":"m"}`).join(" ")+` h ${mode}`); }
  circle(x,y,r,mode="B"){ const k=0.5523*r; this.o(`${n2(x+r)} ${n2(y)} m ${n2(x+r)} ${n2(y+k)} ${n2(x+k)} ${n2(y+r)} ${n2(x)} ${n2(y+r)} c ${n2(x-k)} ${n2(y+r)} ${n2(x-r)} ${n2(y+k)} ${n2(x-r)} ${n2(y)} c ${n2(x-r)} ${n2(y-k)} ${n2(x-k)} ${n2(y-r)} ${n2(x)} ${n2(y-r)} c ${n2(x+k)} ${n2(y-r)} ${n2(x+r)} ${n2(y-k)} ${n2(x+r)} ${n2(y)} c h ${mode}`); }
  text(x,y,s,font,size,align="left"){ s=String(s??""); if(!s) return; if(align==="center") x-=tw(s,font,size)/2; else if(align==="right") x-=tw(s,font,size);
    let lit=""; for(const ch of s){ const c=font==="zapf"?ch.charCodeAt(0):code(ch); lit+= (c===40||c===41||c===92)?"\\"+String.fromCharCode(c): c<32||c>126 ? "\\"+c.toString(8).padStart(3,"0") : String.fromCharCode(c); }
    this.o(`BT /${FONTS[font]} ${n2(size)} Tf ${n2(x)} ${n2(y)} Td (${lit}) Tj ET`); }
  image(img,x,y,w,h){ let n=this.imgIndex.get(img); if(n==null){ n=this.images.length; this.images.push(img); this.imgIndex.set(img,n); } this.o(`q ${n2(w)} 0 0 ${n2(h)} ${n2(x)} ${n2(y)} cm /Im${n} Do Q`); }
  build(title){
    const parts=[]; const offs=[]; let len=0;
    const push=x=>{ const b=typeof x==="string"?latin1(x):x; parts.push(b); len+=b.length; };
    const objs=[]; const obj=body=>{ objs.push(body); return objs.length; };
    // reserve: 1 catalog, 2 pages, 3-5 fonts, 6 resources
    obj(null); obj(null);
    const f1=obj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
    const f2=obj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
    const f3=obj("<< /Type /Font /Subtype /Type1 /BaseFont /ZapfDingbats >>");
    const imgIds=this.images.map(im=>{ const cs=im.c===1?"/DeviceGray":im.c===4?"/DeviceCMYK /Decode [1 0 1 0 1 0 1 0]":"/DeviceRGB";
      return obj({head:`<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace ${cs} /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.bytes.length} >>\nstream\n`,bytes:im.bytes,tail:"\nendstream"}); });
    const res=obj(`<< /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R /F3 ${f3} 0 R >> /XObject << ${imgIds.map((id,i)=>`/Im${i} ${id} 0 R`).join(" ")} >> >>`);
    const cids=this.pages.map(p=>{ const c=latin1(p.ops.join("\n")); return obj({head:`<< /Length ${c.length} >>\nstream\n`,bytes:c,tail:"\nendstream"}); });
    const kids=this.pages.map(()=>obj(null));
    this.pages.forEach((p,k)=>{ const an=p.links.filter(l=>l.page>=1&&l.page<=kids.length).map(l=>obj(`<< /Type /Annot /Subtype /Link /Rect [${n2(l.x)} ${n2(l.y)} ${n2(l.x+l.w)} ${n2(l.y+l.h)}] /Border [0 0 0] /Dest [${kids[l.page-1]} 0 R /Fit] >>`));
      objs[kids[k]-1]=`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${n2(p.w)} ${n2(p.h)}] /Resources ${res} 0 R /Contents ${cids[k]} 0 R${an.length?` /Annots [${an.map(a=>a+" 0 R").join(" ")}]`:""} >>`; });
    objs[0]="<< /Type /Catalog /Pages 2 0 R >>";
    objs[1]=`<< /Type /Pages /Kids [${kids.map(k=>k+" 0 R").join(" ")}] /Count ${kids.length} >>`;
    const pstr=s=>"("+[...tidy(s)].map(ch=>{ const c=ch.charCodeAt(0); return c===40||c===41||c===92?"\\"+ch:c>=32&&c<127?ch:c<256?"\\"+c.toString(8).padStart(3,"0"):"?"; }).join("")+")";
    const info=obj(`<< /Title ${pstr(title||"")} /Producer (StepSheet) /Creator (StepSheet) >>`);
    push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
    objs.forEach((b,i)=>{ offs[i]=len; push(`${i+1} 0 obj\n`); if(typeof b==="string") push(b); else { push(b.head); push(b.bytes); push(b.tail); } push("\nendobj\n"); });
    const xref=len; push(`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+offs.map(o=>String(o).padStart(10,"0")+" 00000 n \n").join(""));
    push(`trailer\n<< /Size ${objs.length+1} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(parts,{type:"application/pdf"});
  }
}

/* ===================================================================== PDF layout (matches the original .soe program's output) */
const BLACK=[0,0,0], WHITE=[1,1,1];
function pal(k){ return hexRGB((ST.colors||{})[k]||DEFAULT_COLORS[k]||"#000000"); }
function fit(s,font,size,width){ while(size>5 && tw(s,font,size)>width) size-=0.5; return size; }
// Step markers. Each shape gets a soft tint of its color, rounded corners and an optically balanced size
// (a triangle and a diamond need to be a little larger than a square to look the same weight). Very light
// colors such as yellow get a thin darker edge so they still read on white paper.
const isLight=c=>0.2126*c[0]+0.7152*c[1]+0.0722*c[2]>0.75, darker=c=>c.map(v=>v*0.6);
function shape(P,kind,x,y,r,color,number,fs,quality){
  P.o("q"); P.o("1 j 1 J");
  const draw=(k,rr,col)=>{ const lw=Math.max(1.4,rr*0.22);
    const path=mode=>{ if(k==="Check") P.poly([[x,y+rr*1.16],[x+rr*1.12,y-rr*.68],[x-rr*1.12,y-rr*.68]],mode);
      else if(k==="Verify") P.circle(x,y,rr*.98,mode);
      else if(k==="Safety") P.poly([[x,y+rr*1.14],[x+rr*1.14,y],[x,y-rr*1.14],[x-rr*1.14,y]],mode);
      else if(k==="Quality"){ const R=rr*1.1, pts=[]; for(let i=0;i<8;i++){ const a=Math.PI/8+i*Math.PI/4; pts.push([x+R*Math.cos(a),y+R*Math.sin(a)]); } P.poly(pts,mode); }
      else P.rect(x-rr*.88,y-rr*.88,rr*1.76,rr*1.76,mode); };
    P.fill(mix(col,.16));
    if(isLight(col)){ P.stroke(darker(col)); P.lw(lw+0.9); path("B"); P.stroke(col); P.lw(lw); path("S"); }
    else { P.stroke(col); P.lw(lw); path("B"); } };
  let rr=r;
  if(quality&&kind!=="Quality"){ draw("Quality",r*1.24,pal("Quality")); rr=r*0.68; fs*=0.76; }   // type shape inside a Quality octagon
  draw(kind,rr,color);
  if(number!=null){ const L=String(number).length; if(kind==="Check"&&L>1) fs*= L===2?0.8:0.64; else if(L>2) fs*=0.82;
    const cy=kind==="Check"?y-rr*.2:y; P.fill(BLACK); P.text(x,cy-fs*.35,String(number),"bold",fs,"center"); }
  P.o("Q");
}
function cellText(P,txt,x,y,w,h,font,size,align="left"){
  txt=String(txt||"").trim(); if(!txt) return; let lines;
  while(true){ lines=split(txt,font,size,w-6); if(lines.length*size*1.1<=h-2||size<=5) break; size-=0.5; }
  let yy=y+h/2+lines.length*size*1.1/2-size; P.fill(BLACK);
  for(const ln of lines){ if(align==="center") P.text(x+w/2,yy,ln,font,size,"center"); else P.text(x+4,yy,ln,font,size); yy-=size*1.1; }
}
function pdfHeader(P,d,W,H,logo,lang,sub){
  const h=lang==="es"?Object.fromEntries(Object.keys(HEADER_LABELS).map(k=>[k,((d.header_es||{})[k]||"").trim()||d.header[k]])):d.header, s=W<H?W/792:1, top=H-14, x0=10, x1=W-10;
  if(lang==="es"){ const tag="ESPAÑOL", tw_=tw(tag,"bold",10)+16; P.fill(BLACK); P.rect(x1-tw_,top-24,tw_,18,"f"); P.fill(WHITE); P.text(x1-tw_/2,top-19,tag,"bold",10,"center"); P.fill(BLACK); }
  const lw=96*s+20, lh=30;
  if(logo){ const k=Math.min(lw/logo.w,lh/logo.h); P.image(logo,18,top-10-lh+(lh-logo.h*k)/2,logo.w*k,logo.h*k); }
  P.fill(BLACK); const title=h.udc1||""; const fs=fit(title,"bold",18,x1-x0-2*(lw+20)); P.text(W/2,top-18,title,"bold",fs,"center");
  { const st=sub!=null?sub:(h.udc2||"").trim(); if(st) P.text(W/2,top-32,st,sub!=null?"bold":"reg",sub!=null?11:10,"center"); }
  const useQ=d.tasks.some(t=>t.quality||t.tasktype==="Quality"); const rh=24, ty=top-56, cw1=118*s, legendW=(W>H?272*s:250)+(useQ?(W>H?70*s:62):0);
  P.stroke(BLACK); P.lw(1); P.rect(x0,ty-2*rh,x1-x0,2*rh); P.line(x0,ty-rh,x1,ty-rh); P.line(x0+cw1,ty,x0+cw1,ty-2*rh);
  cellText(P,h.udc3,x0,ty-rh,cw1,rh,"bold",7.5,"center");
  cellText(P,h.udc4,x0+cw1,ty-rh,x1-x0-cw1-legendW,rh,"bold",11);
  cellText(P,h.udc5,x0,ty-2*rh,cw1,rh,"bold",7.5,"center");
  cellText(P,h.udc6,x0+cw1,ty-2*rh,x1-x0-cw1,rh,"bold",11);
  const items=["Check","Work Content","Verify","Safety",...(useQ?["Quality"]:[])], lfs=W>H?10:8.5; const ws=items.map(i=>tw(lang==="es"?TYPE_ES[i]:i,"bold",lfs)+22);
  const pad=(legendW-ws.reduce((a,b)=>a+b,0))/(items.length+1); let xx=x1-legendW+pad;
  items.forEach((it,i)=>{ shape(P,it,xx+8,ty-rh/2,7.5,pal(it)); P.fill(BLACK); P.text(xx+18,ty-rh/2-lfs*.35,lang==="es"?TYPE_ES[it]:it,"bold",lfs); xx+=ws[i]+pad; });
  return ty-2*rh;
}
function pdfFooter(P,d,W,pno,count,pdfName,dateText,lang){
  P.fill(BLACK); P.text(20,12,lang==="es"?`Página ${pno} de ${count}`:`Page ${pno} of ${count}`,"reg",10);
  let c=((lang==="es"&&(d.header_es||{}).udc7)||d.header.udc7||"").trim(); if(pdfName){ const t=pdfName.length<=20?pdfName:"..."+pdfName.slice(-17); c=c?`${c}  - ${t}`:t; }
  P.text(W/2,12,c,"reg",9,"center"); if(dateText) P.text(W-20,12,dateText,"reg",10,"right");
}
// Sections: a step with a section name starts a new page, and that name is the PDF subtitle until the next section.
// Steps before the first section use the document's own subtitle (sub=null).
const secName=t=>(t&&t.section||"").trim();
function groupPages(tasks){ const pages=[]; let i=0, sub=null; const lt=t=>LAYOUTS[t.pics_per_page]?t.pics_per_page:"4 Picture Landscape";
  while(i<tasks.length){ if(secName(tasks[i])) sub=secName(tasks[i]); const L=lt(tasks[i]); const [c,r]=LAYOUTS[L]; const chunk=[];
    while(i<tasks.length&&chunk.length<c*r&&lt(tasks[i])===L&&!(chunk.length&&secName(tasks[i]))){ chunk.push(i); i++; } pages.push([L,chunk,sub]); } return pages; }
function today(){ const t=new Date(); return `${t.getMonth()+1}/${t.getDate()}/${t.getFullYear()}`; }

async function buildInstructions(d,pdfName,progress,lang){
  const P=new PDF(); const logo=await pdfImage(d.logo_id); const pages=groupPages(d.tasks); if(!pages.length) pages.push(["4 Picture Landscape",[]]);
  const dateText=ST.add_date?today():""; let done=0;
  const pageOf=[]; pages.forEach(([,ix],k)=>ix.forEach(i=>pageOf[i]=k+1));
  for(let pno=1;pno<=pages.length;pno++){
    const [layout,idxs,sub]=pages[pno-1]; const [cols,rows,orient]=LAYOUTS[layout]; const W=orient==="L"?792:612, H=orient==="L"?612:792;
    P.addPage(W,H); const bodyTop=pdfHeader(P,d,W,H,logo,lang,sub)-7, bodyBot=30, gap=7, x0=10, x1=W-10;
    const cw=(x1-x0-gap*(cols-1))/cols, ch=(bodyTop-bodyBot-gap*(rows-1))/rows, dense=cols*rows>=6;
    for(let k=0;k<idxs.length;k++){
      const ti=idxs[k], t=d.tasks[ti], col=k%cols, row=Math.floor(k/cols); const x=x0+col*(cw+gap), y=bodyTop-(row+1)*ch-row*gap;
      const accent=pal(TASK_TYPES.includes(t.tasktype)?t.tasktype:"Work Content");
      const fw=d.borders?3.2:0; if(d.borders){ P.stroke(accent); P.lw(fw); P.rect(x+fw/2,y+fw/2,cw-fw,ch-fw); }
      const ix=x+fw+1, iy=y+fw+1, iw=cw-2*fw-2, ih=ch-2*fw-2;
      const topH=dense?Math.min(34,ih*.28):Math.min(42,ih*.24), shapeW=topH, sideW=Math.min(52,iw*.15);
      P.stroke(BLACK); P.lw(1); P.rect(ix,iy,iw,ih); P.line(ix,iy+ih-topH,ix+iw,iy+ih-topH); P.line(ix+shapeW,iy+ih,ix+shapeW,iy+ih-topH);
      P.line(ix+iw-sideW,iy+ih,ix+iw-sideW,iy+ih-topH); P.line(ix+iw-sideW,iy+ih-topH/2,ix+iw,iy+ih-topH/2);
      const r=topH*.3;
      if(d.shapes) shape(P,t.tasktype,ix+shapeW/2,iy+ih-topH/2,r,accent,ti+1,Math.max(7,r*.95),isQ(t));
      else { P.fill(BLACK); P.text(ix+shapeW/2,iy+ih-topH/2-r*.35,String(ti+1),"bold",Math.max(7,r),"center"); }
      const capW=iw-shapeW-sideW-6; let fsz=Math.min(num(t.font_size)||12,12)*(dense?.75:1), lines;
      const capText=(lang==="es"&&(t.caption_es||"").trim())?t.caption_es.trim():(t.caption||"").trim();
      while(true){ lines=split(capText,"reg",fsz,capW); if(lines.length*fsz*1.02<=topH-2||fsz<=5) break; fsz-=0.5; }
      P.fill(BLACK); let yy=iy+ih-fsz*.95; for(const ln of lines){ P.text(ix+shapeW+4,yy,ln,"reg",fsz); yy-=fsz*1.02; }
      if((t.cycletime||"").trim()) P.text(ix+iw-sideW/2,iy+ih-topH/2+topH/4-2.5,t.cycletime.trim(),"reg",7,"center");
      const rc=(t.code||"").trim(); let stripH=0;   // USCG / ABYC reference: a thin strip along the bottom, only when set
      if(rc){ stripH=dense?9:10.5; let fs=dense?6:7; while(tw(rc,"reg",fs)>iw-8&&fs>4.5) fs-=0.5;
        P.stroke(BLACK); P.lw(0.5); P.line(ix,iy+stripH,ix+iw,iy+stripH); P.fill(BLACK); P.text(ix+iw-4,iy+(stripH-fs*.72)/2,rc,"reg",fs,"right"); }
      // Callouts to other steps: yellow tags above the code strip; each one is a link to that step's page
      const cos=(t.callouts||[]).map(c=>{ const tx=calloutTextIn(d,c,lang); return tx&&{tx,pg:pageOf[d.tasks.findIndex(q=>q.uid===c.to)]}; }).filter(Boolean).slice(0,3);
      if(cos.length){ const fs=dense?7.5:9, hh=fs+6; let cy=iy+stripH+3;
        for(const c of cos.slice().reverse()){ let f=fs; const label="\u00BB "+c.tx; while(tw(label,"bold",f)>iw-16&&f>4.5) f-=0.5; const w=tw(label,"bold",f)+10, cx=ix+4;
          P.fill([1,0.957,0.839]); P.stroke([0.91,0.725,0.192]); P.lw(0.7); P.rect(cx,cy,w,hh,"B"); P.fill([0.42,0.3,0]); P.text(cx+5,cy+(hh-f*.72)/2,label,"bold",f);
          if(c.pg) P.link(cx,cy,w,hh,c.pg); cy+=hh+2; }
        stripH=cy-iy-1; }
      const img=await pdfImage(t.image_id);
      if(img){ const ax=ix+2, ay=iy+2+stripH, aw=iw-4, ah=ih-topH-4-stripH, s=Math.min(aw/img.w,ah/img.h); P.image(img,ax+(aw-img.w*s)/2,ay+(ah-img.h*s)/2,img.w*s,img.h*s); }
      progress&&progress(++done,d.tasks.length);
    }
    pdfFooter(P,d,W,pno,pages.length,pdfName,dateText,lang);
  }
  return P.build((lang==="es"&&(d.header_es||{}).udc1)||d.header.udc1||d.name);
}

async function buildSoe(d,pdfName){
  const P=new PDF(); const logo=await pdfImage(d.logo_id); const W=792,H=612;
  const hdr=["#","Task","Type","Cycle","VA","NVA","C&V","Setup","Work","Mach.","Labor","OvrP","OvrPr","Wait","Trans","Inv","Move","Def"];
  let widths=[20,290,62,34,...Array(7).fill(26),...Array(7).fill(28)]; const usable=W-20; const sc=usable/widths.reduce((a,b)=>a+b,0); widths=widths.map(w=>w*sc);
  const rows=d.tasks.map((t,i)=>{ const lines=split((t.caption||"").trim(),"reg",7.5,widths[1]-6); return {i,t,lines,h:Math.max(15,lines.length*9+6)}; });
  const pagesRows=[]; let cur=[], used=0; const avail=H-60-56-30-40;
  for(const r of rows){ if(used+r.h>avail && cur.length){ pagesRows.push(cur); cur=[]; used=0; } cur.push(r); used+=r.h; } pagesRows.push(cur);
  const X=t=>t?"4":"";
  for(let pno=1;pno<=pagesRows.length;pno++){
    P.addPage(W,H); const top=pdfHeader(P,d,W,H,logo); let y=top-10; const x0=10;
    const colX=[]; widths.reduce((a,w,i)=>{ colX[i]=a; return a+w; },x0);
    const drawRow=(cells,h,isHead,fillType)=>{
      if(isHead){ P.fill([.91,.91,.91]); P.rect(x0,y-h,usable,h,"f"); }
      if(fillType){ P.fill(mix(pal(fillType),.35)); P.rect(colX[2],y-h,widths[2],h,"f"); }
      P.stroke([.53,.53,.53]); P.lw(.4); P.rect(x0,y-h,usable,h); widths.forEach((w,i)=>{ if(i) P.line(colX[i],y,colX[i],y-h); });
      cells.forEach((c,i)=>{ P.fill(BLACK);
        if(Array.isArray(c)){ let yy=y-h/2+c.length*9/2-7; for(const ln of c){ P.text(colX[i]+3,yy,ln,"reg",7.5); yy-=9; } }
        else if(isHead) P.text(colX[i]+(i===1?3:widths[i]/2),y-h/2-2.5,c,"bold",7,i===1?"left":"center");
        else if(i>=4){ if(c){ const cx=colX[i]+widths[i]/2, cy=y-h/2; P.stroke(BLACK); P.lw(1.3); P.o(`${n2(cx-3.2)} ${n2(cy+0.2)} m ${n2(cx-1)} ${n2(cy-2.6)} l ${n2(cx+3.6)} ${n2(cy+3)} l S`); } }
        else P.text(colX[i]+widths[i]/2,y-h/2-2.6,c,"reg",7.5,"center"); });
      P.stroke([.53,.53,.53]); y-=h; };
    drawRow(hdr,15,true);
    for(const r of pagesRows[pno-1]){ const t=r.t;
      drawRow([String(r.i+1),r.lines,t.tasktype+(isQ(t)?" (Q)":""),t.cycletime||"",X(t.value_added),X(!t.value_added&&!t.tqc),X(t.tqc),X(t.setup.selected),X(t.work.selected),
        X(t.setup.machine||t.work.machine),X(t.setup.labor||t.work.labor),...WASTES.map(w=>X(t.wastes[w]))],r.h,false,t.tasktype); }
    if(pno===pagesRows.length){
      const total=d.tasks.reduce((a,t)=>a+num(t.cycletime),0), va=d.tasks.filter(t=>t.value_added).reduce((a,t)=>a+num(t.cycletime),0);
      let s=`Total cycle time: ${total}    Value added: ${va}    Non-value added: ${total-va}`; if(total) s+=`    VA ratio: ${Math.round(va/total*100)}%`;
      P.fill(BLACK); P.text(x0,y-22,s,"bold",9);
      P.text(x0,y-35,"Wastes flagged:  "+WASTES.map(w=>`${WASTE_NAMES[w]}: ${d.tasks.filter(t=>t.wastes[w]).length}`).join("   "),"reg",8);
    }
    pdfFooter(P,d,W,pno,pagesRows.length,pdfName,ST.add_date?today():"");
  }
  return P.build((d.header.udc1||d.name)+" - SOE");
}

/* ===================================================================== zip (store) for hosts that can't save .soe directly */
function crc32(b){ let c,crc=~0; const T=crc32.T||(crc32.T=Array.from({length:256},(_,n)=>{c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;return c>>>0;}));
  for(let i=0;i<b.length;i++) crc=T[(crc^b[i])&255]^(crc>>>8); return (~crc)>>>0; }
function zipOne(name,data){ const nb=latin1(name), crc=crc32(data); const le=(n,s)=>{const a=new Uint8Array(s);for(let i=0;i<s;i++)a[i]=(n>>>(8*i))&255;return a;};
  const local=[le(0x04034b50,4),le(20,2),le(0,2),le(0,2),le(0,2),le(0,2),le(crc,4),le(data.length,4),le(data.length,4),le(nb.length,2),le(0,2),nb];
  const lsize=30+nb.length; const central=[le(0x02014b50,4),le(20,2),le(20,2),le(0,2),le(0,2),le(0,2),le(0,2),le(crc,4),le(data.length,4),le(data.length,4),le(nb.length,2),le(0,2),le(0,2),le(0,2),le(0,2),le(0,4),le(0,4),nb];
  const csize=46+nb.length; const end=[le(0x06054b50,4),le(0,2),le(0,2),le(1,2),le(1,2),le(csize,4),le(lsize+data.length,4),le(0,2)];
  return new Blob([...local,data,...central,...end],{type:"application/zip"}); }
// Store-only multi-file zip (photos are already JPEG, so no compression needed).
function zipMany(files){ const le=(n,s)=>{const a=new Uint8Array(s);for(let i=0;i<s;i++)a[i]=(n>>>(8*i))&255;return a;};
  const parts=[], central=[]; let offset=0;
  for(const f of files){ const nb=latin1(f.name), crc=crc32(f.data), dlen=f.data.length;
    parts.push(le(0x04034b50,4),le(20,2),le(0,2),le(0,2),le(0,2),le(0,2),le(crc,4),le(dlen,4),le(dlen,4),le(nb.length,2),le(0,2),nb,f.data);
    central.push(le(0x02014b50,4),le(20,2),le(20,2),le(0,2),le(0,2),le(0,2),le(0,2),le(crc,4),le(dlen,4),le(dlen,4),le(nb.length,2),le(0,2),le(0,2),le(0,2),le(0,2),le(0,4),le(offset,4),nb);
    offset+=30+nb.length+dlen; }
  let csize=0; for(const f of files) csize+=46+latin1(f.name).length;
  const end=[le(0x06054b50,4),le(0,2),le(0,2),le(files.length,2),le(files.length,2),le(csize,4),le(offset,4),le(0,2)];
  return new Blob([...parts,...central,...end],{type:"application/zip"}); }
// Save every photo as a .zip the operator can drop into OneDrive / Files — a backup
// independent of the .soe, in case photos were taken straight into the app on a tablet.
async function backupPhotos(){
  const base=(D.name||"untitled").replace(/\.soe$/i,"");
  const files=[], seen=new Set(); let n=0;
  D.tasks.forEach((t,i)=>{ const id=t.image_id; if(!id||!D.images[id]) return;
    const num=String(i+1).padStart(2,"0");
    const slug=(t.caption||"").replace(/[^A-Za-z0-9]+/g,"-").replace(/^-+|-+$/g,"").slice(0,40);
    let name=`${num}${slug?" "+slug:""}.jpg`, k=2;
    while(seen.has(name.toLowerCase())){ name=`${num}-${k}.jpg`; k++; } seen.add(name.toLowerCase());
    files.push({name,data:b64ToBytes(D.images[id])}); n++; });
  if(D.logo_id && D.images[D.logo_id]) files.push({name:"logo.jpg",data:b64ToBytes(D.images[D.logo_id])});
  if(!n){ toast("No photos to back up yet. Add pictures to steps first.",4000); return; }
  const blob=zipMany(files);
  const r=await saveBlob(`${base} photos.zip`,blob,[{description:"Zip of photos",accept:{"application/zip":[".zip"]}}]);
  if(r.status==="saved") toast(`Backed up ${n} photo${n>1?"s":""}`+(r.download?" to your Downloads folder":"")+". Keep it in OneDrive / Files.",6000);
  else if(r.status==="cancelled") toast("Backup cancelled");
}

/* ===================================================================== file I/O */
let D=blankDoc(), fileHandle=null, dirty=false;
const hasFSA=()=>typeof window.showOpenFilePicker==="function";
let downloadsP=null; const inClaude=()=>!!(window.claude&&window.claude.use);
async function claudeDownloads(){ if(!inClaude()) return null; if(!downloadsP) downloadsP=window.claude.use("downloads").catch(()=>null); return downloadsP; }
function anchorSave(name,blob){ const u=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),30000); }
async function saveBlob(name,blob,types){ // returns "saved" | "cancelled" | "failed"
  if(typeof window.showSaveFilePicker==="function" && !inClaude()){
    try{ const h=await window.showSaveFilePicker({suggestedName:name,types}); const w=await h.createWritable(); await w.write(blob); await w.close(); return {status:"saved",handle:h,name:h.name}; }
    catch(e){ if(e.name==="AbortError") return {status:"cancelled"}; }
  }
  const dl=await claudeDownloads();
  if(dl){ const ext=name.split(".").pop().toLowerCase(); let fname=name, data=blob;
    if(!["pdf","csv","txt","zip"].includes(ext)){ data=zipOne(name,new Uint8Array(await blob.arrayBuffer())); fname=name+".zip"; }
    try{ await dl.save({filename:fname,data}); return {status:"saved",zipped:fname!==name,name:fname}; }
    catch(e){ if(e&&e.code==="declined") return {status:"cancelled"}; toast("This view can't save files: "+(e&&e.message||e),5000); return {status:"failed"}; } }
  anchorSave(name,blob); return {status:"saved",name,download:true};
}
async function readSoeFile(file){ const buf=await file.arrayBuffer();
  if(!buf||buf.byteLength===0) throw new Error("This file is empty. If it's in OneDrive, tap it in the OneDrive app first so it downloads to the phone, then open it here.");
  const text=new TextDecoder("iso-8859-1").decode(buf); const d=parseSoe(text); d.name=file.name||d.name; return d; }
function loadDoc(d,handle){ clearURLs(); D=d; fileHandle=handle||null; dirty=false; sel=new Set([0]); lastClick=0; render(); scheduleDraft(true); }
async function doOpen(){
  if(!(await confirmDiscard())) return;
  if(hasFSA() && !inClaude()){
    try{ const [h]=await window.showOpenFilePicker({types:[{description:"SOE work instruction files",accept:{"application/xml":[".soe"]}}]});
      const f=await h.getFile(); loadDoc(await readSoeFile(f),h); toast("Opened "+f.name); return; }
    catch(e){ if(e.name==="AbortError") return; }
  }
  $("#soeInput").value=""; $("#soeInput").click();
}
async function openFromFile(f){ try{ loadDoc(await readSoeFile(f)); toast("Opened "+f.name); }
  catch(e){ let diag=""; try{ const buf=await f.arrayBuffer(); const head=new TextDecoder("iso-8859-1").decode(buf.slice(0,40)).replace(/\s+/g," ").trim(); diag=` [${buf.byteLength} bytes; starts: "${head}"]`; }catch(_){}
    toast("Couldn't open "+f.name+": "+e.message+diag,12000); } }
// A file still called untitled gets a real name: number + title from the header (like the PDF), else the user types one.
const isUntitled=()=>!D.name||/^untitled\.soe$/i.test(D.name);
const cleanName=x=>(x||"").replace(/[\\/]+/g,"-").replace(/[:*?"<>|\u0000-\u001f]+/g,"").replace(/\s+/g," ").trim().slice(0,150).trim();
function suggestedSoeName(){ const p=pdfFileName(D,"en").replace(/\.pdf$/i,""); return p&&!/^untitled$/i.test(p)?p:""; }
function askFileName(title,init){ return new Promise(res=>{ modal(`<h2>${esc(title)}</h2><p class="hint">The .soe file will be saved with this name.</p>
  <input class="f" id="fnIn" style="width:100%;box-sizing:border-box" value="${esc(init)}" placeholder="e.g. 000123 RAIL INSTALL" autocomplete="off" autocapitalize="characters">
  <div class="acts"><button class="lbtn" data-r="0">Cancel</button><button class="lbtn primary" data-r="1">Save</button></div>`,(d,close)=>{
    const inp=d.querySelector("#fnIn"), go=ok=>{ const v=cleanName(inp.value.replace(/\.soe$/i,"")); if(ok&&!v){ inp.focus(); return; } close(); res(ok?v+".soe":null); };
    d.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>go(b.dataset.r==="1")); inp.onkeydown=e=>{ if(e.key==="Enter"){ e.preventDefault(); go(true); } };
    setTimeout(()=>{ inp.focus(); inp.select(); },30); }); }); }
async function renameFile(){ const n=await askFileName("File name",(D.name||"").replace(/\.soe$/i,"")||suggestedSoeName()); if(!n||n===D.name) return;
  D.name=n; fileHandle=null; changed(true); toast("Renamed to "+n+". Save to keep it."); }
async function doSave(as){
  const bytes=serializeSoe(D);
  if(isUntitled()||as){ const sug=suggestedSoeName();
    if(typeof window.showSaveFilePicker==="function"&&!inClaude()){ if(isUntitled()&&sug) D.name=sug+".soe"; }   // the save window lets them edit it
    else { const n=await askFileName(as?"Save as":"Name this file",isUntitled()?sug:(D.name||"").replace(/\.soe$/i,"")); if(!n) return; D.name=n; } }
  if(!as && fileHandle && fileHandle.createWritable){
    try{ if(fileHandle.requestPermission && (await fileHandle.requestPermission({mode:"readwrite"}))!=="granted") throw Object.assign(new Error("denied"),{name:"NotAllowedError"});
      const w=await fileHandle.createWritable(); await w.write(bytes); await w.close(); afterSave(fileHandle.name); toast("Saved "+fileHandle.name); return; }
    catch(e){ if(e.name==="AbortError") return; toast("Couldn't write the file, choose where to save it.",4000); }
  }
  const r=await saveBlob(D.name||"untitled.soe",new Blob([bytes]),[{description:"SOE work instruction file",accept:{"application/xml":[".soe"]}}]);
  if(r.status!=="saved") return;
  if(r.handle) fileHandle=r.handle;
  afterSave(r.handle?r.handle.name:D.name);
  toast(r.zipped?`Saved ${r.name}. Unzip it to get the .soe file.`:r.download?`Saved ${r.name} to your Downloads folder`:"Saved "+r.name,5000);
}
function afterSave(name){ if(name && /\.soe$/i.test(name)) D.name=name; dirty=false; scheduleDraft(); if(ST.remember_header){ ST.saved_header={...D.header}; saveSettings(); } renderHeader(); }
/* PDF file name: the number from header row 2, box 2, then the title, e.g. "000123 RAIL INSTALL.pdf".
   Spanish uses the Spanish title and ends in "(Español)"; falls back to the .soe name when the header is empty. */
function pdfFileName(d,kind){
  const h=d.header||{}, clean=x=>(x||"").replace(/[\\/]+/g,"-").replace(/[:*?"<>|\u0000-\u001f]+/g,"").replace(/\s+/g," ").trim();
  const digits=((h.udc4||"").match(/\d+/g)||[]).sort((a,b)=>b.length-a.length)[0], num=digits||"";   // only the number from row 2, box 2
  const title=clean(kind==="es"?((d.header_es||{}).udc1||h.udc1):h.udc1);
  let base=[num,title].filter(Boolean).join(" ")||clean((d.name||"untitled").replace(/\.soe$/i,""));
  base=base.slice(0,150).trim();
  return base+(kind==="soe"?" Analysis.pdf":kind==="es"?" (Español).pdf":".pdf"); }
async function doPdf(kind){
  const name=pdfFileName(D,kind);
  if(kind==="es"){ const miss=D.tasks.filter(t=>!(t.caption_es||"").trim()).length; if(miss===D.tasks.length){
    if(coarsePointer()) toast("This file has no Spanish yet. Add it on a computer (Spanish tab), then make the Spanish PDF here.",6000);
    else { toast("No Spanish yet. Use the Spanish tab to translate the steps first.",5000); tab="es"; render(); }
    return; } }
  toast("Building PDF...",20000);
  try{ const blob=kind==="soe"?await buildSoe(D,name):await buildInstructions(D,name,(a,b)=>toast(`Building PDF... ${a} of ${b} steps`,20000),kind==="es"?"es":"");
    const r=await saveBlob(name,blob,[{description:"PDF",accept:{"application/pdf":[".pdf"]}}]);
    const miss=kind==="es"?D.tasks.filter(t=>!(t.caption_es||"").trim()).length:0;
    if(r.status==="saved") toast((r.download?`${r.name} saved to your Downloads folder`:`Saved ${r.name}`)+(miss?`. ${miss} step${miss>1?"s":""} had no Spanish and kept the English text.`:""),6000); else toast(r.status==="cancelled"?"Cancelled":"Not saved");
  }catch(e){ console.error(e); toast("PDF failed: "+e.message,6000); }
}

/* ===================================================================== auto-recovery (IndexedDB) */
let idbP=null, persisted=new Set(), draftTimer=null, lastDraft=0;
function idb(){ if(!idbP) idbP=new Promise((res,rej)=>{ try{ const r=indexedDB.open("visual-instructor",1); r.onupgradeneeded=()=>r.result.createObjectStore("kv"); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }catch(e){ rej(e); } }); return idbP; }
async function idbDo(mode,fn){ const db=await idb(); return new Promise((res,rej)=>{ const t=db.transaction("kv",mode), st=t.objectStore("kv"); let out; const r=fn(st); if(r&&"onsuccess" in r) r.onsuccess=()=>{ out=r.result; }; t.oncomplete=()=>res(out); t.onerror=()=>rej(t.error); t.onabort=()=>rej(t.error); }); }
const idbGet=k=>idbDo("readonly",st=>st.get(k));
function scheduleDraft(fresh=false){ if(fresh){ persisted=new Set(); writeDraft(true); return; } clearTimeout(draftTimer); draftTimer=setTimeout(()=>writeDraft(false),700); }
async function writeDraft(fresh){ clearTimeout(draftTimer); draftTimer=null;
  try{ const meta={...D}; delete meta.images; const ids=Object.keys(D.images).filter(id=>!persisted.has(id));
    let handle=fileHandle; try{ structuredClone(handle); }catch(e){ handle=null; }
    await idbDo("readwrite",st=>{ if(fresh) st.clear(); for(const id of ids) st.put(D.images[id],"img:"+id); st.put({meta,dirty,handle,savedAt:Date.now()},"draft"); });
    ids.forEach(id=>persisted.add(id)); lastDraft=Date.now(); renderHeader();
  }catch(e){ console.warn("Auto-recovery unavailable",e); } }
async function restoreDraft(){
  try{ const dr=await idbGet("draft"); if(!dr||!dr.meta||!Array.isArray(dr.meta.tasks)) return false;
    const d={...blankDoc(),...dr.meta,images:{}}; const ids=new Set(d.tasks.map(t=>t.image_id).filter(Boolean)); if(d.logo_id) ids.add(d.logo_id);
    for(const t of d.tasks) for(const id of markupImageIds(t)) ids.add(id);   // clean originals + inserted pictures behind marked-up photos
    for(const id of ids){ const b=await idbGet("img:"+id); if(b){ d.images[id]=b; persisted.add(id); } }
    clearURLs(); D=d; fileHandle=dr.handle||null; dirty=!!dr.dirty; lastDraft=dr.savedAt||0; sel=new Set([0]); render();
    const t=new Date(dr.savedAt||Date.now()).toLocaleTimeString([], {hour:"numeric",minute:"2-digit"});
    toast(dirty?`Restored your unsaved work from ${t}. Save when you're ready.`:`Reopened ${D.name}`,5000); return true;
  }catch(e){ console.warn("Restore failed",e); return false; } }
const hasWork=()=>D.tasks.some(t=>(t.caption||"").trim()||t.image_id)||!!fileHandle;
window.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="hidden"&&draftTimer) writeDraft(false); });
window.addEventListener("pagehide",()=>{ if(draftTimer) writeDraft(false); });

/* ===================================================================== text bridge (Copilot / Excel) */
function stepsText(){ const h=D.header; const lines=[];
  if(h.udc1) lines.push("Title: "+h.udc1); if(h.udc4) lines.push("Document: "+h.udc4); lines.push("");
  D.tasks.forEach((t,i)=>{ if(secName(t)) lines.push("Section: "+secName(t)); lines.push(`${i+1}. [${typeTag(t)}] ${(t.caption||"").replace(/\s*\n\s*/g," ").trim()}${linkTags(t)}${(t.code||"").trim()?" [Code: "+t.code.trim()+"]":""}`); }); return lines.join("\n"); }
// "Section: STATION 1" on its own line starts a section at the next step (also "## Section: ...", "**Section: ...**")
const SECTION_LINE=/^\s*(?:#{1,6}\s*)?(?:\*\*|__)?\s*(?:[=\-]{2,}\s*)?section\s*[:\-–]\s*(.+?)\s*(?:[=\-]{2,})?\s*(?:\*\*|__)?\s*$/i;
// A trailing [Code: ABYC E-11] tag fills the step's USCG / ABYC Code box. code is null when no tag was given.
// Callouts travel through Copilot as [Link: <wording> Step {7}]. A number in braces is the step's number in the
// text StepSheet copied (the original numbering); a bare number is the numbering of the pasted answer itself.
function linkTags(t){ return (t.callouts||[]).map(c=>{ const i=stepIndexOf(c.to); if(i<0) return ""; const k=CALLOUT_KINDS[c.kind]||CALLOUT_KINDS.see;
  return ` [Link: ${(c.note||"").trim()||k[0]} Step {${i+1}}]`; }).join(""); }
function readLink(v){ v=v.replace(/\*\*/g,"").trim(); const m=v.match(/^(.*?)\s*(?:step|paso)?\s*(\{\s*\d+\s*\}|#?\d+)\s*\.?$/i); if(!m) return null;
  const n=+m[2].replace(/[^\d]/g,""), orig=/\{/.test(m[2]), lab=m[1].replace(/\s*(?:step|paso)\s*$/i,"").trim()||"See";
  const kind=Object.keys(CALLOUT_KINDS).find(k=>CALLOUT_KINDS[k].some(x=>x.toLowerCase()===lab.toLowerCase()));
  return {n,orig,kind:kind||"see",note:kind?"":lab}; }
function takeCode(body){ const links=[]; body=String(body).replace(/\s*\[\s*links?\s*:\s*([^\]]*)\]/gi,(all,v)=>{ const l=readLink(v); if(l) links.push(l); return ""; });
  const out=takeCode0(body); out.links=links; return out; }
function takeCode0(body){ let code=null; const re=/\s*[\[(]\s*(?:codes?|ref|standards?)\s*:\s*([^\])]*)[\])]\s*$/i; let m;
  while((m=body.match(re))){ const v=m[1].replace(/\*\*/g,"").trim(); code=code==null?v:(v?v+(code?", "+code:""):code); body=body.slice(0,m.index); }
  return {body:body.trim(),code}; }
function parseSteps(text){ const steps=[], loose=[]; let title="", numbered=false, pendSec=null, hasSections=false, hasLinks=false;
  // A leading tag sets the step type: [Check], [Quality]. "+ Quality" after another type flags it quality-critical: [Check + Quality].
  const readTag=raw=>{ const parts=raw.split(/\s*(?:\+|,|&|\/|\band\b)\s*/i).map(x=>x.trim().toLowerCase().replace(/\s+/g," ")).filter(Boolean); if(!parts.length) return null;
    let type=null, quality=false; for(const x of parts){ if(/^quality(\s*critical)?$/.test(x)) quality=true; else if(/^(work content|work)$/.test(x)&&!type) type="Work Content"; else if(/^(check|verify|safety)$/.test(x)&&!type) type=x[0].toUpperCase()+x.slice(1); else return null; }
    if(!type&&quality) return {type:"Quality",quality:false};   // [Quality] on its own is the Quality step type
    return {type:type||"Work Content",quality}; };
  const takeTag=body=>{ const b=body.match(/^\[([^\]]+)\]\s*(.*)$/) || body.match(/^\(([^)]+)\)\s*(.*)$/) || body.match(/^([A-Za-z +&,]{4,24})\s*:\s*(.*)$/); const tg=b&&readTag(b[1]); return tg?{...tg,body:b[2].trim()}:{type:"Work Content",quality:false,body}; };
  for(let raw of tidy(text).split(/\r?\n/)){
    { const sl=raw.replace(/`/g,"").match(SECTION_LINE); if(sl){ pendSec=sl[1].replace(/\*\*|__/g,"").trim(); hasSections=true; continue; } }
    if(numbered && (/^\s*#{2,6}\s+\S/.test(raw) || /^\s*(#{1,6}\s*)?what\s+was\s+improved/i.test(raw))) break;
    let s=raw.trim().replace(/^#+\s*/,"").replace(/^\*\*(.*)\*\*$/,"$1"); if(!s) continue;
    const tm=s.match(/^title\s*:\s*(.+)$/i); if(tm){ title=tm[1].trim(); continue; }
    if(/^document\s*:/i.test(s)) continue;
    const m=s.match(/^(?:step\s*)?(\d+)\s*[.):\-]\s*(.*)$/i) || s.match(/^[-*]\s+(.*)$/);
    if(!m){ if(steps.length&&numbered){ const L=steps[steps.length-1], kc=takeCode(L.caption+" "+s); L.caption=kc.body; if(kc.code!=null) L.code=L.code?L.code+", "+kc.code:kc.code; if(kc.links.length){ L.links=(L.links||[]).concat(kc.links); hasLinks=true; } } else if(!/^```/.test(s)) loose.push(s); continue; }
    numbered=true;
    let {type,quality,body}=takeTag((m.length===3?m[2]:m[1]).replace(/\*\*|__/g,"").trim());
    let src=null; const sm=body.match(/^\{\s*([\d,\s–\-]+)\}\s*(.*)$/); if(sm){ src=[]; for(const part of sm[1].split(",")){ const rg=part.trim().match(/^(\d+)\s*[–-]\s*(\d+)$/); if(rg){ for(let n=+rg[1];n<=+rg[2];n++) src.push(n); } else if(/^\d+$/.test(part.trim())) src.push(+part.trim()); } body=sm[2].trim(); }
    body=body.replace(/\*\*/g,"").replace(/\s+\((?:[^()]*(?:no picture|cycle time|wastes:)[^()]*)\)\s*$/i,"").trim(); const kc=takeCode(body); if(kc.links.length) hasLinks=true; steps.push({type,quality,caption:kc.body,code:kc.code,src,section:pendSec||"",links:kc.links}); pendSec=null; }
  if(!steps.length) for(const l of loose){ const {type,quality,body}=takeTag(l.replace(/^[-*•]\s+/,"").replace(/\*\*/g,"")); const kc=takeCode(body); if(kc.links.length) hasLinks=true; if(kc.body) steps.push({type,quality,caption:kc.body,code:kc.code,links:kc.links}); }
  return {title,steps,hasSections,hasLinks}; }
function csvText(){ const q=v=>{ v=String(v??""); return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v; };
  const head=["Step","Type","Task","Spanish","Cycle Time","Code","Value",...WASTES.map(w=>WASTE_NAMES[w]),"Picture"];
  const rows=D.tasks.map((t,i)=>[i+1,typeTag(t),t.caption,t.caption_es||"",t.cycletime,t.code||"",VALUE_NAMES[valueClass(t)],...WASTES.map(w=>t.wastes[w]?"Yes":""),t.image_title]);
  return "\uFEFF"+[head,...rows].map(r=>r.map(q).join(",")).join("\r\n"); }
function reviewText(){ const h=D.header, T=D.tasks, L=[];
  L.push("Please review these visual work instructions. Point out missing safety, check or verify steps, unclear or ambiguous wording, steps in the wrong order, and steps that combine two actions. Keep my format when you suggest rewrites: one numbered step per line starting with [Work Content], [Check], [Verify], [Safety] or [Quality], part names and tools in CAPS. Keep any [Code: ...] tag at the end of a step, and suggest one only where you are sure a specific U.S. Coast Guard regulation (33 CFR) or ABYC standard directly governs the step for a pontoon boat with an outboard motor.","");
  L.push("Title: "+(h.udc1||D.name||"")); for(const k of ["udc2","udc4","udc3","udc5","udc6"]) if((h[k]||"").trim()) L.push(h[k].trim()); L.push("");
  T.forEach((t,i)=>{ if(secName(t)) L.push("Section: "+secName(t)); const w=WASTES.filter(x=>t.wastes[x]).map(x=>WASTE_NAMES[x]); const ex=[t.cycletime?"cycle time "+t.cycletime:"", w.length?"wastes: "+w.join(", "):"", (!t.image_id||!D.images[t.image_id])?"no picture":""].filter(Boolean);
    L.push(`${i+1}. [${typeTag(t)}] ${(t.caption||"").replace(/\s*\n\s*/g," ").trim()}${linkTags(t)}${(t.code||"").trim()?" [Code: "+t.code.trim()+"]":""}${ex.length?"  ("+ex.join("; ")+")":""}`); });
  return L.join("\n"); }
const COPILOT_PROMPT=`Write the work instruction steps for: <describe the job>

Format rules:
- Put the whole answer inside one code block so it can be copied exactly.
- One step per line, numbered: 1. 2. 3.
- Start each step with its type in brackets: [Work Content], [Check], [Verify], [Safety] or [Quality]. If a step of another type is also critical to quality, add it inside the brackets: [Check + Quality]
- Keep each step under 20 words. Put part names and tools in CAPS.
- Start with a [Safety] step for PPE.
- If a specific U.S. Coast Guard regulation (33 CFR) or ABYC standard directly governs a step, end that step with it in brackets: [Code: ABYC E-11] or [Code: 33 CFR 183.425]. These are pontoon boats with outboard motors, so only cite codes that apply to outboard-powered pontoon boats (not inboard, sterndrive or diesel rules). Only add a code you are sure applies; never guess or invent one. Most steps have no code.
- If a step sends the operator to another step (to diagnose a problem, a reference drawing, or where to go if a check fails), end it with a link tag using your step number: [Link: If it fails, go to Step 12] or [Link: Reference drawing: Step 30].
- If the job has stations or departments, put a line "Section: <name>" on its own line before the first step of each one. Keep numbering the steps straight through.
- First line: Title: <document title>`;
const DOCX_PROMPT=`I attached a Word document with work instructions. Turn it into numbered work instruction steps for my StepSheet app. Read the WHOLE document, including tables, bullet lists, notes, warnings and picture captions.

Rules:
- Put the steps inside ONE code block so I can copy them exactly.
- First line: Title: <the document's title>
- One step per line, numbered straight through: 1. 2. 3.
- Start each step with its type in brackets: [Work Content], [Check], [Verify], [Safety] or [Quality]. If a step of another type is also critical to quality, write it like [Check + Quality].
- Start each step with an action verb. Put part names and tools in CAPS. Keep each step short (about 20 words); split long paragraphs into separate steps, one action or one picture each.
- Keep EVERY detail exactly as written: part numbers, sizes, quantities, measurements, torque values, tools, PORT / STBD and other locations, and model or option conditions. Never guess, round or leave anything out. If something is unclear, keep the original words.
- Warnings, cautions and PPE become their own [Safety] steps. Inspections become [Check] or [Verify] steps.
- If the document has stations, departments or main headings, put a line "Section: <heading>" on its own line before the first step under it.
- If a step sends the operator to another step (to diagnose a problem, a reference drawing, or where to go if a check fails), end it with a link tag using your step number: [Link: If it fails, go to Step 12].
- If the document names a U.S. Coast Guard regulation (33 CFR) or ABYC standard for a step, end that step with it in brackets: [Code: ABYC H-24].
- Do not include the pictures. AFTER the code block, add "## Pictures" and list each step number that had a picture in the document, with a few words about what the picture shows, so I can add the photos.`;
const VWI_PROMPT=`Reformat these manufacturing work-instruction steps into clean Visual Work Instruction (VWI) steps. Improve HOW each step is written. Do NOT change the process, the order, or any technical detail.

PICTURES COME FIRST (most important):
- Each step becomes one slide with one picture, so BUNDLE actions that can be shown in a SINGLE picture into one step instead of splitting them across steps.
- Only bundle actions that share the same picture and the same location/setup. Never fold a quality check or a safety warning into another step - keep those as their own step.
- When you bundle, preserve every hardware item, size, quantity, measurement, tool, warning and check from the originals.

WRITING RULES:
- Start each step with an ACTION VERB (Position, Install, Insert, Secure, Route, Drill, Measure, Mark, Align, Apply, Connect, Tighten, Verify, Inspect, Lower, Lift, Cut).
- Put part names and tools in CAPS (RAIL, PANEL, HARNESS, CROSSMEMBER, BOLT, NUT, BRACKET, JIG); do not CAPS ordinary connecting words.
- Keep each step short and floor-friendly; let the picture carry the visual detail.

PRESERVE EXACTLY - never drop, round, approximate or invent:
- Hardware sizes, quantities and part numbers; drill / hole-saw / socket / wrench sizes; measurements (4", 3/8", 2-1/2", 35 IN-LBS, 20 AMP); torque; spacing; fuse ratings; wire and hose lengths.
- PORT / STBD, BOW / AFT, MID, FRONT / REAR, DOGHOUSE, CROSSMEMBER numbers (CROSSMEMBER -2, CROSSMEMBER 4), RAIL JOINT and other locations.
- DRAWING references ("per DRAWING"), JIG usage, special tools, and model / option conditions (POWERSHADE, CASSETTE ARCH, DIRECT FILL, QX RAILS, "CASSETTE ARCH BOATS ONLY", "NOT REQUIRED FOR DIRECT FILL BOATS").
- Warnings and DO NOT instructions - keep them; do not soften critical ones.
- If a value is a placeholder (#BOLT, ???, TBD), keep the placeholder; never guess.

SECTIONS:
- A line like "Section: STATION 1 - FLOOR" is a section heading (a station or department). Keep every Section line exactly as written, on its own line, directly before the first step of its section, in the same order.
- Never bundle steps from two different sections into one step, and never move a step into another section.

CHECKS:
- Use VERIFY for any inspection or acceptance step and tag it [Verify]. Include the corrective action if the original had one.

OUTPUT FORMAT:
- Put the whole answer in one code block so it copies exactly.
- One step per line, numbered 1. 2. 3., each starting with its type in brackets: [Work Content], [Check], [Verify], [Safety] or [Quality]. Keep each original step's type, and keep any "+ Quality" inside the brackets (for example [Check + Quality]) - a bundled step keeps "+ Quality" if any merged step had it; for a bundled step use [Verify] or [Safety] if any merged action is a check or safety item, otherwise [Work Content].
- Right after the type, put in braces the ORIGINAL step number(s) this line came from: {2} for one step, {2,3} for a bundled step. StepSheet reads this to keep each step's photo, then removes it. So a line reads: 1. [Work Content] {2,3} Position PORT RAIL on JIG and CLAMP.
- Keep any [Link: ... Step {N}] tag at the end of its step, exactly as written. The number in braces is MY original step number; do not renumber it. A bundled step keeps every link from the steps it merged. If a step clearly sends the operator to another step (to diagnose a problem, to a reference drawing, or where to go if a check fails), you may add a link in the same form using my original number: [Link: If it fails, go to Step {12}].
- Keep any [Code: ...] tag at the end of its step; a bundled step keeps every code from the steps it merged, e.g. [Code: ABYC E-11, 33 CFR 183.425]. Add a [Code: ...] to a step only if you are sure a specific U.S. Coast Guard regulation (33 CFR) or ABYC standard directly governs it for a pontoon boat with an outboard motor (not inboard, sterndrive or diesel rules); never guess or invent one.
- First line: Title: <document title>
- After the steps, add a section "## What was improved" listing only real wording and bundling changes.`;
// ---- Copilot fills in the analysis (time, value, setup/work, machine/labor, wastes) ----
const ANALYSIS_PROMPT=`You are an experienced manufacturing and lean industrial engineer. Think carefully about each step before you answer (use Think Deeper if you have it).

Below are the visual work instruction steps for one job at a pontoon boat factory (boats with outboard motors). For EVERY step, fill in its time study and lean analysis:

- time: your best estimate of the hands-on time in SECONDS for one trained operator doing this step once at a normal pace. Picture what the step physically involves: reaching and walking, picking up parts and tools, how many fasteners, holes or connections, cure or wait time, and inspection. Whole numbers only. If a step already has a time, keep it unless it is clearly wrong, and say why if you change it.
- value: VA, NVA or TQC.
  VA (Value Added) physically changes the product in a way the customer would pay for: assembling, fastening, installing, cutting or forming to final shape.
  NVA (Non-Value Added) is needed but adds no value: getting parts or tools, walking, positioning a jig, setup, cleanup, waiting, rework, PPE.
  TQC (Check & Verify) is inspecting, measuring, verifying or testing.
- activity: Setup (preparing: staging parts, setting up jigs or tools, layout and marking before the work) or Work (doing the job itself).
- by: Labor, Machine, or Machine + Labor. A powered tool run by the operator is Machine + Labor; hand tools are Labor.
- wastes: zero or more of the 7 wastes this step shows or invites: Overproduction, Overprocessing, Waiting, Transport, Inventory, Movement, Defects. Write none if none apply. Do not flag wastes just to have some; most value-added steps have none.
- why: one short sentence explaining the time and the classification, so I can check it.

Rules:
- Do not change, merge, split, reorder or renumber the steps. One line per step, same numbers as mine. Lines starting with "Section:" are headings for stations or departments; use them as context and leave them out of your answer.
- Put the whole answer in ONE code block, exactly in this format:

ANALYSIS
1 | time: 20 | value: NVA | activity: Setup | by: Labor | wastes: none | why: Put on GLOVES and SAFETY GLASSES.
2 | time: 45 | value: VA | activity: Work | by: Machine + Labor | wastes: Movement | why: Drive 6 SCREWS with a DRILL; walks to the cart for screws.

- After the code block, add "## Biggest opportunities": the 3 steps where time or waste could be cut the most, and how.`;
function anDescribe(t){ const v=valueClass(t), su=t.setup.selected&&!t.work.selected, g=su?t.setup:t.work, w=WASTES.filter(x=>t.wastes[x]).map(x=>WASTE_NAMES[x]);
  const by=g.machine&&g.labor?"Machine + Labor":g.machine?"Machine":g.labor?"Labor":"";
  return [t.cycletime?"time "+t.cycletime:"", "value "+v, "activity "+(su?"Setup":"Work"), by?"by "+by:"", w.length?"wastes: "+w.join(", "):""].filter(Boolean).join("; "); }
function analysisSourceText(ctx){ const h=D.header, L=[ANALYSIS_PROMPT,"","---"];
  if((ctx||"").trim()) L.push("About this job (use it for your estimates): "+ctx.trim(),"");
  L.push("Title: "+(h.udc1||D.name||"")); if((h.udc2||"").trim()) L.push(h.udc2.trim()); L.push("");
  D.tasks.forEach((t,i)=>{ if(secName(t)) L.push("Section: "+secName(t)); L.push(`${i+1}. [${typeTag(t)}] ${(t.caption||"").replace(/\s*\n\s*/g," ").trim()||"(no task text)"}${linkTags(t)}  (current: ${anDescribe(t)})`); });
  return L.join("\n"); }
// Read Copilot's ANALYSIS lines: "3 | time: 45 | value: VA | activity: Work | by: Labor | wastes: none | why: ..."
function parseAnalysis(text){ const out=new Map(), wk=Object.fromEntries(Object.entries(WASTE_NAMES).map(([k,v])=>[v.toLowerCase(),k]));
  Object.assign(wk,{motion:"operatormovement","operator movement":"operatormovement","over-processing":"overprocessing","over processing":"overprocessing","over-production":"overproduction",transportation:"transport",defect:"defects",wait:"waiting"});
  for(let line of tidy(text).split(/\r?\n/)){ line=line.replace(/^[\s>*`-]+/,"").replace(/\*\*/g,"");
    const m=line.match(/^(\d+)\s*[|.):]?\s*\|?\s*(.*\|.*)$/); if(!m) continue; const n=+m[1], o={};
    for(const part of m[2].split("|")){ const kv=part.match(/^\s*([a-z][a-z \/&-]*?)\s*[:=]\s*(.*?)\s*$/i); if(!kv) continue; const k=kv[1].toLowerCase(), v=kv[2];
      if(/^(time|cycle ?time|seconds|sec|secs)$/.test(k)){ const x=v.match(/\d+(?:\.\d+)?/); if(x) o.time=String(+x[0]); }
      else if(/^value/.test(k)){ const u=v.toUpperCase().replace(/[^A-Z&-]/g,""); o.value=/^TQC|CHECK|VERIF/.test(u)?"TQC":/^NVA|^NON/.test(u)?"NVA":/^VA|^VALUE/.test(u)?"VA":null; if(!o.value) delete o.value; }
      else if(/^(activity|type of work|setup\/work)$/.test(k)){ o.setup=/setup|set-up|set up/i.test(v); }
      else if(/^(by|done by|resource)$/.test(k)){ o.machine=/machine/i.test(v); o.labor=/labou?r|operator|manual|hand/i.test(v); }
      else if(/^wastes?$/.test(k)){ o.wastes=/^(none|n\/a|-|no|)$/i.test(v.trim())?[]:v.split(/[,;\/]| and /).map(x=>wk[x.trim().toLowerCase()]).filter(Boolean); }
      else if(/^(why|reason|note|notes)$/.test(k)) o.why=v; }
    if(Object.keys(o).length&&n>=1) out.set(n-1,o); }
  return out; }
let undoAn=null;
function applyAnalysis(sug,rows,keepTimes){ const T=D.tasks; undoAn=T.map(t=>JSON.stringify({c:t.cycletime,v:[t.value_added,t.non_value_added,t.tqc],s:t.setup,w:t.work,x:t.wastes})); let n=0;
  for(const i of rows){ const t=T[i], o=sug.get(i); if(!t||!o) continue; n++;
    if(o.time&&!(keepTimes&&(t.cycletime||"").trim())) t.cycletime=o.time;
    if(o.value){ t.value_added=o.value==="VA"; t.tqc=o.value==="TQC"; t.non_value_added=o.value==="NVA"; }
    if(o.setup!=null||o.machine!=null){ const su=o.setup!=null?o.setup:(t.setup.selected&&!t.work.selected), cur=(t.setup.selected&&!t.work.selected)?t.setup:t.work;
      const mach=o.machine!=null?o.machine:cur.machine, lab=o.machine!=null?o.labor:cur.labor;
      t.setup={selected:su,machine:su&&mach,labor:su&&lab}; t.work={selected:!su,machine:!su&&mach,labor:!su&&lab}; }
    if(o.wastes) t.wastes=Object.fromEntries(WASTES.map(w=>[w,o.wastes.includes(w)])); }
  changed(true); return n; }
function analysisDialog(){
  modal(`<h2>Fill in the analysis with Copilot</h2>
    <p><b>1.</b> Copy the request below into Microsoft 365 Copilot. Turn on <b>Think Deeper</b> if your Copilot has it. It estimates each step's time and sorts out value, setup or work, machine or labor, and wastes, with a short reason for each.</p>
    <label class="hint" for="anCtx">Optional: tell it about the job (crew size, line rate, tools, where parts are kept)</label>
    <input class="f" id="anCtx" style="width:100%;box-sizing:border-box;margin:4px 0 8px" placeholder="e.g. 2 operators, parts on a cart 10 ft away, cordless drills" autocomplete="off">
    <div class="acts" style="justify-content:flex-start;margin-top:0"><button class="lbtn primary" data-c>Copy request for Copilot</button></div>
    <p style="margin-top:14px"><b>2.</b> Paste Copilot's whole answer here:</p>
    <textarea id="anPaste" placeholder="ANALYSIS&#10;1 | time: 20 | value: NVA | activity: Setup | by: Labor | wastes: none | why: ..."></textarea>
    <p class="hint" id="anPrev">Nothing pasted yet.</p>
    <div class="acts"><button class="lbtn" data-x>Cancel</button><button class="lbtn primary" data-r disabled>Review…</button></div>`,
  (d,close)=>{ const ta=d.querySelector("#anPaste"), pv=d.querySelector("#anPrev"), go=d.querySelector("[data-r]");
    d.querySelector("[data-x]").onclick=close;
    d.querySelector("[data-c]").onclick=async()=>{ const t=analysisSourceText(d.querySelector("#anCtx").value); if(await copyText(t)) toast("Copied. Paste it into Copilot.");
      else { ta.value=t; ta.select(); toast(coarsePointer()?"Text selected in the box. Tap Copy, then clear the box.":"Press Ctrl+C, then clear the box"); } };
    ta.oninput=()=>{ const s=parseAnalysis(ta.value), n=[...s.keys()].filter(i=>i<D.tasks.length).length;
      pv.textContent=n?`Found analysis for ${n} of ${D.tasks.length} steps.`:ta.value.trim()?"No analysis lines found yet. Paste the code block with lines like 1 | time: 20 | value: NVA | ...":"Nothing pasted yet."; go.disabled=!n; };
    go.onclick=()=>{ const s=parseAnalysis(ta.value); close(); analysisReview(s); }; }); }
function analysisReview(sug){ const T=D.tasks, rows=[...sug.keys()].filter(i=>i<T.length).sort((a,b)=>a-b);
  const by=o=>o.machine==null?"":o.machine&&o.labor?"Machine + Labor":o.machine?"Machine":o.labor?"Labor":"–";
  const chg=(a,b)=>a!==b?` class="chg"`:"";
  const body=rows.map(i=>{ const t=T[i], o=sug.get(i), v=valueClass(t), su=t.setup.selected&&!t.work.selected, g=su?t.setup:t.work;
    const curBy=g.machine&&g.labor?"Machine + Labor":g.machine?"Machine":g.labor?"Labor":"–", cw=WASTES.filter(w=>t.wastes[w]);
    const nw=o.wastes||cw, ws=nw.map(w=>WASTE_NAMES[w]).join(", ")||"none";
    return `<tr><td><input type="checkbox" data-anrow="${i}" checked aria-label="Use Copilot's analysis for step ${i+1}"></td><td class="n">${i+1}</td>
      <td class="cap">${esc((t.caption||"").slice(0,90))}${o.why?`<div class="why">${esc(o.why)}</div>`:""}</td>
      <td${chg(t.cycletime||"",o.time||t.cycletime||"")}>${t.cycletime&&o.time&&o.time!==t.cycletime?`<span class="tn">${esc(o.time)}<small> was ${esc(t.cycletime)}</small></span><span class="tk">${esc(t.cycletime)}<small> kept (Copilot: ${esc(o.time)})</small></span>`:esc(o.time||t.cycletime||"")}</td>
      <td${chg(v,o.value||v)}>${esc(VALUE_NAMES[o.value||v])}</td><td${chg(su,o.setup??su)}>${(o.setup??su)?"Setup":"Work"}</td>
      <td${chg(curBy,by(o)||curBy)}>${esc(by(o)||curBy)}</td><td${chg(cw.join(),nw.join())}>${esc(ws)}</td></tr>`; }).join("");
  const hasTimes=rows.some(i=>(T[i].cycletime||"").trim()&&sug.get(i).time&&sug.get(i).time!==T[i].cycletime);
  modal(`<h2>Review Copilot's analysis</h2><p class="hint">Changes are highlighted. Untick a step to leave it as it is. Times are Copilot's estimates in seconds; check the important ones with a stopwatch.</p>
    <div class="anrev"><table><thead><tr><th><input type="checkbox" id="anAll" checked aria-label="All steps"></th><th>#</th><th>Step</th><th>Time</th><th>Value</th><th>Activity</th><th>Done by</th><th>Wastes</th></tr></thead><tbody>${body}</tbody></table></div>
    ${hasTimes?`<label class="chk" style="margin-top:8px"><input type="checkbox" id="anKeep" checked> Keep times I already typed (only fill empty ones)</label>`:""}
    <div class="acts"><button class="lbtn" data-x>Cancel</button><button class="lbtn primary" data-ok>Apply to ${rows.length} steps</button></div>`,
  (d,close)=>{ const boxes=[...d.querySelectorAll("[data-anrow]")], ok=d.querySelector("[data-ok]"), keep=d.querySelector("#anKeep");
    if(keep){ const k=()=>d.classList.toggle("ankeep",keep.checked); keep.onchange=k; k(); }
    const upd=()=>{ const n=boxes.filter(b=>b.checked).length; ok.textContent=`Apply to ${n} step${n===1?"":"s"}`; ok.disabled=!n; d.querySelector("#anAll").checked=n===boxes.length; };
    boxes.forEach(b=>b.onchange=upd); d.querySelector("#anAll").onchange=e=>{ boxes.forEach(b=>b.checked=e.target.checked); upd(); };
    d.querySelector("[data-x]").onclick=close;
    ok.onclick=()=>{ const n=applyAnalysis(sug,boxes.filter(b=>b.checked).map(b=>+b.dataset.anrow),!!d.querySelector("#anKeep")?.checked); close(); modalLess(`Analysis filled in for ${n} step${n===1?"":"s"}`); }; }); }
function vwiSourceText(){ const s=stepsText(); return VWI_PROMPT+"\n\n---\nMy current steps to reformat:\n\n"+s; }
async function copyText(text){ try{ await navigator.clipboard.writeText(text); return true; }catch(e){ return false; } }

/* ===================================================================== modal */
function modal(html,onMount){ const m=$("#modal"), d=$("#dlg"); d.innerHTML=html; m.hidden=false; const close=()=>{ m.hidden=true; d.innerHTML=""; }; onMount&&onMount(d,close);
  m.onclick=e=>{ if(e.target===m) close(); }; (d.querySelector("textarea,button.primary,button")||d).focus(); return close; }
function ask(msg,ok="Discard changes"){ return new Promise(res=>{ modal(`<h2>Unsaved changes</h2><p>${esc(msg)}</p><div class="acts"><button class="lbtn" data-r="0">Cancel</button><button class="lbtn danger" data-r="1">${esc(ok)}</button></div>`,
  (d,close)=>d.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{ close(); res(b.dataset.r==="1"); })); }); }
async function confirmDiscard(){ return !dirty || ask("This file has changes that aren't saved. Continue without saving?"); }

/* Drop-down menus: toolbar menus, the Copilot menu, each step's ⋯ menu and the waste picker.
   Arrow keys move, Escape closes and returns focus to the button that opened it. */
function closeMenus(refocus){ document.querySelectorAll(".menu").forEach(m=>{ const b=m._btn; m.remove(); if(b){ b.setAttribute("aria-expanded","false"); if(refocus) b.focus(); } }); }
function openMenu(btn,items,align){
  const was=btn.getAttribute("aria-expanded")==="true"; closeMenus(false); if(was) return;
  const m=document.createElement("div"); m.className="menu"; m.setAttribute("role","menu");
  m.innerHTML=items.filter(Boolean).map((it,k)=>it==="-"?'<div class="msep" role="separator"></div>':
    `<button type="button" role="${it.checked!=null?"menuitemcheckbox":"menuitem"}" ${it.checked!=null?`aria-checked="${!!it.checked}"`:""} data-k="${k}" class="${it.danger?"danger":""}" ${it.disabled?"disabled":""}>${it.checked!=null?`<span class="ck" aria-hidden="true">${it.checked?"✓":""}</span>`:""}${esc(it.label)}${it.hint?`<small>${esc(it.hint)}</small>`:""}</button>`).join("");
  const list=items.filter(Boolean); document.body.appendChild(m); m._btn=btn; btn.setAttribute("aria-expanded","true");
  const r=btn.getBoundingClientRect(), w=m.offsetWidth, h=m.offsetHeight;
  let left=align==="right"?r.right-w:r.left; left=Math.max(8,Math.min(left,innerWidth-w-8));
  let top=r.bottom+4; if(top+h>innerHeight-8) top=Math.max(8,r.top-4-h);
  m.style.left=left+"px"; m.style.top=top+"px";
  const live=()=>[...m.querySelectorAll("button:not(:disabled)")];
  m.addEventListener("click",e=>{ const b=e.target.closest("button[data-k]"); if(!b||b.disabled) return; const it=list[+b.dataset.k]; closeMenus(false); it.run(); });
  m.addEventListener("keydown",e=>{ const L=live(), i=L.indexOf(document.activeElement);
    if(e.key==="ArrowDown"){ e.preventDefault(); L[(i+1)%L.length].focus(); }
    else if(e.key==="ArrowUp"){ e.preventDefault(); L[(i-1+L.length)%L.length].focus(); }
    else if(e.key==="Home"){ e.preventDefault(); L[0].focus(); } else if(e.key==="End"){ e.preventDefault(); L[L.length-1].focus(); }
    else if(e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); closeMenus(true); } else if(e.key==="Tab") closeMenus(false); });
  (live()[0]||m).focus({preventScroll:true});
}
document.addEventListener("pointerdown",e=>{ if(!e.target.closest(".menu")&&!e.target.closest('[aria-haspopup="menu"]')) closeMenus(false); });
window.addEventListener("resize",()=>closeMenus(false));
const touch=()=>coarsePointer();
function toolbarMenu(btn){ const k=btn.dataset.menu;
  const items={
    pdf:[{label:"Instructions PDF",run:()=>act("pdf")},touch()?null:{label:"Spanish PDF",run:()=>act("pdfes")},touch()?null:{label:"Analysis PDF",hint:"times, value, wastes",run:()=>act("soe")},"-",
      touch()?null:{label:"Export steps to Excel (.csv)",run:()=>act("csv")},{label:"Back up photos (.zip)",run:()=>act("backupimg")}]
  }[k];
  openMenu(btn,items,k==="pdf"?"right":"left"); }
function wasteMenu(btn){ const i=+btn.dataset.wastemenu, t=D.tasks[i];
  openMenu(btn,WASTES.map(w=>({label:WASTE_NAMES[w],checked:!!t.wastes[w],run:()=>{ t.wastes[w]=!t.wastes[w]; changed(true); setTimeout(()=>{ const b=$(`[data-wastemenu="${i}"]`); b&&b.focus(); },0); }})),"left"); }
function copilotMenu(btn){
  openMenu(btn,COPILOT_ACTIONS.map(a=>a==="-"?a:{label:a.label,hint:a.hint,run:()=>copilotDo(a.k)}),"left"); }
// Copilot helpers, named for what the person wants to do. Every one is a copy -> Copilot -> paste back round trip.
const COPILOT_ACTIONS=[
  {k:"docx",label:"Turn a Word document into steps…",hint:"attach it in Copilot"},
  {k:"prompt",label:"Write new steps from scratch…",hint:"describe the job"},
  {k:"vwi",label:"Clean up and combine my steps…",hint:"VWI style"},
  {k:"analysis",label:"Fill in times and analysis…",hint:"time, value, wastes"},
  {k:"copy",label:"Copy my steps (to ask Copilot anything)",hint:""},
  "-",
  {k:"paste",label:"Paste Copilot's answer…",hint:"brings the steps in"}];
// The how-to shown in every "send to Copilot" window: where to go, what to do, how to come back.
function copilotSteps(extra){ return `<ol class="cpsteps">
  <li>Press <b>Copy</b> below.</li>
  <li>Open <b>Microsoft 365 Copilot</b>: the Copilot app, Copilot in <b>Teams</b>, or <b>m365.cloud.microsoft</b> in your browser.</li>
  ${extra||""}<li>Paste into the message box (<b>Ctrl+V</b>, or press and hold, then <b>Paste</b>) and send.</li>
  <li>When Copilot finishes, press <b>Copy</b> under its answer (or on the grey box with the steps).</li>
  <li>Come back here and tap <b>Paste Copilot's answer</b>.</li></ol>`; }
function copilotSend(title,intro,text,extra){ modal(`<h2>${title}</h2>${intro}${copilotSteps(extra)}
    <details class="cpshow"><summary>See what will be copied</summary><textarea readonly>${esc(text)}</textarea></details>
    <div class="acts"><button class="lbtn" data-x>Close</button><button class="lbtn" data-p>Paste Copilot's answer…</button><button class="lbtn primary" data-c>Copy</button></div>`,
  (d,c)=>{ d.querySelector("[data-x]").onclick=c; d.querySelector("[data-p]").onclick=()=>{ c(); pasteDialog(); };
    d.querySelector("[data-c]").onclick=async()=>{ if(await copyText(text)){ toast("Copied. Now paste it into Copilot.",4000); d.querySelector("[data-c]").textContent="Copied ✓"; }
      else { const det=d.querySelector("details"), ta=d.querySelector("textarea"); det.open=true; ta.focus(); ta.select(); toast(coarsePointer()?"Text selected. Tap Copy.":"Press Ctrl+C to copy",5000); } }; }); }
async function copilotDo(k){
    if(k==="docx") copilotSend("Turn a Word document into steps",`<p>Copilot reads your Word document and writes it as StepSheet steps. Use the <b>Copilot app or Teams</b>, not the Copilot button inside Word.</p>`,DOCX_PROMPT,
      `<li><b>Attach your Word document</b>: press the <b>+</b> or 📎 next to the message box and pick the file (from OneDrive or your computer).</li>`);
    if(k==="copy"){ const t=stepsText(); if(await copyText(t)) toast("Your steps are copied. Paste them into Copilot and ask it anything.",4500);
      else modal(`<h2>Copy steps</h2><p>${coarsePointer()?"Select all the text and tap Copy:":"Select all (Ctrl+A) and copy (Ctrl+C):"}</p><textarea readonly>${esc(t)}</textarea><div class="acts"><button class="lbtn primary" data-x>Done</button></div>`,(d,c)=>{ d.querySelector("textarea").select(); d.querySelector("[data-x]").onclick=c; }); }
    if(k==="prompt") modal(`<h2>Write new steps from scratch</h2><p>Tell Copilot about the job and it writes the steps for you.</p>
      <label class="hint" for="prJob">What's the job? (for example: install the stern rail on a 22 ft pontoon)</label>
      <input class="f" id="prJob" style="width:100%;box-sizing:border-box;margin:4px 0 6px" autocomplete="off">${copilotSteps()}
      <div class="acts"><button class="lbtn" data-x>Close</button><button class="lbtn" data-p>Paste Copilot's answer…</button><button class="lbtn primary" data-c>Copy</button></div>`,
      (d,c)=>{ d.querySelector("[data-x]").onclick=c; d.querySelector("[data-p]").onclick=()=>{ c(); pasteDialog(); };
        d.querySelector("[data-c]").onclick=async()=>{ const job=d.querySelector("#prJob").value.trim(), t=COPILOT_PROMPT.replace("<describe the job>",job||"<describe the job>");
          if(await copyText(t)){ toast(job?"Copied. Now paste it into Copilot.":"Copied. In Copilot, replace <describe the job> with your job.",4500); d.querySelector("[data-c]").textContent="Copied ✓"; } else modal(`<h2>Copy this</h2><textarea readonly>${esc(t)}</textarea><div class="acts"><button class="lbtn primary" data-x>Done</button></div>`,(e,cc)=>{ e.querySelector("textarea").select(); e.querySelector("[data-x]").onclick=cc; }); };
        setTimeout(()=>d.querySelector("#prJob").focus(),30); });
    if(k==="vwi") copilotSend("Clean up and combine my steps",`<p>Copilot rewrites your steps in the VWI style and <b>combines actions that can share one picture</b>. When you paste the answer back, you choose <b>Review &amp; replace</b> and okay or skip each step. Photos, sections, links and times stay with their steps.</p>`,vwiSourceText());
    if(k==="paste") pasteDialog();
    if(k==="analysis") analysisDialog();
}
async function exportCsv(){ const base=(D.name||"untitled").replace(/\.soe$/i,""); const r=await saveBlob(base+" steps.csv",new Blob([csvText()],{type:"text/csv"}),[{description:"CSV",accept:{"text/csv":[".csv"]}}]); if(r.status==="saved") toast("Saved "+r.name); }
function pasteDialog(){
  modal(`<h2>Paste Copilot's answer</h2><p>In Copilot, press <b>Copy</b> under its answer, then paste it in the box below (<b>Ctrl+V</b>, or press and hold, then <b>Paste</b>). Paste the whole answer; StepSheet finds the steps.</p>
    <details class="cpshow"><summary>What StepSheet understands</summary><p class="hint">Numbered steps. A tag in brackets at the start of a step sets its type: <code>[Work Content]</code>, <code>[Check]</code>, <code>[Verify]</code>, <code>[Safety]</code>, <code>[Quality]</code>. Add <code>+ Quality</code> to another type to mark it quality-critical, e.g. <code>[Check + Quality]</code>. A <code>[Code: ABYC E-11]</code> tag at the end of a step fills its USCG / ABYC Code box. A <code>Title:</code> line sets the header title.</p></details>
    <textarea id="pasteBox" placeholder="Title: Standard Rail Layout&#10;1. [Safety] Wear REQUIRED P.P.E&#10;2. [Work Content] Mark STBD and PORT DOGHOUSE LOCATIONS"></textarea>
    <p class="hint" id="pastePrev">Nothing pasted yet.</p>
    <div class="acts"><button class="lbtn" data-x>Cancel</button><button class="lbtn" data-a="append" title="Keep my steps and add these after them">Add after my steps</button><button class="lbtn primary" data-a="review" title="Check each new step, then swap it in for the old one">Review &amp; replace…</button></div>`,
  (d,close)=>{ const ta=d.querySelector("textarea"), pv=d.querySelector("#pastePrev");
    ta.oninput=()=>{ const r=parseSteps(ta.value); pv.textContent=r.steps.length?`${r.steps.length} steps found`+(r.title?`, title "${r.title}"`:"")+`. First: [${r.steps[0].type}] ${r.steps[0].caption.slice(0,80)}`:"No numbered steps found yet."; };
    d.querySelector("[data-x]").onclick=close;
    d.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{ const r=parseSteps(ta.value); if(!r.steps.length){ toast("No numbered steps found"); return; }
      if(b.dataset.a==="append"){ if(r.title) D.header.udc1=r.title; const start=D.tasks.length===1&&!D.tasks[0].caption&&!D.tasks[0].image_id?0:D.tasks.length; if(start===0) D.tasks=[];
        ensureUids(); const before=D.tasks.slice(), added=r.steps.map(s=>{ const t=blankTask(D.default_ppp); t.uid=newUid(); t.caption=s.caption; t.tasktype=s.type; t.quality=!!s.quality; t.code=s.code||""; t.section=s.section||""; D.tasks.push(t); return t; });
        r.steps.forEach((s,k)=>{ added[k].callouts=(s.links||[]).map(l=>({to:(l.orig?before[l.n-1]:added[l.n-1])?.uid,kind:l.kind,note:l.note})).filter(c=>c.to&&c.to!==added[k].uid); });
        close(); changed(true); toast(`Added ${r.steps.length} steps`); }
      else { close(); reviewPaste(r); } }); });
}
// Review & approve each reformatted step before it replaces the current ones. Maps new->old by the
// {n} source tags the VWI prompt emits (falls back to position), so each kept step keeps its photo.
// A reformatted step keeps the analysis of the step(s) it came from. Bundled steps: times add up, wastes and
// machine/labor combine, Work wins over Setup, and the value is the class that carried the most time (ties: VA, then Check & Verify).
function mergeAnalysis(src,t){ if(!src.length) return t; const c=x=>JSON.parse(JSON.stringify(x));
  if(src.length===1){ const o=src[0]; t.cycletime=o.cycletime; t.value_added=o.value_added; t.non_value_added=o.non_value_added; t.tqc=o.tqc; t.setup=c(o.setup); t.work=c(o.work); t.wastes=c(o.wastes); return t; }
  const has=src.filter(o=>String(o.cycletime||"").trim()!==""); if(has.length){ const sum=has.reduce((a,o)=>a+num(o.cycletime),0); t.cycletime=String(Math.round(sum*100)/100); }
  const w={VA:0,TQC:0,NVA:0}, k={VA:0,TQC:0,NVA:0}; src.forEach(o=>{ const v=valueClass(o); w[v]+=num(o.cycletime); k[v]++; });
  const v=["VA","TQC","NVA"].sort((a,b)=>(w[b]-w[a])||(k[b]-k[a]))[0]; t.value_added=v==="VA"; t.tqc=v==="TQC"; t.non_value_added=v==="NVA";
  const isSu=o=>o.setup.selected&&!o.work.selected, su=src.every(isSu), g=o=>isSu(o)?o.setup:o.work;
  const mach=src.some(o=>g(o).machine), lab=src.some(o=>g(o).labor);
  t.setup={selected:su,machine:su&&mach,labor:su&&lab}; t.work={selected:!su,machine:!su&&mach,labor:!su&&lab};
  t.wastes=Object.fromEntries(WASTES.map(x=>[x,src.some(o=>o.wastes&&o.wastes[x])])); return t; }
function mergeNote(src){ if(src.length<2) return ""; const m=mergeAnalysis(src,blankTask()), ts=src.map(o=>String(o.cycletime||"").trim()).filter(Boolean), ws=WASTES.filter(x=>m.wastes[x]).map(x=>WASTE_NAMES[x]);
  return [ts.length?`time ${ts.join(" + ")} = ${m.cycletime}`:"no times yet", VALUE_NAMES[valueClass(m)], m.setup.selected?"Setup":"Work", ws.length?"wastes: "+ws.join(", "):""].filter(Boolean).join(" · "); }
function reviewPaste(r){
  const old=D.tasks.slice();
  const srcOf=(s,i)=>{ let a=(s.src&&s.src.length)?s.src.map(n=>n-1):[i]; return a.filter(j=>j>=0&&j<old.length); };
  const rows=r.steps.map((s,i)=>{ const si=srcOf(s,i);
    const now=si.map(j=>(old[j].caption||"").replace(/\s+/g," ").trim()).filter(Boolean);
    const o0=si.length?old[si[0]]:null; const img=(o0&&o0.image_id&&D.images[o0.image_id])?o0.image_id:"";
    const label=si.length>1?`bundles steps ${si.map(j=>j+1).join(", ")}`:(si.length===1?`from step ${si[0]+1}`:"new step");
    const typeChg=(si.length===1&&old[si[0]].tasktype!==s.type)?` · ${esc(old[si[0]].tasktype)} &rarr; ${esc(s.type)}`:"";
    const codeOld=[...new Set(si.map(j=>(old[j].code||"").trim()).filter(Boolean))].join(", "), codeNew=s.code!=null?s.code:codeOld;
    const secOld=si.length?secName(old[si[0]]):"", secNew=r.hasSections?(s.section||""):secOld;
    const changed=now.join(" ")!==(s.caption||"").trim()||!!typeChg||si.length!==1||codeNew!==codeOld||secOld!==secNew;
    const pics=[]; for(const j of si){ const id=old[j].image_id; if(id&&D.images[id]&&!pics.some(q=>q.id===id)) pics.push({j,id}); }
    const lk=c=>`${c.kind}|${(c.note||"").trim()}|${c.to}`, oldL=[...new Set(si.flatMap(j=>(old[j].callouts||[]).map(lk)))].sort().join(";");
    const newLinks=r.hasLinks?(s.links||[]).map(l=>({...l,to:l.orig?old[l.n-1]?.uid:"#"+l.n})):null, linkChg=!!newLinks&&newLinks.map(lk).sort().join(";")!==oldL;
    return {s,si,now,img,label,typeChg,changed:changed||linkChg,i,codeOld,codeNew,pics,secOld,secNew,newLinks,linkChg}; });
  // where each original step lands in the new list (for showing link numbers before Apply)
  const newNo=new Map(); rows.forEach(w=>w.si.forEach(j=>{ if(!newNo.has(j)) newNo.set(j,w.i+1); }));
  const linkPreview=l=>{ const k=CALLOUT_KINDS[l.kind]||CALLOUT_KINDS.see, lab=(l.note||"").trim()||k[0]; let n=null, cap="";
    if(l.orig){ const j=l.n-1; if(old[j]){ n=newNo.get(j)||j+1; cap=(old[j].caption||""); } } else if(l.n>=1&&l.n<=rows.length){ n=l.n; cap=rows[l.n-1].s.caption||""; }
    return n?`↪ ${lab} Step ${n}`+(cap?` · ${cap.slice(0,40)}${cap.length>40?"…":""}`:""):`↪ ${lab} (step ${l.n} not found, skipped)`; };
  const html=rows.map(w=>`<div class="revrow">
      <label class="revck"><input type="checkbox" ${w.changed?"checked":""} data-c="${w.i}"> Apply</label>
      <div class="revbody">
        ${w.secNew||w.secOld?(w.secNew===w.secOld?`<div class="revsec">§ ${esc(w.secNew)}</div>`:`<div class="revsec chg">§ ${w.secOld?`<s>${esc(w.secOld)}</s> &rarr; `:""}${w.secNew?esc(w.secNew):"<i>section removed</i>"}</div>`):""}
        <div class="revmeta">${shapeSVG(w.s.type,null,16,w.s.quality||w.si.some(j=>isQ(old[j])))}<b>New ${w.i+1}</b><span class="hint">${esc(w.label)}${w.typeChg}</span></div>
        ${w.now.length?`<div class="revnow"><span class="rl">Now</span>${esc(w.now.join("   /   "))}</div>`:`<div class="revnow"><span class="rl">Now</span><i class="hint">no original — brand-new step</i></div>`}
        <div class="revnew"><span class="rl">VWI</span>${esc(w.s.caption)}</div>
        ${w.si.length>1?`<div class="revnow"><span class="rl">Analysis</span>${esc(mergeNote(w.si.map(j=>old[j])))}</div>`:""}
        ${w.newLinks?(w.newLinks.length?`<div class="revnow${w.linkChg?" lchg":""}"><span class="rl">Links</span><span class="lks">${w.newLinks.map(l=>esc(linkPreview(l))).join("<br>")}</span></div>`:w.linkChg?`<div class="revnow lchg"><span class="rl">Links</span><i>links removed</i></div>`:""):""}
        ${w.codeOld||w.codeNew?`<div class="revnow"><span class="rl">Code</span>${w.codeOld===w.codeNew?esc(w.codeNew):`${w.codeOld?`<s>${esc(w.codeOld)}</s> &rarr; `:""}<b>${esc(w.codeNew)||"<i>removed</i>"}</b>`}</div>`:""}
      </div>
      ${w.pics.length>1?`<div class="revpics" role="group" aria-label="Photos for new step ${w.i+1}">${w.pics.map((q,k)=>`<div class="revpic">
          ${imgTag(q.id,"revthumb")}<span class="hint">Step ${q.j+1}</span>
          <label><input type="radio" name="main${w.i}" value="${q.id}" data-main="${w.i}" ${k===0?"checked":""}> Main</label>
          <label class="revins"><input type="checkbox" data-ins="${w.i}" value="${q.id}" ${k===0?"disabled":"checked"}> Inset</label></div>`).join("")}</div>`
        :w.img?`${imgTag(w.img,"revthumb")}`:`<span class="revthumb nopic">no photo</span>`}
    </div>`).join("");
  modal(`<h2>Review reformatted steps</h2>
    <p class="hint">Checked rows get the new VWI wording. Uncheck any step to keep it exactly as it is now. Photos stay with their step; when steps are combined, pick the Main photo and the others are added on it as insets you can move later in Mark up.</p>
    <div class="revtools"><button class="lbtn" data-all="1">Check all</button><button class="lbtn" data-all="0">Uncheck all</button><span class="hint" id="revcount"></span></div>
    <div class="revlist">${html||"<p>No steps found.</p>"}</div>
    <div class="acts"><button class="lbtn" data-x>Cancel</button><button class="lbtn primary" data-apply>Apply</button></div>`,
  (d,close)=>{
    const upd=()=>{ const n=d.querySelectorAll("[data-c]:checked").length; const el=d.querySelector("#revcount"); if(el) el.textContent=`${n} of ${r.steps.length} will change`; };
    d.querySelectorAll("[data-all]").forEach(b=>b.onclick=()=>{ d.querySelectorAll("[data-c]").forEach(c=>c.checked=b.dataset.all==="1"); upd(); });
    d.addEventListener("change",e=>{ const m=e.target.closest("[data-main]"); if(m){ d.querySelectorAll(`[data-ins="${m.dataset.main}"]`).forEach(c=>{ const isMain=c.value===m.value; c.disabled=isMain; if(isMain) c.checked=false; else if(!c.dataset.touched) c.checked=true; }); }
      const ic=e.target.closest("[data-ins]"); if(ic) ic.dataset.touched="1"; upd(); }); upd();
    d.querySelector("[data-x]").onclick=close;
    d.querySelector("[data-apply]").onclick=async()=>{
      const go=d.querySelector("[data-apply]"); if(go.disabled) return; go.disabled=true;
      // combined steps: chosen main photo + the ticked others as insets
      const combine=new Map();
      for(const w of rows){ if(w.pics.length<2) continue; const mainId=d.querySelector(`[data-main="${w.i}"]:checked`)?.value||w.pics[0].id;
        const ins=[...d.querySelectorAll(`[data-ins="${w.i}"]:checked`)].map(c=>c.value).filter(id=>id!==mainId);
        combine.set(w.i,{mainId,ins}); }
      const built=new Map();
      for(const [i,c] of combine){ if(!d.querySelector(`[data-c="${i}"]`)?.checked) continue;
        try{ built.set(i,await combinePhotos(old.find(o=>o.image_id===c.mainId),c.ins)); }catch(e){ toast("Couldn't combine the photos for new step "+(i+1)+": "+e.message,5000); } }
      if(r.title) D.header.udc1=r.title;
      const on=new Set([...d.querySelectorAll("[data-c]:checked")].map(c=>+c.dataset.c)), seen=new Set(), next=[], rowUid=[];
      rows.forEach(w=>{ w.si.forEach(j=>seen.add(j));
        if(on.has(w.i)){ const t=blankTask(D.default_ppp); t.caption=w.s.caption; t.tasktype=w.s.type; t.quality=w.s.type!=="Quality"&&(!!w.s.quality||w.si.some(j=>isQ(old[j]))); const o=w.si.length?old[w.si[0]]:null;
          if(o){ if(o.extra) t.extra=o.extra; if(o.markup) t.markup=JSON.parse(JSON.stringify(o.markup)); t.image_id=o.image_id; t.image_title=o.image_title; t.image_path=o.image_path; t.pics_per_page=o.pics_per_page; t.font_size=o.font_size; if(!r.hasSections&&secName(o)) t.section=o.section; }
          if(r.hasSections) t.section=w.s.section||"";
          mergeAnalysis(w.si.map(j=>old[j]),t);
          if(o){ t.uid=o.uid; const cs=[]; for(const j of w.si) for(const c of old[j].callouts||[]) if(!cs.some(x=>x.to===c.to&&x.kind===c.kind)) cs.push({...c}); t.callouts=cs;
}
          const cb=built.get(w.i); if(cb){ const m=old.find(q=>q.image_id===combine.get(w.i).mainId); t.image_id=cb.image_id; t.image_title=m.image_title; t.image_path=m.image_path; if(cb.markup) t.markup=cb.markup; else delete t.markup; }
          t.code=w.codeNew; if(!t.uid) t.uid=newUid(); rowUid[w.i]=t.uid; if(r.hasLinks) t._links=w.s.links||[]; next.push(t); }
        else { w.si.forEach(j=>next.push(old[j])); rowUid[w.i]=w.si.length?old[w.si[0]].uid:null; } });
      old.forEach((o,j)=>{ if(!seen.has(j)) next.push(o); });  // never silently drop an original
      // a bundled step answers for every step it merged, so callouts pointing at the others now point at it
      // links from the pasted text: {7} = the step that was number 7, a bare 7 = new step 7 of the answer
      for(const t of next) if(t._links){ t.callouts=t._links.map(l=>({to:l.orig?old[l.n-1]?.uid:rowUid[l.n-1],kind:l.kind,note:l.note})).filter(c=>c.to&&c.to!==t.uid); delete t._links; }
      const remap=new Map(); rows.forEach(w=>{ if(on.has(w.i)&&w.si.length>1) w.si.slice(1).forEach(j=>remap.set(old[j].uid,old[w.si[0]].uid)); });
      if(remap.size) for(const q of next) for(const c of q.callouts||[]) if(remap.has(c.to)) c.to=remap.get(c.to);
      D.tasks=next.length?next:old; close(); changed(true); toast(`Applied ${on.size} of ${r.steps.length} changes`); };
  });
}

/* ===================================================================== UI */
let tab="vi", sel=new Set([0]), lastClick=0, pickImageFor=-1;
const valueClass=t=>t.value_added?"VA":(t.tqc?"TQC":"NVA");
function color(k){ return (ST.colors||{})[k]||DEFAULT_COLORS[k]||"#000"; }
function shapeSVG(kind,n,size=26,quality=false){ const m=size/2;
  const css=c=>`rgb(${c.map(v=>Math.round(v*255)).join(",")})`, f=v=>v.toFixed(1);
  const draw=(k,r)=>{ const hex=color(k), c=hexRGB(hex), sw=Math.max(1.8,r*0.24); let d;
    if(k==="Check") d=`M${f(m)} ${f(m-r*1.16)} L${f(m+r*1.12)} ${f(m+r*.68)} L${f(m-r*1.12)} ${f(m+r*.68)}Z`;
    else if(k==="Verify"){ const q=r*.98; d=`M${f(m-q)} ${f(m)} a${f(q)} ${f(q)} 0 1 0 ${f(2*q)} 0 a${f(q)} ${f(q)} 0 1 0 ${f(-2*q)} 0Z`; }
    else if(k==="Safety"){ const q=r*1.14; d=`M${f(m)} ${f(m-q)} L${f(m+q)} ${f(m)} L${f(m)} ${f(m+q)} L${f(m-q)} ${f(m)}Z`; }
    else if(k==="Quality"){ const R=r*1.1; d="M"+Array.from({length:8},(_,i)=>{ const t=Math.PI/8+i*Math.PI/4; return f(m+R*Math.cos(t))+" "+f(m+R*Math.sin(t)); }).join(" L")+"Z"; }
    else { const q=r*.88; d=`M${f(m-q)} ${f(m-q)} h${f(2*q)} v${f(2*q)} h${f(-2*q)}Z`; }
    return (isLight(c)?`<path d="${d}" fill="none" stroke="${css(darker(c))}" stroke-width="${f(sw+1.2)}" stroke-linejoin="round"/>`:"")+
      `<path d="${d}" fill="${css(mix(c,.16))}" stroke="${hex}" stroke-width="${f(sw)}" stroke-linejoin="round"/>`; };
  const combo=quality&&kind!=="Quality", R0=(m-1.8)/1.16, r=combo?R0*.6:R0;
  const L=String(n??"").length, fs=r*(kind==="Check"&&L>1?.82:L>2?.84:1.02), cy=kind==="Check"?m+r*.2:m;
  const num=n!=null?`<text x="${m}" y="${f(cy+fs*.36)}" text-anchor="middle" font-size="${f(fs)}" font-weight="700" fill="#000" font-family="Arial,Helvetica,sans-serif">${n}</text>`:"";
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" aria-hidden="true" style="flex:none">${combo?draw("Quality",(m-1.8)/1.1):""}${draw(kind,r)}${num}</svg>`; }
function changed(re=false){ dirty=true; if(re) render(); else renderHeader(); scheduleDraft(); }
function renderHeader(){
  $("#fname").innerHTML=esc(D.name||"untitled.soe")+(dirty?'<span class="dot" title="Unsaved changes" role="img" aria-label="Unsaved changes"></span>':"");
  document.title="StepSheet - "+(D.name||"untitled.soe")+(dirty?" (unsaved)":"");   // app name first: browsers name "install page as app" after the title
  const t=D.tasks, counts={}; t.forEach(x=>counts[x.tasktype]=(counts[x.tasktype]||0)+1); const nq=t.filter(isQ).length; if(nq) counts["Integral to quality"]=nq; const total=t.reduce((a,x)=>a+num(x.cycletime),0);
  $("#status").innerHTML=`<span>${t.length} step${t.length===1?"":"s"}</span>`+Object.entries(counts).map(([k,v])=>`<span>${esc(k)} ${v}</span>`).join("")+(total?`<span>Total time ${total}</span>`:"")+
    (t.length?`<span>${sel.size>1?sel.size+" steps selected":"Step "+(([...sel][0]??0)+1)+" selected"}</span>`:"")+
    (lastDraft?`<span title="If this page is reloaded or closed, it reopens with this work.">Kept in this browser ${new Date(lastDraft).toLocaleTimeString([], {hour:"numeric",minute:"2-digit"})}</span>`:"");
}
function render(){
  sweepPreviews(); ensureUids();
  if(!["vi","an","es","review","opt"].includes(tab)) tab="vi";
  if(coarsePointer()&&(tab==="an"||tab==="es")) tab="vi";
  document.querySelectorAll("#tabs button").forEach(b=>{ const on=b.dataset.tab===tab; b.classList.toggle("on",on); on?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"); });
  document.querySelectorAll(".mobbar .rowtool").forEach(b=>b.disabled=tab!=="vi");
  closeMenus(false);
  const sc=$("#main").scrollTop; $("#main").innerHTML={vi:renderVI,an:renderAn,opt:renderOpt,review:renderReview,es:renderEs}[tab](); $("#main").scrollTop=sc; renderHeader(); }
function markSel(){ document.querySelectorAll("[data-row]").forEach(r=>r.classList.toggle("sel",sel.has(+r.dataset.row))); const b=$("#stepbar"); if(b) b.outerHTML=stepBar(); renderHeader(); }
/* Step tools sit right above the cards and act on the selected step(s): one click, no menus. */
function stepBar(){ const n=D.tasks.length, ix=sorted(), k=ix.length, first=ix[0]??0, last=ix[k-1]??0;
  const what=k>1?`${k} steps`:`step ${first+1}`;
  return `<div class="stepbar" id="stepbar" role="toolbar" aria-label="Step tools">
    <button class="lbtn primary" data-act="add">＋ Add step</button>
    <span class="sbsep" aria-hidden="true"></span><span class="sbinfo">${k>1?`${k} steps selected`:`Step ${first+1}`}</span>
    <button class="lbtn" data-act="insert" aria-label="Insert a step above ${what}">Insert above</button>
    <button class="lbtn" data-act="dup" aria-label="Duplicate ${what}">Duplicate</button>
    <button class="lbtn" data-act="up" aria-label="Move ${what} up" ${first<=0?"disabled":""}>▲ Up</button>
    <button class="lbtn" data-act="down" aria-label="Move ${what} down" ${last>=n-1?"disabled":""}>▼ Down</button>
    <button class="lbtn" data-act="section" title="Start a section here: its name becomes the PDF subtitle for these steps, on a new page">§ Section</button>
    <button class="lbtn danger" data-act="del" aria-label="Delete ${what}">Delete</button>
    <span class="hint sbtip">Tip: Tab in a task box goes to the next step</span></div>`; }
const rowA=i=>`data-row="${i}" class="${sel.has(i)?"sel":""}"`;
const numCell=i=>`<td class="num" data-sel="${i}" title="Click to select. Ctrl or Shift for several."><span class="stepno">Step </span>${i+1}</td>`;
const typeDot=k=>{ const c=hexRGB(color(k)); return `rgb(${(isLight(c)?darker(c):c).map(v=>Math.round(v*255)).join(",")})`; };
function renderVI(){
  if(!D.tasks.length) return `<div class="panel"><div class="empty"><div>No steps yet.</div><div class="row"><button class="lbtn primary" data-act="add">+ Add a step</button><button class="lbtn" data-act="open">Open a .soe file</button></div></div></div>`;
  const opt=(list,v,lab=x=>x)=>list.map(x=>`<option value="${esc(x)}" ${x===v?"selected":""}>${esc(lab(x))}</option>`).join("");
  return `${stepBar()}<div class="cards">${D.tasks.map((t,i)=>{ const has=t.image_id&&D.images[t.image_id], qt=t.tasktype==="Quality";
    return `${secName(t)||t._secNew?`<div class="secbar" data-row="${i}"><span class="seclbl">§ Section · PDF subtitle</span><input class="secin" id="sec${i}" data-f="section" data-i="${i}" value="${esc(t.section||"")}" maxlength="80" placeholder="e.g. STATION 1 or ELECTRICAL" aria-label="Section name starting at step ${i+1}" autocomplete="off"><button class="secx" data-secrm="${i}" aria-label="Remove this section" title="Remove this section (the steps stay)">×</button></div>`:""}<article class="scard ${sel.has(i)?"sel":""}" data-row="${i}" aria-label="Step ${i+1}">
    <div class="snum"><button class="selbtn" data-sel="${i}" aria-label="Select step ${i+1}" title="Select. Ctrl or Shift for several.">${shapeSVG(t.tasktype,i+1,40,isQ(t))}</button><span class="handle" draggable="true" data-drag="${i}" title="Drag to reorder" aria-hidden="true">⋮⋮</span></div>
    <div class="thumb ${has?"has":""}" data-img="${i}" tabindex="0" role="button" aria-label="${has?"Change":"Add"} picture for step ${i+1}" title="Click, drop or paste a picture">${has?`${imgTag(t.image_id)}<button class="x" data-rmimg="${i}" aria-label="Remove picture from step ${i+1}">×</button><button type="button" class="mkbtn" data-mkopen="${i}" aria-label="Mark up picture for step ${i+1}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>Mark up</button>`:"＋ Add photo"}</div>
    <div class="sbody"><textarea class="cap" id="cap${i}" spellcheck="true" data-f="caption" data-i="${i}" aria-label="Task for step ${i+1}" placeholder="What to do in this step">${esc(t.caption)}</textarea>
      <div class="meta">
        <span class="pw"><span class="dot" style="background:${typeDot(t.tasktype)}"></span><select class="pill" id="tt${i}" data-f="tasktype" data-i="${i}" aria-label="Step type for step ${i+1}">${opt(TASK_TYPES,t.tasktype)}</select></span>
        <label class="tog q" title="${qt?"This step is already a Quality step.":"Also integral to quality. It prints inside a Quality octagon."}"><input type="checkbox" data-q="${i}" ${t.quality||qt?"checked":""} ${qt?"disabled":""}> Integral to quality</label>
        <select class="pill" id="pp${i}" data-f="pics_per_page" data-i="${i}" aria-label="Page layout for step ${i+1}" title="Page layout in the PDF">${opt(PAGE_TYPES,t.pics_per_page,pageLabel)}</select>
        <label class="pill-lbl"><span class="tl">Text</span> <select class="pill" id="fs${i}" data-f="font_size" data-i="${i}" aria-label="Text size for step ${i+1}">${[8,9,10,11,12,13,14].map(x=>`<option value="${x}" ${String(x)===String(t.font_size)?"selected":""}>${x} pt</option>`).join("")}</select></label>
        <label class="pill-lbl time-lbl"><span class="tl">Time</span> <input class="pill code time" id="tm${i}" data-f="cycletime" data-i="${i}" value="${esc(t.cycletime||"")}" inputmode="decimal" maxlength="12" autocomplete="off" placeholder="Time" aria-label="Time for step ${i+1}" title="Time this step takes. It's the same number as Cycle time on the Analysis tab, and it prints in the step's corner box."></label>
        ${ST.show_code_box||(t.code||"").trim()?`<label class="pill-lbl code-lbl"><span class="tl">Code</span> <input class="pill code" id="rc${i}" data-f="code" data-i="${i}" value="${esc(t.code||"")}" maxlength="40" spellcheck="false" autocomplete="off" placeholder="USCG / ABYC" aria-label="USCG or ABYC code for step ${i+1}" title="Coast Guard or ABYC reference. It prints in a thin strip along the bottom of the step in the PDF."></label>`:""}
        <button type="button" class="pill linkbtn" data-link="${i}" title="Call out another step from this one. The step number updates by itself when steps move.">↪ Link step</button>
        ${t.image_title?`<span class="imgname" title="${esc(t.image_path||t.image_title)}">${esc(t.image_title)}</span>`:""}
      </div>${calloutRow(t,i)}</div>
  </article>`; }).join("")}<button class="addcard rowtool" data-act="add">＋ Add step</button></div>`; }
function calloutRow(t,i){ const by=calledBy(t.uid), cs=t.callouts||[]; if(!cs.length&&!by.length) return "";
  return `<div class="calls">${cs.map((c,k)=>{ const txt=calloutText(c), j=stepIndexOf(c.to);
      return txt?`<span class="callout"><button type="button" class="cgo" data-goto="${j}" title="Go to step ${j+1}">↪ ${esc(txt)}</button><button type="button" class="cx" data-unlink="${i}" data-k="${k}" aria-label="Remove callout ${esc(txt)}">×</button></span>`
        :`<span class="callout broken"><span>↪ Linked step was deleted</span><button type="button" class="cx" data-unlink="${i}" data-k="${k}" aria-label="Remove broken callout">×</button></span>`; }).join("")}
    ${by.length?`<span class="calledby">↩ Called out from ${by.map(j=>`<button type="button" class="cgo" data-goto="${j}">step ${j+1}</button>`).join(", ")}</span>`:""}</div>`; }
function jumpToStep(j){ if(j<0||j>=D.tasks.length) return; sel=new Set([j]); lastClick=j; render(); const el=document.querySelector(`.scard[data-row="${j}"]`);
  if(el){ el.scrollIntoView({block:"center",behavior:"smooth"}); el.classList.add("flash"); setTimeout(()=>el.classList.remove("flash"),1400); } }
function linkDialog(i){ const t=D.tasks[i]; let pick=-1;
  const list=D.tasks.map((q,j)=>j===i?"":`<button type="button" class="lkrow" data-j="${j}"><span class="lkn">${j+1}</span><span class="lkt">${esc((q.caption||"").replace(/\s+/g," ").slice(0,110))||"<i>(no task text)</i>"}</span><span class="hint">${esc(q.tasktype)}</span></button>`).join("");
  modal(`<h2>Link step ${i+1} to another step</h2><p class="hint">The callout shows on step ${i+1} and on the PDF, and taps through to the other step. Its number updates by itself if steps move.</p>
    <div class="fr"><label for="lkKind">Wording</label><select class="s" id="lkKind">${Object.entries(CALLOUT_KINDS).map(([k,v])=>`<option value="${k}">${esc(v[0])} Step …</option>`).join("")}<option value="custom">My own wording…</option></select></div>
    <div class="fr" id="lkNoteRow" style="display:none"><label for="lkNote">Wording</label><input class="f" id="lkNote" maxlength="60" placeholder="e.g. If pressure drops, go to" autocomplete="off"></div>
    <input class="f" id="lkFind" placeholder="Find a step by number or words" autocomplete="off" style="width:100%;box-sizing:border-box;margin:6px 0">
    <div class="lklist">${list}</div>
    <p class="hint" id="lkPrev">Pick the step to call out.</p>
    <div class="acts"><button class="lbtn" data-x>Cancel</button><button class="lbtn primary" data-ok disabled>Add callout</button></div>`,
  (d,close)=>{ const kind=d.querySelector("#lkKind"), note=d.querySelector("#lkNote"), ok=d.querySelector("[data-ok]"), pv=d.querySelector("#lkPrev");
    const text=()=>{ const k=kind.value; return (k==="custom"?(note.value.trim()||"See"):CALLOUT_KINDS[k][0])+" Step "+(pick+1); };
    const upd=()=>{ d.querySelector("#lkNoteRow").style.display=kind.value==="custom"?"":"none"; ok.disabled=pick<0; pv.textContent=pick<0?"Pick the step to call out.":"Step "+(i+1)+" will show: ↪ "+text(); };
    kind.onchange=upd; note.oninput=upd;
    d.querySelectorAll(".lkrow").forEach(b=>b.onclick=()=>{ d.querySelectorAll(".lkrow.on").forEach(x=>x.classList.remove("on")); b.classList.add("on"); pick=+b.dataset.j; upd(); });
    d.querySelector("#lkFind").oninput=e=>{ const q=e.target.value.trim().toLowerCase(); d.querySelectorAll(".lkrow").forEach(b=>{ const j=+b.dataset.j; b.hidden=!!q&&!(String(j+1)===q||b.textContent.toLowerCase().includes(q)); }); };
    d.querySelector("[data-x]").onclick=close;
    ok.onclick=()=>{ if(pick<0) return; const k=kind.value; ensureUids(); t.callouts=t.callouts||[]; t.callouts.push({to:D.tasks[pick].uid,kind:k==="custom"?"see":k,note:k==="custom"?note.value.trim():""}); close(); changed(true); toast("Callout added to step "+(i+1)); };
    setTimeout(()=>d.querySelector("#lkFind").focus(),30); upd(); }); }
/* ---- Analysis: cycle time, value, activity and wastes on one screen ---- */
function anTotals(){ let tot=0,va=0,tq=0; D.tasks.forEach(t=>{ const c=num(t.cycletime); tot+=c; if(t.value_added) va+=c; else if(t.tqc) tq+=c; }); return {tot,va,tq,nva:tot-va-tq}; }
const pct=(a,b)=>b?Math.round(a/b*100)+"%":"";
function anSummary(){ const {tot,va,tq,nva}=anTotals();
  return `<div class="kpi"><small>Total time</small><b>${tot||"–"}</b></div>
    <div class="kpi"><small>${VALUE_NAMES.VA}</small><b>${va}</b><span>${pct(va,tot)}</span></div>
    <div class="kpi"><small>${VALUE_NAMES.NVA}</small><b>${nva}</b><span>${pct(nva,tot)}</span></div>
    <div class="kpi"><small>${VALUE_NAMES.TQC}</small><b>${tq}</b><span>${pct(tq,tot)}</span></div>`; }
function anChart(){ const t=D.tasks, v=t.map(x=>num(x.cycletime)), sum=v.reduce((a,b)=>a+b,0);
  if(!sum) return `<h3>Where the time goes</h3><div class="hint">Type a cycle time for each step to see where the time goes.</div>`;
  const col={VA:"var(--va)",NVA:"var(--nva)",TQC:"var(--cv)"}; let start=0;
  return `<h3>Where the time goes</h3>`+t.map((x,i)=>{ const off=start/sum*100, w=v[i]/sum*100; start+=v[i];
    return `<div class="crow"><span class="cn">${i+1}</span><div class="ctrack"><span style="flex:none;width:${off.toFixed(2)}%"></span>${v[i]?`<span class="cbar" style="width:max(2px,${w.toFixed(2)}%);background:${col[valueClass(x)]}"></span><span class="clab">${v[i]} · ${VALUE_NAMES[valueClass(x)]}</span>`:`<span class="clab">no time</span>`}</div></div>`; }).join(""); }
function wasteLine(){ const c=WASTES.map(w=>[w,D.tasks.filter(t=>t.wastes[w]).length]).filter(x=>x[1]);
  return c.length?`Wastes flagged: ${c.map(([w,n])=>`${WASTE_NAMES[w]} ${n}`).join(" · ")}`:"No wastes flagged yet. Use ＋ Add in the Wastes column."; }
function renderAn(){
  if(!D.tasks.length) return `<div class="panel"><div class="empty"><div>No steps yet.</div><div class="row"><button class="lbtn primary" data-act="add">+ Add a step</button></div></div></div>`;
  const rows=D.tasks.map((t,i)=>{ const v=valueClass(t), su=t.setup.selected&&!t.work.selected, g=su?t.setup:t.work, ws=WASTES.filter(w=>t.wastes[w]);
    return `<tr ${rowA(i)}>${numCell(i)}<td class="ro" data-label="Task">${esc(t.caption)||'<span class="hint">(no task text)</span>'}</td>
      <td data-label="Time"><input class="f t" id="ct${i}" data-f="cycletime" data-i="${i}" value="${esc(t.cycletime)}" inputmode="decimal" aria-label="Cycle time for step ${i+1}"></td>
      <td data-label="Value"><span class="seg" role="radiogroup" aria-label="Value for step ${i+1}">${["VA","NVA","TQC"].map(k=>`<label class="v${k}"><input type="radio" name="v${i}" data-value="${i}" value="${k}" ${v===k?"checked":""}><span>${VALUE_NAMES[k]}</span></label>`).join("")}</span></td>
      <td data-label="Activity"><span class="seg" role="radiogroup" aria-label="Activity for step ${i+1}"><label><input type="radio" name="sw${i}" data-sw="${i}" value="setup" ${su?"checked":""}><span>Setup</span></label><label><input type="radio" name="sw${i}" data-sw="${i}" value="work" ${!su?"checked":""}><span>Work</span></label></span></td>
      <td data-label="Done by" style="white-space:nowrap"><label class="tog"><input type="checkbox" data-ml="${i}" value="machine" ${g.machine?"checked":""}> Machine</label> <label class="tog"><input type="checkbox" data-ml="${i}" value="labor" ${g.labor?"checked":""}> Labor</label></td>
      <td data-label="Wastes"><div class="wl">${ws.map(w=>`<button class="wchip" data-unwaste="${i}" data-w="${w}" aria-label="Remove ${WASTE_NAMES[w]} from step ${i+1}" title="Remove">${WASTE_NAMES[w]} ×</button>`).join("")}<button class="wadd" data-wastemenu="${i}" aria-haspopup="menu" aria-expanded="false" aria-label="Wastes for step ${i+1}">＋ Add</button></div></td></tr>`; }).join("");
  return `<div class="an"><div class="anhead"><span class="hint">Copilot can estimate every step's time, value, setup or work, machine or labor, and wastes. You review before anything changes.</span><button class="lbtn primary" data-cp="analysis">✨ Fill in with Copilot…</button></div><div class="sum" id="anSum">${anSummary()}</div>
    <div class="panel antab"><table class="grid"><thead><tr><th></th><th>Task</th><th>Time</th><th>Value</th><th>Activity</th><th>Done by</th><th>Wastes</th></tr></thead><tbody>${rows}</tbody></table><div class="anfoot" id="anWaste">${wasteLine()}</div></div>
    <div class="panel tchart" id="anChart">${anChart()}</div></div>`; }
function esState(t){ const es=(t.caption_es||"").trim(); if(!es) return "miss"; if((t.caption_es_src||"")!==(t.caption||"").trim()) return "stale"; return lostTerms(t).length?"terms":"ok"; }
function lostTerms(t){ const es=" "+(t.caption_es||"")+" "; return termsIn(t.caption).filter(x=>!termRe(x).test(es)); }
function renderEs(){ const T=D.tasks, st=T.map(esState), n=k=>st.filter(x=>x===k).length; const he=D.header_es||{};
  return `<div class="panel" style="padding:14px 16px;display:grid;gap:12px">
   <div class="revbar"><button class="lbtn primary" data-act="escopy">Copy for Copilot translation</button><button class="lbtn" data-act="espaste">Paste Spanish from Copilot…</button><button class="lbtn" data-act="pdfes">Create Spanish PDF</button>
     <span class="hint">${n("ok")+n("terms")} of ${T.length} steps translated${n("terms")?` · <b style="color:#a15c00">${n("terms")} with boat terms translated instead of kept in English</b>`:""}${n("stale")?` · <b style="color:var(--danger)">${n("stale")} changed in English since translating</b>`:""}${n("miss")?` · ${n("miss")} missing (the PDF keeps their English)`:""}</span></div>
   <details class="card"${Object.values(he).some(v=>(v||"").trim())?"":" open"}><summary><b>Header in Spanish</b> <span class="hint">Left blank, a box keeps its English text.</span></summary>
     <div class="esgrid">${Object.entries(HEADER_LABELS).map(([k,l])=>`<div class="fr" style="margin:0"><label for="hes_${k}">${l}</label><input class="f" id="hes_${k}" data-hes="${k}" value="${esc(he[k]||"")}" placeholder="${esc(D.header[k]||"")}" spellcheck="false" lang="es-MX"></div>`).join("")}</div></details>
   <details class="card"><summary><b>Boat terms kept in English</b> <span class="hint">${keepTerms().length} terms. ${(()=>{ const f=new Set(), ks=new Set(); T.forEach(t=>termsIn(t.caption).forEach(x=>{ const k=x.replace(/S$/,"").replace(/E$/,""); if(!ks.has(k)){ ks.add(k); f.add(x); } })); return f.size?`This file uses: ${[...f].slice(0,14).join(", ")}${f.size>14?"…":""}`:"None in this file yet."; })()}</span></summary>
     <p class="hint">One term per line. Copilot is told to keep these in English (plurals count), and steps where one got translated are flagged. Saved in this browser for every file.</p>
     <textarea id="esKeep" class="cap" style="min-height:160px;font-family:var(--mono);font-size:12px" spellcheck="false">${esc(keepTerms().join("\n"))}</textarea>
     <div class="acts" style="display:flex;gap:8px;margin-top:8px"><button class="lbtn primary" data-act="eskeepsave">Save list</button><button class="lbtn" data-act="eskeepreset">Reset to built-in list</button></div></details>
   <table class="grid"><thead><tr><th></th><th style="width:40%">English</th><th>Español</th><th></th></tr></thead><tbody>
   ${T.map((t,i)=>`<tr ${rowA(i)}>${numCell(i)}<td class="ro" data-label="English">${shapeSVG(t.tasktype,null,isQ(t)?20:16,isQ(t))} ${esc(t.caption)}</td>
     <td data-label="Español"><textarea class="cap" id="es${i}" data-es="${i}" lang="es-MX" spellcheck="true" style="min-height:54px" aria-label="Spanish for step ${i+1}">${esc(t.caption_es||"")}</textarea></td>
     <td>${st[i]==="terms"?`<span class="chip warn" title="Should stay in English: ${esc(lostTerms(t).join(", "))}">Check: ${esc(lostTerms(t).slice(0,2).join(", "))}${lostTerms(t).length>2?"…":""}</span>`:({ok:'<span class="chip ok">Translated</span>',miss:'<span class="chip miss">Missing</span>',stale:'<span class="chip stale" title="The English was edited after this was translated">English changed</span>'})[st[i]]}</td></tr>`).join("")}
   </tbody></table></div>`; }
const ES_PROMPT=`Translate these work instructions into natural Mexican Spanish for production workers in a U.S. boat plant.
Rules:
- Put your whole answer inside one code block so it can be copied exactly.
- One line per item. Start each line with its tag in square brackets exactly as given, like [H1] or [12].
- Write it the way a Mexican supervisor would explain it on the floor: natural and clear, not word-for-word.
- Use Mexican shop-floor vocabulary for everyday words and tools (for example broca, rondana, tuerca, rebaba, viruta, cinta métrica) and avoid Spain-only words.
- Use short "usted" commands (Marque, Mida, Taladre, Coloque, Apriete).
- Keep measurements, sizes and document numbers exactly as written (3/8", 32", OPS-SOP-00367).
- Pontoon and boat part names stay in English, in CAPS, the way workers say them on the floor. Use normal Spanish grammar around them, for example "Coloque el CROSSMEMBER" or "los RAILS de STBD".@@TERMS@@
- Do the same for any other pontoon or boat part, option package or brand name that has no common Spanish word.
- Other words written in CAPS (like MARK, LOCATIONS, DRAWING, DRILL BIT): translate them and keep them in CAPS.
- Do not add a numbered or bulleted list, headings or notes. Reply with only the code block.`;
let esSent=[];  // order of items in the last text copied for translation, used when Copilot's answer loses its tags
function keepTerms(){ const k=Array.isArray(ST.es_keep)?ST.es_keep:BOAT_TERMS; return k.map(x=>String(x).trim()).filter(Boolean); }
const termRe=t=>new RegExp("(^|[^A-Za-z])"+t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/[\s-]+/g,"[\\s-]*")+"(?:E?S)?(?=$|[^A-Za-z])","i");
function termsIn(text){ // longest first, so FRONT RAIL wins over RAIL
  const out=[]; let rest=" "+String(text||"")+" ";
  for(const t of keepTerms().slice().sort((a,b)=>b.length-a.length)){ const re=new RegExp(termRe(t).source,"gi"); let m;
    while((m=re.exec(rest))){ const w=m[0].slice(m[1].length).replace(/\s+/g," ").trim().toUpperCase(); const key=w.replace(/S$/,"").replace(/E$/,""); if(w&&!out.some(o=>o.replace(/S$/,"").replace(/E$/,"")===key)) out.push(w); }
    rest=rest.replace(re,"$1 "); }
  return out; }
function esPrompt(items){ const found=new Set(), keys=new Set(); items.forEach(x=>termsIn(x).forEach(t=>{ const k=t.replace(/S$/,"").replace(/E$/,""); if(!keys.has(k)){ keys.add(k); found.add(t); } }));
  return ES_PROMPT.replace("@@TERMS@@", found.size?`\n  Keep these in English: ${[...found].join(", ")}.`:""); }
function esSourceText(onlyNeeded){ const L=["",""]; const he=D.header_es||{}; esSent=[];
  for(const k of Object.keys(HEADER_LABELS)){ const v=(D.header[k]||"").trim(); if(v&&(!onlyNeeded||!(he[k]||"").trim())){ L.push(`[H${k.slice(3)}] ${v}`); esSent.push(k); } }
  L.push(""); D.tasks.forEach((t,i)=>{ if(!onlyNeeded||esState(t)!=="ok"){ L.push(`[${i+1}] ${(t.caption||"").replace(/\s*\n\s*/g," ").trim()}`); esSent.push(i+1); } });
  L[0]=esPrompt(L.slice(2)); return L.join("\n"); }
function esCopyDialog(){ const need=D.tasks.some(t=>esState(t)!=="ok")&&D.tasks.some(t=>esState(t)==="ok");
  modal(`<h2>Copy for Copilot translation</h2><p>Copy this, paste it into Copilot, then bring the answer back with <b>Paste Spanish from Copilot</b>. You can edit the instructions at the top first, for example to keep part names in English.</p>
    ${need?`<label class="chk"><input type="checkbox" id="esOnly" checked> Only steps that are missing or changed</label>`:""}
    <textarea id="esText">${esc(esSourceText(need))}</textarea><div class="acts"><button class="lbtn" data-x>Close</button><button class="lbtn primary" data-c>Copy</button></div>`,
  (d,close)=>{ const ta=d.querySelector("textarea"); d.querySelector("#esOnly")?.addEventListener("change",e=>{ ta.value=esSourceText(e.target.checked); });
    d.querySelector("[data-x]").onclick=close; d.querySelector("[data-c]").onclick=async()=>{ if(await copyText(ta.value)){ toast("Copied. Paste it into Copilot (Ctrl+V)."); close(); } else { ta.select(); toast("Press Ctrl+C to copy"); } }; }); }
function parseEs(text){ const steps={}, head={}, loose=[]; let last=null, tagged=0;
  for(let raw of String(text).split(/\r?\n/)){ let s=raw.trim(); if(!s||/^```/.test(s)) continue; s=s.replace(/^#+\s*/,"").replace(/\*\*|__/g,"").replace(/^[-*\u2022]\s+/,"");
    let m=s.match(/^\[\s*H\s*([1-7])\s*\]\s*(.*)$/i)||s.match(/^H\s*([1-7])\s*[:.)\-]\s*(.*)$/i); if(m){ head["udc"+m[1]]=m[2].trim(); last={h:"udc"+m[1]}; tagged++; continue; }
    m=s.match(/^\[\s*(\d+)\s*\]\s*(.*)$/)||s.match(/^(?:paso\s*)?(\d+)\s*[.):\-]\s*(.*)$/i); if(m){ steps[+m[1]]=m[2].trim().replace(/^\[[^\]\d]{2,20}\]\s*/,""); last={n:+m[1]}; tagged++; continue; }
    if(tagged){ if(last.h) head[last.h]+=" "+s; else steps[last.n]+=" "+s; } else loose.push(s); }
  let seq="";
  if(!tagged && loose.length){ // tags were lost when copying: pair the lines with what was sent, in order
    const order = esSent.length===loose.length ? esSent : loose.length===D.tasks.length ? D.tasks.map((_,i)=>i+1) : null;
    if(order){ order.forEach((k,i)=>{ if(typeof k==="number") steps[k]=loose[i]; else head[k]=loose[i]; }); seq="matched in order"; }
    else seq=`${loose.length} lines without numbers, but ${esSent.length||D.tasks.length} items were sent, so they can't be matched`; }
  return {steps,head,seq}; }
function esPasteDialog(){
  modal(`<h2>Paste Spanish from Copilot</h2><p>Use the <b>Copy</b> button on Copilot's code block, then paste here. Lines tagged [12] go to step 12 and [H1] lines go to the header. Lines without tags are matched in order with what you last copied.</p>
    <textarea id="esPaste" lang="es-MX" placeholder="[H1] Distribución, marcado e instalación de rieles estándar&#10;[1] Use el EPP REQUERIDO&#10;[2] Marque las UBICACIONES de la CASETA..."></textarea>
    <p class="hint" id="esPrev">Nothing pasted yet.</p><div class="acts"><button class="lbtn" data-x>Cancel</button><button class="lbtn primary" data-a>Use this Spanish</button></div>`,
  (d,close)=>{ const ta=d.querySelector("textarea"), pv=d.querySelector("#esPrev");
    ta.oninput=()=>{ const r=parseEs(ta.value), nums=Object.keys(r.steps).map(Number), bad=nums.filter(n=>n<1||n>D.tasks.length), h=Object.keys(r.head).length;
      pv.textContent=(nums.length||h?`${nums.length-bad.length} steps${h?` and ${h} header line${h>1?"s":""}`:""} found${r.seq==="matched in order"?" (no numbers, matched in order)":""}.`+(bad.length?` Numbers ${bad.join(", ")} don't match a step and will be skipped.`:""):(r.seq?r.seq+".":"Nothing pasted yet.")); };
    d.querySelector("[data-x]").onclick=close;
    d.querySelector("[data-a]").onclick=()=>{ const r=parseEs(ta.value); let n=0;
      for(const [k,v] of Object.entries(r.steps)){ const t=D.tasks[+k-1]; if(t&&v.trim()){ t.caption_es=tidy(v).trim(); t.caption_es_src=(t.caption||"").trim(); n++; } }
      D.header_es=D.header_es||{}; for(const [k,v] of Object.entries(r.head)) if(v.trim()) D.header_es[k]=tidy(v).trim();
      if(!n&&!Object.keys(r.head).length){ toast("No numbered lines found"); return; }
      close(); tab="es"; changed(true); toast(`Added Spanish for ${n} step${n===1?"":"s"}`); }; }); }
function renderReview(){ const h=D.header, T=D.tasks;
  const counts=TASK_TYPES.map(k=>[k,T.filter(t=>t.tasktype===k).length]).concat([["Integral to quality",T.filter(isQ).length]]).filter(x=>x[1]);
  const total=T.reduce((a,t)=>a+num(t.cycletime),0), noPic=T.map((t,i)=>(!t.image_id||!D.images[t.image_id])?i+1:0).filter(Boolean);
  const meta=[h.udc4,h.udc3,h.udc5,h.udc6].filter(x=>(x||"").trim());
  return `<article class="review panel">
    <div class="revbar"><button class="lbtn primary" data-act="revcopy">Copy for Copilot review</button><button class="lbtn" data-act="revsave">Save as text file</button>
      <span class="hint">Copilot can't read this page when it's opened from your own drive. Copy it and paste into Copilot, or attach the text file.</span></div>
    <h2>${esc(h.udc1||D.name||"Untitled procedure")}</h2>
    ${h.udc2?`<p>${esc(h.udc2)}</p>`:""}${meta.length?`<p>${meta.map(esc).join(" | ")}</p>`:""}
    <p>Steps: ${T.length}. ${counts.map(([k,n])=>`${esc(k)}: ${n}`).join(", ")}.${total?` Total cycle time: ${total}.`:""}${noPic.length?` Steps without a picture: ${noPic.join(", ")}.`:" Every step has a picture."}</p>
    <ol>${T.map(t=>{ const w=WASTES.filter(x=>t.wastes[x]).map(x=>WASTE_NAMES[x]);
      const extra=[t.cycletime?`cycle time ${esc(t.cycletime)}`:"", t.value_added?"value added":t.tqc?"check and verify":"", w.length?`wastes: ${w.join(", ")}`:""].filter(Boolean);
      return `<li><strong>[${esc(typeTag(t))}]</strong> ${esc((t.caption||"").trim())||"<em>(no task text)</em>"}${extra.length?` <span class="hint">(${extra.join("; ")})</span>`:""}</li>`; }).join("")}</ol>
    ${h.udc7?`<p class="hint">Footer: ${esc(h.udc7)}</p>`:""}
  </article>`; }
function renderOpt(){ const d=D;
  const flags={AllowPrinting:"Printing",AllowModifyContent:"Modify Contents",AllowCopy:"Copy",AllowModifyAnnotation:"Modify Annotations",AllowFillIn:"Fill In",AllowScreenReaders:"Screen Readers",AllowAssembly:"Assembly",AllowDegradedPrinting:"Degraded Printing"};
  return `<div class="opts">
  ${coarsePointer()?`<div class="card copilot-card"><h3>Copilot</h3>
    <p class="hint">Write or clean up steps with Microsoft 365 Copilot. Copy from here, paste into Copilot, then bring its answer back.</p>
    <div class="cpgrid">
      ${COPILOT_ACTIONS.filter(a=>a!=="-").map(a=>`<button class="lbtn${a.k==="paste"?" primary":""}" data-cp="${a.k}">${esc(a.label)}</button>`).join("\n      ")}
    </div></div>`:""}
  <div class="card"><h3>Header</h3>${Object.entries(HEADER_LABELS).map(([k,l])=>`<div class="fr"><label for="h_${k}">${l}</label><input class="f" id="h_${k}" data-h="${k}" value="${esc(d.header[k])}" placeholder="${esc(HEADER_HINTS[k]||"")}" spellcheck="true"></div>`).join("")}
    <div class="fr"><label>Logo</label><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">${d.logo_id&&d.images[d.logo_id]?`${imgTag(d.logo_id,"logoprev","Logo")}`:'<span class="hint">None</span>'}<button class="lbtn" data-act="logo">Choose…</button>${d.logo_id?'<button class="lbtn danger" data-act="nologo">Remove</button>':""}</div></div>
    <label class="chk"><input type="checkbox" id="o_rem" data-st="remember_header" ${ST.remember_header?"checked":""}> Remember header for new files</label></div>
  <div class="card"><h3>System</h3>
    <div class="fr"><label for="o_ppp">Default page layout</label><div style="display:flex;gap:6px;flex-wrap:wrap"><select class="s" id="o_ppp" data-o="default_ppp">${PAGE_TYPES.map(x=>`<option value="${x}" ${x===d.default_ppp?"selected":""}>${pageLabel(x)}</option>`).join("")}</select><button class="lbtn" data-act="pppall">Apply to all steps</button></div></div>
    <div class="fr"><label for="o_q">Image resize quality</label>${coarsePointer()
      ? `<span class="hint" style="align-self:center">Full resolution — photos added on this device are kept at full size (no downscaling), since the in-app capture may be the only copy.</span>`
      : `<select class="s" id="o_q" data-st="image_quality">${Object.keys(QUALITY_PX).map(x=>`<option ${x===ST.image_quality?"selected":""}>${x}</option>`).join("")}</select>`}</div>
    <label class="chk"><input type="checkbox" id="o_b" data-o="borders" ${d.borders?"checked":""}> Color borders</label>
    <label class="chk"><input type="checkbox" id="o_s" data-o="shapes" ${d.shapes?"checked":""}> Shapes around step numbers</label>
    <label class="chk"><input type="checkbox" id="o_a" data-o="advanced" ${d.advanced?"checked":""}> Advanced analyzer</label>
    <label class="chk"><input type="checkbox" id="o_t" data-o="soe_title" ${d.soe_title?"checked":""}> Title on the Analysis PDF</label>
    <label class="chk"><input type="checkbox" id="o_d" data-st="add_date" ${ST.add_date?"checked":""}> Add current date to PDF footer</label>
    <label class="chk"><input type="checkbox" id="o_ppe" data-st="ppe_first_step" ${ST.ppe_first_step?"checked":""}> First step is Required PPE (new files)</label>
    <label class="chk"><input type="checkbox" id="o_code" data-st="show_code_box" ${ST.show_code_box?"checked":""}> Show the USCG / ABYC Code box on steps</label>
    <p class="hint">When it's off, the Code box still shows on steps that already have a code, and codes still print on the PDF.</p>
    <p class="hint">PDFs use Helvetica, like the original's default.</p></div>
  <div class="card"><h3>Security</h3>
    <p class="hint">These settings are kept in the .soe file so the old program still applies them. This web version does not password-protect its PDFs.</p>
    <label class="chk"><input type="checkbox" id="o_e" data-o="encrypt" ${d.encrypt?"checked":""}> Encrypt PDF (old program)</label>
    <div class="fr"><label for="o_pw">Password</label><input class="f" id="o_pw" type="password" data-o="password" value="${esc(d.password)}" autocomplete="new-password"></div>
    ${Object.entries(flags).map(([k,l])=>`<label class="chk"><input type="checkbox" id="sec_${k}" data-sec="${k}" ${isT(d.security[k])?"checked":""}> Allow ${l}</label>`).join("")}</div>
  <div class="card"><h3>Colors</h3>${["Check","Work Content","Verify","Safety","Quality","Border"].map(k=>`<div class="fr"><label for="c_${k.replace(/ /g,"")}">${k}</label><div style="display:flex;gap:8px;align-items:center">${k!=="Border"?shapeSVG(k,null,22):""}<input type="color" id="c_${k.replace(/ /g,"")}" data-color="${k}" value="${color(k).toLowerCase()}"></div></div>`).join("")}
    <button class="lbtn" data-act="resetcolors">Reset colors</button></div></div>
    <p class="hint" style="margin-top:12px">StepSheet build 66${"launchQueue" in window?" · can open .soe files from Windows":""}<br>
      Last start: ${!("launchQueue" in window)?"this browser can't open files from Windows":!lastLaunch?"normal (the browser didn't start it as an app)":lastLaunch.files?`from a file (${esc(lastLaunch.names)})`:"as an app, but the browser passed no file"}</p>`; }

/* ===================================================================== events */
document.addEventListener("click",e=>{
  const mb=e.target.closest("[data-menu]"); if(mb){ toolbarMenu(mb); return; }
  const wm=e.target.closest("[data-wastemenu]"); if(wm){ wasteMenu(wm); return; }
  const uw=e.target.closest("[data-unwaste]"); if(uw){ const i=+uw.dataset.unwaste; D.tasks[i].wastes[uw.dataset.w]=false; changed(true); setTimeout(()=>{ const b=$(`[data-wastemenu="${i}"]`); b&&b.focus(); },0); return; }
  const n=e.target.closest("[data-sel]");
  if(n){ const i=+n.dataset.sel; if(e.shiftKey){ sel=new Set(); for(let k=Math.min(lastClick,i);k<=Math.max(lastClick,i);k++) sel.add(k); } else if(e.ctrlKey||e.metaKey){ sel.has(i)?sel.delete(i):sel.add(i); if(!sel.size) sel.add(i); } else sel=new Set([i]); lastClick=i; markSel(); return; }
  const lk=e.target.closest("[data-link]"); if(lk){ e.stopPropagation(); linkDialog(+lk.dataset.link); return; }
  const ul=e.target.closest("[data-unlink]"); if(ul){ e.stopPropagation(); const t=D.tasks[+ul.dataset.unlink]; t.callouts.splice(+ul.dataset.k,1); changed(true); return; }
  const gt=e.target.closest("[data-goto]"); if(gt){ e.stopPropagation(); jumpToStep(+gt.dataset.goto); return; }
  const sx=e.target.closest("[data-secrm]"); if(sx){ e.stopPropagation(); const t=D.tasks[+sx.dataset.secrm]; t.section=""; delete t._secNew; changed(true); return; }
  const rm=e.target.closest("[data-rmimg]"); if(rm){ e.stopPropagation(); const t=D.tasks[+rm.dataset.rmimg]; t.image_id=t.image_title=t.image_path=""; delete t.markup; changed(true); return; }
  const mo=e.target.closest("[data-mkopen]"); if(mo){ e.stopPropagation(); markupOpen(+mo.dataset.mkopen); return; }
  const im=e.target.closest("[data-img]"); if(im){ pickImageFor=+im.dataset.img; $("#imgInput").value=""; $("#imgInput").click(); return; }
  const cp=e.target.closest("[data-cp]"); if(cp){ copilotDo(cp.dataset.cp); return; }
  const a=e.target.closest("[data-act]"); if(a){ act(a.dataset.act,a); return; }
  const tb=e.target.closest("[data-tab]"); if(tb){ tab=tb.dataset.tab; render(); }
});
document.addEventListener("keydown",e=>{
  const th=e.target.closest&&e.target.closest(".thumb"); if(th&&(e.key==="Enter"||e.key===" ")&&e.target===th){ e.preventDefault(); th.click(); }
  if((e.key==="F5"||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="r")) && hasWork()){ e.preventDefault(); toast("Reload is turned off while a file is open. Your work is also kept in this browser if the page closes.",4500); return; }
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="s"){ e.preventDefault(); doSave(e.shiftKey); }
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="o"){ e.preventDefault(); doOpen(); }
  if(e.key==="Escape"&&!$("#modal").hidden){ $("#modal").hidden=true; }
  if(e.key==="Escape"&&document.querySelector(".menu")){ closeMenus(true); }
  // Tab in a Task box moves to the next step's Task box; on the last step it adds a new empty step.
  // Shift+Tab goes back one step.
  if(e.key==="Tab"&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.target.classList&&e.target.classList.contains("cap")&&tab==="vi"&&!coarsePointer()){   // desktop only
    const i=+e.target.dataset.i, T=D.tasks; let j=e.shiftKey?i-1:i+1;
    if(j<0) return;                                   // first step: let Shift+Tab leave the grid normally
    e.preventDefault();
    if(j>=T.length){ const cur=T[i]; if(!(cur.caption||"").trim()&&!cur.image_id){ toast("Fill in this step before adding another"); return; }
      const t=blankTask(cur.pics_per_page||D.default_ppp); t.font_size=cur.font_size; T.push(t); sel=new Set([j]); lastClick=j; changed(true); }
    const c=$("#cap"+j); if(c){ c.focus(); c.setSelectionRange(c.value.length,c.value.length); c.closest(".scard").scrollIntoView({block:"nearest"}); }
  }
});
document.addEventListener("focusin",e=>{ const r=e.target.closest&&e.target.closest("[data-row]"); if(!r||e.target.closest("[data-sel]")) return; const i=+r.dataset.row; if(sel.size===1&&sel.has(i)) return; sel=new Set([i]); lastClick=i; markSel(); });
document.addEventListener("input",e=>{ const el=e.target;
  if(el.dataset.f!=null){ const t=D.tasks[+el.dataset.i]; t[el.dataset.f]=el.value; changed(el.dataset.f==="tasktype");
    if(el.dataset.f==="cycletime"&&tab==="an"){ $("#anSum").innerHTML=anSummary(); $("#anChart").innerHTML=anChart(); } }
  else if(el.dataset.h!=null){ D.header[el.dataset.h]=el.value; changed(); }
  else if(el.dataset.hes!=null){ (D.header_es||(D.header_es={}))[el.dataset.hes]=el.value; changed(); }
  else if(el.dataset.es!=null){ const t=D.tasks[+el.dataset.es]; t.caption_es=el.value; t.caption_es_src=(t.caption||"").trim(); changed(); const chip=el.closest("tr")?.querySelector(".chip"); if(chip){ chip.className="chip "+(el.value.trim()?"ok":"miss"); chip.textContent=el.value.trim()?"Translated":"Missing"; } }
  else if(el.dataset.o!=null){ D[el.dataset.o]=el.type==="checkbox"?el.checked:el.value; changed(); }
});
document.addEventListener("focusout",e=>{ const el=e.target; if(!el.classList||!el.classList.contains("secin")) return;   // an emptied section name removes the section
  const t=D.tasks[+el.dataset.i]; if(t) delete t._secNew; if(t&&!secName(t)){ t.section=""; setTimeout(render,0); } });
document.addEventListener("change",e=>{ const el=e.target;
  if(el.dataset.value!=null){ const t=D.tasks[+el.dataset.value]; t.value_added=el.value==="VA"; t.tqc=el.value==="TQC"; t.non_value_added=el.value==="NVA"; changed(true); }
  else if(el.dataset.sw!=null){ const t=D.tasks[+el.dataset.sw], toS=el.value==="setup", from=toS?t.work:t.setup, to=toS?t.setup:t.work; to.selected=true; from.selected=false; to.machine=from.machine||to.machine; to.labor=from.labor||to.labor; from.machine=from.labor=false; changed(true); }
  else if(el.dataset.ml!=null){ const t=D.tasks[+el.dataset.ml]; const g=(t.setup.selected&&!t.work.selected)?t.setup:t.work; g[el.value]=el.checked; changed(); }
  else if(el.dataset.waste!=null){ D.tasks[+el.dataset.waste].wastes[el.value]=el.checked; changed(true); }
  else if(el.dataset.q!=null){ D.tasks[+el.dataset.q].quality=el.checked; changed(true); }
  else if(el.dataset.sec!=null){ D.security[el.dataset.sec]=el.checked?"true":"false"; changed(); }
  else if(el.dataset.st!=null){ ST[el.dataset.st]=el.type==="checkbox"?el.checked:el.value; saveSettings(); }
  else if(el.dataset.color!=null){ ST.colors[el.dataset.color]=el.value.toUpperCase(); saveSettings(); render(); }
});
function askKeepMarks(n){ return new Promise(res=>{ modal(`<h2>Keep the marks?</h2><p>Step ${n}'s photo has marks or inset pictures. Put them on the new photo too?</p><div class="acts"><button class="lbtn" data-r="0">Start clean</button><button class="lbtn primary" data-r="1">Keep marks</button></div>`,
  (d,close)=>d.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>{ close(); res(b.dataset.r==="1"); })); }); }
async function setImages(i,files){ files=[...files].filter(f=>f&&f.type&&f.type.startsWith("image/")); if(!files.length){ toast("That isn't a picture."); return; }
  { const t=D.tasks[i]; if(files.length===1&&t&&t.markup&&t.markup.orig&&D.images[t.markup.orig]&&((t.markup.items||[]).length||t.markup.crop)&&await askKeepMarks(i+1)){
      try{ const id=await addImage(files[0]), rb=await markupRebase(t,id); t.image_id=rb.image_id; if(rb.markup) t.markup=rb.markup; else delete t.markup; t.image_title=files[0].name||"pasted.jpg"; t.image_path=files[0].name||"";
        changed(true); toast(`New photo on step ${i+1}, marks kept`); }catch(err){ toast("Couldn't read "+(files[0].name||"the picture")+": "+err.message,5000); }
      return; } }
  for(let k=0;k<files.length;k++){ const idx=i+k; if(k>0) D.tasks.splice(idx,0,blankTask(D.default_ppp));
    try{ const id=await addImage(files[k]); const t=D.tasks[idx]; t.image_id=id; delete t.markup; t.image_title=files[k].name||"pasted.jpg"; t.image_path=files[k].name||""; }catch(err){ toast("Couldn't read "+(files[k].name||"the picture")+": "+err.message,5000); } }
  changed(true); toast(files.length>1?`Added ${files.length} pictures as steps ${i+1}-${i+files.length}`:`Picture added to step ${i+1}`); }
$("#imgInput").addEventListener("change",e=>{ if(pickImageFor>=0) setImages(pickImageFor,e.target.files); });
$("#logoInput").addEventListener("change",async e=>{ const f=e.target.files[0]; if(!f) return; D.logo_id=await addImage(f); D.logo_path=f.name; changed(true); });
$("#soeInput").addEventListener("change",e=>{ const f=e.target.files[0]; if(f) openFromFile(f); });
// ===== Photo markup =====
// The step's photo (t.image_id) is always the finished picture with the marks drawn in, so the PDF,
// Visual Instructor and every other tool see an ordinary photo. t.markup = {orig, items} keeps it
// editable: orig is the image id of the clean photo, items are the marks in that photo's pixels.
//   {t:"circle"|"box", x,y,w,h, c}   {t:"arrow", x1,y1,x2,y2, c}   {t:"pen", pts:[[x,y],...], c}
//   {t:"img", id, x,y,w,h, c}  (an inserted picture; id is an image in D.images)
const MK_TOOLS=["circle","box","arrow","pen","text","select"];
const MK_COLORS=["#e5191c","#1f6fe0","#ffd60a"];
const MK_TH=[0.45,0.7,1,1.5,2.2];   // line thickness steps; 1 = the standard weight for the photo's size
// Text labels: the chosen color is the highlight; the words are white on red or blue, red on yellow.
const mkInk=c=>c==="#ffd60a"?"#e5191c":c==="#ffffff"?"#111111":"#ffffff";
const mkFont=sz=>`700 ${sz}px Arial, "Helvetica Neue", Helvetica, sans-serif`;
let mkMeasureCtx=null;
function mkTextBox(it){ const x=mkMeasureCtx||(mkMeasureCtx=document.createElement("canvas").getContext("2d")); x.font=mkFont(it.size);
  const lines=String(it.s||"").split("\n"), pad=it.size*0.38, lh=it.size*1.18; const w=Math.max(...lines.map(l=>x.measureText(l).width))+pad*2;
  return {x:it.x,y:it.y,w,h:lines.length*lh+pad*2-it.size*0.18,lines,pad,lh}; }
let MK=null;
const mkLW=(W,H)=>Math.max(3,Math.round(Math.max(W,H)*0.0065));
function mkDecode(id){ return createImageBitmap(new Blob([b64ToBytes(D.images[id])],{type:"image/jpeg"})); }
function mkNorm(it){ return it.w<0||it.h<0 ? {...it, x:Math.min(it.x,it.x+it.w), y:Math.min(it.y,it.y+it.h), w:Math.abs(it.w), h:Math.abs(it.h)} : it; }
function mkBox(it){ if(it.t==="text"){ const b=mkTextBox(it); return {x:b.x,y:b.y,w:b.w,h:b.h}; } if(it.t==="arrow") return {x:Math.min(it.x1,it.x2),y:Math.min(it.y1,it.y2),w:Math.abs(it.x2-it.x1),h:Math.abs(it.y2-it.y1)};
  if(it.t==="pen"){ const xs=it.pts.map(p=>p[0]), ys=it.pts.map(p=>p[1]); const x=Math.min(...xs), y=Math.min(...ys); return {x,y,w:Math.max(...xs)-x,h:Math.max(...ys)-y}; }
  const n=mkNorm(it); return {x:n.x,y:n.y,w:n.w,h:n.h}; }
// Draw the marks onto a 2D context whose units are photo pixels.
// Rotation: boxes, circles, labels and inserted pictures carry rot (radians) and turn about their centre.
// Their x/y/w/h stay the unrotated box, so hit tests and resizing work in the mark's own frame.
const mkRotatable=it=>!!it&&(it.t==="box"||it.t==="circle"||it.t==="img"||it.t==="text");
function mkCenter(it){ const b=mkBox(it); return {x:b.x+b.w/2,y:b.y+b.h/2}; }
function mkRotPt(p,c,a){ const sn=Math.sin(a), cs=Math.cos(a), dx=p.x-c.x, dy=p.y-c.y; return {x:c.x+dx*cs-dy*sn, y:c.y+dx*sn+dy*cs}; }
const mkLocal=(p,it)=>it.rot&&mkRotatable(it)?mkRotPt(p,mkCenter(it),-it.rot):p;   // photo point -> the mark's unrotated frame
const mkWorld=(p,it)=>it.rot&&mkRotatable(it)?mkRotPt(p,mkCenter(it),it.rot):p;    // and back
function mkSnapRot(a,fine){ let deg=a*180/Math.PI; deg=((deg%360)+540)%360-180;
  if(fine) deg=Math.round(deg/15)*15; else { const n=Math.round(deg/45)*45; if(Math.abs(deg-n)<=4) deg=n; }
  return Math.abs(deg)<0.01?0:deg*Math.PI/180; }
function mkDraw(x,items,base,insets){
  for(const raw of items){ const it=mkNorm(raw), lw=base*(MK_TH[raw.th??2]||1); x.save();
    if(raw.rot&&mkRotatable(raw)){ const c=mkCenter(raw); x.translate(c.x,c.y); x.rotate(raw.rot); x.translate(-c.x,-c.y); }
    x.strokeStyle=it.c; x.fillStyle=it.c; x.lineWidth=lw; x.lineCap="round"; x.lineJoin="round";
    x.shadowColor="rgba(0,0,0,.45)"; x.shadowBlur=lw*0.8;
    if(it.t==="text"){ const b=mkTextBox(it), r=it.size*0.22; x.shadowBlur=lw*0.9; x.beginPath(); x.roundRect?x.roundRect(b.x,b.y,b.w,b.h,r):x.rect(b.x,b.y,b.w,b.h); x.fill();
      x.shadowBlur=0; x.fillStyle=mkInk(it.c); x.font=mkFont(it.size); x.textBaseline="top";
      b.lines.forEach((l,j)=>x.fillText(l,b.x+b.pad,b.y+b.pad+j*b.lh)); x.restore(); continue; }
    if(it.t==="img"){ const b=insets.get(it.id); x.shadowBlur=lw*1.5; if(b){ const q=it.cr; if(q) x.drawImage(b,q.x,q.y,q.w,q.h,it.x,it.y,it.w,it.h); else x.drawImage(b,it.x,it.y,it.w,it.h); } else { x.fillStyle="#888"; x.fillRect(it.x,it.y,it.w,it.h); }
      x.shadowBlur=0; x.lineWidth=lw*0.7; x.strokeRect(it.x,it.y,it.w,it.h); }
    else if(it.t==="box") x.strokeRect(it.x,it.y,it.w,it.h);
    else if(it.t==="circle"){ x.beginPath(); x.ellipse(it.x+it.w/2,it.y+it.h/2,Math.max(1,it.w/2),Math.max(1,it.h/2),0,0,Math.PI*2); x.stroke(); }
    else if(it.t==="arrow"){ const a=Math.atan2(it.y2-it.y1,it.x2-it.x1), L=Math.hypot(it.x2-it.x1,it.y2-it.y1), hl=Math.min(lw*4.2,L*0.45);
      x.beginPath(); x.moveTo(it.x1,it.y1); x.lineTo(it.x2-Math.cos(a)*hl*0.6,it.y2-Math.sin(a)*hl*0.6); x.stroke();
      x.beginPath(); x.moveTo(it.x2,it.y2); x.lineTo(it.x2-hl*Math.cos(a-0.45),it.y2-hl*Math.sin(a-0.45)); x.lineTo(it.x2-hl*Math.cos(a+0.45),it.y2-hl*Math.sin(a+0.45)); x.closePath(); x.fill(); }
    else if(it.t==="pen"){ const P=it.pts; x.beginPath(); x.moveTo(P[0][0],P[0][1]);
      if(P.length===1) x.lineTo(P[0][0]+0.1,P[0][1]);
      for(let k=1;k<P.length-1;k++){ const mx=(P[k][0]+P[k+1][0])/2, my=(P[k][1]+P[k+1][1])/2; x.quadraticCurveTo(P[k][0],P[k][1],mx,my); }
      if(P.length>1) x.lineTo(P.at(-1)[0],P.at(-1)[1]); x.stroke(); }
    x.restore(); } }
// ---- Crop and photo replacement ----
// A crop is a frame {x,y,w,h} over the clean original (orig pixels); the original is never cut, so a
// crop can be widened again later. Marks stay in orig pixels; the editor shows and saves only the frame.
const mkFull=o=>({x:0,y:0,w:o.width,h:o.height});
function mkRegion(){ return MK.crop||{x:0,y:0,w:MK.OW,h:MK.OH}; }
// What the crop frame is over: the main photo, or (MK.ic) one inset picture shown on its own.
function mkCropSrc(){ return MK.ic?{b:MK.ic.bmp,w:MK.ic.bmp.width,h:MK.ic.bmp.height}:{b:MK.orig,w:MK.OW,h:MK.OH}; }
function mkView(){ const S=mkCropSrc(), m=Math.round(Math.max(S.w,S.h)*0.07), v=MK.tool==="crop"?{x:-m,y:-m,w:S.w+2*m,h:S.h+2*m}:mkRegion();   /* crop: room around the photo to grab the frame */ MK.cx=v.x; MK.cy=v.y; MK.W=v.w; MK.H=v.h; }
// Draw a finished photo (crop + marks) and store it; returns the new image id.
async function mkFlatten(orig,items,insets,crop){ const R=crop||mkFull(orig), c=document.createElement("canvas"); c.width=Math.max(1,Math.round(R.w)); c.height=Math.max(1,Math.round(R.h));
  const x=c.getContext("2d"); x.translate(-R.x,-R.y); x.drawImage(orig,0,0); mkDraw(x,items,mkLW(R.w,R.h),insets);
  const out=await new Promise(res=>c.toBlob(res,"image/jpeg",0.9)); const id=newId(); D.images[id]=bytesToB64(new Uint8Array(await out.arrayBuffer())); return id; }
// Move marks from region R of the old photo onto a whole new photo NW x NH, keeping their relative spots.
function mkMapItems(items,R,NW,NH){ const sx=NW/R.w, sy=NH/R.h, k=Math.max(NW,NH)/Math.max(R.w,R.h), P=(x,y)=>[(x-R.x)*sx,(y-R.y)*sy];
  return items.map(raw=>{ const it=JSON.parse(JSON.stringify(raw));
    if(it.t==="arrow"){ [it.x1,it.y1]=P(it.x1,it.y1); [it.x2,it.y2]=P(it.x2,it.y2); }
    else if(it.t==="pen") it.pts=it.pts.map(q=>P(q[0],q[1]).map(v=>Math.round(v)));
    else if(it.t==="img"||it.t==="text"){ const c=mkCenter(it), [nx,ny]=P(c.x,c.y);
      if(it.t==="img"){ it.w*=k; it.h*=k; it.x=nx-it.w/2; it.y=ny-it.h/2; } else { it.size=Math.max(8,Math.round(it.size*k)); const b=mkTextBox(it); it.x=nx-b.w/2; it.y=ny-b.h/2; } }
    else { const n=mkNorm(it), [x0,y0]=P(n.x,n.y); Object.assign(it,{x:x0,y:y0,w:n.w*sx,h:n.h*sy}); }
    return it; }); }
// Step card: a new photo for a step that has marks, keeping the marks (Review/replace and card replace).
async function markupRebase(t,newBase){ const m=t.markup, orig=await mkDecode(m.orig), nb=await mkDecode(newBase);
  const R=m.crop||mkFull(orig), items=mkMapItems(m.items||[],R,nb.width,nb.height), insets=new Map();
  for(const it of items) if(it.t==="img"&&D.images[it.id]&&!insets.has(it.id)) insets.set(it.id,await mkDecode(it.id));
  const id=items.length?await mkFlatten(nb,items,insets,null):newBase; orig.close?.(); nb.close?.(); for(const v of insets.values()) v.close?.();
  return {image_id:id,markup:items.length?{orig:newBase,items}:null}; }
// Put other steps' photos on a main step's photo as inset pictures (Review & replace, combined steps).
// Keeps the main photo's own marks; the result is editable in Mark up like any inset.
async function combinePhotos(mainTask,insetIds){
  const ids=insetIds.filter(id=>D.images[id]); if(!ids.length) return {image_id:mainTask.image_id,markup:mainTask.markup?JSON.parse(JSON.stringify(mainTask.markup)):null};
  const mu=mainTask.markup&&mainTask.markup.orig&&D.images[mainTask.markup.orig]?mainTask.markup:null;
  const origId=mu?mu.orig:mainTask.image_id, items=mu?JSON.parse(JSON.stringify(mu.items||[])):[];
  const orig=await mkDecode(origId), crop=mu&&mu.crop||null, R=crop||mkFull(orig), W=R.w, H=R.h, insets=new Map();
  for(const it of items) if(it.t==="img"&&D.images[it.id]&&!insets.has(it.id)) insets.set(it.id,await mkDecode(it.id));
  const m=Math.max(W,H)*0.03, spots=[["r","b"],["l","b"],["r","t"],["l","t"]];
  let k=0; for(const id of ids){ const b=await mkDecode(id); insets.set(id,b);
    let w=W*(ids.length>2?0.3:0.36), h=w*b.height/b.width; if(h>H*0.42){ h=H*0.42; w=h*b.width/b.height; }
    const [sx,sy]=spots[k%4], off=Math.floor(k/4)*m; k++;
    items.push({t:"img",id,x:R.x+(sx==="r"?W-w-m-off:m+off),y:R.y+(sy==="b"?H-h-m-off:m+off),w,h,c:ST.mk_color&&MK_COLORS.includes(ST.mk_color)?ST.mk_color:MK_COLORS[0],th:2}); }
  const nid=await mkFlatten(orig,items,insets,crop);
  orig.close?.(); for(const v of insets.values()) v.close?.();
  return {image_id:nid,markup:crop?{orig:origId,items,crop}:{orig:origId,items}}; }
async function markupOpen(i){ if(MK) return;
  const t=D.tasks[i]; if(!t||!t.image_id||!D.images[t.image_id]) return;
  const mu=t.markup&&t.markup.orig&&D.images[t.markup.orig]?t.markup:null;
  const origId=mu?mu.orig:t.image_id, items=mu?JSON.parse(JSON.stringify(mu.items||[])):[];
  let orig; try{ orig=await mkDecode(origId); }catch(e){ toast("Couldn't open that picture: "+e.message,5000); return; }
  const insets=new Map(); for(const it of items) if(it.t==="img"&&D.images[it.id]&&!insets.has(it.id)){ try{ insets.set(it.id,await mkDecode(it.id)); }catch(e){} }
  const crop=mu&&mu.crop?{...mu.crop}:null;
  const el=$("#mk"); MK={i,origId,orig,OW:orig.width,OH:orig.height,crop,items,start:JSON.stringify({i:items,c:crop,o:origId}),undo:[],tool:ST.mk_tool==="crop"?"circle":(ST.mk_tool||"circle"),color:ST.mk_color||"#e5191c",sel:-1,drag:null,insets,ret:document.activeElement};
  mkView(); if(!MK_COLORS.includes(MK.color)) MK.color=MK_COLORS[0]; { const R=mkRegion(); MK.lw=mkLW(R.w,R.h); } $("#mkTitle").textContent=`Mark up step ${i+1}`;
  el.hidden=false; document.body.style.overflow="hidden"; mkSetTool(MK.tool); mkSetColor(MK.color); mkFit(); mkUpdate();
  setTimeout(()=>el.querySelector(`[data-mkt="${MK.tool}"]`)?.focus(),0); }
function mkFit(){ if(!MK) return; const st=$("#mkStage"), cv=$("#mkCanvas"), r=st.getBoundingClientRect(), pad=20;
  const sc=Math.min((r.width-pad)/MK.W,(r.height-pad)/MK.H); MK.scale=sc; const dpr=window.devicePixelRatio||1;
  cv.style.width=Math.round(MK.W*sc)+"px"; cv.style.height=Math.round(MK.H*sc)+"px"; cv.width=Math.round(MK.W*sc*dpr); cv.height=Math.round(MK.H*sc*dpr); MK.dpr=dpr; mkRender(); }
function mkRender(){ if(!MK) return; const cv=$("#mkCanvas"), x=cv.getContext("2d"), k=MK.scale*MK.dpr;
  x.setTransform(1,0,0,1,0,0); x.clearRect(0,0,cv.width,cv.height); x.setTransform(k,0,0,k,-MK.cx*k,-MK.cy*k);
  if(MK.tool==="crop"&&MK.ic) x.drawImage(MK.ic.bmp,0,0); else { x.drawImage(MK.orig,0,0,MK.OW,MK.OH); mkDraw(x,MK.items,MK.lw,MK.insets); }
  if(MK.tool==="crop"&&MK.cr){ const c=MK.cr, u=1/MK.scale, S=mkCropSrc(); x.save(); x.fillStyle="rgba(0,0,0,.55)";
    x.fillRect(0,0,S.w,c.y); x.fillRect(0,c.y+c.h,S.w,S.h-c.y-c.h); x.fillRect(0,c.y,c.x,c.h); x.fillRect(c.x+c.w,c.y,S.w-c.x-c.w,c.h);
    x.strokeStyle="#fff"; x.lineWidth=2*u; x.strokeRect(c.x,c.y,c.w,c.h); x.lineWidth=1*u; x.strokeStyle="rgba(255,255,255,.55)";
    for(const f of [1/3,2/3]){ x.beginPath(); x.moveTo(c.x+c.w*f,c.y); x.lineTo(c.x+c.w*f,c.y+c.h); x.moveTo(c.x,c.y+c.h*f); x.lineTo(c.x+c.w,c.y+c.h*f); x.stroke(); }
    { const L=Math.min(26*u,c.w/3,c.h/3), o=2.5*u; x.lineWidth=5*u; x.strokeStyle="#fff"; x.lineCap="square";   // corner brackets drawn inside the frame so they never get cut off
      for(const [hx,hy,sx,sy] of [[c.x,c.y,1,1],[c.x+c.w,c.y,-1,1],[c.x,c.y+c.h,1,-1],[c.x+c.w,c.y+c.h,-1,-1]]){ x.beginPath(); x.moveTo(hx+sx*o,hy+sy*(o+L)); x.lineTo(hx+sx*o,hy+sy*o); x.lineTo(hx+sx*(o+L),hy+sy*o); x.stroke(); }
      const E=Math.min(30*u,c.w/4,c.h/4); x.beginPath();   // edge bars: drag a side
      x.moveTo(c.x+c.w/2-E,c.y+o); x.lineTo(c.x+c.w/2+E,c.y+o); x.moveTo(c.x+c.w/2-E,c.y+c.h-o); x.lineTo(c.x+c.w/2+E,c.y+c.h-o);
      x.moveTo(c.x+o,c.y+c.h/2-E); x.lineTo(c.x+o,c.y+c.h/2+E); x.moveTo(c.x+c.w-o,c.y+c.h/2-E); x.lineTo(c.x+c.w-o,c.y+c.h/2+E); x.stroke(); }
    x.restore(); return; }
  if(MK.sel>=0&&MK.items[MK.sel]){ const it=MK.items[MK.sel], b=mkBox(it), u=1/MK.scale; x.save(); x.lineWidth=1.5*u; x.setLineDash([6*u,4*u]); x.strokeStyle="#fff"; x.shadowColor="rgba(0,0,0,.8)"; x.shadowBlur=3*u;
    x.save(); if(it.rot&&mkRotatable(it)){ const c=mkCenter(it); x.translate(c.x,c.y); x.rotate(it.rot); x.translate(-c.x,-c.y); }
    x.strokeRect(b.x-6*u,b.y-6*u,b.w+12*u,b.h+12*u); x.setLineDash([]);
    if(mkRotatable(it)){ x.beginPath(); x.moveTo(b.x+b.w/2,b.y-6*u); x.lineTo(b.x+b.w/2,b.y-MK_ROTOFF*u+10*u); x.stroke(); }
    x.restore();
    for(const h of mkHandles(it)){ if(h.k==="rot"){ x.beginPath(); x.arc(h.x,h.y,11*u,0,Math.PI*2); x.fillStyle="#2f7be0"; x.fill(); x.lineWidth=2*u; x.strokeStyle="#fff"; x.stroke();
        x.beginPath(); x.arc(h.x,h.y,5*u,-2.4,1.2); x.lineWidth=1.8*u; x.stroke(); continue; } x.beginPath(); x.arc(h.x,h.y,9*u,0,Math.PI*2); x.fillStyle="#fff"; x.fill(); x.lineWidth=2*u; x.strokeStyle="#2f7be0"; x.stroke(); } x.restore(); } }
const MK_ROTOFF=38;   // screen px from the top edge to the rotate handle
function mkHandles(it){ if(it.t==="pen") return []; if(it.t==="arrow") return [{k:"a",x:it.x1,y:it.y1},{k:"b",x:it.x2,y:it.y2}];
  const b=mkBox(it), u=MK?1/MK.scale:1;
  const hs=[{k:"nw",x:b.x,y:b.y},{k:"ne",x:b.x+b.w,y:b.y},{k:"sw",x:b.x,y:b.y+b.h},{k:"se",x:b.x+b.w,y:b.y+b.h},{k:"rot",x:b.x+b.w/2,y:b.y-MK_ROTOFF*u}];
  return hs.map(h=>({k:h.k,...mkWorld(h,it)})); }
function mkPt(e){ const r=$("#mkCanvas").getBoundingClientRect(); return {x:(e.clientX-r.left)/MK.scale+MK.cx, y:(e.clientY-r.top)/MK.scale+MK.cy}; }
function mkSegDist(p,a,b){ const dx=b[0]-a[0], dy=b[1]-a[1], L=dx*dx+dy*dy; let u=L?((p.x-a[0])*dx+(p.y-a[1])*dy)/L:0; u=Math.max(0,Math.min(1,u)); return Math.hypot(p.x-a[0]-u*dx,p.y-a[1]-u*dy); }
// Which mark is under the point. "inside" also counts the inside of boxes, circles and pictures.
function mkHit(p,inside){ const tol=Math.max(MK.lw*1.5,14/MK.scale);
  const p0=p;
  for(let k=MK.items.length-1;k>=0;k--){ const it=mkNorm(MK.items[k]); p=mkLocal(p0,MK.items[k]);
    if(it.t==="arrow"){ if(mkSegDist(p,[it.x1,it.y1],[it.x2,it.y2])<=tol) return k; continue; }
    if(it.t==="text"){ const b=mkBox(it); if(p.x>=b.x-tol&&p.x<=b.x+b.w+tol&&p.y>=b.y-tol&&p.y<=b.y+b.h+tol) return k; continue; }
    if(it.t==="pen"){ const P=it.pts; for(let j=0;j<P.length;j++) if(mkSegDist(p,P[j],P[Math.min(j+1,P.length-1)])<=tol) return k; continue; }
    const inBox=p.x>=it.x-tol&&p.x<=it.x+it.w+tol&&p.y>=it.y-tol&&p.y<=it.y+it.h+tol; if(!inBox) continue;
    if(inside||it.t==="img") { if(it.t!=="img"||inside||p.x<it.x+tol||p.x>it.x+it.w-tol||p.y<it.y+tol||p.y>it.y+it.h-tol) return k; continue; }
    if(it.t==="box"){ if(p.x<=it.x+tol||p.x>=it.x+it.w-tol||p.y<=it.y+tol||p.y>=it.y+it.h-tol) return k; continue; }
    if(it.t==="circle"){ const rx=it.w/2, ry=it.h/2, cx=it.x+rx, cy=it.y+ry; const d=Math.hypot((p.x-cx)/Math.max(rx,1),(p.y-cy)/Math.max(ry,1)); if(Math.abs(d-1)*Math.min(rx,ry)<=tol) return k; } }
  return -1; }
// Resize from a handle; p/dx/dy are in the mark's own (unrotated) frame.
function mkResize(o,it,h,p,dx,dy){
  if(o.t==="text"){ const b0=mkTextBox(o); const ax=h.includes("w")?b0.x+b0.w:b0.x, ay=h.includes("n")?b0.y+b0.h:b0.y;
    const nw=Math.max(10,(h.includes("w")?-1:1)*(p.x-ax)); const k=nw/b0.w; it.size=Math.max(8,Math.round(o.size*k)); const b1=mkTextBox(it);
    it.x=h.includes("w")?ax-b1.w:ax; it.y=h.includes("n")?ay-b1.h:ay; return; }
  if(o.t==="arrow"){ if(h==="a"){ it.x1=o.x1+dx; it.y1=o.y1+dy; } else { it.x2=o.x2+dx; it.y2=o.y2+dy; } return; }
  const n=mkNorm(o); let x0=n.x, y0=n.y, x1=n.x+n.w, y1=n.y+n.h;
  if(h.includes("w")) x0+=dx; else x1+=dx; if(h.includes("n")) y0+=dy; else y1+=dy;
  if(o.t==="img"){ const ar=n.w/n.h; const w=Math.max(20,Math.abs(x1-x0)), hh=w/ar; if(h.includes("n")) y0=y1-hh; else y1=y0+hh; if(h.includes("w")) x0=x1-w; else x1=x0+w; }
  Object.assign(it,{x:Math.min(x0,x1),y:Math.min(y0,y1),w:Math.abs(x1-x0),h:Math.abs(y1-y0)}); }
function mkPush(){ MK.undo.push(JSON.stringify(MK.items)); if(MK.undo.length>100) MK.undo.shift(); }
function mkRestore(snap){ const v=JSON.parse(snap); if(Array.isArray(v)) MK.items=v; else { MK.items=v.i; MK.crop=v.c; const R=mkRegion(); MK.lw=mkLW(R.w,R.h); mkView(); mkFit(); } }
function mkApplyCrop(){ const c=MK.cr; MK.cr=null; if(!c) return; const S=mkCropSrc(), full=c.x<=1&&c.y<=1&&c.w>=S.w-1&&c.h>=S.h-1;
  if(MK.ic){ const it=MK.items[MK.ic.idx]; MK.ic=null; if(!it) return;
    const nc=full?null:{x:Math.round(c.x),y:Math.round(c.y),w:Math.round(c.w),h:Math.round(c.h)}; if(JSON.stringify(nc||null)===JSON.stringify(it.cr||null)) return;
    // keep the picture's on-photo scale and its centre; the frame grows or shrinks with the crop
    const oc=it.cr||{x:0,y:0,w:S.w,h:S.h}, k=it.w/oc.w, ctr=mkCenter(it), q=nc||{x:0,y:0,w:S.w,h:S.h};
    mkPush(); it.w=q.w*k; it.h=q.h*k; it.x=ctr.x-it.w/2; it.y=ctr.y-it.h/2; if(nc) it.cr=nc; else delete it.cr; return; }
  const nc=full?null:{x:Math.round(c.x),y:Math.round(c.y),w:Math.round(c.w),h:Math.round(c.h)};
  if(JSON.stringify(nc)!==JSON.stringify(MK.crop)){ MK.undo.push(JSON.stringify({i:MK.items,c:MK.crop})); MK.crop=nc; const R=mkRegion(); MK.lw=mkLW(R.w,R.h); } }
// Turn the photo a quarter turn clockwise. Always re-made from the photo as it was when Mark up opened, so
// turning several times never loses quality; marks, insets and the crop turn with it (insets and labels stay upright).
async function mkTurn(){ if(!MK.src){ MK.src=MK.orig; MK.srcId=MK.origId; MK.turns=0; }
  const W=MK.OW, H=MK.OH, P=(x,y)=>[H-y,x];   // (x,y) on the old photo -> on the turned photo
  MK.items=MK.items.map(raw=>{ const it=JSON.parse(JSON.stringify(raw));
    if(it.t==="arrow"){ [it.x1,it.y1]=P(it.x1,it.y1); [it.x2,it.y2]=P(it.x2,it.y2); }
    else if(it.t==="pen") it.pts=it.pts.map(q=>P(q[0],q[1]).map(v=>Math.round(v)));
    else if(it.t==="img"||it.t==="text"){ const c=mkCenter(it), [nx,ny]=P(c.x,c.y), b=it.t==="img"?it:mkTextBox(it); it.x=nx-b.w/2; it.y=ny-b.h/2; }
    else { const n=mkNorm(it), c={x:n.x+n.w/2,y:n.y+n.h/2}, [nx,ny]=P(c.x,c.y); Object.assign(it,{x:nx-n.h/2,y:ny-n.w/2,w:n.h,h:n.w}); }
    return it; });
  if(MK.crop){ const c=MK.crop; MK.crop={x:H-c.y-c.h,y:c.x,w:c.h,h:c.w}; }
  MK.turns=(MK.turns+1)%4; const sw=MK.src.width, sh=MK.src.height, q=MK.turns%2;
  if(MK.turns===0){ if(MK.orig!==MK.src) MK.orig.close?.(); MK.orig=MK.src; MK.origId=MK.srcId; }
  else { const c=document.createElement("canvas"); c.width=q?sh:sw; c.height=q?sw:sh; const x=c.getContext("2d");
    x.translate(c.width/2,c.height/2); x.rotate(MK.turns*Math.PI/2); x.drawImage(MK.src,-sw/2,-sh/2);
    const out=await new Promise(res=>c.toBlob(res,"image/jpeg",0.95)), id=newId(); D.images[id]=bytesToB64(new Uint8Array(await out.arrayBuffer()));
    const nb=await mkDecode(id); if(MK.orig!==MK.src) MK.orig.close?.(); MK.orig=nb; MK.origId=id; }
  MK.OW=MK.orig.width; MK.OH=MK.orig.height; MK.undo=[]; MK.sel=-1; const R=mkRegion(); MK.lw=mkLW(R.w,R.h); mkView(); mkFit(); mkUpdate(); }
async function mkReplaceBase(file){ if(!file||!file.type||!file.type.startsWith("image/")){ toast("That isn't a picture."); return; }
  try{ const id=await addImage(file), nb=await mkDecode(id); const R=mkRegion();
    MK.items=mkMapItems(MK.items,R,nb.width,nb.height); if(MK.src&&MK.src!==MK.orig) MK.src.close?.(); MK.src=null; MK.orig.close?.(); MK.orig=nb; MK.origId=id; MK.OW=nb.width; MK.OH=nb.height; MK.crop=null; MK.undo=[]; MK.sel=-1;
    MK.lw=mkLW(MK.OW,MK.OH); mkView(); mkFit(); mkUpdate(); toast("Photo replaced. Your marks and pictures moved onto it.",3500); }
  catch(e){ toast("Couldn't use that picture: "+e.message,5000); } }
function mkUpdate(){ const el=$("#mk"); el.querySelector(".mk-rot").hidden=!mkRotatable(MK.items[MK.sel]); el.querySelector(".mk-cropbar").hidden=MK.tool!=="crop"; el.querySelector('[data-mk="cropreset"]').textContent=MK.ic?"Whole picture":"Full photo"; { const it=MK.items[MK.sel], shape=it&&it.t!=="text", on=shape||(!it&&["circle","box","arrow","pen"].includes(MK.tool)), g=el.querySelector(".mk-thick"); g.hidden=!on;
    const v=shape?(it.th??2):(ST.mk_th??2); g.querySelector('[data-mk="thinner"]').disabled=v<=0; g.querySelector('[data-mk="thicker"]').disabled=v>=MK_TH.length-1; }
  { const it=MK.items[MK.sel], on=(it&&it.t==="text")||MK.tool==="text", g=el.querySelector(".mk-tsize"); g.hidden=!on;
    const L=Math.max(MK.W,MK.H), i=it&&it.t==="text"?MK_TS.findIndex(k=>Math.abs(k*L-it.size)<=1):(ST.mk_ts??2);
    g.querySelector('[data-mk="tsmaller"]').disabled=it&&it.t==="text"?it.size<=Math.max(12,Math.round(MK_TS[0]*L)):i<=0;
    g.querySelector('[data-mk="tbigger"]').disabled=it&&it.t==="text"?it.size>=Math.round(MK_TS.at(-1)*L):i>=MK_TS.length-1; } el.querySelector('[data-mk="undo"]').disabled=!MK.undo.length; el.querySelector('[data-mk="del"]').disabled=MK.sel<0; el.querySelector('[data-mk="clear"]').disabled=!MK.items.length; mkRender(); }
function mkSetTool(tl){ const was=MK.tool;
  if(was==="crop"&&tl!=="crop"){ const ii=MK.ic?MK.ic.idx:null; if(MK.cr) mkApplyCrop(); MK.ic=null; if(ii!=null) MK.sel=ii; }
  if(tl==="crop"&&was!=="crop"){ MK.prevTool=was; const it=MK.items[MK.sel], bmp=it&&it.t==="img"&&MK.insets.get(it.id);
    if(bmp){ MK.ic={idx:MK.sel,bmp}; MK.cr=it.cr?{...it.cr}:{x:0,y:0,w:bmp.width,h:bmp.height}; } else MK.cr={...mkRegion()}; MK.sel=-1; }
  MK.tool=tl; if(tl!=="crop"){ ST.mk_tool=tl; saveSettings(); }
  if((tl==="crop")!==(was==="crop")&&MK.scale){ mkView(); mkFit(); } $("#mk").dataset.tool=tl; $("#mk").querySelectorAll("[data-mkt]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.mkt===tl))); if(MK.scale) mkUpdate(); }
function mkSetColor(c){ MK.color=c; ST.mk_color=c; saveSettings(); $("#mk").querySelectorAll("[data-mkc]").forEach(b=>b.setAttribute("aria-checked",String(b.dataset.mkc===c)));
  if(MK.sel>=0&&MK.items[MK.sel]&&MK.items[MK.sel].c!==c){ mkPush(); MK.items[MK.sel].c=c; mkUpdate(); } }
function mkAskText(init=""){ return new Promise(res=>{ let done=false;
  modal(`<h2>${init?"Edit label":"Add a label"}</h2><label class="mk-tlab">Text<textarea id="mkTxt" rows="2" maxlength="200" placeholder="e.g. TORQUE TO 35 IN-LBS">${esc(init)}</textarea></label>
    <p class="hint">Enter adds the label. Shift+Enter starts a new line.</p>
    <div class="acts"><button class="lbtn" data-r="0">Cancel</button>${init?'<button class="lbtn danger" data-r="del">Delete label</button>':""}<button class="lbtn primary" data-r="1">${init?"Save":"Add"}</button></div>`,(d,close)=>{
    const ta=d.querySelector("#mkTxt"), fin=v=>{ if(done) return; done=true; d.onclick=null; close(); res(v); };
    // onclick (not addEventListener): the dialog box is shared, so each opening replaces the handler instead of stacking them
    d.onclick=e=>{ const b=e.target.closest("[data-r]"); if(!b) return; fin(b.dataset.r==="1"?ta.value.replace(/\s+$/,""):b.dataset.r==="del"?"\u0000del":null); };
    ta.addEventListener("keydown",e=>{ if(e.key==="Enter"&&!e.shiftKey){ e.preventDefault(); fin(ta.value.replace(/\s+$/,"")); } else if(e.key==="Escape"){ e.preventDefault(); e.stopPropagation(); fin(null); } });
    ta.focus(); ta.setSelectionRange(ta.value.length,ta.value.length); }); }); }
async function mkEditText(k){ const it=MK.items[k]; if(!it||it.t!=="text") return; const v=await mkAskText(it.s); if(!MK) return;
  if(v==="\u0000del"){ MK.sel=k; mkDelete(); return; }
  if(v===null||v===it.s) return; mkPush(); if(!v.trim()){ MK.items.splice(k,1); MK.sel=-1; } else it.s=v; mkUpdate(); }
async function mkAddText(p){ const v=await mkAskText(""); if(!MK||v===null||!v.trim()) return;
  const size=mkTextSize(); const it={t:"text",s:v,x:p.x,y:p.y,size,c:MK.color};
  const b=mkTextBox(it); it.x=Math.max(MK.cx,Math.min(p.x-b.w/2,MK.cx+MK.W-b.w)); it.y=Math.max(MK.cy,Math.min(p.y-b.h/2,MK.cy+MK.H-b.h));
  mkPush(); MK.items.push(it); MK.sel=MK.items.length-1; mkUpdate(); }
// Label size: a share of the photo's long side, so labels look the same on every photo.
const MK_TS=[0.022,0.028,0.034,0.042,0.052,0.064,0.08];
function mkTextSize(){ const k=MK_TS[Math.max(0,Math.min(MK_TS.length-1,ST.mk_ts??2))]; return Math.max(12,Math.round(Math.max(MK.W,MK.H)*k)); }
function mkResizeText(dir){ const it=MK.items[MK.sel];
  if(it&&it.t==="text"){ const L=Math.max(MK.W,MK.H); let i=MK_TS.findIndex(k=>k*L>=it.size-0.5); if(i<0) i=MK_TS.length-1;
    if(Math.abs(MK_TS[i]*L-it.size)>1&&dir<0) i++; i=Math.max(0,Math.min(MK_TS.length-1,i+dir));
    const b0=mkTextBox(it), cx=b0.x+b0.w/2, cy=b0.y+b0.h/2, ns=Math.max(12,Math.round(MK_TS[i]*L)); if(ns===it.size) return;
    mkPush(); it.size=ns; const b1=mkTextBox(it); it.x=cx-b1.w/2; it.y=cy-b1.h/2; ST.mk_ts=i; saveSettings(); mkUpdate(); return; }
  ST.mk_ts=Math.max(0,Math.min(MK_TS.length-1,(ST.mk_ts??2)+dir)); saveSettings(); mkUpdate(); toast(`Next label: size ${ST.mk_ts+1} of ${MK_TS.length}`,1600); }
function mkThick(dir){ const it=MK.items[MK.sel];
  if(it&&it.t!=="text"){ const n=Math.max(0,Math.min(MK_TH.length-1,(it.th??2)+dir)); if(n===(it.th??2)) return; mkPush(); it.th=n; ST.mk_th=n; saveSettings(); mkUpdate(); return; }
  ST.mk_th=Math.max(0,Math.min(MK_TH.length-1,(ST.mk_th??2)+dir)); saveSettings(); mkUpdate(); toast(`Next mark: thickness ${ST.mk_th+1} of ${MK_TH.length}`,1600); }
function mkDelete(){ if(MK.sel<0) return; mkPush(); MK.items.splice(MK.sel,1); MK.sel=-1; mkUpdate(); }
async function mkInsert(file){ if(!file||!file.type||!file.type.startsWith("image/")){ toast("That isn't a picture."); return; }
  try{ const bytes=await toJpeg(file,1400,0.88); const id=newId(); D.images[id]=bytesToB64(bytes); const b=await mkDecode(id); MK.insets.set(id,b);
    let w=MK.W*0.38, h=w*b.height/b.width; if(h>MK.H*0.45){ h=MK.H*0.45; w=h*b.width/b.height; }
    const m=Math.max(MK.W,MK.H)*0.03; mkPush(); MK.items.push({t:"img",id,x:MK.cx+MK.W-w-m,y:MK.cy+MK.H-h-m,w,h,c:MK.color,th:ST.mk_th??2}); MK.sel=MK.items.length-1; mkUpdate();
    toast("Picture added. Drag it to move it, or drag a corner to resize it.",3500); }
  catch(e){ toast("Couldn't add that picture: "+e.message,5000); } }
async function mkClose(save){
  if(!MK) return; const m=MK, t=D.tasks[m.i];
  if(m.tool==="crop"&&m.cr&&save) mkApplyCrop();
  const now=JSON.stringify({i:m.items,c:m.crop,o:m.origId});
  if(!save&&now!==m.start&&!(await ask("Your changes to this photo haven't been saved.","Discard changes"))) return;
  if(save&&t&&now!==m.start){
    if(!m.items.length&&!m.crop){ t.image_id=m.origId; delete t.markup; }
    else { t.image_id=await mkFlatten(m.orig,m.items,m.insets,m.crop); t.markup=m.crop?{orig:m.origId,items:JSON.parse(JSON.stringify(m.items)),crop:m.crop}:{orig:m.origId,items:JSON.parse(JSON.stringify(m.items))}; }
    changed(true); toast(m.items.length||m.crop?`Photo saved on step ${m.i+1}`:`Step ${m.i+1} is back to the original photo`); }
  if(m.src&&m.src!==m.orig) m.src.close?.(); m.orig.close?.(); for(const b of m.insets.values()) b.close?.();
  MK=null; $("#mk").hidden=true; document.body.style.overflow="";
  const back=document.querySelector(`[data-mkopen="${m.i}"]`)||m.ret; back&&back.focus?.(); }
(()=>{ const el=$("#mk"), cv=$("#mkCanvas");
  el.addEventListener("click",async e=>{ if(!MK) return; const b=e.target.closest("button"); if(!b) return;
    if(b.dataset.mkt) mkSetTool(b.dataset.mkt);
    else if(b.dataset.mkc) mkSetColor(b.dataset.mkc);
    else if(b.dataset.mk==="undo"){ if(MK.undo.length){ if(MK.tool==="crop"){ MK.cr=null; mkSetTool(MK.prevTool||"circle"); } mkRestore(MK.undo.pop()); MK.sel=-1; mkUpdate(); } }
    else if(b.dataset.mk==="cropok"){ mkSetTool(MK.ic?"select":(MK.prevTool||"circle")); mkUpdate(); }
    else if(b.dataset.mk==="cropreset"){ const S=mkCropSrc(); MK.cr={x:0,y:0,w:S.w,h:S.h}; mkRender(); }
    else if(b.dataset.mk==="turn"){ if(MK.tool==="crop"){ MK.cr=null; mkSetTool(MK.prevTool||"circle"); } mkTurn(); }
    else if(b.dataset.mk==="photo"){ $("#mkBase").value=""; $("#mkBase").click(); }
    else if(b.dataset.mk==="del") mkDelete();
    else if(b.dataset.mk==="rotl"||b.dataset.mk==="rotr"){ const it=MK.items[MK.sel]; if(mkRotatable(it)){ mkPush(); it.rot=mkSnapRot((it.rot||0)+(b.dataset.mk==="rotr"?1:-1)*Math.PI/12,true); if(!it.rot) delete it.rot; mkUpdate(); } }
    else if(b.dataset.mk==="thinner") mkThick(-1);
    else if(b.dataset.mk==="thicker") mkThick(1);
    else if(b.dataset.mk==="tsmaller") mkResizeText(-1);
    else if(b.dataset.mk==="tbigger") mkResizeText(1);
    else if(b.dataset.mk==="clear"){ if(MK.items.length){ mkPush(); MK.items=[]; MK.sel=-1; mkUpdate(); toast("All marks cleared. Undo brings them back."); } }
    else if(b.dataset.mk==="pic"){ $("#mkPic").value=""; $("#mkPic").click(); }
    else if(b.dataset.mk==="done") mkClose(true);
    else if(b.dataset.mk==="cancel") mkClose(false); });
  $("#mkPic").addEventListener("change",e=>{ if(MK&&e.target.files[0]) mkInsert(e.target.files[0]); });
  $("#mkBase").addEventListener("change",e=>{ if(MK&&e.target.files[0]) mkReplaceBase(e.target.files[0]); });
  cv.addEventListener("pointerdown",e=>{ if(!MK||MK.drag||(e.pointerType==="mouse"&&e.button!==0)) return; e.preventDefault(); cv.setPointerCapture(e.pointerId);
    const p=mkPt(e), tol=Math.max(MK.lw*1.5,14/MK.scale), hr=22/MK.scale; let d=null;
    if(MK.tool==="crop"){ const c=MK.cr, cr=(coarsePointer()?36:24)/MK.scale, cs={nw:[c.x,c.y],ne:[c.x+c.w,c.y],sw:[c.x,c.y+c.h],se:[c.x+c.w,c.y+c.h]};
      let h=Object.keys(cs).find(k=>Math.hypot(p.x-cs[k][0],p.y-cs[k][1])<=cr);
      if(!h){ const inX=p.x>c.x-cr&&p.x<c.x+c.w+cr, inY=p.y>c.y-cr&&p.y<c.y+c.h+cr;   // anywhere along an edge, not just its middle
        h=inY&&Math.abs(p.x-c.x)<=cr?"w":inY&&Math.abs(p.x-c.x-c.w)<=cr?"e":inX&&Math.abs(p.y-c.y)<=cr?"n":inX&&Math.abs(p.y-c.y-c.h)<=cr?"s":null; }
      MK.drag={kind:"crop",h:h||(p.x>=c.x&&p.x<=c.x+c.w&&p.y>=c.y&&p.y<=c.y+c.h?"move":"new"),start:p,orig:{...c}}; return; }
    if(MK.sel>=0){ const it=MK.items[MK.sel]; const h=mkHandles(it).find(h=>Math.hypot(p.x-h.x,p.y-h.y)<=hr);
      if(h) d=h.k==="rot"?{kind:"rotate"}:{kind:"handle",h:h.k}; else if(mkHit(p,true)===MK.sel||(()=>{ const b=mkBox(it), q=mkLocal(p,it); return q.x>=b.x-tol&&q.x<=b.x+b.w+tol&&q.y>=b.y-tol&&q.y<=b.y+b.h+tol; })()) d={kind:"move"}; }
    const wasSel=MK.sel;
    if(!d){ const k=MK.tool==="pen"?-1:mkHit(p,MK.tool==="select"); if(k>=0){ MK.sel=k; d={kind:"move"}; } }
    if(!d&&MK.tool==="text"){ MK.sel=-1; mkUpdate(); MK.drag={kind:"textnew",start:p}; return; }
    if(d) d.wasSel=wasSel===MK.sel;
    if(!d&&MK.tool==="select"){ MK.sel=-1; mkUpdate(); return; }
    if(d){ d.start=p; d.before=JSON.stringify(MK.items); d.orig=JSON.parse(JSON.stringify(MK.items[MK.sel])); MK.drag=d; mkUpdate(); return; }
    const c=MK.color, before=JSON.stringify(MK.items);
    const th=ST.mk_th??2;
    const it=MK.tool==="arrow"?{t:"arrow",x1:p.x,y1:p.y,x2:p.x,y2:p.y,c,th}:MK.tool==="pen"?{t:"pen",pts:[[Math.round(p.x),Math.round(p.y)]],c,th}:{t:MK.tool,x:p.x,y:p.y,w:0,h:0,c,th};
    MK.items.push(it); MK.sel=-1; MK.drag={kind:"new",start:p,before,id:e.pointerId}; mkRender(); });
  cv.addEventListener("pointermove",e=>{ const d=MK&&MK.drag; if(!d) return; e.preventDefault(); const p=mkPt(e), dx=p.x-d.start.x, dy=p.y-d.start.y;
    if(d.kind==="crop"){ const o=d.orig, S=mkCropSrc(), W=S.w, H=S.h, mn=Math.max(24,Math.min(W,H)*0.04), cl=(v,a,b)=>Math.max(a,Math.min(b,v));
      let x0=o.x, y0=o.y, x1=o.x+o.w, y1=o.y+o.h;
      if(d.h==="move"){ const mx=cl(dx,-o.x,W-x1), my=cl(dy,-o.y,H-y1); x0+=mx; x1+=mx; y0+=my; y1+=my; }
      else if(d.h==="new"){ x0=cl(Math.min(d.start.x,p.x),0,W); x1=cl(Math.max(d.start.x,p.x),0,W); y0=cl(Math.min(d.start.y,p.y),0,H); y1=cl(Math.max(d.start.y,p.y),0,H); }
      else { if(d.h.includes("w")) x0=cl(o.x+dx,0,x1-mn); else if(d.h.includes("e")) x1=cl(x1+dx,x0+mn,W); if(d.h.includes("n")) y0=cl(o.y+dy,0,y1-mn); else if(d.h.includes("s")) y1=cl(y1+dy,y0+mn,H); }
      if(x1-x0>=mn&&y1-y0>=mn) MK.cr={x:x0,y:y0,w:x1-x0,h:y1-y0}; mkRender(); return; }
    if(d.kind==="new"){ const it=MK.items.at(-1);
      if(it.t==="arrow"){ it.x2=p.x; it.y2=p.y; }
      else if(it.t==="pen"){ const L=it.pts.at(-1); if(Math.hypot(p.x-L[0],p.y-L[1])>=Math.max(1.5,2/MK.scale)) it.pts.push([Math.round(p.x),Math.round(p.y)]); }
      else { it.w=dx; it.h=dy; if(e.shiftKey){ const s=Math.max(Math.abs(dx),Math.abs(dy)); it.w=Math.sign(dx||1)*s; it.h=Math.sign(dy||1)*s; } } }
    else { const o=d.orig, it=MK.items[MK.sel];
      if(d.kind==="rotate"){ const c=mkCenter(o); const a=(o.rot||0)+Math.atan2(p.y-c.y,p.x-c.x)-Math.atan2(d.start.y-c.y,d.start.x-c.x); it.rot=mkSnapRot(a,e.shiftKey); if(!it.rot) delete it.rot; mkRender(); return; }
      const R=o.rot&&mkRotatable(o)?o.rot:0;
      if(R&&d.kind==="handle"){ const P=mkLocal(p,o), S=mkLocal(d.start,o); mkResize(o,it,d.h,P,P.x-S.x,P.y-S.y); const oc=mkCenter(o), nc=mkCenter(it), w=mkRotPt(nc,oc,R); it.x+=w.x-nc.x; it.y+=w.y-nc.y; mkRender(); return; }
      if(d.kind==="move"){ if(o.t==="arrow"){ it.x1=o.x1+dx; it.y1=o.y1+dy; it.x2=o.x2+dx; it.y2=o.y2+dy; } else if(o.t==="pen") it.pts=o.pts.map(q=>[q[0]+dx,q[1]+dy]); else { it.x=o.x+dx; it.y=o.y+dy; } }
      else mkResize(o,it,d.h,p,dx,dy); }
    mkRender(); });
  const up=e=>{ const d=MK&&MK.drag; if(!d) return; MK.drag=null; try{ cv.releasePointerCapture(e.pointerId); }catch(_){}
    if(d.kind==="crop"){ mkRender(); return; }
    if(d.kind==="textnew"){ if(e.type==="pointerup") mkAddText(d.start); return; }
    if(d.kind==="move"&&JSON.stringify(MK.items)===d.before){ const it=MK.items[MK.sel];
      if(it&&it.t==="text"&&e.type==="pointerup"&&(d.wasSel||MK.tool==="text")){ mkUpdate(); mkEditText(MK.sel); return; } }
    if(d.kind==="new"){ const it=MK.items.at(-1), b=mkBox(it), small=Math.max(6,10/MK.scale);
      if(it.t==="pen"?(it.pts.length<2&&e.type!=="pointerup"):(Math.max(b.w,b.h)<small)){ MK.items.pop(); const k=mkHit(d.start,false); if(k>=0) MK.sel=k; mkUpdate(); return; }
      if(it.t!=="pen"&&it.t!=="arrow") Object.assign(it,mkNorm(it));
      MK.undo.push(d.before); MK.sel=it.t==="pen"?-1:MK.items.length-1; }
    else if(JSON.stringify(MK.items)!==d.before) MK.undo.push(d.before);
    mkUpdate(); };
  cv.addEventListener("pointerup",up); cv.addEventListener("pointercancel",up);
  // Tell the browser the drawing area uses its own touches. Without this, a quick finger stroke
  // counts as a scroll "fling" and the next tap (often Done) is swallowed to stop the fling.
  for(const ty of ["touchstart","touchmove","touchend"]) cv.addEventListener(ty,e=>{ if(e.cancelable) e.preventDefault(); },{passive:false});
  window.addEventListener("resize",()=>MK&&mkFit());
  document.addEventListener("keydown",e=>{ if(!MK) return;
    if(!$("#modal").hidden) return;                                   // the discard question is open
    const k=e.key.toLowerCase();
    if(MK.tool==="crop"&&(e.key==="Enter"||e.key==="Escape")){ e.preventDefault(); e.stopImmediatePropagation(); if(e.key==="Escape") MK.cr=null; mkSetTool(MK.prevTool||"circle"); mkUpdate(); return; }
    if(e.key==="Escape"){ e.preventDefault(); e.stopImmediatePropagation(); if(MK.sel>=0){ MK.sel=-1; mkUpdate(); } else mkClose(false); }
    else if((e.key==="Delete"||e.key==="Backspace")&&MK.sel>=0){ e.preventDefault(); mkDelete(); }
    else if((e.ctrlKey||e.metaKey)&&k==="z"){ e.preventDefault(); $('#mk [data-mk="undo"]').click(); }
    else if((e.ctrlKey||e.metaKey)&&k==="s"){ e.preventDefault(); e.stopImmediatePropagation(); mkClose(true); }
    else if(e.key==="Tab"){ const f=[...el.querySelectorAll("button:not(:disabled)")]; const i=f.indexOf(document.activeElement);
      if(e.shiftKey&&i<=0){ e.preventDefault(); f.at(-1).focus(); } else if(!e.shiftKey&&i===f.length-1){ e.preventDefault(); f[0].focus(); } }
  },true);
  document.addEventListener("paste",e=>{ if(!MK||!$("#modal").hidden) return; const item=[...(e.clipboardData?.items||[])].find(x=>x.type.startsWith("image/")); e.preventDefault(); e.stopImmediatePropagation(); if(item) mkInsert(item.getAsFile()); },true);
})();
let dragFrom=-1;
document.addEventListener("dragstart",e=>{ const h=e.target.closest&&e.target.closest("[data-drag]"); if(!h) return; dragFrom=+h.dataset.drag; e.dataTransfer.effectAllowed="move"; try{ e.dataTransfer.setData("text/plain","step "+(dragFrom+1)); }catch(_){}
  const card=h.closest(".scard"); if(card&&e.dataTransfer.setDragImage) e.dataTransfer.setDragImage(card,24,24); });
document.addEventListener("dragend",()=>{ dragFrom=-1; document.querySelectorAll(".scard.dragover").forEach(x=>x.classList.remove("dragover","below")); });
document.addEventListener("dragover",e=>{ if(dragFrom>=0){ const c=e.target.closest&&e.target.closest(".scard"); document.querySelectorAll(".scard.dragover").forEach(x=>x!==c&&x.classList.remove("dragover","below")); if(c){ e.preventDefault(); const r=c.getBoundingClientRect(); c.classList.add("dragover"); c.classList.toggle("below",e.clientY>r.top+r.height/2); } return; }
  if(e.dataTransfer&&[...e.dataTransfer.types].includes("Files")){ e.preventDefault(); const t=e.target.closest&&e.target.closest(".thumb"); document.querySelectorAll(".thumb.drop").forEach(x=>x!==t&&x.classList.remove("drop")); t&&t.classList.add("drop"); } });
document.addEventListener("drop",async e=>{
  if(dragFrom>=0){ e.preventDefault(); const c=e.target.closest&&e.target.closest(".scard"); const from=dragFrom; dragFrom=-1; document.querySelectorAll(".scard.dragover").forEach(x=>x.classList.remove("dragover","below")); if(!c) return;
    let to=+c.dataset.row+(e.clientY>c.getBoundingClientRect().top+c.getBoundingClientRect().height/2?1:0); if(to>from) to--; if(to===from) return;
    const [t]=D.tasks.splice(from,1); D.tasks.splice(to,0,t); sel=new Set([to]); lastClick=to; changed(true); toast(`Moved step ${from+1} to ${to+1}`); return; }
  if(!e.dataTransfer||!e.dataTransfer.files.length) return; e.preventDefault(); const files=[...e.dataTransfer.files]; document.querySelectorAll(".thumb.drop").forEach(x=>x.classList.remove("drop"));
  const soe=files.find(f=>/\.soe$/i.test(f.name)); if(soe){ if(await confirmDiscard()) openFromFile(soe); return; }
  const th=e.target.closest&&e.target.closest(".thumb"); if(th) setImages(+th.dataset.img,files); else if(tab==="vi"){ D.tasks.push(blankTask(D.default_ppp)); setImages(D.tasks.length-1,files); } });
document.addEventListener("paste",e=>{ const item=[...(e.clipboardData?.items||[])].find(x=>x.type.startsWith("image/")); if(item&&tab==="vi"&&$("#modal").hidden){ e.preventDefault(); setImages([...sel][0]??0,[item.getAsFile()]); } });
window.addEventListener("beforeunload",e=>{ if(dirty){ e.preventDefault(); e.returnValue=""; } });

const sorted=()=>[...sel].sort((a,b)=>a-b);
async function act(a,btn){ const T=D.tasks;
  switch(a){
    case "new": if(await confirmDiscard()) loadDoc(blankDoc()); break;
    case "open": doOpen(); break;
    case "save": doSave(false); break;
    case "rename": renameFile(); break;
    case "saveas": doSave(true); break;
    case "pdf": doPdf("instructions"); break;
    case "pdfes": doPdf("es"); break;
    case "escopy": esCopyDialog(); break;
    case "eskeepsave": { const v=$("#esKeep").value.split(/[\n,]+/).map(x=>x.trim().toUpperCase()).filter(Boolean); ST.es_keep=[...new Set(v)]; saveSettings(); render(); toast(`Saved ${ST.es_keep.length} terms`); break; }
    case "eskeepreset": ST.es_keep=null; saveSettings(); render(); toast("Built-in list restored"); break;
    case "espaste": esPasteDialog(); break;
    case "soe": doPdf("soe"); break;
    case "backupimg": backupPhotos(); break;
    case "ppe": ppeBuilder(); break;
    case "copilot": copilotMenu(btn); break;
    case "csv": exportCsv(); break;
    case "install": pwaInstall(); break;
    case "add": { const prev=T[T.length-1], t=blankTask((prev&&prev.pics_per_page)||D.default_ppp); if(prev) t.font_size=prev.font_size; T.push(t); sel=new Set([T.length-1]); if(tab!=="an") tab="vi"; changed(true); setTimeout(()=>{$("#main").scrollTop=1e9; const c=$("#cap"+(T.length-1))||$("#ct"+(T.length-1)); c&&c.focus();},0); break; }
    case "insert": { const i=sorted()[0]??0; T.splice(i,0,blankTask(D.default_ppp)); sel=new Set([i]); changed(true); break; }
    case "section": { const ix=sorted(); if(!ix.length) return; const i=ix[0], t=T[i]; if(!secName(t)){ t._secNew=true; render(); }
      const inp=$("#sec"+i); if(inp){ inp.focus(); inp.select(); inp.scrollIntoView({block:"center",behavior:"smooth"}); } break; }
    case "dup": { const ix=sorted(); const cp=ix.map(i=>{ const c=JSON.parse(JSON.stringify(T[i])); c.section=""; delete c._secNew; c.uid=newUid(); return c; }); const at=ix[ix.length-1]+1; T.splice(at,0,...cp); sel=new Set(cp.map((_,k)=>at+k)); changed(true); break; }
    case "del": { const ix=sorted(); if(!ix.length) return; const removed=ix.map(i=>[i,T[i]]); ix.slice().reverse().forEach(i=>T.splice(i,1)); sel=new Set([Math.max(0,Math.min(ix[0],T.length-1))]); changed(true);
      undoDel=removed; undoAn=null; toastUndo(`Deleted ${removed.length} step${removed.length>1?"s":""}`); break; }
    case "undo": if(undoAn){ const u=undoAn; undoAn=null; u.forEach((j,i)=>{ const t=D.tasks[i]; if(!t) return; const o=JSON.parse(j); t.cycletime=o.c; [t.value_added,t.non_value_added,t.tqc]=o.v; t.setup=o.s; t.work=o.w; t.wastes=o.x; }); changed(true); toast("Analysis put back"); break; }
      if(undoDel){ undoDel.forEach(([i,t])=>D.tasks.splice(i,0,t)); sel=new Set(undoDel.map(x=>x[0])); undoDel=null; changed(true); toast("Restored"); } break;
    case "up": { const ix=sorted(); if(ix[0]<=0) return; ix.forEach(i=>[T[i-1],T[i]]=[T[i],T[i-1]]); sel=new Set(ix.map(i=>i-1)); changed(true); break; }
    case "down": { const ix=sorted().reverse(); if(ix[0]>=T.length-1) return; ix.forEach(i=>[T[i+1],T[i]]=[T[i],T[i+1]]); sel=new Set(ix.map(i=>i+1)); changed(true); break; }
    case "logo": $("#logoInput").value=""; $("#logoInput").click(); break;
    case "nologo": D.logo_id=""; D.logo_path=""; changed(true); break;
    case "pppall": T.forEach(t=>t.pics_per_page=D.default_ppp); changed(true); toast("Applied to all steps"); break;
    case "revcopy": { const t=reviewText(); if(await copyText(t)) toast("Copied. Paste it into Copilot (Ctrl+V).",4000);
      else modal(`<h2>Copy for Copilot</h2><p>Select all (Ctrl+A) and copy (Ctrl+C):</p><textarea readonly>${esc(t)}</textarea><div class="acts"><button class="lbtn primary" data-x>Done</button></div>`,(d,c)=>{ d.querySelector("textarea").select(); d.querySelector("[data-x]").onclick=c; }); break; }
    case "revsave": { const base=(D.name||"untitled").replace(/\.soe$/i,""); const r=await saveBlob(base+" for Copilot.txt",new Blob(["\uFEFF"+reviewText().replace(/\n/g,"\r\n")],{type:"text/plain"}),[{description:"Text",accept:{"text/plain":[".txt"]}}]); if(r.status==="saved") toast("Saved "+r.name+". Attach it in Copilot.",4000); break; }
    case "resetcolors": ST.colors={...DEFAULT_COLORS}; saveSettings(); render(); break;
  } }
let undoDel=null;
function toastUndo(msg){ modalLess(msg); }
function modalLess(msg){ const t=$("#toast"); t.innerHTML=`${esc(msg)} <button class="lbtn" data-act="undo" style="margin-left:8px;pointer-events:auto">Undo</button>`; t.style.pointerEvents="auto"; t.classList.add("on"); clearTimeout(t._h); t._h=setTimeout(()=>{t.classList.remove("on"); t.style.pointerEvents="none";},6000); }

if(window.matchMedia&&matchMedia("(pointer:coarse)").matches){ $("#soeInput").removeAttribute("accept"); }
/* ===================================================================== Required PPE builder
   Original, hand-drawn icons (generic safety gear, no brands) snapped into one labeled image. */
const PPE_NAVY="#173b5e", PPE_LBL="#16314c";
const PN=PPE_NAVY, PS=`stroke="${PN}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
const GLOVE_D="M34 52 V30 a4.5 4.5 0 0 1 9 0 V46 h1.5 V24 a4.5 4.5 0 0 1 9 0 V46 h1.5 V26 a4.5 4.5 0 0 1 9 0 V46 h1.5 V32 a4.5 4.5 0 0 1 9 0 V66 q0 10 -10 10 H44 q-8 0 -12 -8 L22 54 q-3 -5 1.5 -8 q4.5 -2.5 7.5 2 Z";
const ppeGlove=(fill,cuff,extra="")=>`${cuff}<path d="${GLOVE_D}" fill="${fill}" ${PS}/>${extra}`;
const ppeCuff=(fill,h=16)=>`<rect x="41.5" y="72" width="26" height="${h}" rx="3" fill="${fill}" ${PS}/>`;
const ppePlug=cx=>`<rect x="${cx-2.5}" y="56" width="5" height="15" fill="#2f6fd0" ${PS}/><ellipse cx="${cx}" cy="55" rx="11" ry="6" fill="#2f6fd0" ${PS}/><ellipse cx="${cx}" cy="45" rx="9" ry="5.5" fill="#2f6fd0" ${PS}/><ellipse cx="${cx}" cy="36" rx="6.5" ry="5" fill="#2f6fd0" ${PS}/>`;
const SHIRT_D="M38 22 q12 8 24 0 l18 10 l-6 14 l-10 -5 V82 H36 V41 l-10 5 l-6 -14Z";
const VEST_D="M32 22 H42 L50 38 L58 22 H68 Q70 32 77 36 Q72 40 72 48 V80 H28 V48 Q28 40 23 36 Q30 32 32 22Z";
const HARN=`<path d="M38 12 V52 M62 12 V52 M38 30 H62 M27 52 H73"/><ellipse cx="38" cy="72" rx="10" ry="15"/><ellipse cx="62" cy="72" rx="10" ry="15"/>`;
const PPE_ITEMS=[
 {id:"glasses",label:"Safety Glasses",svg:`<path d="M12 42 h30 q5 0 5 5 v5 q0 13 -14 13 h-8 q-13 0 -13 -13 Z" fill="#d6e6fa" ${PS}/><path d="M88 42 h-30 q-5 0 -5 5 v5 q0 13 14 13 h8 q13 0 13 -13 Z" fill="#d6e6fa" ${PS}/><path d="M47 47 q3 -4 6 0 M12 44 l-7 -6 M88 44 l7 -6" fill="none" ${PS}/><path d="M19 49 l7 -3 M60 49 l7 -3" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`},
 {id:"goggles",label:"Chemical Goggles",svg:`<rect x="3" y="41" width="10" height="14" rx="2" fill="${PN}"/><rect x="87" y="41" width="10" height="14" rx="2" fill="${PN}"/><path d="M20 32 h60 a10 10 0 0 1 10 10 v12 a10 10 0 0 1 -10 10 h-22 l-4 -6 h-8 l-4 6 h-22 a10 10 0 0 1 -10 -10 v-12 a10 10 0 0 1 10 -10 Z" fill="#d6e6fa" ${PS}/><path d="M22 41 l10 -3 M24 48 l5 -1.5" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M40 27 h20" stroke="${PN}" stroke-width="4" stroke-linecap="round"/>`},
 {id:"faceshield",label:"Face Shield",svg:`<path d="M28 31 a22 15 0 0 1 44 0 Z" fill="#f2c200" ${PS}/><path d="M29 36 q-2 44 21 52 q23 -8 21 -52 Z" fill="#d6e6fa" fill-opacity=".75" ${PS}/><rect x="24" y="28" width="52" height="8" rx="4" fill="#f2c200" ${PS}/><path d="M36 45 q-1 18 6 30" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="32" r="4" fill="${PN}"/><circle cx="76" cy="32" r="4" fill="${PN}"/>`},
 {id:"earplugs",label:"Ear Plugs",svg:`<path d="M32 70 q0 18 18 18 q18 0 18 -18" fill="none" stroke="#e03b2f" stroke-width="3" stroke-linecap="round"/>${ppePlug(32)}${ppePlug(68)}`},
 {id:"earmuffs",label:"Hearing Protection",svg:`<path d="M22 54 V44 a28 28 0 0 1 56 0 V54" fill="none" stroke="${PN}" stroke-width="6" stroke-linecap="round"/><rect x="11" y="48" width="22" height="32" rx="9" fill="#e03b2f" ${PS}/><rect x="67" y="48" width="22" height="32" rx="9" fill="#e03b2f" ${PS}/><rect x="29" y="54" width="6" height="20" rx="3" fill="${PN}"/><rect x="65" y="54" width="6" height="20" rx="3" fill="${PN}"/>`},
 {id:"dustmask",label:"Dust Mask (N95)",svg:`<path d="M25 46 L7 38 M27 60 L7 66 M75 46 L93 38 M73 60 L93 66" fill="none" stroke="#e0a800" stroke-width="3.5" stroke-linecap="round"/><path d="M24 42 q26 -14 52 0 q4 20 -10 28 q-16 9 -32 0 q-14 -8 -10 -28Z" fill="#fff" ${PS}/><path d="M41 36.5 q9 -3 18 0" fill="none" stroke="#9aa3ad" stroke-width="4" stroke-linecap="round"/><text x="50" y="62" font-family="Arial,sans-serif" font-size="13" font-weight="700" fill="${PN}" text-anchor="middle">N95</text>`},
 {id:"respirator",label:"Respirator",svg:`<path d="M38 40 L18 28 M62 40 L82 28" fill="none" stroke="${PN}" stroke-width="4" stroke-linecap="round"/><circle cx="23" cy="58" r="14" fill="#c2468e" ${PS}/><circle cx="23" cy="58" r="6" fill="none" stroke="${PN}" stroke-width="2.5"/><circle cx="77" cy="58" r="14" fill="#c2468e" ${PS}/><circle cx="77" cy="58" r="6" fill="none" stroke="${PN}" stroke-width="2.5"/><path d="M37 38 q13 -8 26 0 l5 22 q-18 16 -36 0Z" fill="#7b838d" ${PS}/><circle cx="50" cy="56" r="6" fill="#3a3f47" ${PS}/>`},
 {id:"gloves",label:"General Gloves",svg:ppeGlove("#b9d3f0",ppeCuff("#7fa6d6"))},
 {id:"cutgloves",label:"Cut-Resistant Gloves",svg:ppeGlove("#c9ced3",ppeCuff("#8a9095"),`<path d="M47 55 h13 v7 q0 7 -6.5 9 q-6.5 -2 -6.5 -9Z" fill="#fff" stroke="${PN}" stroke-width="2.5" stroke-linejoin="round"/><path d="M50.5 66 l6 -7" stroke="#e03b2f" stroke-width="2.5" stroke-linecap="round"/>`)},
 {id:"chemgloves",label:"Chemical Gloves",svg:ppeGlove("#2f343b",ppeCuff("#2f343b",22),`<path d="M38.5 33 v10 M49 28 v14 M59.5 30 v12" stroke="#69717c" stroke-width="2" stroke-linecap="round"/>`)},
 {id:"impactgloves",label:"Impact Gloves",svg:ppeGlove("#f07a1a",ppeCuff("#2f343b"),`<g fill="#2f343b"><rect x="35.7" y="33" width="5.6" height="10" rx="2"/><rect x="46.2" y="28" width="5.6" height="12" rx="2"/><rect x="56.7" y="30" width="5.6" height="11" rx="2"/><rect x="67.2" y="36" width="5.6" height="9" rx="2"/><rect x="40" y="54" width="28" height="9" rx="3"/></g>`)},
 {id:"hardhat",label:"Hard Hat",svg:`<path d="M22 62 q0 -30 28 -30 q28 0 28 30 Z" fill="#f2c200" ${PS}/><path d="M43 33.5 q7 -3 14 0 V62 h-14Z" fill="#ffdc4a" ${PS}/><rect x="10" y="60" width="80" height="9" rx="4.5" fill="#f2c200" ${PS}/>`},
 {id:"boots",label:"Steel Toe Boots",svg:`<path d="M28 20 h24 v30 q0 6 6 8 l14 5 q10 4 10 12 v4 H28Z" fill="#8a5a2b" ${PS}/><path d="M63 79 q0 -11 5 -17 l4 1.5 q10 4 10 12 v3.5Z" fill="#aab2bb" ${PS}/><rect x="28" y="20" width="24" height="7" fill="#6e4520" ${PS}/><path d="M45 33 h7 M45 40 h7 M46 47 h7" stroke="#f3e3c8" stroke-width="2.5" stroke-linecap="round"/><path d="M25 79 h60 v5 q0 4 -4 4 H52 v-4 h-9 v4 H29 q-4 0 -4 -4Z" fill="${PN}"/>`},
 {id:"vest",label:"Hi-Vis Vest",svg:`<path d="${VEST_D}" fill="#d4f000"/><g fill="none" stroke="#f07a1a" stroke-width="7"><path d="M37 24 V79 M63 24 V79 M29 62 H71"/></g><g fill="none" stroke="#eef0f2" stroke-width="3"><path d="M37 24 V79 M63 24 V79 M29 62 H71"/></g><path d="M50 38 V80" stroke="${PN}" stroke-width="2"/><path d="${VEST_D}" fill="none" ${PS}/>`},
 {id:"kneepads",label:"Knee Pads",svg:`<rect x="12" y="36" width="76" height="8" rx="3" fill="${PN}"/><rect x="12" y="60" width="76" height="8" rx="3" fill="${PN}"/><path d="M31 30 q19 -9 38 0 q8 22 0 44 q-19 9 -38 0 q-8 -22 0 -44Z" fill="#3a3f47" ${PS}/><ellipse cx="50" cy="52" rx="12" ry="16" fill="#7b838d" ${PS}/><path d="M44 46 h12 M44 52 h12 M44 58 h12" stroke="${PN}" stroke-width="2.5" stroke-linecap="round"/>`},
 {id:"armsleeve",label:"Arm Sleeves",svg:`<g transform="rotate(-32 50 50)"><rect x="70" y="40" width="22" height="20" rx="9" fill="#e7c8a6" ${PS}/><rect x="10" y="38" width="66" height="24" rx="9" fill="#2f343b" ${PS}/><path d="M68 40 v20 M18 40 v20" stroke="#8a9095" stroke-width="3"/></g>`},
 {id:"coveralls",label:"Disposable Coveralls",svg:`<path d="M40 28 h20 l14 22 l-7 5 l-7 -10 V60 l4 30 h-10 l-4 -22 l-4 22 h-10 l4 -30 V45 l-7 10 l-7 -5Z" fill="#f4f6f8" ${PS}/><circle cx="50" cy="20" r="10" fill="#f4f6f8" ${PS}/><circle cx="50" cy="21" r="5" fill="#e7c8a6" stroke="${PN}" stroke-width="2"/><path d="M50 31 V62" stroke="${PN}" stroke-width="2" stroke-dasharray="3 2"/>`},
 {id:"harness",label:"Fall Harness",svg:`<g fill="none" stroke="${PN}" stroke-width="9" stroke-linecap="round">${HARN}</g><g fill="none" stroke="#e03b2f" stroke-width="4.5" stroke-linecap="round">${HARN}</g><rect x="44" y="25" width="12" height="10" rx="2" fill="#f2c200" stroke="${PN}" stroke-width="2.5"/><rect x="44" y="47" width="12" height="10" rx="2" fill="#aab2bb" stroke="${PN}" stroke-width="2.5"/>`},
 {id:"frclothing",label:"FR Clothing",svg:`<path d="${SHIRT_D}" fill="#e08a2e" ${PS}/><path d="M50 27 V82" stroke="${PN}" stroke-width="2"/><path d="M37.5 62 H62.5" stroke="#eef0f2" stroke-width="4"/><text x="57" y="48" font-family="Arial,sans-serif" font-size="9" font-weight="700" fill="#fff" text-anchor="middle">FR</text>`},
 {id:"knife",label:"Safety Knife",svg:`<g transform="rotate(-18 50 50)"><path d="M66 42 h22 l-10 14 h-12Z" fill="#c9ced3" ${PS}/><rect x="10" y="40" width="60" height="18" rx="9" fill="#2b63b0" ${PS}/><rect x="28" y="44" width="16" height="6" rx="3" fill="#e03b2f"/></g>`},
 {id:"weldhelmet",label:"Welding Helmet",svg:`<circle cx="22" cy="46" r="5" fill="#7b838d" ${PS}/><circle cx="78" cy="46" r="5" fill="#7b838d" ${PS}/><path d="M26 28 q24 -13 48 0 v32 q0 14 -12 22 q-12 7 -24 0 q-12 -8 -12 -22Z" fill="#2f343b" ${PS}/><rect x="33" y="38" width="34" height="17" rx="3" fill="#39a36b" stroke="#c9ced3" stroke-width="3"/><path d="M38 50 l8 -8 M46 51 l6 -6" stroke="#bff0d2" stroke-width="2.5" stroke-linecap="round"/><path d="M40 66 h20 M43 72 h14" stroke="#7b838d" stroke-width="2.5" stroke-linecap="round"/>`},
 {id:"weldgloves",label:"Welding Gloves",svg:ppeGlove("#c98a4b",`<path d="M42 72 h25 l8 22 h-41Z" fill="#a8672f" ${PS}/>`,`<path d="M40 85 h29" stroke="#f3e3c8" stroke-width="2" stroke-dasharray="3 3"/>`)},
 {id:"weldjacket",label:"Welding Jacket",svg:`<path d="${SHIRT_D}" fill="#8a5a2b" ${PS}/><path d="M40 23 q10 6 20 0 v-5 q-10 5 -20 0Z" fill="#6e4520" ${PS}/><path d="M50 28 V82" stroke="${PN}" stroke-width="2"/><g fill="#f2c200" stroke="${PN}" stroke-width="1.5"><circle cx="50" cy="38" r="2.6"/><circle cx="50" cy="50" r="2.6"/><circle cx="50" cy="62" r="2.6"/><circle cx="50" cy="74" r="2.6"/></g>`},
 {id:"weldsleeve",label:"Welding Sleeves",svg:`<g transform="rotate(-32 50 50)"><rect x="72" y="40" width="21" height="20" rx="9" fill="#e7c8a6" ${PS}/><path d="M12 36 h58 q6 0 6 6 v16 q0 6 -6 6 h-58 q-6 0 -6 -6 v-16 q0 -6 6 -6Z" fill="#c98a4b" ${PS}/><rect x="6" y="38" width="9" height="24" rx="3" fill="#8a5220" ${PS}/><rect x="66" y="38" width="9" height="24" rx="3" fill="#8a5220" ${PS}/><path d="M20 44 h42" stroke="#f3e3c8" stroke-width="2" stroke-dasharray="3 3"/></g>`},
 {id:"apron",label:"Leather Apron",svg:`<path d="M40 24 q10 -14 20 0 M32 50 h-9 M68 50 h9" fill="none" ${PS}/><path d="M40 24 h20 v8 q0 6 8 9 V86 H32 V41 q8 -3 8 -9Z" fill="#a8672f" ${PS}/><rect x="41" y="56" width="18" height="13" rx="2" fill="#8a5220" stroke="${PN}" stroke-width="2.5"/>`}
];
const PPE_SETS={weld:["weldhelmet","glasses","earplugs","weldgloves","weldjacket","weldsleeve","apron","boots"]};
function ppeLabelLines(label){ const w=label.toUpperCase().split(" "); if(w.length<2||label.length<=13) return [label.toUpperCase()];
  let a=w[0], k=1; while(k<w.length-1 && (a+" "+w[k]).length<=13){ a+=" "+w[k]; k++; } return [a,w.slice(k).join(" ")]; }
function ppeImageSVG(ids){
  const items=PPE_ITEMS.filter(p=>ids.includes(p.id)); const n=items.length;
  const cols=n<=2?n:n<=3?3:n<=4?2:n<=6?3:n<=8?4:n<=9?3:n<=12?4:5, rows=Math.ceil(n/cols);
  const TW=210, TH=200, GAP=12, PAD=16, HB=42;
  const W=PAD*2+cols*TW+(cols-1)*GAP, H=PAD*2+rows*TH+(rows-1)*GAP;
  let body="";
  items.forEach((it,i)=>{ const c=i%cols, r=Math.floor(i/cols); const x=PAD+c*(TW+GAP), y=PAD+r*(TH+GAP);
    const lines=ppeLabelLines(it.label), fs=lines.length>1?15:17;
    const labels=lines.map((ln,li)=>`<text x="${TW/2}" y="${TH-HB+ (lines.length>1?16:24) + li*16}" fill="#fff" font-family="Arial,sans-serif" font-size="${fs}" font-weight="700" text-anchor="middle">${esc(ln)}</text>`).join("");
    const isz=120, ix=(TW-isz)/2, iy=(TH-HB-isz)/2+4, R=10, sy=TH-HB;
    // Light top (rounded top corners) and navy name strip (rounded bottom corners) meet edge to edge,
    // so nothing pokes past the tile's rounded corners.
    const top=`M0 ${sy}V${R}A${R} ${R} 0 0 1 ${R} 0H${TW-R}A${R} ${R} 0 0 1 ${TW} ${R}V${sy}Z`;
    const strip=`M0 ${sy}H${TW}V${TH-R}A${R} ${R} 0 0 1 ${TW-R} ${TH}H${R}A${R} ${R} 0 0 1 0 ${TH-R}Z`;
    body+=`<g transform="translate(${x},${y})"><path d="${top}" fill="#f3f5f8"/><g transform="translate(${ix},${iy}) scale(${isz/100})">${it.svg}</g><path d="${strip}" fill="${PPE_LBL}"/>${labels}</g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#0d2237"/>${body}</svg>`;
}
async function svgToJpeg(svg,scale=2){
  const url=URL.createObjectURL(new Blob([svg],{type:"image/svg+xml"}));
  try{ const img=new Image(); await new Promise((res,rej)=>{ img.onload=res; img.onerror=()=>rej(new Error("render failed")); img.src=url; });
    const c=document.createElement("canvas"); c.width=(img.naturalWidth||img.width)*scale; c.height=(img.naturalHeight||img.height)*scale;
    const x=c.getContext("2d"); x.fillStyle="#fff"; x.fillRect(0,0,c.width,c.height); x.drawImage(img,0,0,c.width,c.height);
    const out=await new Promise(r=>c.toBlob(r,"image/jpeg",0.92)); return new Uint8Array(await out.arrayBuffer());
  } finally{ URL.revokeObjectURL(url); } }
async function applyPPE(ids,stepIndex){ if(!ids.length) return;
  try{ const bytes=await svgToJpeg(ppeImageSVG(ids),2); const id=newId(); D.images[id]=bytesToB64(bytes);
    // The PPE image only ever goes on step 1. If step 1 is a real work step (has its own picture or
    // wording), a new step 1 is inserted above it instead of overwriting anything.
    let t=D.tasks[0], inserted=false;
    const isPpeStep=t&&(t.image_title==="Required PPE"||(!t.image_id&&(!(t.caption||"").trim()||/^required\s*p\.?\s*p\.?\s*e/i.test(t.caption.trim()))));
    if(!isPpeStep){ t=blankTask(D.default_ppp); D.tasks.unshift(t); inserted=true; }
    sel=new Set([0]);
    t.image_id=id; t.image_title="Required PPE";
    if(!(t.caption||"").trim()) t.caption="Required PPE"; t.tasktype="Safety";
    changed(true); toast(`Required PPE image with ${ids.length} item${ids.length>1?"s":""} `+(inserted?"added as a new step 1; your other steps were not changed":"placed on step 1"),5000);
  }catch(e){ toast("Couldn't build the PPE image: "+e.message,5000); } }
function ppeBuilder(){
  const stepIndex=sorted()[0]??0; let picked=new Set();
  const tiles=PPE_ITEMS.map(p=>`<button type="button" class="ppetile" data-ppe="${p.id}"><svg viewBox="0 0 100 100" aria-hidden="true">${p.svg}</svg><span class="pl">${esc(p.label)}</span></button>`).join("");
  modal(`<h2>Build Required PPE image</h2>
    <p class="hint">Tap the PPE required for this job — each one snaps into a single labeled image. It always goes on step 1 and never replaces another step.</p>
    <div class="revtools"><button class="lbtn" data-set="weld">Select welding set</button><button class="lbtn" data-set="">Clear</button></div>
    <div class="ppegrid">${tiles}</div>
    <div class="acts"><button class="lbtn" data-x>Cancel</button><button class="lbtn primary" data-apply disabled>Add image</button></div>`,
  (d,close)=>{ const ab=d.querySelector("[data-apply]");
    const upd=()=>{ ab.disabled=!picked.size; ab.textContent=picked.size?`Add image (${picked.size})`:"Add image"; };
    d.querySelectorAll(".ppetile").forEach(t=>t.onclick=()=>{ const id=t.dataset.ppe; if(picked.has(id)){picked.delete(id);t.classList.remove("on");}else{picked.add(id);t.classList.add("on");} upd(); });
    d.querySelectorAll("[data-set]").forEach(bn=>bn.onclick=()=>{ picked=new Set(PPE_SETS[bn.dataset.set]||[]); d.querySelectorAll(".ppetile").forEach(t=>t.classList.toggle("on",picked.has(t.dataset.ppe))); upd(); });
    d.querySelector("[data-x]").onclick=close;
    ab.onclick=async()=>{ const ids=PPE_ITEMS.map(p=>p.id).filter(id=>picked.has(id)); close(); await applyPPE(ids,stepIndex); };
    upd(); });
}

/* ===================================================================== PWA install prompt */
let deferredPrompt=null;
const isStandalone=()=>matchMedia("(display-mode: standalone)").matches || navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform==="MacIntel" && navigator.maxTouchPoints>1);
function setupInstall(){
  // Only in the hosted, installable PWA build (index.html links a manifest); stays hidden
  // in the single-file app and the extension editor.
  if(!document.querySelector('link[rel="manifest"]')) return;
  const btn=$("#installBtn"); if(!btn || isStandalone()) return;
  // Chrome/Edge fire this when the app meets install criteria; we show our own button.
  window.addEventListener("beforeinstallprompt",e=>{ e.preventDefault(); deferredPrompt=e; btn.hidden=false; });
  window.addEventListener("appinstalled",()=>{ deferredPrompt=null; btn.hidden=true; toast("StepSheet installed"); });
  // iOS Safari never fires beforeinstallprompt and has no auto-prompt — surface the manual steps.
  if(isIOS()) btn.hidden=false;
}
function pwaInstall(){
  if(deferredPrompt){ deferredPrompt.prompt(); deferredPrompt.userChoice.finally(()=>{ deferredPrompt=null; const b=$("#installBtn"); if(b) b.hidden=true; }); return; }
  const ios=isIOS();
  modal(`<h2>Install StepSheet</h2>`+(ios?
    `<p>In <b>Safari</b> (Chrome/Edge on iPhone can't install apps — use Safari):</p>
     <ol style="line-height:1.9;padding-left:20px;margin:6px 0">
       <li>Tap the <b>Share</b> button (square with an up-arrow) at the bottom of Safari.</li>
       <li>Scroll down and tap <b>Add to Home Screen</b>.</li>
       <li>Tap <b>Add</b>. StepSheet opens full-screen from your home screen and works offline.</li>
     </ol>`:
    `<p>Your browser didn't offer an automatic install. You can still add StepSheet:</p>
     <ul style="line-height:1.8;padding-left:20px;margin:6px 0">
       <li><b>Chrome / Edge (computer):</b> click the <b>install icon</b> in the address bar (a monitor with a down-arrow), or open the <b>⋮</b> menu &rarr; <b>Install StepSheet…</b> (Edge: <b>Apps &rarr; Install this site as an app</b>).</li>
       <li><b>Chrome / Edge (Android):</b> <b>⋮</b> menu &rarr; <b>Add to Home screen</b> or <b>Install app</b>.</li>
       <li><b>Firefox:</b> desktop Firefox can't install web apps; on Android use <b>⋮</b> &rarr; <b>Add to Home screen</b>.</li>
     </ul>
     <p class="hint">If you don't see an install option at all, make sure you're on the https&#58;//…github.io link, not a downloaded file.</p>`)+
    `<div class="acts"><button class="lbtn primary" data-x>Got it</button></div>`,
  (d,close)=>{ d.querySelector("[data-x]").onclick=close; });
}
render();
const draftReady=restoreDraft();
try{ navigator.storage?.persist?.().catch(()=>{}); }catch(e){}
/* "Open with > StepSheet" from Windows Explorer (installed app in Edge or Chrome).
   The manifest registers .soe; the browser hands the chosen file over here.
   Save writes back to that same file (the browser asks once for permission). */
let lastLaunch=null;   // what the browser handed over on the last app launch (shown in Settings to help diagnose Open with)
if("launchQueue" in window) window.launchQueue.setConsumer(async params=>{
  const fs=(params&&params.files)||[]; lastLaunch={files:fs.length, names:fs.map(f=>f.name).join(", "), at:Date.now()};
  const h=fs[0]; if(!h||(h.kind&&h.kind!=="file")) return;
  await Promise.race([draftReady.catch(()=>{}),new Promise(r=>setTimeout(r,3000))]);   // never wait long on the saved draft
  if(!(await confirmDiscard())) return;
  try{ const f=await h.getFile(); loadDoc(await readSoeFile(f),h); toast("Opened "+f.name); }
  catch(e){ toast("Couldn't open that file: "+e.message,10000); }
});
setupInstall();
