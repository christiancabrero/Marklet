<p align="center">
  <a href="https://github.com/christiancabrero/Marklet">
    <img src="favicon/favicon.svg" alt="Marklet Logo" width="64" height="64" style="vertical-align: middle;">
    <span style="font-size: 32px; font-weight: 800; vertical-align: middle; margin-left: 10px; color: #6366f1;">Marklet</span>
  </a>
</p>

<p align="center">
  <strong>Gestor visual de marcadores y página de inicio de navegador rápida, auto-alojable y centrada en la privacidad.</strong><br>
  Desarrollado en PHP nativo, SQLite y Vanilla JavaScript / CSS moderno. Sin sobrecargas, sin entorno Node.js y sin dependencias de Composer.
</p>

<p align="center">
  <a href="README.md">🇬🇧 English</a> •
  <a href="README.es.md">🇪🇸 Español</a> •
  <a href="README.fr.md">🇫🇷 Français</a> •
  <a href="README.ja.md">🇯🇵 日本語</a> •
  <a href="README.zh.md">🇨🇳 中文</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/PHP-8.0%2B-777bb4?logo=php&logoColor=white" alt="PHP 8.0+">
  <img src="https://img.shields.io/badge/Base_de_datos-SQLite3-003B57?logo=sqlite&logoColor=white" alt="SQLite3">
  <img src="https://img.shields.io/badge/Licencia-MIT-blue.svg" alt="Licencia MIT">
  <img src="https://img.shields.io/badge/Dependencias-Cero-success" alt="Cero dependencias">
  <img src="https://img.shields.io/badge/Self--Hosted-Listo-orange" alt="Self-Hosted">
</p>

---

## ¿Qué es Marklet?

Marklet es un panel visual de código abierto y auto-hospedable (self-hosted) para organizar tus enlaces y sitios web favoritos en tarjetas interactivas. Funciona tanto como gestor de marcadores como página de inicio (*startpage* / nueva pestaña) para tu navegador web, diseñado como alternativa libre y privada a servicios comerciales en la nube como **Papaly**, **Raindrop.io**, **Startpage / StartHQ**, **Toby** o las barras de marcadores convencionales.

Con Marklet, todos tus enlaces, carpetas, personalizaciones, avatares e iconos cacheados residen al 100% en tu propio servidor, VPS, NAS o Raspberry Pi en un único archivo SQLite independiente y carpetas locales.

---

## Características Principales

- **Auto-hospedable (Self-Hosted) y Portabilidad Total**: Despliegue inmediato mediante copia de archivos. No requiere Docker obligatorio, ni compiladores npm, ni servidores de bases de datos pesados.
- **Página de inicio personalizada para el navegador**: Diseñado específicamente para ser fijado como página de nueva pestaña o inicio en el navegador (`http://localhost:PORT`, `http://YOUR_SERVER_IP:PORT`, o con tu propio dominio `https://marcadores.tudominio.com`).
- **Breakpoints Responsivos Dinámicos**: Reorganización automática de columnas en tiempo real adaptada a 6 perfiles de dispositivo:
  - Móvil (< 420px)
  - Foldable / Plegable (< 640px)
  - Tablet (< 780px)
  - Laptop (< 1024px / 1366px)
  - Escritorio / Desktop (< 1920px)
  - TV / Pantallas Ultra-wide (>= 1920px)
- **Reordenación fluida Drag & Drop**: Ordenación manual y determinista por columnas. Las tarjetas se redistribuyen de forma continua sin perder su posición fija.
- **Motor nativo de favicons en 3 niveles**: Descarga, convierte a PNG con la extensión GD y almacena en caché los favicons sin requerir librerías externas.
- **Importación de marcadores de Chrome / navegadores**: Importación directa mediante el estándar `bookmarks.html` de Chrome, Brave, Firefox, Edge o Safari.
- **Personalización Visual Completa**:
  - Modo oscuro y modo claro.
  - Ajuste de redondeo de esquinas en cards, modales y campos de texto.
  - Fondos de pantalla globales, gradientes CSS o colores sólidos.
  - Colores personalizables por tarjeta con cálculo automático de contraste tipográfico.
  - Editor de CSS personalizado integrado para ajustes finos.
