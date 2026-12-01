# Plan — territoire x3, zones, véhicules, PNJ (suite de plan.md)

## Phase 1 — FAIT : territoire x3, 5 zones, chargement progressif, carte
- `WORLD.half` 56 → 168 (336 x 336 m). Zones (`zones.js`) : village au centre (demi-côté 72), forêt NO (cabane de départ), industrielle NE, ferme SE, carrière SO. `zoneAt(x,z)`, `groundColor()` (dégradé ~14 m entre zones).
- Décor propre à chaque zone (`layout.js`) : arbres, rochers, petits objets, conteneurs, châteaux d'eau, maisons isolées selon la zone.
- Chargement progressif (`world.js`) : maisons / objets / herbe rangés par blocs de 48 m ; on construit le bloc du joueur tout de suite, puis les plus proches (rayon 2), on libère au-delà de 3. Arbres et rochers instanciés globalement.
- Carte (`map.js`) : mini-carte ronde + carte plein écran (touche M / bouton), zones, routes, maisons, cabane, véhicules, joueur.

## Phase 2 — FAIT : véhicules conduisibles (`vehicles.js`)
- 6 types (Pickup, Truck, Sports + versions blindées) : vitesse max, accélération, braquage, points de vie.
- Bouton « Conduire » près d'un véhicule, « Descendre » au volant. Joystick : haut = accélérer, bas = freiner / reculer, côtés = tourner.
- Collisions avec dégâts, écrasement des zombies, épave à 0 PV, sauvegarde / chargement des véhicules.
- Sentier dégagé entre la cabane et la route ; un pick-up garé devant la cabane ; 22 autres sur les routes (points bleus sur la carte).
- Limites : pas de carburant (usure seulement), pas de son de moteur, joueur à l'abri des zombies au volant, étages des maisons inaccessibles.

