<?php
// index.php
require_once __DIR__ . '/db.php';
db_install();

$logged = !empty($_SESSION['user_id']);
$email  = $_SESSION['email'] ?? '';
?>
<!DOCTYPE html>
<html lang="es">
<head>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-JZTBK2L9HX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-JZTBK2L9HX');
</script>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Marklet · Gestor de Marcadores</title>
<link rel="icon" type="image/png" href="favicon/favicon-96x96.png" sizes="96x96" />
<link rel="icon" type="image/svg+xml" href="favicon/favicon.svg" />
<link rel="shortcut icon" href="favicon/favicon.ico" />
<link rel="apple-touch-icon" sizes="180x180" href="favicon/apple-touch-icon.png" />
<meta name="apple-mobile-web-app-title" content="Marklet" />
<link rel="manifest" href="favicon/site.webmanifest" />
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" crossorigin="anonymous">
<link rel="stylesheet" href="assets/login.css">
<link rel="stylesheet" href="assets/app.css">
</head>
<body data-theme="dark" data-logged="<?= $logged ? '1' : '0' ?>" data-email="<?= htmlspecialchars($email) ?>">

<!-- LOGIN -->
<div class="login-screen" id="loginScreen" <?= $logged ? 'style="display:none"' : '' ?>>
  <div class="login-card">
    <img class="avatar-preview" id="loginAvatar" src="https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&s=200" alt="">
    <h1>Marklet</h1>
    <p data-i18n="tagline">Tu gestor visual de marcadores</p>
    <div class="error-msg" id="loginError"></div>
    <div class="field"><label data-i18n="email">Email</label><input type="email" id="emailInput" placeholder="tu@email.com" autocomplete="username"></div>
    <div class="field"><label data-i18n="password">Contraseña</label><input type="password" id="passInput" placeholder="Mínimo 4 caracteres" data-i18n-placeholder="passwordPlaceholder" autocomplete="current-password"></div>
    <div class="field remember-row" style="display:flex;align-items:center;gap:8px;margin-bottom:14px;cursor:pointer;">
      <input type="checkbox" id="rememberMeCheck" checked style="width:16px;height:16px;cursor:pointer;">
      <label for="rememberMeCheck" style="margin:0;cursor:pointer;font-size:13px;text-transform:none;color:var(--text);font-weight:500;" data-i18n="rememberMe">Recordar sesión</label>
    </div>
	<div class="field" id="captchaField" style="display:none">
  <label id="captchaLabel" data-i18n="verification">Verificación</label>
  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
    <span id="captchaQuestion" style="flex:1;font-size:13px;color:var(--text-dim);min-width:120px;"></span>
    <input type="text" id="captchaInput" placeholder="Respuesta" data-i18n-placeholder="captchaAnswer" inputmode="numeric" style="flex:0 0 110px;">
  </div>
</div>
    <button class="btn" id="loginBtn" data-i18n="login">Entrar</button>
    <div class="login-toggle"><span id="toggleMode" data-i18n="noAccount">¿No tienes cuenta? </span><a id="toggleLink" data-i18n="doRegister">Regístrate</a></div>
    <div class="login-hint"><i class="fa-solid fa-circle-info"></i> <span data-i18n="loginHint">Avatar desde Gravatar. Datos en el servidor.</span></div>
  </div>
</div>

