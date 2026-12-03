# Validación de NexoTerm

## Versión 0.2.0 — 3 de diciembre de 2026

- 28 pruebas de lógica aprobadas: permisos MCP, revocación durante lotes, comandos sin eco, redacción de credenciales, ID de modelo, errores HTTP depurados, modelo del proveedor, rutas físicas de Plink y demás casos existentes.
- Integración de escritorio aprobada con PowerShell real y cliente MCP real. Se probaron escritura de dos comandos, lectura posterior, registro persistido, inclusión en evidencia Markdown y PDF, revocación del permiso, cierre de pestaña activa y recuperación de historial sin reactivar MCP.
- Portapapeles comprobado con botones Copiar/Pegar y Ctrl+Shift+V; al terminar se restauró el contenido anterior del portapapeles. Los atajos usan el mismo portapapeles nativo de Electron.
- Migración del nombre GPT-6.2 Sol a `gpt-6.2-sol`, carga de modelos y error HTTP 400 verificados con un proveedor simulado. No se utilizó la clave del usuario ni se hicieron consultas comerciales; la disponibilidad de modelos y la cuota dependen de la cuenta.
- El PDF de prueba contiene los dos comandos MCP. Los comandos enviados permanecen pendientes de validación; enviarlos no demuestra su éxito.
- Las pruebas utilizan perfiles independientes, PowerShell y un interlocutor SSH local; no abren ni escriben en COM3 ni modifican la configuración real del usuario.

## Versión 0.1.1 — 3 de diciembre de 2026

- **Causa reproducida:** la versión 0.1.0 guardaba Plink dentro de `app.asar`. Electron podía localizar la entrada, pero el inicio nativo devolvía `File not found` antes de intentar abrir COM3. La extracción física de Plink no existía.
- **Corrección comprobada:** `vendor/plink.exe` se extrae a `app.asar.unpacked/vendor/plink.exe` y la aplicación empaquetada utiliza esa ruta física. Se verificó su SHA-256 oficial y que todos los módulos de ejecución coinciden con el código fuente de 0.1.1.
- **Pruebas de lógica:** 18 aprobadas, cero fallos. Cubren la ruta física, la declaración de extracción en el empaquetado y errores de inicio sin exponer argumentos ni credenciales.
- **Dependencias de producción del release:** `cross-spawn` actualizado a 7.1.2 tras la alerta del workflow; `npm audit --omit=dev` terminó sin vulnerabilidades reportadas. La auditoría completa también señala avisos de `tar` en herramientas de compilación, que no se distribuyen como dependencia de ejecución.
- **Integración del ejecutable empaquetado:** aprobada, incluyendo PowerShell, preservación de sesiones, PDF, cifrado de clave de prueba, MCP e inicio real de Plink frente a un interlocutor SSH local que interrumpe intencionalmente el intercambio inicial. No se autentica contra un equipo remoto.
- **Actualización instalada:** el instalador 0.1.1 terminó con código 0; se verificó que el archivo de configuración existente no cambió durante la instalación.
- **COM3 real:** Windows detectó el puerto. La aplicación instalada 0.1.1 creó una sesión serial que permaneció activa con parámetros `9600,8,n,1,n`. No se enviaron comandos ni se afirmó autenticación o configuración efectiva del equipo.

Los ejecutables continúan siendo una preview sin firma de editor propia. Las pruebas de COM3 demuestran apertura del puerto; no certifican baudios adecuados para cualquier dispositivo ni éxito de comandos en equipos físicos.

## Histórico: versión 0.1.0

Ejecutada el 12 de noviembre de 2026 en Windows 11 x64, con Node.js 24.15.0 y Electron 45.3.1.

## Resultados

- `npm test`: **15 pruebas aprobadas**, cero fallos.
- `npm run test:e2e`: **aprobado** con la aplicación de desarrollo.
- `NEXOTERM_TEST_EXE=release\win-unpacked\NexoTerm.exe npm run test:e2e`: **aprobado** con la aplicación empaquetada.
- Ejecutable final `NexoTerm-0.1.0-portable.exe`: **prueba de arranque aprobada** con perfil nuevo, PowerShell real, salida de prueba persistida en Markdown y `exit` conservando la sesión. Se verificó el portable autoextraíble, además del ejecutable extraído.
- `npm audit`: **cero vulnerabilidades reportadas** al terminar la instalación de dependencias; también cero con `--omit=dev`.
- Plink incluido en `app.asar`: SHA-256 verificado y coincidente con el binario oficial 0.85. Módulos nativos ConPTY presentes fuera del ASAR.
- PDF generado: archivo válido, una página en el caso de prueba; renderizado y revisado visualmente, con título, metadatos, evidencia de PowerShell en bloque de código y pie de página. Se verificó por separado la exclusión del fragmento fallido.
- Capturas de la interfaz revisadas: configuración persistente, dos pestañas, panel de asistente a la izquierda de la terminal y entrada inferior de ancho completo.

## Integración comprobada

La prueba abre dos PowerShell reales mediante ConPTY. Envía comandos de prueba, consulta un proveedor HTTP simulado, verifica que el contexto está ausente por defecto y presente al habilitarlo, registra evidencias, genera Markdown y PDF, ejecuta `exit` mediante la interfaz, conserva pestañas y conversaciones, inicia y detiene MCP, cierra y reabre la aplicación y recupera sesiones históricas. La clave simulada se guarda cifrada y vuelve a cargarse tras el reinicio sin aparecer en texto plano en settings.

El protocolo MCP se comprobó con el SDK cliente real, incluyendo initialize, listado y llamada de herramientas, rechazo de peticiones sin autenticación, rechazo de Origin externo y revocación de acceso al dejar de compartir una sesión.

## Alcance pendiente

No se usaron credenciales reales ni servicios LLM de pago. Los tres adaptadores se probaron con respuestas simuladas; la integración completa utilizó la API compatible. No se conectaron equipos Cisco, servidores SSH remotos, dispositivos Telnet o puertos seriales físicos. La configuración universal de PuTTY no se replica: esta preview implementa el conjunto documentado en README.

La integración completa corresponde al ejecutable extraído de la distribución; el portable final pasó adicionalmente la prueba de arranque y terminal descrita arriba. La instalación del instalador en otros equipos y el comportamiento frente a políticas empresariales de Windows requieren pruebas adicionales. Los ejecutables no llevan firma de editor propia.
