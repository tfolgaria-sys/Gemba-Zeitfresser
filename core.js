export const STATUS = {offen:'Entdeckt',arbeit:'In Arbeit',geloest:'Gelöst'};
export const CATEGORIES = [
 ['📧','Text-Wüste & Mails bändigen','E-Mail-Krake'],['📊','Excel-Formel & Tabellen-Chaos','Excel-Monster'],
 ['✍️','Formulierungs-Blockade lösen','Wort-Wusel'],['🖨️','Formularausdrucke & Vorlagen','Papier-Biest'],
 ['☑️','Checkliste zum Abhaken','Listen-Lurch'],['📝','Formular-Texte & Anträge füllen','Formular-Frosch'],
 ['🗣️','Behördendeutsch in Klartext','Amtsdrache'],['🔍','Fehler & Abweichungen finden','Fehler-Fuchs'],
 ['💡','Ideen- & Brainstorming-Kick','Ideen-Kobold'],['📑','Stichpunkte zu fertigem Bericht','Berichts-Bär'],
 ['📋','Arbeitsablauf & Aushang bauen','Prozess-Pirat'],['🤯','KI-Fail der Woche gefeiert!','KI-Kuddelmuddel']
];
const PRINTS=['Steckbrief-Vorlagen für die Kollegen (5x drucken)','Aushang: Goldene KI-Spielregeln & Datenschutz (DIN A4)','Aktuelles Bingo-Board & Zeitspar-Highscore für Infowand','Spickzettel: 4 Muster-Prompts für den Einstieg'];
export const TODAY=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
export const uid=()=>globalThis.crypto?.randomUUID?.()||`id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const str=(v,max=4000)=>typeof v==='string'?v.slice(0,max):'';
const num=(v,max=1000000)=>Math.min(max,Math.max(0,Number.isFinite(Number(v))?Math.round(Number(v)):0));
const optionalNum=v=>v==null||v===''?null:num(v);
const id=v=>{const s=String(v??'');if(!/^[a-zA-Z0-9_-]{1,100}$/.test(s)||['__proto__','constructor','prototype'].includes(s))throw Error('Ungültige Eintrags-ID.');return s};
const day=v=>{const s=str(v,30);let d=s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);const out=d?`${d[3]}-${d[2].padStart(2,'0')}-${d[1].padStart(2,'0')}`:s;return /^\d{4}-\d{2}-\d{2}$/.test(out)&&!isNaN(Date.parse(out))&&new Date(out).toISOString().slice(0,10)===out?out:''};
const list=(x,n)=>{if(x==null)return [];let a=Array.isArray(x)?x:typeof x==='object'&&Object.keys(x).every(k=>/^\d+$/.test(k))?Object.values(x):null;if(!a||a.length>n||a.some(v=>!v||typeof v!=='object'||Array.isArray(v)))throw Error('Ungültige oder zu große Liste.');return a};
const distinct=(a)=>{if(new Set(a.map(x=>x.id)).size!==a.length)throw Error('Doppelte Eintrags-ID im Backup.');return a};
export function defaults(){return {schema:3,logs:[],bingo:CATEGORIES.map((_,i)=>({id:String(i+1),done:false})),prints:PRINTS.map((text,i)=>({id:String(101+i),text,checked:false})),votes:[],settings:{goal:40*60,meetingDate:TODAY()}}}
export function normalize(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||(!('logs'in raw)&&!('bingo'in raw)&&!('prints'in raw)&&raw.schema!==3))throw Error('Keine gültige GEMBA-Sicherung.');
 if(raw.schema!=null&&raw.schema!==3&&raw.schema!==1&&raw.schema!==2)throw Error('Nicht unterstützte Datenversion.');
 const base=defaults();
 const logs=distinct(list(raw.logs,2000).map(l=>{
   const title=str(l.taskDesc,180).trim();if(!title)throw Error('Ein Zeitfresser hat keinen Titel.');
   const status=l.status&&Object.hasOwn(STATUS,l.status)?l.status:raw.schema===3?'offen':'geloest';
   const actual=optionalNum(l.actualMins);
   return {id:id(l.id),taskDesc:title,colleague:str(l.colleague,100),site:['Ludwigshafen','Mannheim','Beide Standorte','Sonstiges'].includes(l.site)?l.site:'',category:num(l.category,12),date:day(l.date)||'',frequency:str(l.frequency,36)||'Bei Bedarf',savedMins:num(l.savedMins),actualMins:actual,confirmed:status==='geloest'&&l.confirmed===true&&actual!==null,solvedAt:day(l.solvedAt),status,details:str(l.details),kiSolution:str(l.kiSolution),steps:str(l.steps),difficulty:['Einfach','Mittel','Fortgeschritten'].includes(l.difficulty)?l.difficulty:'',prompt:str(l.prompt),nextStep:str(l.nextStep,800),owner:str(l.owner,100),due:day(l.due),meeting:day(l.meeting),skulls:'💀'.repeat(typeof l.skulls==='string'?Math.min(5,Math.max(1,(l.skulls.match(/💀/g)||[]).length)):3),archived:l.archived===true,updatedAt:str(l.updatedAt,40),before:optionalNum(l.before),after:optionalNum(l.after),occurrences:optionalNum(l.occurrences),people:optionalNum(l.people)};
 }));
 const bingoMap=new Map(distinct(list(raw.bingo,12).map(x=>({id:id(x.id),done:x.done===true}))).map(x=>[x.id,x.done]));
 const bingo=base.bingo.map(b=>({...b,done:bingoMap.get(b.id)||false}));
 const prints=raw.prints==null?(raw.schema===3?[]:base.prints):distinct(list(raw.prints,500).map(p=>{const text=str(p.text,300).trim();if(!text)throw Error('Leerer Eintrag in Druckliste.');return {id:id(p.id),text,checked:p.checked===true}}));
 const votes=distinct(list(raw.votes,10000).map(v=>({id:id(v.id),logId:id(v.logId),date:day(v.date)||''})));
 return {schema:3,logs,bingo,prints,votes,settings:{goal:raw.settings?.goal==null?base.settings.goal:Math.max(1,num(raw.settings.goal)),meetingDate:day(raw.settings?.meetingDate)||base.settings.meetingDate}};
}
export function calculate(before,after,occurrences,people){return num(Math.max(0,num(before)-num(after))*num(occurrences,1000)*num(people,1000))}
export function stats(state){const active=state.logs.filter(l=>!l.archived);const solved=active.filter(l=>l.status==='geloest');return {active:active.length,open:active.filter(l=>l.status==='offen').length,work:active.filter(l=>l.status==='arbeit').length,solved:solved.length,confirmed:solved.filter(l=>l.confirmed).reduce((a,l)=>a+l.actualMins,0),potential:active.filter(l=>!l.confirmed).reduce((a,l)=>a+l.savedMins,0),bingo:CATEGORIES.map((_,i)=>state.bingo.some(b=>b.id===String(i+1)&&b.done)||solved.some(l=>l.category===i+1))}}
export const formatTime=n=>{let v=Math.round(n||0);return `${Math.floor(v/60)} Std. ${String(v%60).padStart(2,'0')} Min.`};
export const formatDate=d=>d?d.split('-').reverse().join('.'):'—';
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function mergeImport(current,incoming){
 const out=structuredClone(current);let added=0,skipped=0;
 for(const key of ['logs','prints','votes']){
   const known=new Map(out[key].map(v=>[v.id,v]));
   for(const v of incoming[key]){if(!known.has(v.id)){out[key].push(v);known.set(v.id,v);added++}else if(key==='prints'&&known.get(v.id).text===v.text){known.get(v.id).checked ||= v.checked;}else if(!eq(known.get(v.id),v))skipped++;}
 }
 out.bingo=out.bingo.map(b=>({...b,done:b.done||incoming.bingo.find(x=>x.id===b.id)?.done===true}));
 return {state:normalize(out),added,skipped};
}
// Optimistic three-way merge. Disjoint edits are preserved; conflicting edits are never overwritten.
export function mergeThree(base,local,remote){
 const result=defaults(),conflicts=[];
 for(const key of ['logs','bingo','prints','votes']){
   const bm=new Map(base[key].map(x=>[x.id,x])),lm=new Map(local[key].map(x=>[x.id,x])),rm=new Map(remote[key].map(x=>[x.id,x]));
   result[key]=[];
   for(const k of new Set([...bm.keys(),...lm.keys(),...rm.keys()])){
      const b=bm.get(k),l=lm.get(k),r=rm.get(k);let picked;
      if(eq(l,r)||eq(r,b))picked=l;else if(eq(l,b))picked=r;else{conflicts.push(key+': '+k);continue;}
      if(picked!==undefined)result[key].push(picked);
   }
 }
 for(const k of ['goal','meetingDate']){
   const b=base.settings[k],l=local.settings[k],r=remote.settings[k];
   if(l===r||r===b)result.settings[k]=l;else if(l===b)result.settings[k]=r;else conflicts.push('settings: '+k);
 }
 return conflicts.length?{conflicts}:{state:normalize(result),conflicts:[]};
}
export function csvCell(value){let s=String(value??'');if(/^[\s\uFEFF]*[=+\-@]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
export function csv(state){return '\uFEFF'+[['Titel','Bereich','Standort','Kategorie','Status','Potenzial Min./Monat','Bestätigt Min./Monat','Beschreibung','Lösung','Prompt','Nächster Schritt','Verantwortlich','Fällig','Archiviert'],...state.logs.map(l=>[l.taskDesc,l.colleague,l.site,CATEGORIES[l.category-1]?.[1]||'',STATUS[l.status],l.savedMins,l.confirmed?l.actualMins:'',l.details,l.kiSolution,l.prompt,l.nextStep,l.owner,l.due,l.archived?'Ja':'Nein'])].map(row=>row.map(csvCell).join(';')).join('\r\n')}
export function samples(){
 const a=defaults();const make=(id,taskDesc,category,status,savedMins,details,kiSolution,actualMins=null)=>({id,taskDesc,category,status,savedMins,details,kiSolution,actualMins,confirmed:actualMins!==null,site:'Beide Standorte',colleague:'Team',date:TODAY(),solvedAt:status==='geloest'?TODAY():'',skulls:'💀💀💀'});
 a.logs=[make('demo-1','Das Excel-Monster',2,'geloest',120,'Fünf Excel-Listen jede Woche manuell zusammenführen.','Power Query: Ordner als Quelle, Abfragen zusammenführen und aktualisieren.',105),make('demo-2','Der E-Mail-Krake',1,'offen',45,'Immer wieder ähnliche Antworten formulieren.',''),make('demo-3','Protokoll-Marathon',10,'arbeit',60,'Stichpunkte aus Besprechungen aufbereiten.','Vorlage mit Beschlüssen und nächsten Schritten erstellen.'),make('demo-4','Das Papier-Biest',4,'offen',90,'Vorlagen jedes Mal neu suchen und formatieren.','')];a.logs[2].nextStep='Musterprotokoll mit fiktiven Daten testen';a.logs[0].steps='1. Testdateien in einem Ordner ablegen.\n2. Power Query öffnen und Ordner importieren.\n3. Spalten prüfen und Abfrage speichern.';a.logs[0].prompt='Erkläre mir anhand fiktiver Beispieldaten, wie ich fünf gleich aufgebaute Excel-Dateien mit Power Query zusammenführe.';return normalize(a);
}
