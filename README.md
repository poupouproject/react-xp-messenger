# react-xp-messenger

Une visionneuse d'historique **MSN Messenger** (fichiers `.xml` de MSN / Windows Live Messenger, 2005-2009) dans un bureau **Windows XP** écrit en React + TypeScript.

Basé sur [Cyanoxide/react-xp](https://github.com/Cyanoxide/react-xp) (voir `README.upstream.md` pour le projet d'origine).

## Utilisation

```bash
cd frontend
npm install         # télécharge aussi les vrais émoticônes MSN (voir plus bas)
npm run dev
```

Puis : Démarrer → *MSN Messenger*. Dans la fenêtre de connexion, choisir le **Dossier d'historique** ou des **Fichiers .xml** (ou glisser-déposer des fichiers `.xml`), puis **Connexion**. Double-cliquer un contact ouvre la conversation ; Fichier → *Se déconnecter* ramène à la fenêtre de connexion.
Les fichiers sont lus uniquement dans le navigateur : rien n'est envoyé ni enregistré.

## Émoticônes MSN

Les 76 émoticônes d'origine sont © Microsoft : elles ne sont **pas** dans ce dépôt. `npm install` les télécharge sur ta machine (ou `npm run emoticons` pour recommencer), dans `frontend/public/emoticons/` (ignoré par git) depuis [bernzrdo/msn-emoticons](https://github.com/bernzrdo/msn-emoticons). En CI, le téléchargement est sauté : les versions publiées ne les contiennent pas. Sans elles, l'app affiche les dessins originaux du projet (`frontend/src/components/Msn/OriginalEmoticon.tsx`, les 76 émoticônes). La table des raccourcis est dans `frontend/src/data/msnEmoticons.json`.

## Flipper Boréal

Un flipper original, sur le bureau et dans Démarrer → Jeux. Maintenir puis relâcher Espace pour lancer la bille, ← → pour les flippers, P pour la pause, F2 pour une nouvelle partie. À la souris ou au doigt : maintenir pour lancer, puis chaque moitié de la table actionne son flipper.

## Fichiers ajoutés

- `frontend/src/utils/msnLog.ts` — décodage (UTF-8 / UTF-16 / Windows-1252), parseur XML, réparation des logs tronqués, recherche
- `frontend/src/components/Applications/Messenger/` — la fenêtre liste de contacts
- `frontend/src/components/Applications/MessengerChat/` — une fenêtre de conversation (une par contact)
- `frontend/src/components/Applications/FlipperBoreal/` — le flipper : règles et physique (`engine.ts`), dessin (`draw.ts`), sons (`sounds.ts`)
- `frontend/src/utils/msnStore.ts` — état partagé en mémoire (contacts, fichiers analysés)
