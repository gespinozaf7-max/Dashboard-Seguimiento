# Radiografía de ventas · Netlify + GitHub

IMPORTANTE: en GitHub, los archivos `netlify.toml`, `package.json` y las carpetas `public` y `netlify`
deben quedar en la RAÍZ del repositorio (al abrir el repo se ven de inmediato, no dentro de otra carpeta).
Si Netlify no los encuentra en la raíz, el tablero abre pero NO guarda en la nube.

1. Sube el contenido de este zip a un repositorio privado de GitHub (el contenido, no la carpeta que lo envuelve).
2. Netlify → Add new site → Import an existing project → GitHub → elige el repositorio (sin cambiar nada).
3. Site configuration → Environment variables:
   Ninguna es obligatoria. Sin variables, el tablero guarda automáticamente y sin pedir clave.
   - RD_KEY       (opcional) si la creas, guardar y borrar pedirá esa clave
   - RD_VIEW_KEY  (opcional) si la creas, ver los datos pedirá clave
4. Deploys → Trigger deploy → Clear cache and deploy site (las variables solo aplican en un deploy nuevo).
5. Abre el sitio → pestaña Datos → "Probar conexión": te dice qué falta. Cuando todo salga ✅, pulsa
   "Actualizar datos" y carga el Excel; la primera vez pide la clave RD_KEY.

En Netlify, la pestaña Functions debe mostrar la función `rd`.
Los datos viven en Netlify Blobs (no en GitHub). Respaldo: Datos → Descargar respaldo.
