function validateCommands(commands){
  if(!Array.isArray(commands)||commands.length<1||commands.length>20)throw Error('Envía entre 1 y 20 comandos.');
  for(const command of commands)if(typeof command!=='string'||!command.trim()||command.length>2000||/[\x00-\x1f\x7f]/.test(command))throw Error('Cada comando debe ocupar una sola línea, sin caracteres de control y con hasta 2000 caracteres.');
  return commands;
}
async function submitCommands(getSession,commands,{emit,persist,delay=ms=>new Promise(r=>setTimeout(r,ms))}){
  validateCommands(commands);const first=getSession();
  if(first.mcpWriting)throw Error('Hay otro envío MCP en curso en esta sesión.');
  first.mcpWriting=true;let submitted=0;
  try{
    for(const command of commands){
      const s=getSession();
      if(!s.mcpEnabled||!s.mcpWriteEnabled)throw Error('La sesión no permite escritura MCP. Actívala desde Sesión.');
      if(!s.pty||s.tabClosed)throw Error('La terminal ya no está activa.');
      if(!s.recording)throw Error('Reanuda el registro antes de enviar comandos MCP.');
      if(s.authInput!==undefined)throw Error('La terminal solicita credenciales. Ingrésalas directamente; MCP no escribe en ese prompt.');
      const clean=s.redactor.clean(command);
      s.append(`\n[MCP → terminal] ${clean}\n`);
      if(!s.recording)throw Error('El registro alcanzó su límite. No se envió el comando.');
      const entry={source:'mcp',text:clean,time:new Date().toISOString(),status:'submitted'};
      s.commands.push(entry);
      persist(s);
      // Keep audit rows outside the PTY screen: injecting extra ANSI lines desynchronizes ConPTY's cursor.
      emit('terminal:command',{id:s.id,command:entry});
      s.input(command+'\r');s.pty.write(command+'\r');submitted++;
      if(submitted<commands.length)await delay(200);
    }
    return {submitted,status:'sent',note:'Comandos enviados; revisa la salida del equipo para validar su resultado.'};
  }finally{first.mcpWriting=false;}
}
module.exports={validateCommands,submitCommands};
