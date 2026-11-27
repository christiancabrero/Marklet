<p align="center">
  <a href="https://github.com/christiancabrero/Marklet">
    <img src="favicon/favicon.svg" alt="Marklet Logo" width="64" height="64" style="vertical-align: middle;">
    <span style="font-size: 32px; font-weight: 800; vertical-align: middle; margin-left: 10px; color: #6366f1;">Marklet</span>
  </a>
</p>

<p align="center">
  <strong>Gestionnaire de favoris visuel et page d'accueil de navigateur rapide, auto-hébergé et respectueux de la vie privée.</strong><br>
  Built with vanilla PHP, SQLite, and vanilla modern JavaScript & CSS. No bloat, no Node.js runtime, zero composer dependencies.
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
  <img src="https://img.shields.io/badge/Database-SQLite3-003B57?logo=sqlite&logoColor=white" alt="SQLite3">
  <img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License MIT">
  <img src="https://img.shields.io/badge/Dependencies-Zero-success" alt="Zero Dependencies">
  <img src="https://img.shields.io/badge/Self--Hosted-Ready-orange" alt="Self-Hosted">
</p>

---

## Qu'est-ce que Marklet ?

Marklet est un tableau de bord visuel open source et auto-hébergé pour organiser vos liens et sites favoris sous forme de cartes élégantes. Il sert à la fois de gestionnaire de signets et de page d'accueil (*startpage* / nouvel onglet) pour navigateur, conçu pour remplacer les solutions cloud propriétaires telles que **Papaly**, **Raindrop.io**, **Startpage / StartHQ**, **Toby** ou les barres de favoris traditionnelles.

Avec Marklet, l'ensemble de vos données, dossiers, mises en page, avatars et favicons mis en cache résident à 100 % sur votre propre serveur ou Raspberry Pi au sein d'un fichier SQLite unique et de répertoires locaux.

---

## Caractéristiques Principales

- **Auto-hébergé et Portabilité Totale** : Déploiement instantané par simple copie de fichiers. Aucun conteneur Docker obligatoire, aucune étape de compilation npm, aucun serveur de base de données lourd.
- **Page d'accueil personnalisée pour navigateur** : Conçu pour être défini comme page d'accueil ou page de nouvel onglet (`http://localhost:PORT` ou votre domaine privé).
- **Points de rupture (Breakpoints) Adaptatifs** : Calcul en temps réel de la disposition sur 6 profils d'appareils :
  - Mobile (< 420px)
  - Pliable / Foldable (< 640px)
  - Tablette (< 780px)
  - Ordinateur portable (< 1024px / 1366px)
  - Bureau / Desktop (< 1920px)
  - TV et Écrans Ultra-larges (>= 1920px)
- **Organisation fluide par Glisser-Déposer (Drag & Drop)** : Positionnement manuel déterministe par colonne.
- **Moteur natif de Favicons en 3 étapes** : Télécharge, normalise en PNG via GD et met en cache les icônes sans aucune dépendance externe.
- **Importation de favoris depuis le navigateur** : Importation directe du fichier standard `bookmarks.html` de Chrome, Brave, Firefox, Edge ou Safari.
- **Personnalisation Visuelle Complète** :
  - Modes sombre et clair.
  - Arrondi des angles configurable pour les cartes, fenêtres modales et champs de saisie.
  - Fonds d'écran personnalisés, dégradés CSS ou couleurs unies.
  - Couleurs d'en-tête de carte individuelles avec contraste automatique du texte.
  - Éditeur CSS personnalisé intégré.
- **Support Multilingue Natif (10 langues)** : Français, Anglais, Espagnol, Japonais, Chinois, Allemand, Portugais, Russe, Arabe (support complet RTL) et Hindi.
- **Sécurité et Confidentialité** :
  - Protection contre les attaques CSRF et captcha de vérification.
  - Assainissement strict des entrées contre les failles XSS et les protocoles dangereux (`javascript:`, `data:`).
  - Requêtes préparées avec PDO contre les injections SQL.
  - Mots de passe sécurisés par hachage moderne.

---

## Galerie Visuelle

### 1. Tableau de bord en Mode Sombre
Vue en grille épurée avec cartes déplaçables et gestion aisée des dossiers.

![Mode Sombre](docs/screenshots/01-dashboard-dark.png)

### 2. Tableau de bord en Mode Clair
Ombres douces et contraste typographique adapté aux environnements lumineux.

![Mode Clair](docs/screenshots/02-dashboard-light.png)

### 3. Paramètres de Grille et Breakpoints Multi-appareils
Curseurs synchronisés et champs numériques pour régler les largeurs minimales des colonnes sur tous les types d'écrans.

![Paramètres de Grille](docs/screenshots/03-grid-breakpoints-settings.png)

### 4. Personnalisation Globale, Couleurs et Arrondis
Palette de couleurs pour les cartes, opacité des dossiers et fonds d'écran personnalisés.

![Apparence et Couleurs](docs/screenshots/04-appearance-colors.png)

### 5. Sélection de Langue
Changement instantané de langue et prise en charge native de la lecture de droite à gauche (RTL).

![Langues](docs/screenshots/05-languages-modal.png)

### 6. Vue Adaptative Mobile et Écrans Pliables
Outils d'en-tête rétractables et affichage optimisé en colonne pour petits écrans.

![Vue Mobile](docs/screenshots/06-mobile-responsive.png)

---

## Fonctionnement du Moteur de Favicons

Marklet **n'utilise aucune bibliothèque externe** pour récupérer les favicons. Le script autonome `favicon.php` procède ainsi :

