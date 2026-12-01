# B2A Smart Farming

Application d'élevage gratuite, utilisable sans internet :
carnet du jour, prévisions de bénéfice, calendrier de vaccination, alertes automatiques, formules d'aliment, factures clients, rapports PDF, guide santé, en français, anglais, italien et espagnol.
L'IA (diagnostic photo et prévisions) se débloque avec un code d'accès B2A.

Elle existe en deux formes, construites automatiquement à partir des mêmes fichiers :

- **Site web installable** : on ouvre le lien une fois, puis « Ajouter à l'écran d'accueil ». Ensuite, il marche sans internet.
- **Application Android (APK)** : un fichier à installer, à partager par WhatsApp ou clé USB.

Tout est gratuit : hébergement GitHub Pages, compilation GitHub Actions, et synchronisation Firebase (offre gratuite « Spark »).

---

## Étape 1 : mettre l'application en ligne (environ 15 minutes, une seule fois)

1. Créez un compte gratuit sur **github.com**.
2. Cliquez sur **New repository**. Nom : `b2a-smart-farming`. Choisissez **Public**, puis **Create repository**.
3. Cliquez sur **uploading an existing file** et glissez **tout le contenu** de ce dossier (y compris le dossier `.github`). Validez avec **Commit changes**.
   - Si le dossier `.github` n'est pas envoyé (il est caché sur certains ordinateurs), créez le fichier à la main :
     **Add file > Create new file**, nom `.github/workflows/build.yml`, puis copiez-collez le contenu du fichier `build.yml`.
4. **Clé de signature de l'APK (facultatif pour le site, nécessaire pour l'APK)** : allez dans **Settings > Secrets and variables > Actions > New repository secret**.
   - Name : `ANDROID_KEYSTORE_B64`
   - Secret : ouvrez le fichier `ANDROID_KEYSTORE_B64.txt` (dossier `cle-secrete`, livré **à part**, jamais sur GitHub), copiez **tout** son contenu (une seule longue ligne) et collez-le.
   - Cliquez sur **Add secret**, puis onglet **Actions > Construire et publier B2A Smart Farming > Run workflow**.
   Sans ce secret, le site web est quand même publié ; seul l'APK n'est pas fabriqué (avertissement jaune dans Actions).
5. La construction (onglet **Actions**) publie le site dans la branche `gh-pages`. Si le site n'apparaît pas après quelques minutes : **Settings > Pages > Source : Deploy from a branch**, branche `gh-pages`, dossier `/ (root)`, **Save**.
6. Votre application est à l'adresse :
   `https://VOTRE-NOM-GITHUB.github.io/b2a-smart-farming/`
   L'APK Android (une fois le secret ajouté) se télécharge depuis l'application (Réglages > Télécharger l'application Android), ou directement :
   `https://VOTRE-NOM-GITHUB.github.io/b2a-smart-farming/b2a-smart-farming.apk`

Partagez ce lien aux éleveurs. Chaque modification envoyée sur GitHub met à jour le site et l'APK.

**Installer l'APK** : sur le téléphone Android, ouvrez le fichier puis autorisez « Installer des applications inconnues » quand Android le demande.

---

## Étape 2 (facultative) : partager les données entre plusieurs téléphones

Sans cette étape, chaque téléphone garde ses propres données (sauvegarde possible par fichier dans Réglages).
Avec cette étape, toute l'équipe d'une ferme voit les mêmes lots et saisies. Hors connexion, les saisies sont gardées dans le téléphone et envoyées automatiquement au retour du réseau.

1. Allez sur **console.firebase.google.com** avec un compte Google. **Créer un projet** (nom : `b2a-smart-farming`). Google Analytics n'est pas nécessaire.
2. Menu **Build > Authentication > Commencer**. Onglet **Sign-in method** : activez **Anonyme**.
3. Menu **Build > Firestore Database > Créer une base de données**. Emplacement : `eur3 (europe-west)`. Démarrez en **mode production**.
4. Onglet **Règles** de Firestore : remplacez tout par le contenu du fichier `firestore.rules`, puis **Publier**.
5. Roue dentée **Paramètres du projet > Vos applications > icône Web `</>`**. Nom : `B2A`. Copiez l'objet `firebaseConfig` affiché.
6. Sur GitHub, ouvrez `www/config.js`, cliquez sur le crayon, et remplacez `window.B2A_FIREBASE = null;` par :
   ```js
   window.B2A_FIREBASE = { apiKey: "...", authDomain: "...", projectId: "...", storageBucket: "...", messagingSenderId: "...", appId: "..." };
   ```
   Validez. Le site et l'APK se reconstruisent tout seuls.

**Utilisation** : dans l'application, **Réglages (roue dentée en haut à droite) > Créer une ferme**. Un code de 10 caractères apparaît (ex. `K7QH2MXP9A`).
Envoyez-le à l'équipe (bouton WhatsApp). Chacun fait **Réglages > Rejoindre une ferme** avec ce code.
Le premier lien avec la ferme demande internet, ensuite tout marche hors connexion.

**Limites de l'offre gratuite Firebase** : 50 000 lectures et 20 000 écritures par jour, 1 Go de données. C'est largement suffisant pour des dizaines de fermes. Au-delà, Firebase propose un paiement à l'usage.

**Sécurité** : le code de la ferme sert de clé. Les règles Firebase empêchent de lister les fermes : il faut connaître le code exact. Ne le partagez qu'avec votre équipe. En cas de doute, créez une nouvelle ferme.

---

## Étape 2 bis : inscription obligatoire, retrait d'accès et nombre d'utilisateurs

Quand Firebase est configuré (étape 2), **chaque nouvelle personne doit s'inscrire** (prénom, nom, ville, pays, type et taille d'élevage) avant d'ouvrir l'application.
L'accès est accordé tout de suite. Vous recevez un e-mail pour chaque inscription et vous pouvez **retirer l'accès** à une personne à tout moment dans la page des utilisateurs : l'application se bloque alors chez elle.
Tant que Firebase n'est pas configuré, rien n'est bloqué.

