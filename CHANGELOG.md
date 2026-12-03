# Cambios

## 0.2.0 — 2026-12-03

- Corrige la confusión entre el nombre de pantalla GPT-6.2 Sol y el identificador API `gpt-6.2-sol`; convierte la configuración conocida de OpenAI al actualizar.
- Permite cargar los modelos del proveedor y muestra detalles depurados de errores HTTP, incluido 400. Normaliza rutas finales pegadas accidentalmente en la URL base.
- Añade `write_commands` a MCP, con permiso de escritura habilitable y revocable por sesión, validación de líneas y bloqueo en prompts de credenciales.
- Muestra los comandos MCP en un registro visible junto a la consola y los conserva en la bitácora aunque no exista eco del equipo. Sin selección, Evidencia carga toda la bitácora para revisión y validación.
- Habilita copiar/pegar mediante botones, menú contextual y teclado utilizando el portapapeles nativo de Electron.
- Añade × y opción de menú para cerrar una pestaña: termina el proceso, cancela consultas pendientes, revoca MCP y conserva el historial.
- Conserva el arreglo de Plink/COM3. No se modificó ni se enviaron comandos a la conexión COM3 durante estas pruebas.

## 0.1.1 — 2026-12-03

- Corrige el inicio de SSH, Telnet y puertos seriales como COM3 en las versiones instaladas y portables: Plink se extrae fuera de ASAR y se ejecuta desde su ruta física.
- Distingue los fallos de ejecutable ausente, módulo de terminal y permisos; identifica correctamente PowerShell o Plink sin mostrar argumentos ni credenciales.
- Actualiza `cross-spawn` a 7.1.2 para corregir la vulnerabilidad detectada en la auditoría de dependencias de producción antes de publicar el release.
- Añade una prueba de inicio de Plink con un interlocutor SSH local que interrumpe intencionalmente el intercambio inicial, sin autenticación ni equipos remotos.
- Pruebas de lógica: 18 aprobadas. La integración del ejecutable empaquetado también verifica PowerShell, persistencia de sesiones, PDF y el inicio real de Plink.

## 0.1.0 — 2026-11-12

Primera preview de NexoTerm para Windows x64.

- Ventana persistente, opciones de conexión y terminales por pestaña.
- SSH, Telnet y serial con Plink 0.85; PowerShell local con ConPTY.
- Asistente configurable por usuario: APIs compatibles con OpenAI, Anthropic y Ollama.
- Conversación por sesión, entrada de texto de ancho completo y envío de contexto opcional.
- Clave LLM en memoria o cifrada mediante Windows DPAPI.
- Servidor MCP Streamable HTTP local, autenticado y de solo lectura, generado automáticamente.
- Bitácoras Markdown con filtrado preventivo de credenciales y recuperación del historial.
- Evidencias clasificables; PDF y Markdown del informe con trabajo validado por el operador.
- Instalador y ejecutable portable; automatización de compilación y borrador de release en GitHub.

Esta preview requiere verificar conexiones y comportamiento con equipos físicos. La redacción preventiva no sustituye revisar los informes antes de compartirlos. La clasificación de éxito es una confirmación del operador.
