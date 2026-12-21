# react-xp-messenger

Une visionneuse d'historique **MSN Messenger** (fichiers `.xml` de MSN / Windows Live Messenger, 2005-2009) dans un bureau **Windows XP** écrit en React + TypeScript.

Basé sur [Cyanoxide/react-xp](https://github.com/Cyanoxide/react-xp) (voir `README.upstream.md` pour le projet d'origine).

## Utilisation

```bash
cd frontend
npm install
npm run dev
```

Puis : Démarrer → *Windows Messenger* → Fichier → *Ouvrir un dossier d'historique…* (ou glisser-déposer des fichiers `.xml`).
Les fichiers sont lus uniquement dans le navigateur : rien n'est envoyé ni enregistré.

## Fichiers ajoutés

- `frontend/src/utils/msnLog.ts` — décodage (UTF-8 / UTF-16 / Windows-1252), parseur XML, réparation des logs tronqués, recherche
- `frontend/src/components/Applications/Messenger/` — la fenêtre Messenger
