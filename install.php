<?php
// install.php — visita una vez
require_once __DIR__ . '/db.php';
db_install();
echo "OK. Base de datos creada en " . DB_PATH;