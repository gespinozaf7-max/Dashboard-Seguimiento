# Radiografía de ventas · despliegue en Netlify + GitHub

Qué hay aquí
- `public/index.html`  el tablero (un solo archivo, sin datos dentro) y `public/assets/` con los logos.
- `netlify/functions/rd.mjs`  guarda y entrega los cortes en la nube (Netlify Blobs).
- `netlify.toml` y `package.json`  configuración de Netlify.

Pasos (una sola vez)
1. En GitHub crea un repositorio **privado** y sube el contenido de esta carpeta tal cual (arrastrar y soltar en "Add file → Upload files" funciona).
2. En Netlify: **Add new site → Import an existing project → GitHub** y elige el repositorio. No cambies nada: `netlify.toml` ya indica la carpeta `public` y la función.
3. En **Site configuration → Environment variables** crea:
   - `RD_KEY`  una clave que solo tú y quien suba el Excel conozcan (obligatoria, protege el guardado y el borrado).
   - `RD_VIEW_KEY`  (recomendada) clave para **ver** los datos. Sin ella, cualquiera que tenga la URL puede leerlos.
4. En **Deploys → Trigger deploy** vuelve a publicar para que tome las variables.
5. Abre el sitio, pulsa **Actualizar datos** y elige el Excel. La primera vez pide la clave (se recuerda en ese navegador).

Cómo funciona
- Cada Excel se guarda como un **corte** con la fecha del último registro (ej. 2026-12-06). Cargar otro día agrega un corte nuevo; cargar el mismo día lo reemplaza (pregunta antes).
- Los datos viven en Netlify Blobs, **no** en GitHub: subir un Excel nuevo no requiere ningún deploy y los datos no quedan en el repositorio.
- Al abrir, el navegador pide solo el índice de cortes (unos pocos KB) y el último corte; los anteriores se descargan únicamente si los abres o los comparas. Además guarda una copia local para abrir al instante.
- La librería que lee Excel (SheetJS) solo se descarga cuando pulsas **Actualizar datos**; por eso la página abre rápido.
- Respaldo: pestaña **Datos → Descargar respaldo (.json)**.

Para actualizar el diseño: cambia `public/index.html` en GitHub y Netlify republica solo.