<!-- APP -->
<div class="app" id="app" <?= $logged ? 'data-active="1"' : '' ?>>
  <header>
    <div class="logo"><img src="favicon/favicon.svg" width="24" height="24" /><span>Marklet</span></div>
    <form class="add-form" id="addForm">
      <input type="url" id="newUrl" placeholder="https://ejemplo.com" data-i18n-placeholder="addUrlPlaceholder" required>
      <input type="text" id="newName" placeholder="Nombre (opcional)" data-i18n-placeholder="addNamePlaceholder">
      <input type="text" id="newFolder" placeholder="Carpeta (opcional)" data-i18n-placeholder="addFolderPlaceholder">
      <button type="submit"><i class="fa-solid fa-plus"></i> <span data-i18n="addBtn">Añadir</span></button>
    </form>
    <div class="header-actions">
      <button class="icon-btn" id="toggleAddFormBtn" title="Añadir enlace" data-i18n-title="addBtn"><i class="fa-solid fa-plus"></i></button>
      <button class="icon-btn action-desktop" id="addFolderBtn" title="Nueva carpeta" data-i18n-title="newFolder"><i class="fa-solid fa-folder-plus"></i></button>
      <button class="icon-btn action-desktop" id="reorderBtn" title="Organizar carpetas" data-i18n-title="organizeFolders"><i class="fa-solid fa-bars-staggered"></i></button>
      <button class="icon-btn action-desktop" id="bgBtn" title="Fondo de pantalla" data-i18n-title="wallpaper"><i class="fa-solid fa-image"></i></button>
      <button class="icon-btn action-desktop" id="settingsBtn" title="Rejilla y opciones" data-i18n-title="gridOptions"><i class="fa-solid fa-sliders"></i></button>
      <button class="icon-btn action-desktop" id="appearanceBtn" title="Apariencia de enlaces y carpetas" data-i18n-title="appearance"><i class="fa-solid fa-palette"></i></button>
      <button class="icon-btn action-desktop" id="cssBtn" title="CSS personalizado" data-i18n-title="customCss"><i class="fa-solid fa-code"></i></button>
      <button class="icon-btn action-desktop" id="importBtn" title="Importar Chrome" data-i18n-title="importChrome"><i class="fa-solid fa-file-import"></i></button>
      <button class="icon-btn action-desktop" id="favRefreshBtn" title="Refrescar favicons" data-i18n-title="refreshFavicons"><i class="fa-solid fa-rotate"></i></button>
      <button class="icon-btn" id="themeBtn" title="Tema" data-i18n-title="theme"><i class="fa-solid fa-sun"></i></button>
      <button class="icon-btn" id="langBtn" title="Idioma" data-i18n-title="language"><i class="fa-solid fa-globe"></i></button>
      <button class="icon-btn" id="menuBtn" title="Opciones" data-i18n-title="menu"><i class="fa-solid fa-ellipsis-vertical"></i></button>
      <div class="user-chip" id="userChipBtn" title="Mi perfil"><img id="headerAvatar" alt=""><span id="headerName"></span></div>
      <button class="icon-btn action-desktop" id="logoutBtn" title="Salir" data-i18n-title="logout"><i class="fa-solid fa-right-from-bracket"></i></button>

      <!-- Dropdown para tablet, laptop y móvil -->
      <div class="header-dropdown" id="headerDropdown" style="display:none">
        <button class="dropdown-item" id="mProfileBtn"><i class="fa-solid fa-user-gear"></i><span data-i18n="profileTitle">Mi perfil</span></button>
        <button class="dropdown-item" id="mAddFolderBtn"><i class="fa-solid fa-folder-plus"></i><span data-i18n="newFolder">Nueva carpeta</span></button>
        <button class="dropdown-item" id="mReorderBtn"><i class="fa-solid fa-bars-staggered"></i><span data-i18n="organizeFolders">Organizar carpetas</span></button>
        <button class="dropdown-item" id="mBgBtn"><i class="fa-solid fa-image"></i><span data-i18n="wallpaper">Fondo de pantalla</span></button>
        <button class="dropdown-item" id="mSettingsBtn"><i class="fa-solid fa-sliders"></i><span data-i18n="gridOptions">Rejilla y opciones</span></button>
        <button class="dropdown-item" id="mAppearanceBtn"><i class="fa-solid fa-palette"></i><span data-i18n="appearance">Apariencia global</span></button>
        <button class="dropdown-item" id="mCssBtn"><i class="fa-solid fa-code"></i><span data-i18n="customCss">CSS personalizado</span></button>
        <button class="dropdown-item" id="mImportBtn"><i class="fa-solid fa-file-import"></i><span data-i18n="importChrome">Importar Chrome</span></button>
        <button class="dropdown-item" id="mFavRefreshBtn"><i class="fa-solid fa-rotate"></i><span data-i18n="refreshFavicons">Refrescar favicons</span></button>
        <button class="dropdown-item" id="mLangBtn"><i class="fa-solid fa-globe"></i><span data-i18n="language">Idioma</span></button>
        <div class="dropdown-divider"></div>
        <button class="dropdown-item" id="mLogoutBtn" style="color:var(--danger);"><i class="fa-solid fa-right-from-bracket" style="color:var(--danger);"></i><span data-i18n="logout">Salir</span></button>
      </div>
    </div>
  </header>
  <div class="board" id="board"></div>
