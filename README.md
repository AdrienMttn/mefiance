## Prérequis

Avant de commencer, assurez-vous d'avoir installé :

- [Node.js](https://nodejs.org/) (version 18 ou supérieure recommandée)
- [npm](https://www.npmjs.com/) (inclus avec Node.js)

## Installation

1. **Cloner le dépôt :**

   ```bash
   git clone https://github.com/AdrienMttn/mefiance.git
   cd mefiance
   ```

2. **Installer les dépendances :**

   ```bash
   npm install
   ```

## Utilisation

- **Lancer le serveur de développement :**

  ```bash
  npm run dev
  ```

- **Compiler le projet pour la production :**

  ```bash
  npm run build
  ```

  Les fichiers compilés sont générés dans le dossier `dist/`.

## Structure du projet

```text
mefiance/
├── dist/           # Fichiers générés après le build
├── src/            # Code source de l'application
```
