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
- Limites : pas de carburant (usure seulement), pas de son de moteur, joueur à l'abri des zombies au volant, étages des maisons inaccessibles. (Carburant et moteur : voir Phase 5.)

## Phase 3 — FAIT : PNJ avec métiers
- Gangs (hostiles, camps avec barricades / cônes / barrières), police (postes de contrôle), marchands (étal avec parasol / tables, interface d'échange). Autres métiers possibles (fermier, mécanicien, soigneur).
- Personnages utilisés : Lis, Sam, Shaun, Matt, GermanShepherd (chien).

## Phase 4 — assets « nouveau » (licences : dépôt à passer en privé)
- FAIT : Quaternius Ultimate Nature : rochers réels (7 variantes instanciées, cassables), buissons (3 variantes), souches, champs de blé/maïs (6 champs en zone ferme), arbres détaillés remplaçant les arbres simples dans 34 m autour du joueur (pool de 36).
- FAIT : props Cenji, maisons Kenney, props industriels, PSX buildings.
- Poids mobile : textures à réduire (512 px), vérifier la fluidité sur téléphone.

## Phase 5 — Menu, véhicules, factions, butin, assets (2026-11-29)
- **Menu** : menu principal verre/or, Nouvelle partie (3 difficultés), Options (volume, sensibilité, qualité, FPS), Aide, Records, Crédits, Pause enrichie ; sous-écrans défilables et adaptés aux petits écrans en paysage (settings.js, menu.js, css/ui-menu.css).
- **Carburant** : réservoir par véhicule (`tank`), consommation (ralenti + accélération), panne sèche, jerrican (objet `fuel`, « Faire le plein » depuis le sac : véhicule conduit ou proche), butin (voitures, conteneurs, fûts, camps), troc chez les marchands, jauge dans le HUD, sauvegarde.
- **Moteur sonore** : `audio.engine(ratio, on)`, hauteur liée à la vitesse ; coupé en panne/pause.
- **Factions** (`npcs.js`) : `fightAI` commun gangs/police ; gangs ↔ police se combattent, tous deux ciblent les zombies ; les zombies qui n'ont pas repéré le joueur attaquent gangs et police (`zombieVsNpc`).
- **PNJ attaquables** : marchands et policiers sont des cibles. Marchand attaqué : fuite (`fleeT`) puis retour à l'étal, plus de troc. Police provoquée : hostile 120 s (`angerT`), agents voisins alertés ; meurtre = alerte 70 m. Mort : marchandise / munitions lâchées, réapparition 15 min (`GANG.respawnCivil`). L'aide à la visée ignore les PNJ pacifiques.
- **Butin rééquilibré** : `ZONE_LOOT` (village = vivres/soins, forêt = bois/allumettes, industrie = munitions/armes/carburant, campagne = vivres/carburant, carrière = armes simples), `LOOT_FAR` (armes et munitions ×0,6 près de la cabane → ×1,6 aux confins), tables `camp` et `post` (caisses des camps de gang et des postes de police), SMG et fusil trouvables.
- **Assets ajoutés** : essences d'arbres par zone (pins, arbres morts, automne), cactus / fleurs / plantes / herbes (Quaternius), mobilier urbain Cenji étendu (≈ 60 modèles), 12 maisons Kenney de plus + arbres, immeubles Kenney « sample » en zone industrielle, tentes (camps de randonneurs), taches de sang (camps de gang), bonbonnes, tuyaux, barrières.
- **Reste** : `modular_terrain` (format OBJ, falaises/grottes), pièces Kenney modulaires détaillées, Cenji hiver (glace/neige), mobilier Cozy Interiors supplémentaire ; pas d'étages ; performances mobiles à mesurer (17 FPS vus dans le menu).