</div>

<!-- MODALES -->
<div class="modal-overlay" id="bgModal" style="display:none"><div class="modal">
  <h3><i class="fa-solid fa-image"></i> <span data-i18n="wallpaper">Fondo de pantalla</span></h3>
  <img class="bg-preview" id="bgPreview" style="display:none" alt="">
  <div class="bg-tabs">
    <button class="bg-tab active" data-tab="color" data-i18n="tabGradient">Color / Gradiente</button>
    <button class="bg-tab" data-tab="url" data-i18n="tabUrl">URL</button>
    <button class="bg-tab" data-tab="upload" data-i18n="tabUpload">Subir imagen</button>
  </div>
  <div id="bgColorTab">
    <div class="field">
      <label data-i18n="tabGradient">Color / Gradiente predefinido</label>
      <div class="color-row" id="bgPresetsRow" style="margin-bottom:12px;"></div>
      <label data-i18n="customColor">Color / Gradiente personalizado</label>
      <div style="display:flex;gap:8px;align-items:center;">
        <input type="color" id="bgCustomPicker" style="width:36px;height:36px;padding:2px;border:none;border-radius:8px;cursor:pointer;background:transparent;">
        <input type="text" id="bgCustomInput" placeholder="#hex, rgb(...) o linear-gradient(...)" style="flex:1;">
      </div>
    </div>
  </div>
  <div id="bgUrlTab" style="display:none"><div class="field"><label data-i18n="tabUrl">URL</label><input type="url" id="bgUrlInput"></div></div>
  <div id="bgUploadTab" style="display:none"><div class="field"><label data-i18n="tabUpload">Archivo</label><input type="file" id="bgFileInput" accept="image/*"></div></div>
  <div class="modal-actions">
    <button class="btn-ghost" id="bgClearBtn" data-i18n="remove">Quitar</button>
    <button class="btn-ghost" id="bgCancelBtn" data-i18n="cancel">Cancelar</button>
    <button class="btn-solid" id="bgSaveBtn" data-i18n="save">Guardar</button>
  </div>
</div></div>