1. Firebase, menu **Build > Authentication > Sign-in method** : activez **Anonyme** (déjà fait à l'étape 2) **et E-mail/Mot de passe**.
2. Onglet **Users > Ajouter un utilisateur** : e-mail `azizyou2005@yahoo.fr` et un mot de passe solide. C'est le seul compte qui peut gérer les utilisateurs (il est écrit dans `firestore.rules`).
3. **Authentication > Settings > Domaines autorisés** : ajoutez `azizyou2005.github.io` (`localhost` y est déjà, il sert pour l'APK).
4. **Firestore > Règles** : remplacez tout par le contenu du fichier `firestore.rules`, puis **Publier**.
5. Vérifiez que `www/config.js` contient votre configuration Firebase (étape 2) et `window.B2A_NOTIFY_EMAIL = "azizyou2005@yahoo.fr";`.
6. **E-mails** : à la première inscription, FormSubmit envoie un e-mail « Activate form » à cette adresse. Cliquez une fois sur le bouton d'activation ; ensuite chaque inscription arrive par e-mail (regardez aussi dans les spams).

**Voir les utilisateurs, leur nombre, et retirer un accès** : https://azizyou2005.github.io/b2a-smart-farming/utilisateurs.html
Connectez-vous avec l'e-mail et le mot de passe du point 2. La page affiche le nombre d'utilisateurs, les nouvelles inscriptions, les personnes actives sur 7 et 30 jours, et la répartition par pays. Pour chaque personne : retirer l'accès, le rendre, ou effacer l'inscription (la personne devra se réinscrire).

**À savoir**
- Internet est nécessaire pour l'inscription. Ensuite, l'application marche sans internet ; le retrait d'accès s'applique dès que le téléphone se reconnecte.
- Une personne qui efface les données de l'application ou change de téléphone doit se réinscrire.
- Une personne dont l'accès est retiré peut se réinscrire en effaçant les données de l'application : vous la verrez réapparaître dans la liste et pourrez retirer l'accès à nouveau.
- **Google Play** : l'équipe de Google peut s'inscrire et tester sans attendre.

---

## Étape 2 ter : équipe de la ferme (propriétaire et employés)

Le téléphone qui **crée** la ferme en devient le **propriétaire**. Les employés installent l'application, s'inscrivent, puis **Réglages > Rejoindre une ferme** avec le code (bouton « Envoyer par WhatsApp »). Tout le monde voit les saisies des autres en temps réel ; hors connexion, les saisies sont gardées et envoyées au retour du réseau. Chaque saisie garde le nom de la personne qui l'a faite.

Dans **Réglages > Partager avec l'équipe**, le propriétaire voit l'équipe et peut :
- **Retirer** un employé (il ne voit plus rien et ne peut plus rien saisir), puis le **réintégrer** ;
- cocher **« J'accepte moi-même chaque nouveau membre »** : les nouveaux arrivants restent en attente jusqu'à ce qu'il appuie sur **Accepter**. Conseillé : sans cette case, quelqu'un qui garde le code peut réinstaller l'application et revenir.

Ferme créée avant cette version : ouvrez Réglages sur le téléphone du propriétaire et appuyez sur **« Devenir propriétaire de cette ferme »** (à faire en premier, avant les employés).

**À faire une fois** : Firebase > Firestore > **Règles** : remplacez tout par le nouveau contenu de `firestore.rules`, puis **Publier**. Sans cela, l'application continue de marcher comme avant, mais sans propriétaire ni retrait d'employés.

## Étape 3 (facultative) : l'IA avec code d'accès

L'application reste gratuite pour tous. Les clients et partenaires B2A reçoivent en plus un **code d'accès** (ex. `B2A-K7QH-2MXP`) qui débloque, quand il y a internet :

- le **diagnostic photo par IA** (onglet Photo IA) : race, potentiel de croissance, santé, plan de suivi ;
- l'**analyse et les prévisions par l'IA** dans le tableau de bord de chaque lot.

Chaque code a un **quota d'analyses par mois** (ex. 30). Le compteur repart à zéro le 1er du mois.
C'est B2A qui paie les analyses à Anthropic, via un petit serveur qui garde la clé secrète.

### 3a. Compte Anthropic (la clé IA)

1. Allez sur **console.anthropic.com** et créez un compte.
2. **Billing** : ajoutez un moyen de paiement et un petit crédit (5 à 10 $ suffisent pour démarrer).
   Une analyse photo coûte en général quelques FCFA. Vérifiez le tarif actuel sur docs.claude.com.
   Conseil : réglez une **limite de dépense mensuelle** dans Billing > Limits.
3. **API Keys > Create Key**. Copiez la clé (elle commence par `sk-ant-`). Ne la donnez à personne et ne la mettez jamais dans l'application.

### 3b. Serveur IA gratuit (Cloudflare Workers)

1. Créez un compte gratuit sur **dash.cloudflare.com**.
2. Menu **Storage & Databases > KV > Create** : nom `B2A_KV`.
3. Menu **Compute (Workers) > Create > Hello World > Deploy**. Nom : `b2a-ia`.
4. **Edit code** : effacez tout, collez le contenu de `serveur-ia/worker.js`, puis **Deploy**.
5. Dans le Worker, onglet **Settings** :
   - **Bindings > Add > KV namespace** : nom de variable `B2A_KV`, espace `B2A_KV`.
   - **Variables and Secrets > Add** (type **Secret**) : `ANTHROPIC_API_KEY` = votre clé `sk-ant-…`.
   - **Variables and Secrets > Add** (type **Secret**) : `ADMIN_KEY` = un mot de passe long, inventé par vous.
   - Facultatif, type **Text** : `MODEL` = `claude-haiku-5-5` pour des analyses moins chères (par défaut : `claude-sonnet-5-5`, plus précis).
6. Copiez l'adresse du Worker, par exemple `https://b2a-ia.votre-nom.workers.dev`.
   En l'ouvrant dans un navigateur, vous devez voir `{"service":"B2A Smart Farming IA","ok":true}`.
7. Sur GitHub, dans `www/config.js`, remplacez `window.B2A_IA_URL = null;` par :
   ```js
   window.B2A_IA_URL = "https://b2a-ia.votre-nom.workers.dev";
   ```
   Le site et l'APK se reconstruisent tout seuls. La carte « Diagnostic photo par IA » apparaît dans l'onglet Photo IA.

L'offre gratuite de Cloudflare permet 100 000 requêtes par jour, largement assez.

### 3c. Créer et gérer les codes

Ouvrez la page d'administration (elle n'apparaît pas dans l'application) :
`https://VOTRE-NOM-GITHUB.github.io/b2a-smart-farming/admin.html`

1. Entrez l'adresse du serveur IA et votre `ADMIN_KEY`.
2. **Nouveau code** : nom du client et nombre d'analyses par mois, puis **Créer le code**.
3. Envoyez le code au client avec le bouton **WhatsApp**. Il le saisit dans l'onglet **Photo IA > Activer**.
4. Dans la liste, vous voyez la consommation de chaque code ce mois-ci. Vous pouvez changer le quota, **désactiver** un code (client qui ne paie plus, code partagé à tort) ou le supprimer.

### Sans internet

Le code reste enregistré dans le téléphone. Sans réseau, les boutons IA attendent le retour de la connexion, et tout le reste de l'application (dont le guide santé) continue de fonctionner.

---

## Services : vétérinaires et prestataires (inscription payante)

Dans l'application : **Marché > Services**, et le bouton « Trouver un service » sur l'accueil. Les éleveurs trouvent un vétérinaire, un technicien ou un prestataire (transport, labour, provenderie, forage, drone…) et l'appellent ou lui écrivent sur WhatsApp.

Les prestataires remplissent leur fiche, choisissent un abonnement (1, 3 ou 12 mois), paient par Orange Money ou Moov Money au numéro réglé dans la page des utilisateurs (partie Marché), puis envoient la référence de la transaction. Leur fiche reste « en attente » jusqu'à votre validation.

1. **Firestore > Règles** : remplacez tout par le contenu du fichier `firestore.rules` (nouvelles collections `services_pros` et `services_paiements`), puis **Publier**. Sans cela, l'onglet Services affiche « Les services ouvrent très bientôt ».
2. Page des utilisateurs, partie **Services** : réglez les tarifs (par défaut 2 500 F, 6 000 F et 20 000 F), puis **Enregistrer les tarifs**.
3. Pour chaque demande : vérifiez dans votre téléphone que la somme est bien arrivée avec la même référence, puis **Valider**. La fiche passe en ligne jusqu'à la date affichée (prolongée à partir de l'ancienne date de fin si l'abonnement est encore en cours). Sinon, indiquez un motif et **Refuser**.
4. Pour chaque prestataire : **Marquer « Vérifié »** (après contrôle de l'agrément ou de la pièce), **+1 mois offert**, **Suspendre** ou relancer par **WhatsApp**. Les fiches dont la date de fin est passée disparaissent seules de l'application.

---

## Version Pro (payante) : formation, contrôle, vétérinaire, prix du marché

La version Pro ajoute quatre onglets en bas de chaque lot. Un seul abonnement (1, 3 ou 12 mois) sert à toute l'équipe de la ferme.

- **Formation** : vidéos et fiches PDF choisies selon l'espèce et l'âge du lot (« Pour l'âge du lot, semaine N »). Chaque fichier peut être gardé sur le téléphone pour le regarder sans internet.
- **Contrôle** : mesures de température, d'humidité et d'eau enregistrées pour l'étude, plage conseillée selon l'âge (volailles, porcs, ruminants), alertes « trop chaud / trop froid », graphique et export Excel. Les mesures automatiques du dispositif B2A viendront plus tard.
- **Vétérinaire** : l'éleveur envoie ses vaccins faits (produit, numéro de lot du flacon, photo) à un vétérinaire en ligne dans Services. Le vétérinaire fixe son tarif, l'éleveur le paie directement (Orange Money / Moov Money) et donne la référence, puis le vétérinaire valide chaque vaccin (conforme / non conforme). Le carnet validé peut être partagé aux acheteurs. Une commission B2A (10 % par défaut) est due à chaque validation ; le vétérinaire la voit dans son espace (Marché > Services).
- **Prix du marché** : étude du marché en temps réel calculée sur les annonces du Marché B2A (prix conseillé, fourchette, nombre d'annonces, demande, tendance sur 30 jours), avec le coût d'aliment du lot pour les œufs. Aussi disponible pour le matériel, en haut de Marché > Vendre.

- **Simulation d'un projet** (carte « Simuler un projet » sur l'Accueil, fichier `simulation.js`) : pour un nouveau projet d'élevage (pondeuses, chair, poulets locaux, porcs, moutons, bovins, vaches laitières, tilapia, clarias) ou de culture (maïs, sorgho, riz, soja, arachide, oignon, tomate, anacarde), l'app calcule les bâtiments (nombre et dimensions), la surface du terrain, le plan de construction dessiné, toutes les dépenses de départ (terrain, papiers, clôture, eau, électricité, bâtiments, équipements, animaux ou plants, fonds de roulement, imprévus), le fonctionnement par an, le temps pour récupérer l'argent, la trésorerie mois par mois et les étapes. Prix moyens du Burkina Faso, tous modifiables ; partage du résumé et export CSV. Sans abonnement, l'écran d'abonnement Pro s'affiche.

**À faire une fois**
1. Firebase > Firestore > **Règles** : remplacez tout par le nouveau `firestore.rules`, puis **Publier** (nouvelles collections `pro_fermes`, `pro_paiements`, `formations`, `veto_demandes` et mesures des fermes).
2. Pour envoyer des vidéos et des PDF : Firebase > **Build > Storage > Commencer**. Firebase demande de passer au forfait **Blaze** (paiement à l'usage, carte bancaire) : l'usage gratuit reste inclus (5 Go stockés). Conseil : réglez une alerte de budget dans Google Cloud. Onglet **Règles** de Storage : collez le contenu de `storage.rules`, puis **Publier**.
   Sans Storage, vous pouvez quand même ajouter une formation en collant l'adresse https:// d'un fichier déjà en ligne.
3. Page **utilisateurs.html > Version Pro** : réglez les tarifs Pro et la commission vétérinaire. Le numéro de paiement est celui du Marché.

**Au quotidien (utilisateurs.html > Version Pro)** : vérifiez les paiements Pro reçus puis « Paiement reçu : activer » ; ajoutez les vidéos et PDF (espèces, semaines de l'âge, ordre) ; encaissez les commissions des vétérinaires puis « Commission reçue ».

## Mettre à jour l'application plus tard

1. Remplacez sur GitHub les fichiers modifiés (en général `www/index.html` et parfois les autres fichiers de `www`).
2. Augmentez le numéro de version, toujours sous la forme 60.1, 60.2, 60.3… (après 60.9 vient 60.10) : le même numéro dans `www/version.json` (`{"v":"60.2"}`), dans les `?v=60.2` de `www/index.html` et dans `www/sw.js` (`const CACHE = "b2a-v60.2";`).
3. GitHub reconstruit le site et l'APK. Les téléphones reçoivent la nouvelle version à la prochaine ouverture avec internet. Les données des utilisateurs restent sur leur téléphone.
4. Pour l'APK, les utilisateurs installent le nouveau fichier par-dessus l'ancien. Ne supprimez jamais le secret `ANDROID_KEYSTORE_B64` sur GitHub, et gardez une copie du dossier `cle-secrete` en lieu sûr (clé USB, Drive privé) : c'est cette clé qui permet l'installation par-dessus sans perdre les données.

**Ne mettez jamais la clé de signature (`.keystore`) sur GitHub** : le dépôt est public, et quelqu'un pourrait s'en servir pour fabriquer un faux APK qui s'installerait par-dessus le vrai chez les éleveurs.

## Contenu du dossier

| Fichier | Rôle |
|---|---|
| `www/index.html` | L'application complète |
| `www/shim.js`, `www/extra.js`, `www/guide.js`, `www/dict-extra.js` | Données sur le téléphone, réglages, code IA, guide santé, traductions |
| `www/dict.js`, `www/dict-fix.js` | Traductions (anglais, italien, espagnol) : c'est ici qu'on les modifie |
| `www/langue.js`, `www/dict-en.js`, `www/dict-it.js`, `www/dict-es.js` | Chargement de la seule langue choisie (rien en français). Les fichiers `dict-en/it/es.js` sont refaits automatiquement par `outils/langues.mjs` à chaque publication : ne pas les modifier à la main |
| `www/icons/b2a-logo.png`, `b2a-nom.png`, `b2a-slogan.png` | Logo B2A d'origine affiché en haut et en bas de l'application |
| `www/plus.js` (partie « rappels ») | Rappels et notifications : soins du jour, rappel du soir si la saisie n'est pas faite (application Android), commandes du Marché (nouvelle commande pour le vendeur, réponse du vendeur pour l'acheteur) |
| `www/libs/` | Fabrication des PDF sans internet |
| `www/sw.js` | Fonctionnement sans internet. Réseau lent : l'application s'ouvre avec la copie du téléphone après 3,5 s au plus, la nouvelle version arrive en arrière-plan |
| `www/manifest.json`, `www/icons/` | Installation sur l'écran d'accueil, icônes B2A |
| `www/config.js` | Configuration : synchronisation Firebase et adresse du serveur IA |
| `www/admin.html` | Page B2A pour créer et gérer les codes d'accès IA |
| `serveur-ia/worker.js` | Serveur IA à coller dans Cloudflare Workers |
| `capacitor.config.json`, `package.json`, `assets/` | Fabrication de l'APK Android |
| `.github/workflows/build.yml` | Construction automatique du site et de l'APK |
| `firestore.rules` | Règles de sécurité Firebase (sans le code exact, impossible de voir une ferme ni la liste des fermes) |

La clé de signature de l'APK n'est **pas** dans ce dossier : elle est dans le dossier `cle-secrete`, à garder en privé, et sur GitHub uniquement sous forme de secret (étape 1, point 4).

## Gratuit ou IA : qui a quoi

| | Sans code | Avec code B2A |
|---|---|---|
| Carnet, bénéfice, prévisions, calendrier, alertes | Oui | Oui |
| Guide santé hors ligne | Oui | Oui |
| Conseils automatiques | Oui | Oui |
| Diagnostic photo par IA | Non | Oui (internet) |
| Analyse et prévisions par IA | Non | Oui (internet) |
| Prix pour l'éleveur | 0 F | Fixé par B2A |

Le guide et l'IA aident à réagir vite mais ne remplacent pas un vétérinaire.

---

## Statistiques nationales pour le ministère de l'Agriculture et de l'Élevage

**Côté éleveur** : dans l'application, *Réglages > Statistiques nationales de l'élevage* (et une question unique sur l'accueil). Si l'éleveur accepte, le téléphone envoie une fois par jour un résumé **anonyme** : pays, ville, province (facultative) et, par espèce, nombre d'animaux, morts sur 30 jours, production, vaccins prévus et faits. Jamais de nom, téléphone, client ni argent. Dans une ferme partagée, seul le propriétaire envoie. Décocher efface le résumé.

**Côté B2A** : page des utilisateurs, onglet **Ministère**.
1. *Calculer l'aperçu* (choisir le pays), vérifier, puis *Publier pour le ministère*. Les groupes de moins de 3 fermes sont fusionnés ; il faut au moins 3 fermes pour publier.
2. *Accès du ministère* : créez le compte dans Firebase (**Authentication > Users > Ajouter un utilisateur**), copiez son **UID**, collez-le dans l'onglet Ministère.

**Côté ministère** : https://azizyou2005.github.io/b2a-smart-farming/ministere.html (e-mail + mot de passe). Il voit seulement les rapports publiés, peut les imprimer en PDF ou les télécharger pour Excel. Il n'a aucun accès aux fermes, aux inscriptions ni au code.

**Important** : après la mise à jour, publiez le nouveau `firestore.rules` dans Firebase (Firestore > Règles > Publier), sinon rien ne s'enregistre.

## Alertes sanitaires de zone (version 60.36)

**Côté éleveur** : sur l'accueil, carte **Santé dans ma zone** (et un raccourci dans l'onglet Diagnostic). *Signaler une maladie dans ma ferme* : espèce, maladie suspectée, malades, morts, ville, province, pays et, si l'éleveur le coche, une position arrondie à ≈ 5 km. **Anonyme** : ni nom, ni téléphone, ni ferme. Sans réseau, le signalement part au retour du réseau. Quand un lot a une mortalité anormale (plus de 0,5 % en 7 jours), l'application propose de le signaler.

**Alerte** : les éleveurs proches (même province ou même ville, ou à moins de 40 km si les deux positions sont connues) voient les signalements des 21 derniers jours pour les espèces qu'ils élèvent. Dès que **2 fermes différentes** signalent la même maladie sur la même espèce, la carte passe en rouge, avec les gestes à faire, et le téléphone reçoit une notification (si les notifications sont autorisées). Une seule ferme = « À surveiller ».

**Côté B2A** : page des utilisateurs, onglet **Ministère**, partie *Signalements de maladies* : liste des signalements et bouton *Retirer* pour une fausse alerte. Le rapport du ministère contient un tableau *Maladies signalées par les éleveurs* (par zone, espèce et maladie).

**Important** : publiez le nouveau `firestore.rules` dans Firebase (Firestore > Règles > Publier : nouvelle collection `alertes_zone`), sinon les signalements ne s'enregistrent pas.

## Caméras de la ferme (en direct dans l'application)

Sur l'accueil, **Ouvrir les caméras** ouvre directement l'écran des caméras (aussi dans le menu Technique). Les caméras IP (ONVIF/RTSP, par exemple les caméras solaires) passent par un **boîtier vidéo** installé à la ferme : un mini-PC ou un Raspberry Pi avec [go2rtc](https://github.com/AlexxIT/go2rtc) et ffmpeg. Le téléphone le joint sur le Wi-Fi de la ferme, ou à distance avec la **VPN du routeur B2A** (WireGuard). Aucun port n'est ouvert sur internet.

1. Installer go2rtc et ffmpeg sur le boîtier, puis écrire `go2rtc.yaml` (un flux par caméra, de préférence le sous-flux, plus léger en données mobiles) :
   ```yaml
   api:
     listen: ":1984"
     origin: "*"          # permet à l'application de rechercher les caméras
   streams:
     pondoir: rtsp://UTILISATEUR:MOT_DE_PASSE@192.168.1.21:554/stream2
     entree:  rtsp://UTILISATEUR:MOT_DE_PASSE@192.168.1.22:554/stream2
   ```
   Les mots de passe des caméras restent dans ce fichier, sur le boîtier : jamais dans ce dépôt public.
2. Dans l'application : **Ouvrir les caméras › Réglages des caméras**, adresse du boîtier (ex. `http://192.168.1.10:1984`), puis **Rechercher les caméras** et **Enregistrer**. Ces réglages restent sur le téléphone.
3. À distance : activer la VPN B2A sur le téléphone (Android : « VPN permanente » conseillée), puis ouvrir les caméras.
4. Secours : **Ouvrir EseeCloud (secours)** lance directement l'application EseeCloud (ou sa fiche Play Store si elle n'est pas installée).

Application Android : le boîtier répond en http sur le réseau local, d'où `allowMixedContent` (capacitor.config.json) et `cleartextTrafficPermitted` (build.yml). Sur le site web (https), le navigateur bloque les images http : chaque caméra s'ouvre alors dans un nouvel onglet.

## Google Play seulement, plus d'APK sur le site (version 60.37)
L'APK du site était signé avec la clé d'envoi, l'application du Play Store avec la clé Google Play : Android refusait d'installer l'un par-dessus l'autre (« App non installée »).
- Le bouton « Mettre à jour » de l'application ouvre maintenant Google Play.
- La page Installer propose « Installer depuis Google Play » au lieu de l'APK.
- L'APK n'est plus publié sur le site ; il reste dans la « Release » GitHub pour les tests seulement (à ne pas distribuer).
- Qui a encore l'ancien APK : vérifier e-mail et mot de passe dans Réglages, désinstaller, puis installer depuis Google Play.

## Prévision des pondeuses en début de ponte (version 60.38)
Le bilan prévu d'un lot de pondeuses en montée de ponte (ex. 19-20 semaines) affichait une grosse perte : la ponte réelle des 7 derniers jours, encore basse, était comparée à la courbe type et ce rapport (bloqué à 0,5) était appliqué aux 60 semaines de ponte. Résultat : environ moitié moins d'œufs que la réalité.
- Avant le pic de ponte (23 semaines pour les poules, 9 pour les cailles), une ponte basse décale maintenant la courbe type de quelques semaines (4 au plus) au lieu de la diviser par deux.
- Après le pic, la ponte réelle sert toujours de coefficient pour le reste du cycle.
- « Ventes d'œufs » affiche le prix du plateau (ex. 2 360 plateaux à 2 600 F) et non plus le prix de l'œuf à côté des plateaux.
