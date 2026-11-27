# ROBUX VALUE

Valorizador de avatares de Roblox (Next.js 14, React, TypeScript, Tailwind). Herramienta no oficial, sin afiliación con Roblox.

## Ejecutar
```bash
npm install
cp .env.example .env.local   # opcional
npm run dev                  # http://localhost:3000
npm run build && npm start   # producción
```

## Variables de entorno
Ninguna es obligatoria. `RATE_LIMIT_PER_MIN` (por defecto 8) limita búsquedas por IP. **No se usan credenciales ni cookies de Roblox.**

## Probar
1. Abre http://localhost:3000, escribe un usuario público real (por ejemplo `Roblox` o el tuyo) y pulsa CALCULATE VALUE.
2. Revisa que aparezcan avatar, ID, tarjetas, estadísticas y el total.
3. Prueba un usuario inexistente (mensaje de error) y uno con formato inválido.
4. Abre en una tarjeta el enlace al Marketplace y compara el precio.

## Publicar en Vercel
Sube el repositorio a GitHub → vercel.com → New Project → importar → Deploy (sin configuración extra). Las consultas corren en la ruta `/api/avatar` (Node runtime).

## Endpoints usados
- `POST users.roblox.com/v1/usernames/users` (usuario → ID, displayName)
- `GET avatar.roblox.com/v1/users/{id}/avatar` (assets equipados y emotes)
- `POST catalog.roblox.com/v1/catalog/items/details` (precio, estado, restricciones; requiere token CSRF, que se obtiene de la propia respuesta 403)
- `GET economy.roblox.com/v2/assets/{id}/details` (respaldo si el catálogo no devuelve el ítem)
- `GET economy.roblox.com/v1/assets/{id}/resale-data` (promedio de reventa de Limiteds antiguos)
- `GET thumbnails.roblox.com/v1/assets` y `/v1/users/avatar` (imágenes)

## Limitaciones
- Roblox cambia sus endpoints sin aviso; si alguno falla, el ítem aparece como PRICE UNAVAILABLE.
- Los bundles no se pueden identificar con el endpoint de avatar: se suman ítems individuales por asset ID (sin duplicados).
- Partes del cuerpo, animaciones por defecto y muchos ítems antiguos no tienen precio verificable.
- Reventa de Limited: se muestra aparte y nunca entra al total del catálogo.
- Roblox aplica límites de peticiones; hay caché en memoria (5–10 min) y límite por IP. En Vercel la caché y el límite viven por instancia (para algo más estricto usa Upstash/Redis).
- La barra de progreso es indicativa: la consulta es una sola petición.