<div class="modal-overlay" id="settingsModal" style="display:none"><div class="modal">
  <h3><i class="fa-solid fa-sliders"></i> <span data-i18n="gridOptions">Rejilla y opciones</span></h3>
  <div class="field"><label data-i18n="gridTv">Ancho mínimo TV / Ultra-wide (px)</label>
    <div class="grid-slider-row">
      <input type="range" id="gridTvRange" min="100" max="800" step="10" value="320">
      <input type="number" class="grid-slider-num" id="gridTvNum" min="50" max="1500" step="10" value="320">
    </div>
  </div>
  <div class="field"><label data-i18n="gridBreakpointTv">Breakpoint TV / Ultra-wide (px)</label>
    <div class="grid-slider-row">
      <input type="range" id="gridBreakpointTvRange" min="1400" max="3200" step="10" value="1920">
      <input type="number" class="grid-slider-num" id="gridBreakpointTvNum" min="1000" max="4000" step="10" value="1920">
    </div>
  </div>
  <div class="field"><label data-i18n="gridDesktop">Ancho mínimo escritorio (px)</label>
    <div class="grid-slider-row">
      <input type="range" id="gridDesktopRange" min="100" max="800" step="10" value="320">
      <input type="number" class="grid-slider-num" id="gridDesktopNum" min="50" max="1500" step="10" value="320">
    </div>
  </div>
  <div class="field"><label data-i18n="gridBreakpointLaptop">Breakpoint laptop → escritorio (px)</label>
    <div class="grid-slider-row">
      <input type="range" id="gridBreakpointLaptopRange" min="800" max="2000" step="10" value="1366">
      <input type="number" class="grid-slider-num" id="gridBreakpointLaptopNum" min="600" max="2500" step="10" value="1366">
    </div>
  </div>
  <div class="field"><label data-i18n="gridLaptop">Ancho mínimo laptop (px)</label>
    <div class="grid-slider-row">
      <input type="range" id="gridLaptopRange" min="100" max="800" step="10" value="300">
      <input type="number" class="grid-slider-num" id="gridLaptopNum" min="50" max="1500" step="10" value="300">
    </div>
  </div>
  <div class="field"><label data-i18n="gridBreakpoint">Breakpoint tablet → laptop (px)</label>
    <div class="grid-slider-row">
      <input type="range" id="gridBreakpointRange" min="400" max="1600" step="10" value="780">
      <input type="number" class="grid-slider-num" id="gridBreakpointNum" min="300" max="2500" step="10" value="780">
    </div>
  </div>
  <div class="field"><label data-i18n="gridTablet">Ancho mínimo tablet (px)</label>
    <div class="grid-slider-row">
      <input type="range" id="gridTabletRange" min="100" max="800" step="10" value="320">
      <input type="number" class="grid-slider-num" id="gridTabletNum" min="50" max="1500" step="10" value="320">
    </div>
  </div>
  <div class="field"><label data-i18n="gridBreakpointFoldable">Breakpoint foldable → tablet (px)</label>
    <div class="grid-slider-row">
      <input type="range" id="gridBreakpointFoldableRange" min="400" max="900" step="10" value="640">
      <input type="number" class="grid-slider-num" id="gridBreakpointFoldableNum" min="300" max="1200" step="10" value="640">
    </div>
  </div>
  <div class="field"><label data-i18n="gridFoldable">Ancho mínimo foldable / plegable (px)</label>
    <div class="grid-slider-row">
      <input type="range" id="gridFoldableRange" min="100" max="600" step="10" value="280">
      <input type="number" class="grid-slider-num" id="gridFoldableNum" min="50" max="1000" step="10" value="280">
    </div>
  </div>
  <div class="field"><label data-i18n="gridBreakpointMobile">Breakpoint móvil → foldable (px)</label>
    <div class="grid-slider-row">
      <input type="range" id="gridBreakpointMobileRange" min="300" max="600" step="10" value="420">
      <input type="number" class="grid-slider-num" id="gridBreakpointMobileNum" min="200" max="800" step="10" value="420">
    </div>
  </div>
  <div class="field"><label data-i18n="gridMobile">Ancho mínimo móvil (px)</label>
    <div class="grid-slider-row">
      <input type="range" id="gridMobileRange" min="100" max="500" step="10" value="240">
      <input type="number" class="grid-slider-num" id="gridMobileNum" min="50" max="800" step="10" value="240">
    </div>
  </div>
  <hr style="border:none;border-top:1px solid var(--border);margin:16px 0;">
  <div class="field">
    <label data-i18n="folderMode">Modo de carpetas</label>
    <select id="optLayout">
      <option value="grid" data-i18n="modeGrid">Rejilla (columnas)</option>
      <option value="stacked" data-i18n="modeMasonry">Masonry (apilado)</option>
    </select>
  </div>
  <div class="field" style="display:flex;align-items:center;justify-content:space-between;">
    <label style="margin:0;" data-i18n="noScroll">Mostrar enlaces sin scroll</label>
    <input type="checkbox" id="optNoScroll" style="width:auto;">
  </div>
  <hr style="border:none;border-top:1px solid var(--border);margin:16px 0;">
  <h4 style="font-size:13px;font-weight:700;margin-bottom:12px;color:var(--accent-hover);" data-i18n="borderRadiusSection">Redondeo de bordes</h4>
  <div class="field"><label data-i18n="radiusCards">Redondeo de cards (px)</label>
    <div class="grid-slider-row">
      <input type="range" id="radiusCardsRange" min="0" max="48" step="1" value="14">
      <input type="number" class="grid-slider-num" id="radiusCardsNum" min="0" max="100" step="1" value="14">
    </div>
  </div>
  <div class="field"><label data-i18n="radiusModals">Redondeo de ventanas (px)</label>
    <div class="grid-slider-row">
      <input type="range" id="radiusModalsRange" min="0" max="48" step="1" value="16">
      <input type="number" class="grid-slider-num" id="radiusModalsNum" min="0" max="100" step="1" value="16">
    </div>
  </div>
  <div class="field"><label data-i18n="radiusFields">Redondeo de campos y botones (px)</label>
    <div class="grid-slider-row">
      <input type="range" id="radiusFieldsRange" min="0" max="32" step="1" value="10">
      <input type="number" class="grid-slider-num" id="radiusFieldsNum" min="0" max="100" step="1" value="10">
    </div>
  </div>
  <div class="modal-actions">
    <button class="btn-ghost" id="settingsResetBtn" data-i18n="reset">Restaurar</button>
    <button class="btn-solid" id="settingsSaveBtn" data-i18n="save">Guardar</button>
  </div>