## Phase 3 — À FAIRE : PNJ avec métiers
- Gangs (hostiles, camps avec barricades / cônes / barrières), police (postes de contrôle), marchand (étal avec parasol / tables, interface d'échange), autres métiers possibles (fermier, mécanicien, soigneur).
- Personnages disponibles : Lis, Sam, Shaun, Matt, GermanShepherd (chien).

## Phase 4 — À FAIRE : intégrer tous les assets de `assets/nouveau` (licences : dépôt à passer en privé)
- Quaternius (arbres, rochers, cultures, buissons) à la place des arbres / rochers faits en code ; props Cenji ; maisons Kenney (échelle ~x8-10) ; props industriels abandonnés dans la zone industrielle.
- Poids mobile : textures à réduire (512 px), vérifier la fluidité sur téléphone.

## Rappel
- Révoquer le jeton GitHub une fois le travail terminé.

## Phase 4 — assets « nouveau » (en cours)
- FAIT : Quaternius Ultimate Nature : rochers réels (7 variantes instanciées, cassables), buissons (3 variantes), souches, champs de blé/maïs (6 champs en zone ferme), arbres détaillés remplaçant les arbres simples dans 34 m autour du joueur (pool de 36).
- Reste : props Cenji (butin / rues), maisons Kenney, props industriels (zone industrielle), psx_buildings / modular_terrain.

## Phase 5 — Menu, véhicules, factions, butin, assets (2026-11-29)
- **Menu** : menu principal verre/or, Nouvelle partie (3 difficultés), Options (volume, sensibilité, qualité, FPS), Aide, Records, Crédits, Pause enrichie ; sous-écrans défilables et adaptés aux petits écrans en paysage (settings.js, menu.js, css/ui-menu.css).
- **Carburant** : réservoir par véhicule (`tank`), consommation (ralenti + accélération), panne sèche, jerrican (objet `fuel`, « Faire le plein » depuis le sac : véhicule conduit ou proche), butin (voitures, conteneurs, fûts, camps), troc chez les marchands, jauge dans le HUD, sauvegarde.
- **Moteur sonore** : `audio.engine(ratio, on)`, hauteur liée à la vitesse ; coupé en panne/pause.
- **Factions** (`npcs.js`) : `fightAI` commun gangs/police ; gangs ↔ police se combattent, tous deux ciblent les zombies ; les zombies qui n'ont pas repéré le joueur attaquent gangs et police (`zombieVsNpc`).
- **PNJ attaquables** : marchands et policièrs sont des cibles. Marchand attaqué : fuite (`fleeT`) puis retour à l'étal, plus de troc. Police provoquée : hostile 120 s (`angerT`), agents voisins alertés ; meurtre = alerte 70 m. Mort : marchandise / munitions lâchées, réapparition 15 min (`GANG.respawnCivil`). L'aide à la visée ignore les PNJ pacifiques.
- **Butin rééquilibré** : `ZONE_LOOT` (village = vivres/soins, forêt = bois/allumettes, industrie = munitions/armes/carburant, campagne = vivres/carburant, carrière = armes simples), `LOOT_FAR` (armes et munitions ×0,6 près de la cabane → ×1,6 aux confins), tables `camp` et `post` (caisses des camps de gang et des postes de police), SMG et fusil trouvables.
- **Assets ajoutés** : essences d'arbres par zone (pins, arbres morts, automne), cactus / fleurs / plantes / herbes (Quaternius), mobilier urbain Cenji étendu (≈ 60 modèles), 12 maisons Kenney de plus + arbres, immeubles Kenney « sample » en zone industrielle, tentes (camps de randonneurs), taches de sang (camps de gang), bonbonnes, tuyaux, barrières.
- **Reste** : `modular_terrain` (format OBJ, falaises/grottes), pièces Kenney modulaires détaillées, Cenji hiver (glace/neige), mobilier Cozy Interiors supplémentaire ; pas d'étages ; performances mobiles à mesurer (17 FPS vus dans le menu).

## Phase 6 — Test de jeu (30/11/2026)
Test automatisé : 5 zones parcourues (12 points de butin chacune), récolte (bois, pierre, minerai), villa 33 pièces (14×12) construite, siège de 60 s avec 8 zombies, captures dans chaque zone et de nuit.

Résultats : butin conforme par zone, construction étanche (flood-fill OK), aucun modèle manquant ni objet flottant visible, aucune erreur JS.

Bugs / améliorations à traiter :
1. Une villa complète (42 bois + 41 pierre) remplit tout le sac 20 emplacements, impossible avec le sac de base 8 → les matériaux de construction ne devraient pas occuper d'emplacements, ou ajouter un coffre.
2. Le sac se remplit vite : 8 à 28 objets au sol par zone, pierre minée perdue quand plein.
3. Murs détruits en 10–25 s par 8 zombies, pas de réparation.
4. Invite « Conduire » prioritaire sur « Fouiller » près d'un baril collé à un véhicule.
5. `capInventory` supprime tout le stock d'une ressource lors d'un gros gain d'un coup.
6. Libellé « jerrican » absent de la table NAME de game.js.
7. Barre d'objets (HUD) qui chevauche le personnage ; emplacements bois/pierre affichés à 0 malgré le stock.
8. Pas d'étage ; performances mobiles non mesurées (17 FPS en rendu logiciel).

### Corrections Phase 6 (30/11)
- Fantôme de construction : plus de cube vert codé, il utilise le vrai modèle (mur, pierre, fenêtre, porte, feu, piège) en vert/rouge translucide.
- Nouvelle pièce « Fenêtre » (Wall_Plaster_Window_Wide_Flat, 3 bois, touche 3), icône window.svg ; la porte passe en touche 4, feu 5, piège 6.
- Libellé « jerrican » ajouté (game.js).
- Reste : points 1–5 et 7–8 ci-dessus.

## Phase 7 — Utilisation massive des assets (01/12/2026)
Demande : utiliser au moins 60 % des meubles, du terrain modulaire, des maisons médiévales, etc. Formats incompatibles gérés sans conversion de fichiers (chargeurs OBJ+MTL ajoutés).
- **Chargeur** (`assets.js`) : OBJ + matériaux `.mtl` partagés (terrain modulaire, pièce centrée et posée sur y = 0) ; meubles « household » (FBX, échelle 0,0018, couleurs d'origine) ; 6 chargements en parallèle.
- **Catalogue** (`catalog.js`, données pures) : dimensions mesurées de 795 modèles (meubles Cozy 344, household 112, terrain 299, usine 20, maisons médiévales complètes 20).
- **Ameublement** (`furnish.js`) : chaque maison reçoit 2 thèmes (chambre, salon, cuisine, bains, bureau, boulangerie, café, enfants…) ; on choisit toujours les modèles les moins utilisés ; grands meubles contre les murs (porte et coffre dégagés), objets au mur, tapis, luminaires au plafond, petits objets sur les tables ; seuls les meubles hauts au sol bloquent le passage.
- **Décor** (`scenery.js`) : carrière = falaises, escarpements, 4 montagnes, grottes et mine (rails, étais, lampes) ; campagne = collines, clôtures, ponts, fleurs ; forêt = sous-bois, camps, ruines ; coin sud-est = plage ; 20 maisons médiévales complètes (quartiers du village et fermes) ; usine abandonnée = colonnes, murs de briques, passerelle, portail, tuyaux, accessoires.
- **Couverture mesurée** (`layout`, graine 1337) : meubles 371/411 (90 %), terrain modulaire 294/299 (98 %), maisons complètes 20/20, usine 20/20. Non utilisés : les 45 pièces « Shell » (murs/sols/portes Cozy), à employer pour des boutiques enterables.
- Chargement complet (headless) : 18 s, aucune erreur JS ; 22 tests de simulation OK.
- **À surveiller** : fluidité sur téléphone (nombre de pièces), orientation des meubles household (regardent peut-être vers l'arrière), maisons médiévales complètes non enterables.

### Test complet des ajouts (01/12, après la mise en ligne)
- 22 tests de simulation + test PNJ OK ; navigateur : chargement 19 s, aucune erreur JS, aucun modèle manquant (montagne, plage, maisons médiévales, usine visitées).
- Bug trouvé : les meubles bloquaient l'accès au coffre de fouille (38/49 maisons accessibles contre 47/49 sans meubles). Corrigé dans `furnish.js` : couloir libre de 1 m entre la porte et le coffre → 47/49 (les 2 restantes, « Ferme » et « Maisonnette », sont aussi bloquées sans meubles : à examiner). Couverture meubles ramenée à 371/411 (90 %).
- Fluidité : 3 à 8 FPS en rendu logiciel dans les zones chargées (montagne 6, plage 8, médiéval 3, usine 4) ; non représentatif d'un téléphone, à mesurer sur l'appareil.
