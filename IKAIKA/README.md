# IKAIKA — Landing page de transporte

Landing page estática para un servicio de transporte vacacional y ejecutivo. Está construida únicamente con HTML5, CSS3 y JavaScript vanilla, por lo que puede abrirse directamente o publicarse en GitHub Pages sin proceso de compilación.

## Estructura

```text
.
├── index.html
├── styles.css
├── script.js
└── assets/
    ├── favicon.png
    ├── hero-transporte.jpg
    ├── ikaika-logo.png
    ├── review-hugol.jpg
    ├── review-jose.jpg
    ├── review-lizette.jpg
    ├── review-romel.jpg
    └── servicio-institucional.jpg
```

## Identidad de marca

El nombre IKAIKA y sus metadatos se encuentran en `index.html`. Si cambia la identidad, actualiza también el título, la descripción y las etiquetas Open Graph dentro de `<head>`.

El logotipo está en `assets/ikaika-logo.png` y el favicon en `assets/favicon.png`. Ambos fueron preparados a partir de la imagen proporcionada por IKAIKA.

## Reemplazar textos e imágenes

Los puntos que requieren contenido definitivo están marcados con comentarios en `index.html`:

- Texto institucional y declaración de visión.
- Cualquier opinión adicional que se desee incorporar al carrusel.

Para cambiar una imagen, reemplaza el archivo correspondiente dentro de `assets/` y conserva el nombre. Se recomienda usar imágenes JPG optimizadas, sin marcas visibles y con estas proporciones aproximadas:

- `hero-transporte.jpg`: fotografía principal, preferentemente horizontal.
- `servicio-institucional.jpg`: fotografía vertical de atención humana.

Actualiza siempre el atributo `alt` de la imagen si cambia su contenido. Las cuatro opiniones actuales, sus fotos de perfil y el indicador de recomendación se tomaron de publicaciones públicas de Facebook relacionadas con Ikaika con autorización del responsable del sitio. Las fotos se guardan localmente para no depender de enlaces temporales de Facebook; verifica periódicamente que las opiniones sigan vigentes.

## Opiniones

El apartado “Agrega tu opinión” solicita el nombre de la persona, un texto de hasta 400 caracteres y su autorización para publicarlos. Cada envío se guarda en la hoja de Google vinculada con el estado `PENDIENTE`.

Para publicar una opinión:

1. Abre la pestaña `Opiniones` de la hoja vinculada.
2. Revisa el nombre y el mensaje.
3. Cambia el valor de la columna `Estado` de `PENDIENTE` a `APROBADA`.
4. La opinión aparecerá automáticamente en el carrusel cuando se vuelva a abrir o actualizar la página.

El servicio que recibe y entrega las opiniones está en `google-apps-script/Code.gs`. Su dirección de implementación se configura en el atributo `data-reviews-api` del formulario dentro de `index.html`. No deben publicarse directamente las filas pendientes.

## Probar localmente

Puedes abrir `index.html` directamente en un navegador. Para una prueba más fiel a GitHub Pages, inicia un servidor local desde esta carpeta:

```bash
python3 -m http.server 8000
```

Después abre `http://localhost:8000` en el navegador. Para detener el servidor, presiona `Ctrl + C`.

## Publicar con GitHub Pages

1. Crea un repositorio nuevo en GitHub.
2. Sube todos los archivos de esta carpeta, incluida la carpeta `assets`.
3. En el repositorio, abre **Settings → Pages**.
4. En **Build and deployment**, selecciona **Deploy from a branch**.
5. Elige la rama `main`, la carpeta `/ (root)` y guarda.
6. GitHub mostrará la dirección pública cuando termine la publicación.

Las rutas del sitio son relativas, por lo que funcionan tanto en un dominio principal como en una ruta de proyecto de GitHub Pages.

## Notas de accesibilidad

La navegación admite teclado, el menú móvil anuncia su estado, el carrusel ofrece controles manuales y las animaciones se desactivan cuando el sistema usa `prefers-reduced-motion`. Evita retirar estos comportamientos al personalizar el diseño.