</div></div>

<div class="modal-overlay" id="reorderModal" style="display:none"><div class="modal" style="max-width:520px;">
  <h3><i class="fa-solid fa-bars-staggered"></i> <span data-i18n="reorderTitle">Organizar y posicionar carpetas</span></h3>
  <p style="color:var(--text-dim);font-size:12.5px;margin-bottom:14px;line-height:1.4;" data-i18n="reorderNotice">Ajusta el orden manual de las carpetas. Las posiciones se guardan de forma exacta y fija.</p>
  <div id="reorderList" style="display:flex;flex-direction:column;gap:8px;max-height:360px;overflow-y:auto;padding-right:4px;margin-bottom:14px;"></div>
  <div class="modal-actions">
    <button class="btn-ghost" id="reorderCancelBtn" data-i18n="cancel">Cancelar</button>
    <button class="btn-solid" id="reorderSaveBtn" data-i18n="save">Guardar orden</button>
  </div>
</div></div>

<div class="modal-overlay" id="langModal" style="display:none"><div class="modal" style="max-width:380px;">
  <h3><i class="fa-solid fa-globe"></i> <span data-i18n="language">Idioma / Language</span></h3>
  <div id="langList" style="display:grid;grid-template-columns:1fr;gap:6px;margin-bottom:16px;"></div>
  <div class="modal-actions">
    <button class="btn-ghost" id="langCloseBtn" data-i18n="cancel">Cerrar</button>
  </div>
</div></div>

<div class="modal-overlay" id="appearanceModal" style="display:none"><div class="modal">
  <h3><i class="fa-solid fa-palette"></i> <span data-i18n="appearance">Apariencia global</span></h3>

  <div class="field">
    <label data-i18n="linkBg">Fondo de enlaces</label>
    <div class="color-row" id="linkBgRow"></div>
    <div style="display:flex;gap:8px;margin-top:6px;align-items:center;">
      <input type="color" id="linkBgPicker" style="width:36px;height:36px;padding:2px;border:none;border-radius:8px;cursor:pointer;background:transparent;">
      <input type="text" id="linkBgCustom" placeholder="#hex o transparent" data-i18n-placeholder="customColorPlaceholder" style="flex:1;">
    </div>
  </div>

  <div class="field">
    <label data-i18n="folderBg">Fondo de carpetas</label>
    <div class="color-row" id="folderBgRow"></div>
    <div style="display:flex;gap:8px;margin-top:6px;align-items:center;">
      <input type="color" id="folderBgPicker" style="width:36px;height:36px;padding:2px;border:none;border-radius:8px;cursor:pointer;background:transparent;">
      <input type="text" id="folderBgCustom" placeholder="#hex, transparent o image:URL" data-i18n-placeholder="customFolderBgPlaceholder" style="flex:1;">
    </div>
    <div style="display:flex;align-items:center;gap:10px;margin-top:8px;">
      <label style="font-size:12px;color:var(--text-dim);margin:0;flex:0 0 auto;" data-i18n="opacity">Opacidad</label>
      <input type="range" id="folderOpacity" min="0" max="1" step="0.05" value="1" style="flex:1;">
      <span id="folderOpacityVal" style="font-size:12px;color:var(--accent-hover);min-width:42px;text-align:right;">1.00</span>
    </div>
  </div>

  <div class="modal-actions">
    <button class="btn-ghost" id="appearanceResetBtn" data-i18n="reset">Restaurar</button>
    <button class="btn-solid" id="appearanceSaveBtn" data-i18n="save">Guardar</button>
  </div>
</div></div>

