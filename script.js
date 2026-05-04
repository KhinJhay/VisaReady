const COUNTRIES=[
  ['Afghanistan','AF'],['Albania','AL'],['Algeria','DZ'],['Angola','AO'],['Argentina','AR'],
  ['Australia','AU'],['Austria','AT'],['Bangladesh','BD'],['Belgium','BE'],['Brazil','BR'],
  ['Cameroon','CM'],['Canada','CA'],['Chile','CL'],['China','CN'],['Colombia','CO'],
  ['Croatia','HR'],['Czech Republic','CZ'],['Denmark','DK'],['Egypt','EG'],['Ethiopia','ET'],
  ['Finland','FI'],['France','FR'],['Germany','DE'],['Ghana','GH'],['Greece','GR'],
  ['Hungary','HU'],['India','IN'],['Indonesia','ID'],['Iran','IR'],['Iraq','IQ'],
  ['Ireland','IE'],['Israel','IL'],['Italy','IT'],['Jamaica','JM'],['Japan','JP'],
  ['Jordan','JO'],['Kenya','KE'],['Lebanon','LB'],['Malaysia','MY'],['Mexico','MX'],
  ['Morocco','MA'],['Netherlands','NL'],['New Zealand','NZ'],['Nigeria','NG'],['Norway','NO'],
  ['Pakistan','PK'],['Peru','PE'],['Philippines','PH'],['Poland','PL'],['Portugal','PT'],
  ['Romania','RO'],['Russia','RU'],['Saudi Arabia','SA'],['Senegal','SN'],['Singapore','SG'],
  ['South Africa','ZA'],['South Korea','KR'],['Spain','ES'],['Sweden','SE'],['Switzerland','CH'],
  ['Tanzania','TZ'],['Thailand','TH'],['Turkey','TR'],['Uganda','UG'],['Ukraine','UA'],
  ['United Arab Emirates','AE'],['United Kingdom','GB'],['United States','US'],['Venezuela','VE'],
  ['Vietnam','VN'],['Zambia','ZM'],['Zimbabwe','ZW']
];

const POWER_PASSPORTS=['US','GB','DE','FR','JP','CA','IT','ES','AU','NZ','SE','NO','DK','FI','NL','BE','AT','CH','SG','KR'];
const RESTRICTED=['AF','IR','IQ','SY','YE','LY','SO','SD','MM','KP'];
const DEVELOPING=['NG','GH','KE','ET','UG','TZ','CM','SN','ZM','ZW','BD','PK','VN','PH','ID','MY','EG','MA','DZ','TN','MX','CO','VE','PE','BR'];

function populateSelects(){
  const from=document.getElementById('fromCountry');
  const to=document.getElementById('toCountry');
  const defp=document.getElementById('defaultPassport');
  const opts=COUNTRIES.map(([n,c])=>`<option value="${c}">${n}</option>`).join('');
  from.innerHTML=opts;to.innerHTML=opts;defp.innerHTML='<option value="">None</option>'+opts;
  const saved=localStorage.getItem('vr_passport');
  if(saved)from.value=saved;
  else from.value='GH'; // Defaulted to Ghana based on context
  to.value='GB';
}

function swapCountries(){
  const f=document.getElementById('fromCountry');
  const t=document.getElementById('toCountry');
  [f.value,t.value]=[t.value,f.value];
}

function getVisaData(from,to){
  if(from===to)return{type:'same',status:'free',label:'Same Country',icon:'🏠',days:0,cost:0,time:'N/A'};
  const isPowerPassport=POWER_PASSPORTS.includes(from);
  const isRestricted=RESTRICTED.includes(from);
  const isDev=DEVELOPING.includes(from);
  const toRestricted=RESTRICTED.includes(to);
  const toEU=['DE','FR','IT','ES','NL','BE','AT','PT','SE','FI','DK','NO','CH','GR','HR'].includes(to);
  const toUS=to==='US';const toUK=to==='GB';const toCA=to==='CA';const toAU=to==='AU';

  if(isRestricted&&(toUS||toUK||toEU))return{type:'hard',status:'hard',label:'Very Restricted',icon:'🔴',days:90,cost:185,time:'8–12 weeks',difficulty:'High'};
  if(isPowerPassport&&toEU)return{type:'free',status:'free',label:'Visa Free',icon:'✅',days:90,cost:0,time:'Instant',difficulty:'None'};
  if(isPowerPassport&&!toRestricted)return{type:'free',status:'free',label:'Visa Free / on Arrival',icon:'✅',days:30,cost:0,time:'On arrival',difficulty:'None'};
  if(isDev&&(toUS||toUK))return{type:'visa',status:'visa',label:'Visa Required',icon:'📋',days:90,cost:185,time:'3–8 weeks',difficulty:'Medium-High'};
  if(isDev&&toEU)return{type:'visa',status:'visa',label:'Schengen Visa Required',icon:'📋',days:90,cost:80,time:'2–4 weeks',difficulty:'Medium'};
  if(isDev&&toCA)return{type:'visa',status:'visa',label:'Visitor Visa Required',icon:'📋',days:180,cost:100,time:'4–8 weeks',difficulty:'Medium'};
  if(isDev&&toAU)return{type:'visa',status:'visa',label:'ETA / Visa Required',icon:'📋',days:90,cost:20,time:'1–2 days',difficulty:'Low'};
  return{type:'visa',status:'visa',label:'Visa Required',icon:'📋',days:30,cost:50,time:'1–3 weeks',difficulty:'Low'};
}