- **Multilenguaje Nativo (10 idiomas)**: Español, Inglés, Japonés, Chino, Francés, Alemán, Portugués, Ruso, Árabe (soporte RTL completo) y Hindi.
- **Seguridad y Privacidad**:
  - Protección contra CSRF y captcha anti fuerza bruta.
  - Sanitización estricta de entradas frente a ataques XSS y URLs inseguras (`javascript:`, `data:`, `vbscript:`).
  - Consultas preparadas con PDO contra inyecciones SQL.
  - Contraseñas protegidas mediante algoritmos seguros de derivación de claves.

---

## Galería Visual

### 1. Panel Principal en Modo Oscuro
Vista en cuadrícula con tarjetas arrastrables, gestión de carpetas e iconos con títulos nítidos.

![Modo Oscuro](docs/screenshots/01-dashboard-dark.png)

### 2. Panel Principal en Modo Claro
Sombras suaves en tarjetas y contraste de texto optimizado para entornos de trabajo iluminados.

![Modo Claro](docs/screenshots/02-dashboard-light.png)

### 3. Ajustes de Rejilla y Breakpoints Multidispositivo
Deslizadores bidireccionales y campos numéricos sincronizados para fijar anchos mínimos y saltos en TV, Desktop, Laptop, Tablet, Foldable y Móvil.

![Ajustes de Rejilla](docs/screenshots/03-grid-breakpoints-settings.png)

### 4. Apariencia Global, Colores y Redondeos
Paleta de colores para cabeceras, opacidad de fondos, redondeo de ventanas y fondos personalizados.

![Apariencia y Colores](docs/screenshots/04-appearance-colors.png)

### 5. Selector de Idiomas
Cambio instantáneo de idioma sin recargar y soporte nativo de orientación de texto RTL.

![Idiomas](docs/screenshots/05-languages-modal.png)

### 6. Experiencia Responsiva en Móvil y Foldables
Barra superior optimizada, formulario de añadir enlace colapsable y lectura en columnas dinámicas.

![Vista Móvil](docs/screenshots/06-mobile-responsive.png)

---

## Cómo funciona el motor nativo de Favicons

Marklet **no utiliza librerías de terceros** para obtener los iconos. El script autónomo `favicon.php` opera con el siguiente flujo:

1. **Secuencia de búsqueda:**
   - 1º intento: Google S2 Favicon API (`https://www.google.com/s2/favicons?domain={domain}&sz=64`)
   - 2º intento: DuckDuckGo Icons API (`https://icons.duckduckgo.com/ip3/{domain}.ico`)
   - 3º intento: Descarga directa desde la raíz (`https://{domain}/favicon.ico`)
2. **Transporte de red multi-nivel:**
   - Nivel 1: cURL nativo (`try_curl`) con negociación SSL.
   - Nivel 2: Contexto de flujo fopen (`try_fopen`) si la directiva `allow_url_fopen` está activa.
   - Nivel 3: Conexión de sockets puros TCP/SSL con `stream_socket_client` (`try_socket`).
3. **Conversión y almacenamiento:**
   - Los formatos ICO, PNG o JPG descargados se procesan mediante la extensión GD de PHP, se convierten a PNG estándar y se guardan en la carpeta local `/favicons/`.
   - Se indexan en la base de datos SQLite y se sirven en lecturas posteriores con cabeceras HTTP de caché prolongada.
   - Si el dominio no tiene icono, se genera un avatar gráfico con la inicial correspondiente.

---

## Requisitos del Sistema

- PHP 8.0 o superior.
- Extensiones estándar de PHP:
  - `pdo_sqlite` (gestión de base de datos local).
  - `gd` (procesamiento gráfico y normalización de iconos).
  - `curl` (recomendado para descargas seguras y rápidas).

---

## Explicación del archivo `config.php`

El archivo [`config.php`](config.php) es el núcleo de arranque y validación del entorno del servidor:
- **Inicialización automática de carpetas**: Comprueba y crea los directorios `data/` y `favicons/` con permisos `0775` si no existen.
- **Validación de dependencias**: Chequea en cada arranque la presencia de las extensiones obligatorias (`pdo_sqlite` y `gd`) y avisa de forma amigable si falta alguna.
- **Seguridad de sesión**: Configura cookies de sesión seguras (`HttpOnly`, `SameSite=Lax`).
- **Sin necesidad de edición manual**: Generalmente **no tienes que tocar `config.php`** para usar Marklet ni para migrarlo de servidor o dominio, ya que resuelve todas sus rutas de forma dinámica con `__DIR__`.