<div class="modal-overlay" id="importModal" style="display:none"><div class="modal">
  <h3><i class="fa-solid fa-file-import"></i> <span data-i18n="importChrome">Importar marcadores de Chrome</span></h3>
  <div class="field"><label data-i18n="bookmarksHtmlFile">Archivo bookmarks.html</label><input type="file" id="importFile" accept=".html,.htm"></div>
  <div class="modal-actions">
    <button class="btn-ghost" id="importCancelBtn" data-i18n="cancel">Cancelar</button>
    <button class="btn-solid" id="importConfirmBtn" data-i18n="import">Importar</button>
  </div>
</div></div>

<div class="modal-overlay" id="editModal" style="display:none"><div class="modal">
  <h3><i class="fa-solid fa-pen"></i> <span data-i18n="editBookmark">Editar marcador</span></h3>
  <div class="field"><label data-i18n="url">URL</label><input type="url" id="editUrl"></div>
  <div class="field"><label data-i18n="name">Nombre</label><input type="text" id="editName"></div>
  <div class="field"><label data-i18n="folder">Carpeta</label><select id="editFolder"></select></div>
  <div class="modal-actions">
    <button class="btn-ghost" id="editCancelBtn" data-i18n="cancel">Cancelar</button>
    <button class="btn-solid" id="editSaveBtn" data-i18n="save">Guardar</button>
  </div>
</div></div>

<div class="modal-overlay" id="folderModal" style="display:none"><div class="modal">
  <h3><i class="fa-solid fa-folder-plus"></i> <span data-i18n="newFolder">Nueva carpeta</span></h3>
  <div class="field"><label data-i18n="folderName">Nombre</label><input type="text" id="folderNameInput" placeholder="Mi carpeta" data-i18n-placeholder="myFolder"></div>
  <div class="field"><label data-i18n="headerColor">Color de cabecera</label>
    <div class="color-row" id="folderColorRow"></div>
    <div style="display:flex;gap:8px;align-items:center;margin-top:8px;">
      <input type="color" id="folderColorPicker" style="width:36px;height:36px;padding:2px;border:none;border-radius:8px;cursor:pointer;background:transparent;">
      <input type="text" id="folderColorInput" placeholder="#hex" style="flex:1;">
    </div>
  </div>
  <div class="modal-actions">
    <button class="btn-ghost" id="folderCancelBtn" data-i18n="cancel">Cancelar</button>
    <button class="btn-solid" id="folderCreateBtn" data-i18n="create">Crear</button>
  </div>
</div></div>

<div class="modal-overlay" id="addLinkInFolderModal" style="display:none"><div class="modal">
  <h3><i class="fa-solid fa-link"></i> <span data-i18n="addLinkInFolder">Añadir enlace</span></h3>
  <div class="field"><label data-i18n="folder">Carpeta</label><input type="text" id="ailfFolderName" readonly style="opacity:.7;"></div>
  <div class="field"><label data-i18n="url">URL</label><input type="url" id="ailfUrl" placeholder="https://ejemplo.com" data-i18n-placeholder="addUrlPlaceholder"></div>
  <div class="field"><label data-i18n="nameOptionalDomain">Nombre (opcional)</label><input type="text" id="ailfName" placeholder="Se usa el dominio si lo dejas vacío"></div>
  <div class="modal-actions">
    <button class="btn-ghost" id="ailfCancelBtn" data-i18n="cancel">Cancelar</button>
    <button class="btn-solid" id="ailfSaveBtn" data-i18n="addBtn">Añadir</button>
  </div>
</div></div>

<div class="modal-overlay" id="cssModal" style="display:none"><div class="modal">
  <h3><i class="fa-solid fa-code"></i> <span data-i18n="customCss">CSS personalizado</span></h3>
  <p style="color:var(--text-dim);font-size:12px;margin-bottom:10px;" data-i18n="customCssNotice">Se aplica solo a tu cuenta.</p>
  <div class="field">
    <textarea id="cssInput" rows="12" style="width:100%;padding:12px;border-radius:var(--radius-fields, 10px);border:1px solid var(--border);background:var(--surface-2);color:var(--text);font-family:monospace;font-size:13px;"></textarea>
  </div>
  <div class="modal-actions">
    <button class="btn-ghost" id="cssCancelBtn" data-i18n="cancel">Cancelar</button>
    <button class="btn-solid" id="cssSaveBtn" data-i18n="save">Guardar</button>
  </div>
</div></div>

