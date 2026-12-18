const el = id => document.getElementById(id);
const solver = window.mehfilSolver ?? {
  async options(payload) {
    const response = await fetch('/options', {method:'POST', body:payload});
    if (!response.ok) throw Error('Preview failed');
    return response.json();
  },
  async runtime() {
    return (await fetch('/runtime')).text();
  }
};
const tableNames = ['Marigold','Saffron','Jasmine','Lotus'];
const traits = ['Courtyard','Heated','Step-free','Heated · Step-free'];
const features = [3,1,2,0];
const seed = [
  ['Rao family',4,3,0],['Cousins',2,0,0],['Mehta family',4,1,1],
  ['Iyer family',3,2,2],['College friends',2,0,2],['Shah family',2,0,3]
];
const key = 'mehfil.plan.v2';
const legacyKey = 'mehfil.roster.v1';
let roster = seed.map(row => row.slice());
let heater = -1;
const featureAt = (table, placement) => features[table] | (table === placement ? 1 : 0);
try {
  const saved = JSON.parse(localStorage.getItem(key)) ??
    {roster: JSON.parse(localStorage.getItem(legacyKey)), heater: -1};
  if ([-1, 2, 3].includes(saved.heater) && Array.isArray(saved.roster) &&
      saved.roster.every(r => Array.isArray(r) && typeof r[0] === 'string' &&
        Number.isInteger(r[1]) && r[1] >= 1 && r[1] <= 6 &&
        Number.isInteger(r[2]) && r[2] >= 0 && r[2] <= 3 &&
        [0,1,2,3].includes(r[3]) && (featureAt(r[3], saved.heater) & r[2]) === r[2]) &&
      features.every((_,t) => saved.roster.reduce((sum,r) => sum + (r[3] === t ? r[1] : 0),0) <= 6)) {
    roster = saved.roster;
    heater = saved.heater;
  }
} catch {}
function item(tag,text,cls) { const n=document.createElement(tag); n.textContent=text; if(cls)n.className=cls; return n; }
const guests = rows => rows.reduce((n,r)=>n+r[1],0);
let version=0;
function invalidate(){version++;el('result').replaceChildren();}
function persist(){localStorage.setItem(key,JSON.stringify({roster,heater}));render();}
function message(title,lines=[]){const box=item('div','','notice');box.append(item('strong',title),...lines.map(x=>item('p',x)));el('result').replaceChildren(box);return box;}
function render(){
  el('tables').replaceChildren();el('list').replaceChildren();el('total').textContent=guests(roster)+' / 24';el('parties').textContent=roster.length+' parties';
  tableNames.forEach((name,t)=>{
    const rows=roster.filter(r=>r[3]===t), n=guests(rows);
    const card=item('article','','table'+(featureAt(t,heater)&1?' heated':''));
    const dots=item('div','','dots');dots.setAttribute('aria-hidden','true');
    for(let i=0;i<6;i++) dots.append(item('i','',i<n?'full':''));
    card.append(item('small','TABLE 0'+(t+1)+'  /  '+n+' OF 6'),item('h3',name),item('div',traits[featureAt(t,heater)]+(heater===t?' / spare heater':''),'features'),dots,item('p',rows.map(r=>r[0]).join(' · ')||'Open table','names'));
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
    const options=await solver.options(rows.map(r=>r.slice(1).join(',')).join('\n'));
    if(revision!==version)return;
    showOptions(rows,options,revision);
  }catch{message('Solver unavailable',['Reload the page and preview again.']);}
};
function movement(rows,plan) {
  return rows.flatMap(([name,,,from],i) =>
    from >= 0 && from !== plan[i] ? [name+' · '+tableNames[from]+' → '+tableNames[plan[i]]] : []);
}
function explain(option) {
  const labels=['a seat','heating','step-free access','heat and step-free access'];
  if(option.mask<0)return 'The parties cannot fit together across the compatible tables.';
  return option.required+' guests need '+labels[option.mask]+'. This layout provides '+option.available+' matching seats.';
}
function showOptions(rows,options,revision) {
  const result=el('result');
  const incoming=rows.at(-1)[0];
  result.replaceChildren(item('h2','One heater, three layouts'));
  result.append(item('p','Compare seating for '+incoming+' with the '+guests(rows.slice(0,-1))+' guests already seated.'));
  const grid=item('div','','options');
  result.append(grid);
  options.sort((a,b)=>Number(b.heater===heater)-Number(a.heater===heater));
  for(const option of options){
    const current=option.heater===heater;
    const card=item('article','',option.plan?'option feasible':'option');
    const title=option.heater<0?'Spare in storage':'Spare at '+tableNames[option.heater];
    card.append(item('small',current?'CURRENT LAYOUT':'ALTERNATIVE'),item('h3',title));
    const need=rows.at(-1)[2];
    const matchingTables=features.filter((_,t)=>(featureAt(t,option.heater)&need)===need).length;
    const demand=rows.filter(r=>(r[2]&need)===need).reduce((n,r)=>n+r[1],0);
    const seats=matchingTables*6;
    const capacity=item('div','','capacity');
    capacity.append(item('b',String(seats)),item('span','matching seats / '+demand+' needed'));
    const bar=document.createElement('meter');
    bar.min=0; bar.max=24; bar.value=seats;
    bar.setAttribute('aria-label',seats+' of 24 seats match the arriving party’s requirements');
    capacity.append(bar);
    card.append(capacity);
    grid.append(card);
    if(!option.plan){
      card.append(item('strong','Cannot seat everyone'),item('p',explain(option)));
      continue;
    }
    const moves=movement(rows,option.plan);
    card.append(item('strong',incoming+' → '+tableNames[option.plan.at(-1)]),
      item('p',moves.length+' existing '+(moves.length===1?'party moves.':'parties move.')));
    for(const move of moves)card.append(item('div',move,'move'));
    const apply=item('button',current?'Apply this plan':'Confirm setup & seat party','primary');
    if(!current){
      const label=item('label','','setup');
      const checked=document.createElement('input');
      checked.type='checkbox';
      label.append(checked,document.createTextNode(option.heater<0?'Spare heater returned to storage':'Venue staff confirmed heating at '+tableNames[option.heater]));
      apply.disabled=true;
      checked.onchange=()=>{apply.disabled=!checked.checked;};
      card.append(label);
    }
    apply.onclick=()=>{
      if(revision!==version)return;
      invalidate();
      heater=option.heater;
      roster=rows.map((r,i)=>[...r.slice(0,3),option.plan[i]]);
      persist();
      el('form').reset();
      message('Seating plan saved',[incoming+' is seated at '+tableNames[option.plan.at(-1)]+'.',title+'.']);
    };
    card.append(apply);
  }
  result.scrollIntoView({block:'start'});
}
el('example').onclick=()=>{
  el('name').value='Sen family';
  el('size').value='3';
  el('warm').checked=true;
  el('access').checked=true;
  el('form').requestSubmit();
};
window.addEventListener('storage',e=>{if(e.key===key)location.reload();});
el('print').onclick=()=>window.print();
solver.runtime().then(s=>el('runtime').textContent=s).catch(()=>el('runtime').textContent='Runtime unavailable');
render();
