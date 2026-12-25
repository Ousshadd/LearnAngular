# LearnAngular

LearnAngular est une plateforme locale de cours et de quiz pour apprendre Angular et Node.js. Elle propose 16 chapitres et une banque de 80 questions QCM : 5 questions pour chacun des 8 chapitres Angular et des 8 chapitres Node.js.

## Stack technique

- Angular 22
- Angular Router, SSR et HttpClient
- Angular Material
- TypeScript 6
- RxJS
- Express 5
- Node.js
- `bcryptjs` pour le hachage des mots de passe
- `cors` pour les requêtes entre le frontend et l'API
- Vitest pour les tests
- Stockage JSON local dans `backend/data.json`

## Structure du dépôt

```text
LearnAngular/
├── src/
│   ├── app/
│   │   ├── home/
│   │   ├── login/
│   │   ├── registre/
│   │   ├── lessons/
│   │   ├── quiz/
│   │   └── services/
│   ├── assets/
│   └── main.ts
├── public/
├── backend/
│   ├── server.js
│   └── data.json
├── angular.json
├── package.json
└── tsconfig.app.json
```

Le backend n'utilise pas de fichier `package.json` séparé : ses dépendances Express, CORS et bcryptjs sont déclarées dans le `package.json` à la racine.

## Prérequis

- Node.js
- npm

## Installation

Depuis la racine du projet :

```bash
npm install
```

## Lancement

Deux terminaux sont nécessaires.

### Backend Node.js

Dans le premier terminal :

```bash
npm run start:api
```

L'API démarre sur `http://localhost:3001`.

### Frontend Angular

Dans le second terminal :

```bash
npm start
```

L'application Angular est accessible sur `http://localhost:4200`.

## Routes principales

- `/` : accueil
- `/login` : connexion
- `/registre` : inscription
- `/lessons` : liste des cours et quiz
- `/quiz/:id` : quiz du chapitre demandé

## Scripts disponibles

- `npm start` : lance le serveur de développement Angular
- `npm run start:api` : lance l'API Express sur le port 3001
- `npm run build` : génère le build Angular
- `npm test` : lance les tests Vitest
- `npm run watch` : lance le build Angular en mode surveillance
