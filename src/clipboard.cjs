async function readClipboard(clipboard){
  const text=await clipboard.readText();
  if(typeof text!=='string'||text.length>65536)throw Error('Pega fragmentos de hasta 65 536 caracteres.');
  return text;
}
async function writeClipboard(clipboard,text){
  if(typeof text!=='string'||text.length>8*1024*1024)throw Error('Selección demasiado grande.');
  await clipboard.writeText(text);return true;
}
module.exports={readClipboard,writeClipboard};
