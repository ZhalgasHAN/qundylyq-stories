// Set the INBOX_ID script property to a dedicated private demo folder.
function doPost(e) {
 const response = v=>ContentService.createTextOutput(JSON.stringify(v)).setMimeType(ContentService.MimeType.JSON)
 let lock, folder
 try {
  const raw=e.postData.contents
  if(raw.length>2900000) throw Error()
  const {text,pdf,consent,lang}=JSON.parse(raw)
  if(consent!==true||!['kk','ru','en'].includes(lang)||typeof text!=='string'||text.length>16000||typeof pdf!=='string'||(!text.trim()&&!pdf)) throw Error()
  const bytes=pdf?Utilities.base64Decode(pdf):[]
  if(pdf&&(bytes.length>2097152||bytes.slice(0,5).join()!=='37,80,68,70,45'||!Utilities.newBlob(bytes.slice(-1024)).getDataAsString().includes('%%EOF'))) throw Error()
  lock=LockService.getScriptLock()
  if(!lock.tryLock(5000))throw Error()
  const props=PropertiesService.getScriptProperties()
  const root=DriveApp.getFolderById(props.getProperty('INBOX_ID'))
  if(root.getSharingAccess()!==DriveApp.Access.PRIVATE)throw Error()
  const day=new Date().toISOString().slice(0,10)
  const count=props.getProperty('day')===day?Number(props.getProperty('count')):0
  if(count>=20)throw Error()
  const id=Utilities.getUuid()
  folder=root.createFolder(day+' '+lang+' '+id)
  if(text.trim())folder.createFile('story.txt',text,MimeType.PLAIN_TEXT)
  if(pdf)folder.createFile(Utilities.newBlob(bytes,'application/pdf','story.pdf'))
  props.setProperties({day,count:String(count+1)})
  return response({ok:true,id})
 }catch(err){
  if(folder)folder.setTrashed(true)
  return response({ok:false})
 }finally{if(lock&&lock.hasLock())lock.releaseLock()}
}
