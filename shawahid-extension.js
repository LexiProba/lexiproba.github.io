(async function(){
const oldForm=document.getElementById('form');
const form=oldForm.cloneNode(true);oldForm.replaceWith(form);
const q=form.querySelector('#q'),dict=form.querySelector('#dict'),type=form.querySelector('#type'),out=document.getElementById('results'),status=document.getElementById('status');
dict.add(new Option('al-Yazīdī','yazidi'));type.querySelector('[value="index"]').textContent='Hadith and Athar';
const pending='Pending verification';
const records=data.map((r,i)=>({id:(i<15?'KRN-H-':'KRN-Q-')+String(i<15?i+1:i-14).padStart(3,'0'),dictionary:'kura',text:r[0],pages:[r[1]],type:i<15?'index':'quran',surah:r[4],reference:r[2]?r[2]+':'+r[3]:null,headword:i===0?'الجبهة (provisional)':pending,meaning:i===0?'الخيل (provisional)':pending,notes:i===7?'Uncertain reading; check scan':i===18?'Reference 9:87 supplied; compare also 9:93':i===6?'Report concerning ʿUmar (classification pending)':null}));
let error='', page=1, browse=false, active=false;
const pageSize=20;
const controls=document.createElement('div'); controls.style.cssText='display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:16px 0';
const browseButton=document.createElement('button');browseButton.type='button';browseButton.textContent='Browse all records';
const pager=document.createElement('div');pager.style.cssText='display:flex;gap:12px;align-items:center;justify-content:center;margin:20px 0';
const prev=document.createElement('button'),next=document.createElement('button'),pageLabel=document.createElement('span');prev.type=next.type='button';prev.textContent='Previous';next.textContent='Next';pager.append(prev,pageLabel,next);out.before(controls);controls.append(browseButton);out.after(pager);pager.hidden=true;pager.style.display='none';
browseButton.onclick=()=>{
    q.value='';
    browse=!browse;
    active=browse;
    page=1;
    renderNew();
};prev.onclick=()=>{page--;renderNew();status.scrollIntoView({block:'nearest'})};next.onclick=()=>{page++;renderNew();status.scrollIntoView({block:'nearest'})};
function renderNew(){const needle=norm(q.value);const found=records.filter(r=>(dict.value==='all'||r.dictionary===dict.value)&&(type.value==='all'||r.type===type.value)&&(!needle||norm([r.text,r.surah||'',r.reference||''].join(' ')).includes(needle)));out.replaceChildren();const show=Boolean(needle)||browse||active; if(!show){status.textContent=records.length+' index records · Enter a search term or browse records.'+error;pager.style.display='none';return;}const pages=Math.max(1,Math.ceil(found.length/pageSize));page=Math.max(1,Math.min(page,pages));status.textContent=found.length+' of '+records.length+' index records'+error;pager.style.display=pages>1?'flex':'none';pageLabel.textContent='Page '+page+' of '+pages;prev.disabled=page===1;next.disabled=page===pages;for(const r of found.slice((page-1)*pageSize,page*pageSize)){const card=document.createElement('article');card.className='record';const id=document.createElement('small');id.textContent=r.id+' · '+(r.dictionary==='kura'?'Kurāʿ al-Naml':'al-Yazīdī')+' · Page(s) '+r.pages.join(', ');const p=document.createElement('p');p.className='arabic';p.dir='rtl';p.lang='ar';p.textContent=r.text;const details=document.createElement('details'),sum=document.createElement('summary'),dl=document.createElement('dl');sum.textContent='View record details';details.append(sum);const fields={'Dictionary':r.dictionary==='kura'?'Al-Munajjad fī al-lugha':'Mā ittafaqa lafẓuhu wa-khtalafa maʿnāhu','Printed page(s)':r.pages.join(', '),'Record type':r.type==='quran'?'Qur’an index record':'Hadith and Athar (classification pending)','Headword':r.headword||pending,'Meaning':r.meaning||pending,...(r.type==='quran'?{'Surah':r.surah,'Qur’an reference':r.reference}:{'Hadith source':pending,'Authenticity':pending}),...(r.index_page?{'Index page':r.index_page}:{}),'Textual variants':pending,'Other dictionaries':pending,'Transcription status':r.notes||pending};for(const [k,v] of Object.entries(fields)){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;dl.append(dt,dd)}details.append(dl);card.append(id,p,details);out.append(card)}}
form.addEventListener('submit',e=>{e.preventDefault();active=true;page=1;renderNew()});form.addEventListener('reset',()=>setTimeout(()=>{browse=false;active=false;page=1;renderNew()},0));q.addEventListener('input',()=>{browse=false;active=false;page=1;renderNew()});for(const el of [dict,type])el.addEventListener('change',()=>{active=true;page=1;renderNew()});
const intro=document.querySelectorAll('main > p');intro[0].textContent='Hadith, Athar and Qur’an index records · al-Yazīdī and Kurāʿ al-Naml';intro[1].textContent='Preliminary index transcriptions. Dictionary contexts, readings and page references await verification. Index inclusion does not establish attribution or authenticity.';
try{const response=await fetch('yazidi-hadith-athar.json');if(!response.ok)throw Error(response.status);const rows=await response.json();if(!Array.isArray(rows))throw Error('Invalid data');records.push(...rows.map(r=>({...r,dictionary:'yazidi',type:'index'})));}catch(e){
    error=' · al-Yazīdī Hadith and Athar data could not be loaded.';
}

try {
    const response = await fetch('yazidi-quran.json');
    if (!response.ok) throw Error(response.status);

    const rows = await response.json();
    if (!Array.isArray(rows)) throw Error('Invalid data');

    records.push(...rows.map(r => ({
        ...r,
        dictionary: 'yazidi',
        type: 'quran'
    })));

} catch(e) {
    error += ' · al-Yazīdī Qur’an data could not be loaded.';
}

renderNew();
})();
})();
