# ⚽ Quiniela Ruleta — Guía de despliegue en Netlify

## ¿Qué incluye este proyecto?

- **Ruleta animada** para cada jugador
- **Sin repetición** de premios — cada equipo se asigna una sola vez
- **Tiempo real** — todos ven los mismos resultados
- **Admin** con contraseña para configurar y resetear
- **Una sola vez por jugador** — no se puede volver a girar

---

## 🚀 Cómo subir a Netlify (paso a paso)

### Opción A — Desde GitHub (recomendada)

1. **Crea una cuenta** en [github.com](https://github.com) si no tienes
2. **Crea un repositorio nuevo** (puede ser privado)
3. **Sube todos los archivos** de esta carpeta al repo
4. Ve a [app.netlify.com](https://app.netlify.com) y haz clic en **Add new site → Import an existing project**
5. Conecta tu cuenta de GitHub y selecciona el repositorio
6. En la configuración del build deja todo vacío (el `netlify.toml` lo configura solo)
7. Haz clic en **Deploy site**
8. Espera ~1 minuto y ¡listo!

### Opción B — Arrastrar carpeta (más rápido)

> **Nota:** Esta opción NO soporta Netlify Functions (el backend).
> Para que el backend funcione, usa la Opción A con GitHub.

---

## 📁 Estructura del proyecto

```
quiniela-netlify/
├── netlify.toml              ← configuración de Netlify
├── package.json              ← dependencias
├── public/
│   └── index.html            ← la app completa
└── netlify/
    └── functions/
        ├── get.mjs           ← API: leer estado
        └── post.mjs          ← API: guardar/sortear/resetear
```

---

## ⚙️ Después de publicar

1. Abre tu URL de Netlify (ej. `https://mi-quiniela.netlify.app`)
2. Ve a la pestaña **Admin**
3. Escribe el nombre, contraseña, participantes y premios
4. Haz clic en **Guardar y publicar**
5. Copia el link y mándalo a tus jugadores
6. Cada jugador abre el link → escribe su nombre → gira la ruleta 🎯
7. Tú ves todos los resultados en la pestaña **Resultados**

---

## 🔄 Resetear el sorteo

Si quieres volver a sortear:
1. Ve a la pestaña **Admin** → sección **Resetear sorteo**
2. Escribe tu contraseña de admin
3. Haz clic en **Reset**

---

## ❓ Preguntas frecuentes

**¿Es gratis?**
Sí, Netlify tiene un plan gratuito más que suficiente para una quiniela.

**¿Los datos se guardan para siempre?**
Los datos se guardan en Netlify Blobs (almacenamiento de Netlify). Se mantienen mientras el sitio esté activo.

**¿Pueden varios jugadores girar al mismo tiempo?**
Sí, el backend maneja la concurrencia correctamente.

**¿Qué pasa si un jugador cierra la página?**
Al volver a entrar y buscar su nombre, verá automáticamente su resultado sin poder girar de nuevo.
