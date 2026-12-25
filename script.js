const $=id=>document.getElementById(id);
const EQUATIONS=[
 {title:'Making Water',hint:'Start with 2 H2 — then the oxygen and water fall into place.',
  left:[{f:'H2',atoms:{H:2}},{f:'O2',atoms:{O:2}}],right:[{f:'H2O',atoms:{H:2,O:1}}]},
 {title:'Burning Methane',hint:'Carbon first, then hydrogen, then count the oxygen last.',
  left:[{f:'CH4',atoms:{C:1,H:4}},{f:'O2',atoms:{O:2}}],right:[{f:'CO2',atoms:{C:1,O:2}},{f:'H2O',atoms:{H:2,O:1}}]},
 {title:'Making Ammonia (Haber Process)',hint:'One N2 makes two NH3 — how many H2 does that need?',
  left:[{f:'N2',atoms:{N:2}},{f:'H2',atoms:{H:2}}],right:[{f:'NH3',atoms:{N:1,H:3}}]},
 {title:'Rusting Iron',hint:'Fe2O3 has 3 oxygens, so you will need an even multiple — try 2 Fe2O3.',
  left:[{f:'Fe',atoms:{Fe:1}},{f:'O2',atoms:{O:2}}],right:[{f:'Fe2O3',atoms:{Fe:2,O:3}}]},
 {title:'Burning Propane',hint:'Balance C, then H, then O. The oxygen coefficient is the biggest number here.',
  left:[{f:'C3H8',atoms:{C:3,H:8}},{f:'O2',atoms:{O:2}}],right:[{f:'CO2',atoms:{C:1,O:2}},{f:'H2O',atoms:{H:2,O:1}}]}];
let idx=0,coefs=[],solvedSet=new Set(),attempts=0;
function fmt(f){return f.replace(/(\d+)/g,'<sub>$1</sub>');}
function load(){const eq=EQUATIONS[idx];
 coefs=eq.left.concat(eq.right).map(()=>1);
 $('eqTitle').textContent=eq.title;$('progress').textContent=(idx+1)+' / '+EQUATIONS.length;
 render();}
function counts(){const eq=EQUATIONS[idx],L={},R={};
 eq.left.forEach((t,i)=>Object.entries(t.atoms).forEach(([a,n])=>L[a]=(L[a]||0)+n*coefs[i]));
 eq.right.forEach((t,i)=>Object.entries(t.atoms).forEach(([a,n])=>R[a]=(R[a]||0)+n*coefs[eq.left.length+i]));
 return{L,R};}
function term(t,i){return '<span class="eq-term"><span class="coef"><button data-inc="'+i+'" aria-label="Increase">+</button><b>'+coefs[i]+'</b><button data-dec="'+i+'" aria-label="Decrease">−</button></span><span>'+fmt(t.f)+'</span></span>';}
function render(){const eq=EQUATIONS[idx];
 $('equation').innerHTML=eq.left.map((t,i)=>term(t,i)).join('<span class="eq-op">+</span>')+
  '<span class="eq-op">→</span>'+eq.right.map((t,i)=>term(t,eq.left.length+i)).join('<span class="eq-op">+</span>');
 document.querySelectorAll('[data-inc]').forEach(b=>b.onclick=()=>{const i=+b.dataset.inc;coefs[i]=Math.min(12,coefs[i]+1);render();});
 document.querySelectorAll('[data-dec]').forEach(b=>b.onclick=()=>{const i=+b.dataset.dec;coefs[i]=Math.max(1,coefs[i]-1);render();});
 const{L,R}=counts();const atoms=[...new Set([...Object.keys(L),...Object.keys(R)])];
 $('atoms').innerHTML='<tr><th>Atom</th><th>Left side</th><th>Right side</th><th>Status</th></tr>'+
  atoms.map(a=>{const ok=(L[a]||0)===(R[a]||0);
   return '<tr><td><strong>'+a+'</strong></td><td>'+(L[a]||0)+'</td><td>'+(R[a]||0)+'</td><td class="'+(ok?'ok':'no')+'">'+(ok?'✓ Balanced':'✗ Not yet')+'</td></tr>';}).join('');
 $('solved').textContent=solvedSet.size;$('attempts').textContent=attempts;}
function isBalanced(){const{L,R}=counts();
 return[...new Set([...Object.keys(L),...Object.keys(R)])].every(a=>(L[a]||0)===(R[a]||0));}
$('checkBtn').onclick=()=>{attempts++;
 if(isBalanced()){solvedSet.add(idx);
  $('status').className='status ok';
  $('status').textContent=solvedSet.size===EQUATIONS.length?
   '★ All 5 equations balanced — chemistry champion!':
   '✓ Perfectly balanced! '+solvedSet.size+' of '+EQUATIONS.length+' solved. Try the next one.';}
 else{$('status').className='status bad';
  $('status').textContent='Not balanced yet — check the red rows in the atom table and adjust.';}
 render();};
$('hintBtn').onclick=()=>{$('status').className='status';$('status').textContent='Hint: '+EQUATIONS[idx].hint;};
$('nextBtn').onclick=()=>{idx=(idx+1)%EQUATIONS.length;load();
 $('status').className='status';$('status').textContent='New equation — balance every atom.';};
$('prevBtn').onclick=()=>{idx=(idx-1+EQUATIONS.length)%EQUATIONS.length;load();};
load();