---

## Perfil de usuario y Cambio de contraseña

### ¿Se puede cambiar la contraseña o los datos después de la instalación?
**Sí, en cualquier momento.** Marklet dispone de un gestor de perfil completo integrado en la interfaz.

### Cómo cambiar la contraseña y datos:
1. Haz clic en el **icono / chip de tu usuario** situado en la esquina superior derecha de la cabecera (o en el menú desplegable en móvil/tablet seleccionando **"Mi perfil"**).
2. Se abrirá la ventana modal de perfil, donde podrás:
   - Modificar tu **Nombre / Usuario visible**.
   - Cambiar tu **Email**.
   - Asignar una **URL de avatar personalizada** (o pulsar el botón para volver a usar Gravatar).
   - Cambiar tu **Contraseña**: En la sección *"Cambiar contraseña (opcional)"*, introduce tu contraseña actual, escribe la nueva contraseña (mínimo 4 caracteres) y confírmala repitiéndola.
3. Haz clic en **"Guardar cambios"**. El cambio se aplica al instante y se almacena encriptado de forma segura en tu base de datos SQLite.

---

## Instalación Rápida

No requiere crear bases de datos previas ni asistentes complejos:

1. **Descarga la última release en .ZIP** o clona este repositorio:
   - **Descarga directa en .ZIP:** Descarga la última release desde la [página de Releases](https://github.com/christiancabrero/Marklet/releases/latest) y descomprímelo en la carpeta de tu servidor web (Apache, Nginx, Caddy o hosting).
   - **O clona con Git:**
     ```bash
     git clone https://github.com/christiancabrero/Marklet.git
     cd Marklet
     ```

2. Inicia tu servidor web o el servidor integrado de desarrollo de PHP:
   ```bash
   php -S 0.0.0.0:8000  # o en el puerto que prefieras: 80, 8080, 443...
   ```

3. Abre tu navegador y accede a:
   ```text
   http://localhost:PORT
   # o
   http://YOUR_SERVER_IP:PORT
   # o
   https://marcadores.tudominio.com
   ```

4. Crea tu usuario:
   - En la pantalla de bienvenida, pulsa en "Crear cuenta".
   - Introduce tu email, contraseña y la respuesta de verificación.
   - La base de datos SQLite (`data/marklet.sqlite`) se creará y configurará automáticamente.

---

## Configurar como Página de Inicio del Navegador

Para disfrutar de Marklet cada vez que abras tu navegador:
- En Chrome, Brave o Edge: Ve a Configuración > Al iniciar > "Abrir una página específica" > Añade la URL de tu Marklet (`http://localhost:PORT`, `http://YOUR_SERVER_IP:PORT`, o `https://marcadores.tudominio.com`).
- Para nueva pestaña: Puedes utilizar extensiones ligeras como "New Tab Redirect" dirigidas a tu URL local o remota.
- En Firefox: Ajustes > Inicio > Página de inicio y ventanas nuevas > URL personalizadas.

---

## Importación de Marcadores

Puedes transferir todos los marcadores guardados en tu navegador en segundos:
1. En tu navegador habitual (Chrome, Brave, Firefox, Edge, Safari), abre el Administrador de Marcadores y selecciona **Exportar marcadores a HTML**.
2. En Marklet, haz clic en el icono **Importar Chrome** (`fa-file-import`) en la barra superior.
3. Selecciona tu archivo `.html` exportado y haz clic en **Importar**.
4. Marklet leerá las carpetas y creará las tarjetas y enlaces equivalentes de forma automática.

---

## Migración y Cambio de Servidor o Dominio

Dado que Marklet utiliza rutas relativas portables y SQLite:

1. Copia la carpeta completa de Marklet a tu nuevo servidor o hosting:
   ```bash
   rsync -avz /var/www/marklet/ usuario@servidor:/var/www/marklet/
   ```

2. Asegura los permisos de escritura para el servidor web en las carpetas de datos:
   ```bash
   chmod 775 data favicons
   chmod 664 data/marklet.sqlite
   chown -R www-data:www-data data favicons
   ```

3. Carga la nueva URL en tu navegador. Tus usuarios, contraseñas, enlaces, opciones e iconos cacheados funcionarán de inmediato sin necesidad de reinstalar.

---

## Licencia

Distribuido bajo la [Licencia MIT](LICENSE).