1. **Recherche séquentielle :**
   - 1er choix : Google S2 Favicon API (`https://www.google.com/s2/favicons?domain={domain}&sz=64`)
   - 2e choix : DuckDuckGo Icons API (`https://icons.duckduckgo.com/ip3/{domain}.ico`)
   - 3e choix : Téléchargement direct (`https://{domain}/favicon.ico`)
2. **Transport réseau à plusieurs niveaux :**
   - Niveau 1 : cURL natif en PHP (`try_curl`) avec support SSL.
   - Niveau 2 : Contexte fopen (`try_fopen`) si autorisé par la configuration PHP.
   - Niveau 3 : Connexion socket directe TCP/SSL avec `stream_socket_client` (`try_socket`).
3. **Traitement et mise en cache :**
   - Les icônes téléchargées sont converties en PNG standard via l'extension GD et stockées dans le dossier `/favicons/`.
   - Elles sont indexées dans SQLite et servies lors des requêtes suivantes avec des en-têtes de cache HTTP longue durée.
   - Si aucun favicon n'est trouvé, un avatar dynamique avec l'initiale du domaine est généré.

---

## Prérequis

- PHP 8.0 ou version ultérieure.
- Extensions PHP requises :
  - `pdo_sqlite` (base de données SQLite).
  - `gd` (traitement des images et favicons).
  - `curl` (recommandé pour les requêtes réseau).

---

---

## Comprendre le fichier `config.php`

Le fichier [`config.php`](config.php) assure le démarrage et la validation de l'environnement :
- **Initialisation automatique des répertoires** : Crée les dossiers `data/` et `favicons/` avec les permissions `0775` s'ils n'existent pas.
- **Validation des extensions** : Vérifie la présence des extensions requises (`pdo_sqlite` et `gd`) à chaque chargement.
- **Sécurité des sessions** : Configure des cookies de session protégés (`HttpOnly`, `SameSite=Lax`).
- **Aucune modification manuelle nécessaire** : Vous **n'avez pas besoin d'éditer `config.php`** pour une utilisation normale ou une migration, les chemins étant résolus dynamiquement avec `__DIR__`.

---

## Profil utilisateur et Changement de mot de passe

### Peut-on modifier son mot de passe et ses informations après l'installation ?
**Oui, à tout moment.** Marklet intègre un panneau complet de gestion du profil directement dans l'interface.

### Comment modifier son mot de passe :
1. Cliquez sur le **badge / avatar utilisateur** en haut à droite (ou dans le menu déroulant sur mobile/tablette en choisissant **"Mon profil"**).
2. La fenêtre modale du profil s'ouvre pour vous permettre de :
   - Modifier votre **Nom d'affichage / Nom d'utilisateur**.
   - Modifier votre **Adresse e-mail**.
   - Définir une **URL d'avatar personnalisée** (ou restaurer l'avatar Gravatar).
   - Modifier votre **Mot de passe** : Dans la section *"Changer le mot de passe (optionnel)"*, renseignez votre mot de passe actuel, saisissez le nouveau mot de passe (4 caractères minimum) et confirmez-le.
3. Cliquez sur **"Enregistrer les modifications"**. La mise à jour est immédiate et stockée de manière chiffrée dans la base SQLite locale.

## Démarrage Rapide

1. **Téléchargez la dernière version en .ZIP** ou clonez ce dépôt :
   - **Téléchargement direct .ZIP :** Téléchargez [`marklet-v1.0.0.zip`](https://github.com/christiancabrero/Marklet/releases/latest) depuis la [page des Releases](https://github.com/christiancabrero/Marklet/releases) et décompressez-le dans le répertoire de votre serveur web (Apache, Nginx, Caddy ou hébergement).
   - **Ou clonez avec Git :**
     ```bash
     git clone https://github.com/christiancabrero/Marklet.git
     cd Marklet
     ```

2. Lancez le serveur de développement PHP intégré :
   ```bash
   php -S 0.0.0.0:8000  # or your preferred port: 80, 8080, 443...
   ```

3. Ouvrez votre navigateur et accédez à :
   ```text
   http://YOUR_SERVER_IP:PORT
   ```

4. Créez votre compte utilisateur sur l'écran d'accueil. La base de données SQLite (`data/marklet.sqlite`) s'initialise automatiquement.

---

## Configuration en Page d'Accueil de Navigateur

- Sur Chrome, Brave ou Edge : Paramètres > Au démarrage > "Ouvrir une page ou un ensemble de pages spécifiques" > Renseignez l'URL de Marklet (`http://localhost:PORT`).
- Pour les nouveaux onglets : Vous pouvez installer une extension légère comme "New Tab Redirect".
- Sur Firefox : Paramètres > Accueil > Page d'accueil et nouvelles fenêtres > Adresses personnalisées.

---

## Importation de Signets

1. Dans votre navigateur habituel, ouvrez le gestionnaire de favoris et sélectionnez **Exporter les favoris au format HTML**.
2. Dans Marklet, cliquez sur l'icône **Importer Chrome** (`fa-file-import`) dans la barre supérieure.
3. Choisissez le fichier `.html` exporté et validez l'importation.

---

## Migration et Changement de Serveur

Grâce à l'utilisation de chemins relatifs et de SQLite :

1. Copiez l'ensemble du dossier Marklet vers votre nouvel hébergement :
   ```bash
   rsync -avz /var/www/marklet/ utilisateur@nouveau-serveur:/var/www/marklet/
   ```

2. Assurez les permissions d'écriture pour l'utilisateur du serveur web :
   ```bash
   chmod 775 data favicons
   chmod 664 data/marklet.sqlite
   chown -R www-data:www-data data favicons
   ```

3. Accédez à votre nouvelle URL : vos utilisateurs, cartes, paramètres et favicons sont directement fonctionnels.

---

## Licence

Distribué sous [Licence MIT](LICENSE).
