const $=s=>document.querySelector(s),lang=document.documentElement.lang
const tr=(kk,ru,en)=>({kk,ru,en})[lang]
$('#language').onchange=e=>location.href=e.target.value+location.hash
const query=$('#search')
if(query){
 const cards=[...document.querySelectorAll('.card')]
 query.oninput=()=>{for(const a of cards)a.hidden=!a.textContent.toLowerCase().includes(query.value.trim().toLowerCase())
 $('#empty').hidden=cards.some(a=>!a.hidden)}
 if(location.hash==='#search')query.focus()
}
const form=$('form')
if(form){
 const out=$('output'),send=$('button'),draft='qq-demo-story',story=$('textarea')
 try{story.value=sessionStorage.getItem(draft)||''}catch{}
 story.oninput=()=>{try{sessionStorage.setItem(draft,story.value)}catch{}}
 const configured=/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(window.intakeURL)
 if(!configured)out.textContent=tr('Демо. Жіберу қосылмаған. Мәтінді сақтап алуға болады.','Демо. Отправка отключена. Текст можно скачать.','Demo. Uploads are off. You can download the text.')
 form.onsubmit=async e=>{
 e.preventDefault()
 const text=story.value.trim(),file=$('#pdf').files[0]
 if(!text&&!file){out.textContent=tr('Мәтін жазыңыз немесе PDF таңдаңыз.','Добавьте текст или PDF.','Add text or a PDF.');return}
 if(file&&(file.size>2097152||!file.name.toLowerCase().endsWith('.pdf')||await file.slice(0,5).text()!=='%PDF-')){
 out.textContent=tr('PDF файлын тексеріңіз (2 МБ).','Проверьте формат PDF и размер до 2 МБ.','Check the PDF (2 MB limit).');return}
 if(!configured){
 if(text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download='story.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
 out.textContent=tr('Drive қосылмаған. Ештеңе жіберілмеді.','Drive не подключён к форме. Ничего не отправлено.','Drive is offline. Nothing sent.');return}
 send.disabled=true;out.textContent='…'
 try{
 const pdf=file?await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result.split(',')[1]);reader.onerror=no;reader.readAsDataURL(file)}):''
 const r=await fetch(window.intakeURL,{method:'POST',credentials:'omit',body:JSON.stringify({text,pdf,consent:true,lang}),signal:AbortSignal.timeout(60000)})
 const data=await r.json()
 if(!r.ok||!data.ok||!data.id)throw Error()
 out.textContent=tr('Қабылданды','Принято','Received')+' · '+data.id
 form.reset();try{sessionStorage.removeItem(draft)}catch{}
 }catch{out.textContent=tr('Қабылдау расталмады.','Получение не подтверждено. Сохраните текст.','Receipt unconfirmed. Keep your text.')}
 finally{send.disabled=false}
 }
 if(!configured)send.textContent=tr('Тексеру және мәтінді сақтау','Проверить и скачать текст','Check and save text')
}
