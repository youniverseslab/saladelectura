# Sala de lectura

Una sala para leer y estudiar tus libros y documentos con ambientes ilustrados, luz cálida y música generativa.

- **Formatos:** PDF, EPUB (sin DRM), DOCX, ODT, TXT, Markdown, HTML, RTF, FB2, CBZ e imágenes.
- **Ambientes:** biblioteca, sala de estudio, junto a la hoguera, tarde de vinilo, bajo el árbol, lofi room, café bar y noche estrellada.
- **Modos:** libro en atril, libro abierto, hoja, lector digital y desplazamiento continuo; zoom con botones, teclado o Ctrl + rueda.
- **Sonido:** piano clásico, lofi, jazz de vinilo, ambiental o tu propia música, más sonido ambiente (lluvia, hoguera, bosque, café…).
- **Estudio:** temporizador tipo Pomodoro, marcadores, índice y progreso guardado por libro.

Todo funciona en el navegador. Los archivos se guardan en IndexedDB del propio navegador y no se suben a ningún servidor.

## Dónde está

- **Web:** https://youniverseslab.github.io/saladelectura
- **Repositorio:** https://github.com/youniverseslab/saladelectura (rama `main`; GitHub Pages la sirve desde la raíz). Para publicar un cambio basta con subirlo a `main`: en uno o dos minutos está en la web.
- Forma parte de **YOUNIVERSES Lab** y comparte dirección con las demás apps del Lab, así que también comparte el almacenamiento del navegador. Sus datos usan nombres propios (la base `sala-lectura`) y entran en la copia de seguridad de https://youniverseslab.github.io/copia.
- **Para retomarlo en otro chat:** lee también el `CONTEXTO.md` del repositorio privado `youniverseslab/projects-datos` (cómo se trabaja en el Lab) y, al terminar, actualiza la ficha de Sala de lectura en PROjects (estado y siguiente paso).

## Cómo está organizado el código

Separado en archivos el 16/12/2026 sin cambiar nada de cómo se ve ni de cómo funciona (antes todo estaba en `index.html`).

- `index.html`: la estructura de la sala, los iconos y el libro de bienvenida.
- `css/`: `base` (colores, tipografías y escena), `libro` (escenario, libro y tipografía de lectura), `interfaz` (barras, paneles y capas) y `animaciones`, en ese orden.
- `js/`: un archivo por función, que se cargan en este orden: `utilidades` (también los ajustes guardados), `interfaz`, `escenas`, `texturas`, `audio`, `base-datos`, `lectores` (un lector por formato), `motor` (páginas, modos y progreso), `estanteria`, `paneles`, `temporizador`, `eventos` e `inicio`.
- Son scripts normales que comparten las variables, no módulos `import`/`export`: así se sigue abriendo con doble clic en `index.html`, sin servidor. **El orden importa:** `inicio.js` va siempre el último, porque arranca la sala y pone en marcha lo que va por detrás (el reloj del temporizador, el fondo propio y el último libro). Un archivo nuevo se añade antes de `inicio.js`.

## Fondos fotográficos (opcional)

Los ambientes vienen ilustrados con texturas procedurales. Para un aspecto totalmente fotográfico tienes dos opciones:

1. **Desde la propia web:** Ambiente → «Usar una foto o un vídeo…». Se guarda solo en tu navegador.
2. **Para todos los visitantes:** crea una carpeta `fondos/` junto a `index.html` y añade fotos con estos nombres (`.jpg`, `.webp` o `.png`):

   `biblioteca` · `estudio` · `hoguera` · `vinilo` · `arbol` · `lofi` · `cafe` · `noche`

   Por ejemplo `fondos/biblioteca.jpg`. Si existe, la web la usa en lugar de la ilustración (con el desenfoque y la luz de la sala). Fotos con licencia libre: [Unsplash](https://unsplash.com) o [Pexels](https://www.pexels.com). Un tamaño de unos 2400 px de ancho y menos de 600 KB va bien.

## Dependencias

No hay build y, desde el 16/12/2026, no se carga nada de fuera:

- **Librerías** en `js/lib/`, idénticas a las que se cargaban de cdnjs y jsDelivr. Se cargan solo cuando hacen falta:
  - [PDF.js](https://mozilla.github.io/pdf.js/) 3.11.174, para PDF: `pdf.min.js` y `pdf.worker.min.js`.
  - [JSZip](https://stuk.github.io/jszip/) 3.10.1, para EPUB, ODT y CBZ.
  - [Mammoth](https://github.com/mwilliamson/mammoth.js) 1.8.0, para DOCX.
- **Tipografías** en `fuentes/`, declaradas en `css/fuentes.css`: Literata, EB Garamond, Merriweather, Atkinson Hyperlegible, Fraunces y Figtree.
  - Son las mismas que servía Google Fonts, con las mismas declaraciones.
  - Los archivos son idénticos byte a byte. Literata, que Google sirve recortada, se dibuja igual píxel a píxel.
  - Salen de los paquetes `@fontsource` de npm.
- **Funciona sin conexión** con `sw.js` (caché `sala-lectura-vN`, que solo borra sus propias copias). Primero intenta la red, así que siempre se ve la última versión.
  - Al instalarse guarda la sala, las librerías y las tipografías latinas (unos 3,4 MB).
  - Las tipografías de otros alfabetos y las fotos de `fondos/` se guardan la primera vez que se usan.
  - **Al añadir o renombrar un archivo, ponlo en la lista de `sw.js` y sube la versión.**

## Comprobación automática

En cada subida, GitHub ejecuta `node scripts/comprobar.mjs` (`.github/workflows/comprobar.yml`). Revisa que el JavaScript no tenga errores de sintaxis (también el de dentro de los HTML), que los JSON se puedan leer y que existan los archivos a los que apuntan los HTML, los CSS, el manifest y la lista del service worker. Si algo falla, la subida sale con una ✗ roja y llega un correo. Se puede lanzar a mano antes de subir. Es el mismo script en todas las apps del Lab que lo usan.

## Licencia

El código de Sala de lectura es software libre: puedes usarlo, estudiarlo, modificarlo y compartirlo bajo los términos de la [GNU General Public License, versión 3 o posterior](LICENSE). Si distribuyes una versión modificada, también debe ser software libre bajo la misma licencia y con su código disponible.

Copyright © 2026 YOUNIVERSES. El nombre, el logotipo y la marca YOUNIVERSES no forman parte de la licencia: no se pueden usar sin permiso (por ejemplo, para presentar como oficial una versión modificada).

Lo de terceros conserva su propia licencia:

- `js/lib/`: PDF.js, JSZip y Mammoth, con sus licencias.
- Tipografías de `fuentes/`: Atkinson Hyperlegible, EB Garamond, Figtree, Fraunces, Literata, Merriweather (SIL Open Font License 1.1). El texto de cada licencia, con su autor, está en `fuentes/licencias/`.
