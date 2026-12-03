# Publicar una versión

1. Revisa `README.md`, `CHANGELOG.md` y los resultados de validación.
2. Configura el repositorio GitHub de destino y envía la rama principal. No subas datos de `%APPDATA%\NexoTerm`, claves, configuraciones MCP copiadas ni carpetas de pruebas con perfiles de usuario.
3. Actualiza la versión de `package.json` y el lockfile mediante `npm version` cuando corresponda.
4. Crea y envía un tag como `v0.1.1`.
5. El workflow crea un borrador de release con instalador, portable y checksums. Revisa el borrador antes de publicarlo.

## Texto para 0.1.1

Se corrigió el inicio de la terminal con COM3. Plink se distribuye y ejecuta desde una ruta física fuera de ASAR; la corrección también afecta conexiones SSH, Telnet y otros puertos seriales. Incluye instalador y portable actualizados para Windows x64, conservando los perfiles y las sesiones existentes.

Validación: 18 pruebas de lógica aprobadas, integración del ejecutable empaquetado aprobada y apertura de COM3 desde la instalación 0.1.1 con parámetros `9600,8,n,1,n`, sin enviar comandos al equipo. Esta versión continúa como preview y no certifica autenticación ni cambios de configuración en equipos físicos.

## Histórico: texto para 0.1.0

NexoTerm mantiene abiertas la configuración y las sesiones al trabajar con terminales. Incluye conexiones SSH/Telnet/serial mediante Plink 0.85, PowerShell local, asistente LLM configurable por usuario y servidor MCP local de solo lectura generado automáticamente. Guarda bitácoras Markdown y crea informes PDF con evidencias validadas, excluyendo fragmentos fallidos y pendientes.

Descarga `NexoTerm-0.1.0-setup.exe` para instalar o `NexoTerm-0.1.0-portable.exe` para ejecutar sin instalación. Cada usuario configura su proveedor, modelo y clave. No incluye claves ni necesita un LLM para conectarse y generar informes.

Preview: ejecutables sin firma de editor propia, validación de comandos a cargo del operador y pruebas con dispositivos físicos pendientes según el entorno. Revisa las bitácoras antes de compartirlas; el filtro de credenciales no es una garantía de ausencia de cualquier secreto arbitrario.
