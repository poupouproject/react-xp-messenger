# Changelog

Les numéros de version sont attribués par la CI à chaque push sur `main` (`v0.1.N`, où N est le nombre de commits).

La section « À venir » sert de notes à la prochaine release. Une fois la version publiée, renommer cette section avec son numéro et sa date, puis en ouvrir une nouvelle.

## À venir

### Ajouté
- 76 émoticônes originales, dessinées pour ce projet. Elles s'affichent quand les images MSN téléchargées sont absentes, comme dans les versions publiées.
- Bouton **Annuler** pendant la connexion.
- **Flipper Boréal**, un jeu de flipper original (bureau et Démarrer → Jeux) : trois billes, multiplicateur, record mémorisé, clavier, souris ou écran tactile.

### Modifié
- Fenêtre de connexion proche de MSN 7.5 : en-tête fin avec chevron, formulaire qui reste visible pendant la connexion, deux petits bonshommes qui tournent. « Connexion en cours… » dure au moins 2,5 secondes.
- Liste de contacts : panneau de profil clair et marge bleutée à gauche.
- Fenêtre de conversation : barre d'outils inclinée, panneaux arrondis, photos encadrées, gros bouton Rechercher. « Webcam » et « Audio » deviennent « Vidéo » et « Voix ».
- `npm install` télécharge les émoticônes MSN sur la machine locale. Le téléchargement est sauté en CI et n'interrompt jamais l'installation.
- Dépendances : Vite 8, TypeScript 6, React 19.3, Tailwind CSS 4.3 et plugins ESLint.
- CI : les notes de release viennent de ce fichier, ou des titres de commits si rien de nouveau n'y est inscrit.

### Corrigé
- Se déconnecter ou annuler arrête la lecture des fichiers en cours.

### Sécurité
- Vulnérabilités signalées par `npm audit` corrigées.

## v0.1.17 - 2026-12-21

- Bureau : raccourci MSN Messenger.
- Bureau : icône pour activer ou couper l'effet CRT (désactivé par défaut, mémorisé).
- Lignes de balayage CRT désactivées par défaut.
- Version démo de Messenger : fausses conversations accessibles depuis la fenêtre de connexion.

## v0.1.13 - 2026-12-21

- Bureau : deux liens GitHub (ce projet et l'original).

## v0.1.12 - 2026-12-21

Première version publiée, basée sur [Cyanoxide/react-xp](https://github.com/Cyanoxide/react-xp).

- Visionneuse d'historiques XML de MSN Messenger : connexion, liste de contacts et fenêtres de conversation.
- Émoticônes MSN et codes Messenger Plus! dans les pseudos.
- Suivi des pseudos dans le temps et détection de « moi ».
- Affichage de toutes les sessions à la suite et taille des fenêtres mémorisée.
- Historiques en double masqués, fichiers tronqués pris en charge.
- CI : releases GitHub numérotées.
