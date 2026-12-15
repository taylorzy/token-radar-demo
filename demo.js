"use strict";
const $ = selector => document.querySelector(selector);
const state = {view:"rank",sort:"cap",desc:true,pins:new Set(),current:1,tab:"Allocation"};
const defaults = {capital:1000,days:30,cash:5,labor:20,reward:0};
let scenario = {...defaults};
const byId = id => examples.find(row => row.id===id);
const millions = value => `$${value.toFixed(1)}M`;
const dollars = value => value.toLocaleString("en-US",{style:"currency",currency:"USD"});
const tone = value => value < 0 ? "negative" : "positive";
const stressOrder = [...examples].sort((a,b)=>b.stress-a.stress);
const open = examples.filter(row=>row.entry==="Open");
const columns = {id:"Rank",name:"Protocol",cap:"Implied cap",tvl:"TVL",growth:"7d growth",stress:"Test cap",entry:"New entry",net:"Net vs cash"};
const headings = {
  rank:["Valuation ranking","Explore fictional launch values and compare the cost of participation."],
  allocation:["Allocation shortlist","Explore routes with open entry. Adjust the scenario to compare each one with holding cash."],
  peers:["Traded sample","Each pair represents a fictional prediction and a fictional observation in the chart."],
  model:["Model illustration","Explore how to read a prediction error using the simulated traded sample."],
  ledger:["Accounting & comparison","Review all fictional candidates and their access conditions. Pin up to four for comparison."]
};
for(const key of ["entry","exit","sector"]){
  for(const value of new Set(examples.map(row=>row[key]))) $("#"+key).add(new Option(value,value));
  $("#"+key).onchange=renderBoard;
}
$("#search").oninput=renderBoard;
function plan(row){
  const {capital,days,cash,labor,reward}=scenario;
  const interest=capital*row.rate/100*days/365;
  const delay={Instant:0,Queue:3,Lock:14}[row.exit];
  const alternative=capital*cash/100*(days+delay)/365;
  const work=labor*row.hours;
  const cost=alternative+work+row.fees-interest;
  return {interest,delay,alternative,work,net:reward-cost,threshold:Math.max(0,cost)};
}
function visibleRows(){
  const q=$("#search").value.trim().toLowerCase();
  const rows=state.view==="allocation"?open:examples;
  return rows.filter(row=>[row.name,row.sector,row.chain].join(" ").toLowerCase().includes(q)
    && ["entry","exit","sector"].every(k=>!$("#"+k).value || $("#"+k).value===row[k]))
    .sort((a,b)=>{
      if(state.sort==="net" && (a.entry==="Open")!==(b.entry==="Open")) return a.entry==="Open"?-1:1;
      const metric=r=>state.sort==="net"?plan(r).net:r[state.sort];
      const x=metric(a), y=metric(b);
      return (typeof x==="string"?x.localeCompare(y):x-y)*(state.desc?-1:1);
    });
}
const entryTone = r => ({Open:"positive",Conditional:"warn",Closed:"negative"})[r.entry];
const action = r => r.entry==="Closed"?"Review exit only":r.entry==="Conditional"?"Check eligibility":({Instant:"Review fees",Queue:"Check exit queue",Lock:"Review lock period"})[r.exit];
const button = (r,label=r.name,tab="Allocation",cls="name") =>
  `<button class="${cls}" data-id="${r.id}" data-tab="${tab}">${label}</button>`;
