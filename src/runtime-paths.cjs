const path = require('node:path');

function plinkExecutable({isPackaged, resourcesPath, sourceRoot}) {
  // Native CreateProcess cannot execute an entry inside Electron's virtual ASAR filesystem.
  return isPackaged
    ? path.join(resourcesPath, 'app.asar.unpacked', 'vendor', 'plink.exe')
    : path.join(sourceRoot, 'vendor', 'plink.exe');
}

function startupMessage(error, protocol) {
  const backend = protocol === 'local' ? 'PowerShell' : 'Plink';
  const message = String(error?.message || '');
  if (/Cannot find module|NODE_MODULE_VERSION|Module did not self-register|not a valid Win32 application/i.test(message)) {
    return 'No se pudo cargar el módulo de terminal. Reinstala NexoTerm con el instalador correspondiente a Windows x64.';
  }
  if (error?.code === 'ENOENT' || /File not found/i.test(message)) {
    return `No se encontró el ejecutable de ${backend}. Reinstala NexoTerm para restaurar los archivos de la aplicación.`;
  }
  if (['EACCES', 'EPERM'].includes(error?.code) || /(?:error|code)\s*[:=]?\s*5\b/i.test(message)) {
    return `Windows denegó el inicio de ${backend}. Comprueba los permisos del ejecutable y las restricciones de tu equipo.`;
  }
  const code = error?.code || /(?:error|code)\s*[:=]?\s*(\d+)/i.exec(message)?.[1];
  return `No se pudo iniciar ${backend}${/^[A-Z0-9_]{1,30}$/.test(String(code)) ? ` (código ${code})` : ''}. Revisa la instalación y los permisos de la terminal.`;
}

module.exports = {plinkExecutable, startupMessage};
