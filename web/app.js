const el = id => document.getElementById(id);
const tableNames = ['Marigold','Saffron','Jasmine','Lotus'];
const traits = ['Courtyard','Heated','Step-free','Heated · Step-free'];
const features = [3,1,2,0];
const seed = [
  ['Rao family',4,3,0],['Cousins',2,0,0],['Mehta family',4,1,1],
  ['Iyer family',3,2,2],['College friends',2,0,2],['Shah family',2,0,3]
];
const key = 'mehfil.roster.v1';
let roster = seed.map(row=>row.slice());
try { const saved = JSON.parse(localStorage.getItem(key)); if (Array.isArray(saved) && saved.every(row=>Array.isArray(row) && typeof row[0]==='string' && Number.isInteger(row[1]) && row[1]>=1 && row[1]<=6 && features[row[3]]!==undefined && Number.isInteger(row[2]) && row[2]>=0 && row[2]<=3 && (features[row[3]] & row[2])===row[2]) && features.every((_,t)=>saved.reduce((sum,r)=>sum+(r[3]===t?r[1]:0),0)<=6)) roster=saved; } catch {}
function item(tag,text,cls) { const n=document.createElement(tag); n.textContent=text; if(cls)n.className=cls; return n; }
const guests = rows => rows.reduce((n,r)=>n+r[1],0);
let version=0;
function invalidate(){version++;el('result').replaceChildren();}
function persist(){localStorage.setItem(key,JSON.stringify(roster));render();}
function message(title,lines=[]){const box=item('div','','notice');box.append(item('strong',title),...lines.map(x=>item('p',x)));el('result').replaceChildren(box);return box;}
function render(){
  el('tables').replaceChildren();el('list').replaceChildren();el('total').textContent=guests(roster)+' / 24';el('parties').textContent=roster.length+' parties';
  tableNames.forEach((name,t)=>{
    const rows=roster.filter(r=>r[3]===t), n=guests(rows);
    const card=item('article','','table'+(features[t]&1?' heated':''));
    const dots=item('div','','dots');dots.setAttribute('aria-hidden','true');
    for(let i=0;i<6;i++) dots.append(item('i','',i<n?'full':''));
    card.append(item('small','TABLE 0'+(t+1)+'  /  '+n+' OF 6'),item('h3',name),item('div',traits[features[t]],'features'),dots,item('p',rows.map(r=>r[0]).join(' · ')||'Open table','names'));
    el('tables').append(card);
  });
  roster.forEach(([name,size,,t],i)=>{
    const row=item('div','','row');const remove=item('button','Remove');remove.setAttribute('aria-label','Remove '+name);
    remove.onclick=()=>{if(!confirm('Remove '+name+' from this plan?'))return; invalidate();roster.splice(i,1);persist();message(name+' removed.');};
    row.append(item('strong',name),item('span',size+' guests'),item('span',tableNames[t]),remove);el('list').append(row);
  });
}
for(let i=1;i<=6;i++)el('size').add(new Option(i,i,i===2,i===2));
el('form').oninput=invalidate;
el('form').onsubmit=async e=>{
  e.preventDefault();invalidate();const revision=version, name=el('name').value.trim();
  if(!name){message('Enter a party name.');return;}
  const party=[name,Number(el('size').value),Number(el('warm').checked)+2*Number(el('access').checked),-1];
  const rows=[...roster,party];if(roster.some(r=>r[0].toLowerCase()===name.toLowerCase())){message('Choose a distinct party name.');return;}
  try{
    const response=await fetch('/solve',{method:'POST',body:rows.map(r=>r.slice(1).join(',')).join('\n')});
    const body=await response.text();if(revision!==version)return;
    if(!response.ok){message('No seating change applied',[body]);return;}
    const plan=JSON.parse(body);
    const moves=roster.flatMap((r,i)=>r[3]===plan[i]?[]:[r[0]+': '+tableNames[r[3]]+' → '+tableNames[plan[i]]]);
    const box=message(name+' → '+tableNames[plan.at(-1)],[moves.length+' existing '+(moves.length===1?'party moves.':'parties move.'),...moves]);
    const apply=item('button','Apply this plan');box.append(apply);
    apply.onclick=()=>{if(revision!==version)return;invalidate();roster=rows.map((r,i)=>[...r.slice(0,3),plan[i]]);persist();el('form').reset();message('Seating plan saved',[name+' is seated at '+tableNames[plan.at(-1)]+'.']);};
  }catch{message('Solver unavailable',['Check that the local server is running, then preview again.']);}
};
window.addEventListener('storage',e=>{if(e.key===key)location.reload();});
el('print').onclick=()=>window.print();
fetch('/runtime').then(r=>r.text()).then(s=>el('runtime').textContent=s).catch(()=>el('runtime').textContent='Runtime unavailable');
render();
