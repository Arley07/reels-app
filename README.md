# Reels App (React Frontend)

Aplicación web en React para mostrar y administrar videos tipo "reels" institucionales.

## Funcionalidad

- **Visualización de reels:**  
  Muestra hasta 5 videos destacados, obtenidos desde la API.
- **Reproducción controlada:**  
  Solo un video se reproduce a la vez; al seleccionar otro, se pausa el anterior.
- **Integración con YouTube:**  
  Usa el API de YouTube para controlar la reproducción.
- **Vista de administración:**  
  Permite agregar, editar, eliminar, activar/desactivar y reordenar videos.

## Estructura

- `src/components/ReelsPlayer.jsx`:  
  Componente principal para mostrar los reels y controlar la reproducción.
- `src/components/ReelsAdmin.jsx`:  
  Panel de administración para gestionar los videos.
- `public/index.html`:  
  Punto de entrada de la app.

## Instalación

1. Instala dependencias:
   ```bash
   npm install
   ```
2. Inicia la app:
   ```bash
   npm start
   ```
3. Accede en `http://localhost:3000`.

## Configuración

- La app consume la API en `http://localhost:8000/api/reels`.
- Asegúrate de que el backend esté corriendo antes de iniciar el frontend.

## Requisitos

- Node.js >= 16
- npm >= 8

## Notas

- Los mensajes de consola relacionados con YouTube y CORS son normales en desarrollo y no afectan la funcionalidad.
- Para producción, puedes ajustar las URLs y variables de entorno según tu servidor.

---