const DOC_SETS={
  free:['Valid passport (6+ months validity)','Proof of onward travel','Proof of accommodation','Sufficient funds evidence','Travel insurance (recommended)'],
  visa:['Completed visa application form','Valid passport (6+ months validity)','Passport-size photographs (2x)','Bank statements (last 3–6 months)','Proof of employment / invitation letter','Proof of accommodation','Return flight booking','Travel insurance','Application fee payment'],
  hard:['Valid passport (6+ months validity)','DS-160 / official application form','Interview at embassy (required)','Financial documents (extensive)','Ties to home country evidence','Sponsor letter (if applicable)','Bank statements (12 months)','Employment letter & payslips','Property / asset documents','Travel insurance']
};

const TIPS={
  free:['Book accommodation in advance — border officers may ask for proof','Carry a small amount of cash in local currency for arrival','Check if your destination requires a return ticket before boarding','Your passport must be valid for at least 6 months beyond your stay'],
  visa:['Apply at least 6–8 weeks before your intended travel date','Book a flexible flight ticket before the visa is confirmed','Get a complete biometric photo taken professionally','Keep digital copies of all documents on your phone','Prepare a cover letter explaining the purpose and duration of your trip'],
  hard:['Hire an immigration consultant if this is your first application','The interview matters — dress formally and answer clearly','Provide overwhelming evidence of strong ties to your home country','Previous travel history to other countries significantly helps your case','A rejection does not mean permanent denial — you can reapply with stronger documents']
};

function checkVisa(){
  const from=document.getElementById('fromCountry').value;
  const to=document.getElementById('toCountry').value;
  const fromName=COUNTRIES.find(c=>c[1]===from)?.[0]||from;
  const toName=COUNTRIES.find(c=>c[1]===to)?.[0]||to;
  const data=getVisaData(from,to);
  const currency=document.getElementById('usdToggle')?.classList.contains('on')!==false;

  // VERDICT
  const colors={free:['var(--olive)','#28a745'],visa:['var(--sky)','#0d6efd'],hard:['var(--rust)','#dc3545'],same:['var(--muted)','#6c757d']};
  const[borderCol]=colors[data.status]||colors.free;
  document.getElementById('verdictBanner').innerHTML=`
    <div class="verdict-banner ${data.status}">
      <div class="verdict-icon">${data.icon}</div>
      <div>
        <div class="verdict-title">${data.label}</div>
        <div class="verdict-sub">${fromName} → ${toName}</div>
      </div>
      <div class="verdict-badge" style="color:${borderCol};border-color:${borderCol}">${data.status==='free'?'NO VISA':data.status==='visa'?'VISA NEEDED':'RESTRICTED'}</div>
    </div>`;

  // INFO GRID
  document.getElementById('infoGrid').innerHTML=`
    <div class="info-box"><div class="info-icon">🗓</div><div class="info-label">Max Stay</div><div class="info-value">${data.days} days</div><div class="info-note">Per entry</div></div>
    <div class="info-box"><div class="info-icon">💰</div><div class="info-label">Visa Fee</div><div class="info-value">${data.cost===0?'Free':'$'+data.cost}</div><div class="info-note">Approximate USD</div></div>
    <div class="info-box"><div class="info-icon">⏳</div><div class="info-label">Processing</div><div class="info-value" style="font-size:15px">${data.time}</div><div class="info-note">Average time</div></div>`;

  // CHECKLIST
  const docs=DOC_SETS[data.status]||DOC_SETS.visa;
  document.getElementById('checklistItems').innerHTML=docs.map((d,i)=>`
    <div class="checklist-item" id="ci${i}" onclick="toggleCheck(${i})">
      <div class="check-box" id="cb${i}"></div>${d}
    </div>`).join('');
  document.getElementById('checklistBar').style.width='0%';

  // TIPS
  const tips=TIPS[data.status]||TIPS.visa;
  const showTips=document.getElementById('tipsToggle')?.classList.contains('on')!==false;
  document.querySelector('.tips-panel').style.display=showTips?'block':'none';
  document.getElementById('tipsList').innerHTML=tips.map(t=>`<div class="tip-item">${t}</div>`).join('');

  const r=document.getElementById('results');
  r.classList.add('show');
  r.scrollIntoView({behavior:'smooth',block:'start'});
  window._checkCount=0;window._totalDocs=docs.length;
}

function toggleCheck(i){
  const item=document.getElementById('ci'+i);
  const box=document.getElementById('cb'+i);
  item.classList.toggle('done');
  box.textContent=item.classList.contains('done')?'✓':'';
  const done=document.querySelectorAll('.checklist-item.done').length;
  document.getElementById('checklistBar').style.width=(done/window._totalDocs*100)+'%';
}

function openSettings(){document.getElementById('settingsBg').classList.add('open')}
function closeSettings(){document.getElementById('settingsBg').classList.remove('open')}
function closeSettingsOutside(e){if(e.target===document.getElementById('settingsBg'))closeSettings()}
function toggleTheme(){const t=document.getElementById('themeToggle');t.classList.toggle('on');document.documentElement.dataset.theme=t.classList.contains('on')?'dark':'';}
function setDefault(){const v=document.getElementById('defaultPassport').value;if(v){localStorage.setItem('vr_passport',v);document.getElementById('fromCountry').value=v;}}

populateSelects();