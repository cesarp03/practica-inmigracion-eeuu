# Práctica de inmigración EE. UU.

App personal para estudiar el sistema migratorio y la geografía de Estados Unidos en sesiones de 5 a 15 minutos. Funciona en el teléfono y sin internet.

**Abrir:** https://cesarp03.github.io/practica-inmigracion-eeuu/

## Qué tiene

- **Tarjetas con repaso espaciado:** procesos, formularios (I-130, I-360, EOIR-26…), siglas (BIA, MTR, NTA…), estados e inglés telefónico.
- **Mapa interactivo:** siglas, capitales, ciudades, husos horarios y circuitos federales.
- **20 casos ficticios**, en español e inglés: eliges qué preguntar, clasificas el caso y comparas tu nota.
- **Consulta:** 19 procesos con preguntas clave, alertas y fuentes.
- **Repaso en voz alta**, con la voz del teléfono.

## Instalar en el teléfono

Abre el enlace una vez con internet.

- **Android (Chrome):** menú ⋮ → *Agregar a la pantalla principal* o *Instalar app*.
- **iPhone (Safari):** botón Compartir → *Agregar a inicio*.

El avance se guarda solo en el teléfono. En *Más* se puede guardar una copia.

## Cómo está hecha

HTML, CSS y JavaScript sin dependencias ni paso de compilación. `sw.js` guarda los archivos para usarla sin conexión: al publicar cambios hay que subir `VERSION` en ese archivo.

| Archivo | Contenido |
|---|---|
| `js/datos-procesos.js` | Procesos, formularios, siglas, preguntas y fuentes |
| `js/datos-casos.js` | Casos ficticios |
| `js/datos-geo.js` | Estados y mapa |
| `js/datos-vocab.js` | Vocabulario |
| `js/app.js` | Lógica |

## Fuentes y límites

Cada dato legal enlaza su fuente (USCIS, EOIR, ICE, CBP, U.S. Code, CFR) con la fecha de la página. Contenido revisado el 29 de diciembre de 2026. Las leyes cambian y hay litigios abiertos: confirma cada dato antes de usarlo.

Es material de estudio, no asesoría legal, y no tiene relación con ninguna agencia. Los nombres e historias de los casos son inventados.

Licencias de terceros en [LICENCIAS.md](LICENCIAS.md).