<div class="modal-overlay" id="confirmModal" style="display:none"><div class="modal">
  <h3 id="confirmTitle" data-i18n="sureQuestion">¿Seguro?</h3>
  <p id="confirmText" style="color:var(--text-dim);font-size:13.5px;line-height:1.5;"></p>
  <div class="modal-actions">
    <button class="btn-ghost" id="confirmCancelBtn" data-i18n="cancel">Cancelar</button>
    <button class="btn-solid btn-danger" id="confirmOkBtn" data-i18n="delete">Eliminar</button>
  </div>
</div></div>

<div class="modal-overlay" id="profileModal" style="display:none"><div class="modal" style="max-width:460px;">
  <h3><i class="fa-solid fa-user-gear"></i> <span data-i18n="profileTitle">Mi perfil</span></h3>
  <div class="profile-avatar-row" style="display:flex;align-items:center;gap:16px;margin-bottom:20px;padding:12px;background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius-fields,12px);">
    <div style="position:relative;flex-shrink:0;">
      <img id="profileAvatarPreview" style="width:68px;height:68px;border-radius:50%;object-fit:cover;border:3px solid var(--accent);box-shadow:0 4px 12px rgba(0,0,0,.25);display:block;" alt="Avatar">
    </div>
    <div style="flex:1;min-width:0;">
      <label style="font-size:12px;font-weight:600;color:var(--text);margin-bottom:6px;display:flex;align-items:center;gap:6px;" data-i18n="avatarUrl"><i class="fa-solid fa-image" style="color:var(--accent);"></i> URL de avatar</label>
      <div style="display:flex;gap:6px;align-items:center;">
        <input type="url" id="profileAvatarInput" placeholder="https://ejemplo.com/avatar.jpg" style="flex:1;font-size:12.5px;padding:8px 12px;border-radius:var(--radius-fields,8px);border:1px solid var(--border);background:var(--surface-solid);color:var(--text);box-sizing:border-box;">
        <button type="button" id="profileAvatarClearBtn" class="icon-btn" title="Restaurar Gravatar" style="width:34px;height:34px;flex-shrink:0;" data-i18n-title="useGravatar"><i class="fa-solid fa-rotate-left"></i></button>
      </div>
      <p style="font-size:11px;color:var(--text-dim);margin-top:5px;line-height:1.3;" data-i18n="avatarHint">Déjalo vacío para usar el avatar por defecto de Gravatar.</p>
    </div>
  </div>
  <div class="field">
    <label data-i18n="displayName">Nombre / Usuario</label>
    <input type="text" id="profileNameInput" placeholder="Nombre visible" data-i18n-placeholder="displayNamePlaceholder">
  </div>
  <div class="field">
    <label data-i18n="email">Email</label>
    <input type="email" id="profileEmailInput" placeholder="tu@email.com">
  </div>
  <hr style="border:none;border-top:1px solid var(--border);margin:16px 0;">
  <label style="font-size:12px;font-weight:700;color:var(--accent-hover);display:block;margin-bottom:10px;" data-i18n="changePasswordTitle">Cambiar contraseña (opcional)</label>
  <div class="field">
    <label data-i18n="currentPassword">Contraseña actual</label>
    <input type="password" id="profileCurrentPass" placeholder="Tu contraseña actual" data-i18n-placeholder="currentPasswordPlaceholder">
  </div>
  <div class="field">
    <label data-i18n="newPassword">Nueva contraseña</label>
    <input type="password" id="profileNewPass" placeholder="Mínimo 4 caracteres" data-i18n-placeholder="passwordPlaceholder">
  </div>
  <div class="field">
    <label data-i18n="confirmNewPassword">Confirmar nueva contraseña</label>
    <input type="password" id="profileConfirmPass" placeholder="Repite la nueva contraseña" data-i18n-placeholder="confirmNewPasswordPlaceholder">
  </div>
  <div class="error-msg" id="profileError" style="margin-top:6px;"></div>
  <div class="modal-actions">
    <button class="btn-ghost" id="profileCancelBtn" data-i18n="cancel">Cancelar</button>
    <button class="btn-solid" id="profileSaveBtn" data-i18n="save">Guardar cambios</button>
  </div>
</div></div>

<script src="assets/i18n.js"></script>
<script src="assets/app.js"></script>
</body>
</html>