function nameCell(r){
  const pinned=state.pins.has(r.id);
  return `${button(r)}<button class="pin" data-pin="${r.id}" aria-pressed="${pinned}" aria-label="Pin ${r.name}">${pinned?"Unpin":"Pin"}</button><small>${r.sector} · ${r.chain}</small>`;
}
function primaryChart(){
  return `<svg viewBox="0 0 320 140" role="img" aria-label="Fictional predicted versus observed values from zero to 80 million dollars">
  ${[0,20,40,60,80].map(x=>`<path stroke="#31455c" d="M${36+x*3.35} 8v108 M36 ${116-x*1.35}h268"/><text x="${36+x*3.35}" y="133" text-anchor="middle">$${x}M</text>${x%40?"":`<text x="33" y="${119-x*1.35}" text-anchor="end">$${x}M</text>`}`).join("")}
  <path d="M36 116L304 8" stroke="#ffd08b" stroke-width="1.5" stroke-dasharray="4 4"/>
  ${peers.map(([name,p,o])=>`<circle cx="${36+p*3.35}" cy="${116-o*1.35}" r="3" fill="#68dfce" opacity=".85"><title>${name} · ${millions(p)} predicted · ${millions(o)} observed</title></circle>`).join("")}</svg>`;
}
const errorRatio=(p,o)=>Math.max(p/o,o/p);
function overview(){
  const counts=[open.length,peers.length,examples.filter(r=>r.entry==="Conditional").length,examples.filter(r=>r.entry==="Closed").length];
  const total=examples.length+peers.length;
  const ratios=peers.map(([,p,o])=>errorRatio(p,o)).sort((a,b)=>a-b);
  const middle=Math.floor(ratios.length/2);
  const median=ratios.length%2?ratios[middle]:(ratios[middle-1]+ratios[middle])/2;
  return `<div class="panel">
    <div class="split"><h2>${total} protocols accounted for</h2><button class="link" data-view="ledger">Review entries</button></div>
    <svg class="distribution" viewBox="0 0 ${total} 1" preserveAspectRatio="none" aria-hidden="true">${counts.map((n,i)=>`<rect x="${counts.slice(0,i).reduce((a,b)=>a+b,0)}" width="${n}" height="1" fill="${["#68dfce","#829fcb","#ffd08b","#ffa895"][i]}"/>`).join("")}</svg>
    <div class="legend">${["Open entry","Traded sample","Conditional","Closed"].map((s,i)=>`<span>${s}<b>${counts[i]}</b></span>`).join("")}</div>
    <p class="note"><b>${examples.length} ranked</b> · ${open.length} open routes · <span class="warn">${examples.length-open.length} restricted</span><small>Traded examples appear only in the chart and sample table.</small></p></div>
    <div class="panel analysis"><div class="plot"><h2>Predicted vs observed market cap</h2>${primaryChart()}<small>Predicted → · Observed ↑ · <span class="warn">Dashed line = exact match</span></small></div>
    <div class="stack"><div class="split"><h2>How large were the misses?</h2><button class="link" data-view="peers">View pairs</button></div>
    <p class="muted">${peers.length} simulated peers · Lower is better</p>
    <table class="mini"><thead><tr><th>Error factor</th><th class="num">Median</th><th class="num">90th pct.</th></tr></thead><tbody>
    <tr><td>Illustrative predictions</td><td class="num accent"><b>${median.toFixed(2)}×</b></td><td class="num warn"><b>${ratios[Math.ceil(.9*ratios.length)-1].toFixed(2)}×</b></td></tr></tbody></table>
    <p class="note">Each dot is a made-up pair. A point above the line means the prediction was too low.</p>
    <button class="link" data-view="model">How to read the estimates</button></div></div>`;
}
function mark(r){
  return `<svg viewBox="0 0 144 30" role="img" aria-label="Implied ${millions(r.cap)}, test ${millions(r.stress)}"><path d="M4 0v30M72 0v30M140 0v30" stroke="#31455c"/><path d="M4 15h${r.cap*1.7}" stroke="#395670" stroke-width="7"/><path d="M${4+r.stress*1.7} 6v18" stroke="#ffd08b" stroke-width="2"/><circle cx="${4+r.cap*1.7}" cy="15" r="4" fill="#68dfce" stroke="#0d1826"/></svg>`;
}
function sortButton(key,label=columns[key]){
  return `<button class="sort" data-sort="${key}">${label}${state.sort===key?(state.desc?" ↓":" ↑"):""}</button>`;
}
function rankTable(rows){
  const headers=[["id"],["name","Category · chain"],["cap","Click for details"],["tvl",sortButton("growth")+" · age"],[null,"$0 · $40M · $80M"],["stress","Test cap"],["entry","Exit constraint"],["net","After labor"],[null,"Route or eligibility"]];
  const numeric=[2,3,5,7];
  return `<div class="scroll"><table class="rank"><thead><tr>
    ${headers.map(([k,sub],i)=>`<th class="${numeric.includes(i)?"num":""}" ${k && state.sort===k?`aria-sort="${state.desc?"descending":"ascending"}"`:""}>${k?sortButton(k,i===5?"Test rank":columns[k]):i===4?"Stress test":"Next check"}<small>${sub||""}</small></th>`).join("")}</tr></thead>
    <tbody>${rows.map(r=>{
      const next=stressOrder.indexOf(r)+1;
      const {net}=plan(r);
      return `<tr><td>#${r.id}</td><td>${nameCell(r)}</td>
      <td data-label="Implied cap" class="num">${button(r,millions(r.cap),"Model detail","link")}</td>
      <td data-label="TVL" class="num">${millions(r.tvl)}<small>${r.growth>0?"+":""}${r.growth}% · ${r.age}d</small></td>
      <td data-label="Stress test">${mark(r)}</td>
      <td data-label="Test rank" class="num"><b class="${next>r.id?"warn":""}">${next===r.id?"Stays #"+next:"#"+r.id+" → #"+next}</b><small>${millions(r.stress)}</small></td>
      <td data-label="New entry"><b class="${entryTone(r)}">${r.entry}</b><small>${r.exit}</small></td>
      <td data-label="Net vs cash" class="num">${r.entry==="Open"?`<b class="${tone(net)}">${dollars(net)}</b><small>${r.rate}% APR</small>`:"—<small>Restricted</small>"}</td>
      <td>${button(r,action(r),"Route research")}<small>${r.hours*60} min · ${dollars(r.fees)} fees</small></td></tr>`;
    }).join("")}</tbody></table></div>`;
}
function summary(r){
  const p=plan(r);
  const items=[["Operating yield",p.interest],["Assumed reward",scenario.reward],["Fees",-r.fees],["Cash alternative",-p.alternative],["Labor",-p.work]];
  return `<div class="stack"><div class="split"><h2>${r.name} · ${r.sector}</h2><b class="${entryTone(r)}">${r.entry}</b></div>
    <p class="muted">${r.chain} · ${r.rate}% APR · ${r.exit} · ${p.delay} extra days to exit</p>
    ${r.entry!=="Open"?'<p class="warn">Restricted entry. This calculation is hypothetical only.</p>':""}
    <div class="split note"><div><b class="amount ${tone(p.net)}">${dollars(p.net)}</b><small>Net vs cash after labor</small></div>
    <div class="num"><b class="amount">${dollars(p.threshold)}</b><small>Total reward to break even</small></div></div>
    <div class="note">${items.map(([label,v])=>`<p class="split"><span>${label}</span><b class="${tone(v)}">${dollars(v)}</b></p>`).join("")}</div>
    <p class="note muted">Simple interest accrues during the hold. Cash earns interest through the exit period too. Each scenario uses a flat fee and ${r.hours*60} minutes of work.</p></div>`;
}
function inputs(){
  const labels={capital:"Capital ($)",days:"Hold (days)",cash:"Cash APR (%)",labor:"Labor ($/h)",reward:"Reward ($)"};
  return `<section class="panel stack"><div class="split"><h2>Scenario inputs</h2><button class="link" data-action="reset">Reset scenario</button></div>
    <div class="fields">${Object.entries(labels).map(([k,label])=>`<label>${label}<input data-input="${k}" type="number" value="${scenario[k]}" min="${k==="days"?1:0}" step="${k==="days"?1:"any"}" max="${k==="days"?3650:k==="cash"?100:100000000}" required></label>`).join("")}</div>
    <small>Changes apply to every route. Each calculation uses the full capital amount. No funds move.</small></section>`;
}
function allocationTable(rows){
  if(!rows.some(r=>r.id===state.current)) state.current=rows[0].id;
  const r=byId(state.current);
  return `<div class="pair"><section class="panel stack"><h2>Wallet reward needed to match cash</h2>
    <div class="scroll"><table><thead><tr><th>Protocol &amp; exit</th><th class="num">Required</th><th class="num">Before labor</th><th class="num">${sortButton("net")}</th></tr></thead>
    <tbody>${rows.map(row=>{
      const p=plan(row);
      return `<tr class="${row.id===r.id?"selected":""}"><td><button class="name" data-pick="${row.id}">${row.name}</button><small>${row.exit} · ${row.rate}% APR</small></td><td class="num">${dollars(p.threshold)}</td><td class="num">${dollars(p.net+p.work)}</td><td class="num ${tone(p.net)}">${dollars(p.net)}</td></tr>`;
    }).join("")}</tbody></table></div></section>
    <section class="panel stack">${summary(r)}${button(r,"Inspect farming plan","Route research","link")}</section></div>`;
}
function table(headers,rows){
  return `<div class="scroll"><table><thead><tr>${headers.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(cell=>`<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function renderBoard(){
  const board=$("#board");
  if(state.view==="peers"){
    board.innerHTML=table(["Simulated peer","Prediction","Observation","Error factor"],peers.map(([name,p,o])=>[name,millions(p),millions(o),errorRatio(p,o).toFixed(2)+"×"]));
    return;
  }
  if(state.view==="model"){
    board.innerHTML=`<section class="pair"><div class="panel stack"><h2>Reading the chart</h2>${primaryChart()}<small>Horizontal axis · Prediction &nbsp; Vertical axis · Observation</small></div>
    <div class="panel stack"><h2>Example · Almond Bell</h2><p>The simulated prediction is $4M. The observation is $8M. Divide the larger value by the smaller one for a 2× error. Reversing the pair gives the same error factor.</p>
    <p>The median splits the ordered errors in half. The 90th percentile shows how far the larger misses go.</p>
    <p class="note">The ranking uses preset examples. Changing a scenario affects participation costs and leaves those estimates alone. The simulated errors say nothing about the competition model’s accuracy.</p><button class="link" data-view="peers">Inspect all pairs</button></div></section>`;
    return;
  }
  $("#compare").textContent=`Compare (${state.pins.size}/4)`;
  const rows=visibleRows();
  if(!rows.length){
    board.innerHTML='<p class="empty" role="status">No matches. <button class="link" data-action="clear">Clear filters</button></p>';
    return;
  }
  if(state.view==="allocation"){
    if(!$("#allocation-results")) board.innerHTML='<div id="allocation-results"></div>'+inputs();
    $("#allocation-results").innerHTML=allocationTable(rows);
    return;
  }
  const banner=`<div class="scenario"><span><b>Scenario</b> · ${dollars(scenario.capital)} per route · ${scenario.days}d hold · ${scenario.cash}% cash APR · ${dollars(scenario.labor)}/h labor</span>
    <span role="status">${rows.length} shown · <span class="accent">● Implied cap</span> · <span class="warn">│ Test cap</span></span><button data-view="allocation" class="link">Inspect costs &amp; edit</button></div>`;
  if(state.view==="ledger"){
    board.innerHTML=banner+table([sortButton("name"),"Sector","Chain",sortButton("entry"),"Exit",sortButton("cap")],rows.map(r=>[nameCell(r),r.sector,r.chain,r.entry,r.exit,millions(r.cap)]));
  }else{
    board.innerHTML=banner+rankTable(rows);
  }
}
function render(){
  const [title,copy]=headings[state.view];
  document.querySelectorAll("nav button").forEach(b=>b.dataset.view===state.view?b.setAttribute("aria-current","page"):b.removeAttribute("aria-current"));
  $("#intro").innerHTML=`<div><h1>${title}</h1><p>${copy}</p></div><div class="totals"><span><b>${examples.length}</b> ranked</span><span><b>${open.length}</b> open</span><span><b>${peers.length}</b> traded peers</span></div>`;
  $("#overview").innerHTML=state.view==="rank"?overview():"";
  $("#tools").hidden=["model","peers"].includes(state.view);
  $("#entry").hidden=$("#compare").hidden=state.view==="allocation";
  $("#mobile-sort").hidden=state.view!=="rank";
  $("#mobile-sort").value=state.sort+(state.desc?"-":"+");
  $("#board").replaceChildren();
  renderBoard();
}
function detailPage(r){
  const tab=state.tab;
  const tabs=["Allocation","Model detail","Route research","Scenario lab"];
  const route={Instant:"Simulate an immediate withdrawal and subtract the flat fee.",Queue:"Request withdrawal and allow three extra days for settlement.",Lock:"Allow a 14-day cooldown after the holding period."}[r.exit];
  const task={Vaults:"Record mock vault shares",Lending:"Record a simulated loan deposit",Liquidity:"Record a simulated liquidity position",Staking:"Record a mock stake"}[r.sector];
  const pages={
    "Allocation":()=>`<div class="pair"><div class="panel">${summary(r)}</div><div class="stack panel"><h2>${action(r)}</h2><p>${route}</p><p class="muted">A launch valuation does not determine a participant’s reward. The example sets the reward to zero until you change it.</p>${button(r,"Edit assumptions","Scenario lab","link")}</div></div>`,
    "Model detail":()=>`<div class="pair"><section class="panel stack"><h2>Implied market cap · ${millions(r.cap)}</h2>${mark(r)}<p>${millions(r.tvl)} locked · ${r.growth}% weekly change · ${r.age} days tracked</p></section><section class="panel stack"><h2>What the value means</h2><p>The preset cap equals ${(100*r.cap/r.tvl).toFixed(1)}% of simulated TVL. This ratio describes the example.</p><p>The alternate value of ${millions(r.stress)} puts ${r.name} at rank #${stressOrder.indexOf(r)+1} when every row switches to its test value.</p><small>Both values are fictional. No forecasting model runs here.</small></section></div>`,
    "Route research":()=>`<div class="panel stack"><h2>Farming plan · ${r.sector}</h2><p class="${entryTone(r)}">${r.entry==="Open"?"Open in the simulation":r.entry==="Closed"?"Closed to new positions. Only the exit is illustrated.":"Conditional entry. Assume eligibility only for this exercise."}</p>
      <ol><li>Review the fictional ${r.chain} route and its ${dollars(r.fees)} fee budget.</li>${r.entry==="Closed"?"":`<li>${task} for ${dollars(scenario.capital)} in the scenario.</li><li>Track ${scenario.days} days at ${r.rate}% annual interest.</li>`}<li>${route}</li></ol>
      <p>Allow ${r.hours*60} minutes of work. The simulation ignores price changes, loss of principal and changes in rates.</p></div>`,
    "Scenario lab":()=>`<div class="stack">${inputs()}<div id="live" aria-live="polite">${summary(r)}</div></div>`
  };
  $("#detail").innerHTML=`<h1 id="detail-name">${r.name}</h1><p class="muted">${r.sector} · ${r.chain} · Valuation rank #${r.id}</p>
    <div class="tabs">${tabs.map(t=>`<button data-id="${r.id}" data-tab="${t}" aria-pressed="${t===tab}">${t}</button>`).join("")}</div>${pages[tab]()}`;
}
function resetFilters(){
  for(const k of ["search","entry","exit","sector"]) $("#"+k).value="";
}
function showComparison(){
  const rows=[...state.pins].map(byId);
  $("#detail").innerHTML=`<h1 id="detail-name">Compare protocols</h1><p class="muted">Use Pin beside each name to compare up to four protocols. Unpin one to free a slot.</p>${rows.length?table(["Protocol","TVL","Cap","Test cap","Entry","Exit","Net vs cash"],rows.map(r=>[r.name,millions(r.tvl),millions(r.cap),millions(r.stress),r.entry,r.exit,r.entry==="Open"?dollars(plan(r).net):"—"])):""}`;
  $("dialog").showModal();
}
function exportRows(){
  const lines=[["Fictional protocol","Sector","Chain","TVL USD millions","Implied cap USD millions","Test cap USD millions","Entry","Exit","Net vs cash USD"],
    ...visibleRows().map(r=>[r.name,r.sector,r.chain,r.tvl,r.cap,r.stress,r.entry,r.exit,r.entry==="Open"?plan(r).net.toFixed(2):""])];
  const link=document.createElement("a");
  link.download="token-radar-simulated.csv";
  link.href=URL.createObjectURL(new Blob([lines.map(row=>row.join(",")).join("\r\n")],{type:"text/csv"}));
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
const mobile=document.createElement("select");
mobile.className="mobile-sort";
mobile.id="mobile-sort";
mobile.setAttribute("aria-label","Sort results");
for(const [key,label] of Object.entries(columns)){
  mobile.add(new Option(label+" ↓",key+"-"));
  mobile.add(new Option(label+" ↑",key+"+"));
}
mobile.onchange=()=>{
  state.sort=mobile.value.slice(0,-1);
  state.desc=mobile.value.endsWith("-");
  renderBoard();
};
$("#tools").prepend(mobile);
document.addEventListener("click",event=>{
  const b=event.target.closest("button");
  if(!b) return;
  const {view,id,tab,pin,sort,action,pick}=b.dataset;
  if(view){
    resetFilters();
    state.view=view;
    state.sort=view==="allocation"?"net":"cap";
    state.desc=true;
    render();
    window.scrollTo(0,0);
  }else if(id){
    state.current=Number(id);
    state.tab=tab;
    detailPage(byId(state.current));
    const dialog=$("dialog");
    if(!dialog.open) dialog.showModal();
    else $(".tabs [aria-pressed=true]").focus();
    dialog.scrollTop=0;
  }else if(pick){
    state.current=Number(pick);
    renderBoard();
  }else if(pin){
    const key=Number(pin);
    if(state.pins.has(key)) state.pins.delete(key);
    else if(state.pins.size<4) state.pins.add(key);
    else return showComparison();
    renderBoard();
    $(`[data-pin="${key}"]`).focus({preventScroll:true});
  }else if(sort){
    state.desc=state.sort===sort?!state.desc:!["name","entry","id"].includes(sort);
    state.sort=sort;
    mobile.value=state.sort+(state.desc?"-":"+");
    renderBoard();
    $(`[data-sort="${sort}"]`).focus({preventScroll:true});
  }else if(action==="clear"){
    resetFilters(); renderBoard();
  }else if(action==="close") $("dialog").close();
  else if(action==="compare") showComparison();
  else if(action==="export") exportRows();
  else if(action==="reset"){
    scenario={...defaults};
    render();
    if($("dialog").open) detailPage(byId(state.current));
  }
});
document.addEventListener("focusout",e=>{
  const input=e.target;
  if(input.dataset.input && !input.validity.valid) input.value=scenario[input.dataset.input];
});
document.addEventListener("input",e=>{
  const input=e.target;
  if(!input.dataset.input || !input.validity.valid) return;
  scenario[input.dataset.input]=input.valueAsNumber;
  const live=$("#live");
  if(live) live.innerHTML=summary(byId(state.current));
  if($("#allocation-results")) {
    document.querySelectorAll("#board [data-input]").forEach(el=>{
      if(el!==input) el.value=scenario[el.dataset.input];
    });
  }
  renderBoard();
});
render();
