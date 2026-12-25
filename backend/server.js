const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');

const app = express();
const port = process.env.API_PORT || 3001;
const dataFile = path.join(__dirname, 'data.json');

app.use(cors({ origin: ['http://localhost:4200', 'http://127.0.0.1:4200'] }));
app.use(express.json());

function readData() {
  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, JSON.stringify({ users: [], quizzes: createQuizzes() }, null, 2));
  }
  const data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
  let changed = false;

  data.quizzes = data.quizzes.map((quiz) => {
    let questions = [];
    try {
      questions = typeof quiz.questions === 'string'
        ? JSON.parse(quiz.questions)
        : quiz.questions;
    } catch {
      questions = [];
    }

    if (!Array.isArray(questions) || questions.length !== 5) {
      quiz.questions = JSON.stringify(createQuestions(quiz.id));
      changed = true;
    }
    return quiz;
  });

  if (changed) {
    writeData(data);
  }
  return data;
}

function writeData(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

function createQuestions(quizId) {
  const banks = {
    1: [
      ['Quel fichier contient souvent la classe principale d’une application Angular autonome ?', ['app.component.ts', 'angular.json', 'index.html'], 'app.component.ts'],
      ['Quel décorateur configure le nom d’un composant Angular ?', ['@Component', '@Injectable', '@NgModule'], '@Component'],
      ['Que permet de faire Angular pour une application web ?', ['Construire une interface modulaire avec des composants', 'Compiler uniquement du JavaScript serveur', 'Remplacer directement le navigateur'], 'Construire une interface modulaire avec des composants'],
      ['Dans quel élément Angular associe-t-on un template HTML à un composant ?', ['Dans la propriété template ou templateUrl du décorateur', 'Dans package.json uniquement', 'Dans une directive CSS'], 'Dans la propriété template ou templateUrl du décorateur'],
      ['Quel extrait crée correctement un composant standalone minimal ?', ['@Component({ selector: \"app-root\", standalone: true, template: \"<h1>Hello</h1>\" })', '@Component(\"app-root\")', 'new Component(\"app-root\")'], '@Component({ selector: "app-root", standalone: true, template: "<h1>Hello</h1>" })'],
    ],
    2: [
      ['Quel rôle principal possède une classe de composant Angular ?', ['Gérer les données et le comportement du composant', 'Créer uniquement la base de données', 'Exécuter une commande shell'], 'Gérer les données et le comportement du composant'],
      ['Quel décorateur déclare une classe comme composant ?', ['@Component', '@Directive', '@Pipe'], '@Component'],
      ['Quelle propriété du décorateur charge un fichier de feuille de styles ?', ['styleUrl', 'templateUrl', 'selector'], 'styleUrl'],
      ['Pourquoi rendre un composant autonome avec standalone: true ?', ['Pour pouvoir l’utiliser sans le déclarer dans un NgModule', 'Pour supprimer son template', 'Pour désactiver ses données'], 'Pour pouvoir l’utiliser sans le déclarer dans un NgModule'],
      ['Quel extrait déclare correctement un utilisateur dans UserComponent ?', ['username = "Oussama";', 'declare username;', 'const username;'], 'username = "Oussama";'],
    ],
    3: [
      ['Quel binding affiche une valeur JavaScript dans le HTML ?', ['Interpolation {{ username }}', 'Structural routing', 'Dependency injection'], 'Interpolation {{ username }}'],
      ['Quel binding transmet une valeur à une propriété HTML ?', ['Property binding [src]', 'Event binding (click)', 'Interpolation {{ }}'], 'Property binding [src]'],
      ['Quel binding écoute un clic dans un template ?', ['Event binding (click)', 'Interpolation {{ }}', 'Property binding [src]'], 'Event binding (click)'],
      ['Quel binding synchronise une saisie et une propriété ?', ['Two-way binding [(ngModel)]', 'Template routing', 'Pipe uppercase'], 'Two-way binding [(ngModel)]'],
      ['Quel attribut convient pour afficher dynamiquement le texte alternatif d’une image ?', ['[alt]="username"', 'alt="{{ }}"', '(alt)="username"'], '[alt]="username"'],
    ],
    4: [
      ['Quelle directive masque ou affiche un élément selon une condition ?', ['*ngIf', '*ngFor', 'routerLink'], '*ngIf'],
      ['Quelle directive parcourt une liste dans un template ?', ['*ngFor', '*ngIf', 'ngModel'], '*ngFor'],
      ['Dans *ngFor, à quoi sert let i = index ?', ['À connaître la position courante de l’élément', 'À modifier le tableau SQL', 'À définir la couleur CSS'], 'À connaître la position courante de l’élément'],
      ['Quel élément affiche les cours issus d’un tableau ?', ['<li *ngFor="let cours of quizzes">{{ cours.title }}</li>', '<li *ngIf="cours">{{ quizzes }}</li>', '<p>{{ quizzes.length }}</p>'], '<li *ngFor="let cours of quizzes">{{ cours.title }}</li>'],
      ['Quel usage est correct pour afficher seulement quand isLoggedIn est vrai ?', ['*ngIf="isLoggedIn"', '*ngFor="isLoggedIn"', '[(ngModel)]="isLoggedIn"'], '*ngIf="isLoggedIn"'],
    ],
    5: [
      ['Quel pipe affiche une date dans un format Angular ?', ['date', 'slice', 'uppercase'], 'date'],
      ['Quel pipe transforme une chaîne en majuscules ?', ['uppercase', 'currency', 'date'], 'uppercase'],
      ['Quel pipe affiche un prix avec une devise ?', ['currency', 'slice', 'lowercase'], 'currency'],
      ['Comment limiter une description à ses 50 premiers caractères ?', ['description | slice:0:50', 'description | currency', 'description | date'], 'description | slice:0:50'],
      ['Quel extrait enchaîne deux pipes sur une description ?', ['description | uppercase | slice:0:50', 'description + uppercase', 'new Pipe(description)'], 'description | uppercase | slice:0:50'],
    ],
    6: [
      ['Que permet l’injection de dépendances dans Angular ?', ['Fournir une instance à un composant ou un service', 'Créer les feuilles de style', 'Compiler le HTML sans TypeScript'], 'Fournir une instance à un composant ou un service'],
      ['Quelle annotation rend un service disponible dans toute l’application ?', ['providedIn: "root"', 'standalone: false', 'selector: "app-root"'], 'providedIn: "root"'],
      ['Où DataService stocke-t-il ses éléments dans l’exemple ?', ['Dans une propriété items', 'Dans angular.json', 'Dans index.html'], 'Dans une propriété items'],
      ['Quel décorateur déclare une classe de service ?', ['@Injectable', '@Component', '@Directive'], '@Injectable'],
      ['Comment récupérer les données du service dans un composant ?', ['Injecter DataService puis appeler getAll()', 'Modifier directement angular.json', 'Utiliser une variable globale HTML'], 'Injecter DataService puis appeler getAll()'],
    ],
    7: [
      ['Quel service Angular permet d’appeler une API REST ?', ['HttpClient', 'Router', 'FormsModule'], 'HttpClient'],
      ['Comment transmettre une réponse HTTP à un tableau de cours ?', ['this.authService.getQuizzes().subscribe({ next: data => this.quizzes = data })', 'this.quizzes = fetch()', 'this.router.navigate(data)'], 'this.authService.getQuizzes().subscribe({ next: data => this.quizzes = data })'],
      ['Quelle partie de subscribe traite une erreur réseau ?', ['error', 'next', 'complete uniquement'], 'error'],
      ['Quelle méthode envoie une requête GET vers /api/items ?', ['this.http.get("/api/items")', 'this.http.post("/api/items")', 'this.http.route("/api/items")'], 'this.http.get("/api/items")'],
      ['Que faire si l’appel API échoue ?', ['Afficher ou enregistrer l’erreur dans la partie error', 'Ignorer toutes les réponses', 'Supprimer HttpClient'], 'Afficher ou enregistrer l’erreur dans la partie error'],
    ],
    8: [
      ['Quel module Angular gère les routes de l’application ?', ['RouterModule', 'FormsModule', 'HttpClient'], 'RouterModule'],
      ['Quel chemin charge le composant LessonsComponent ?', ['lessons', 'quiz/:id', 'login'], 'lessons'],
      ['Quelle route affiche un quiz identifié par son paramètre ?', ['quiz/:id', 'lessons', 'registre'], 'quiz/:id'],
      ['Quel chemin redirige les URL inconnues ?', ['** vers ""', 'quiz vers lessons', 'login vers quiz'], '** vers ""'],
      ['Quel composant correspond à /login dans le routing ?', ['Login', 'Home', 'Register'], 'Login'],
    ],
    9: [
      ['À quoi sert un serveur HTTP Node.js ?', ['Répondre aux requêtes des clients', 'Créer uniquement des feuilles de style', 'Remplacer les navigateurs'], 'Répondre aux requêtes des clients'],
      ['Quel module natif crée un serveur HTTP dans l’exemple ?', ['http', 'express', 'fs'], 'http'],
      ['Quelle méthode termine une réponse HTTP ?', ['res.end()', 'res.listen()', 'res.create()'], 'res.end()'],
      ['Quel appel démarre l’écoute sur le port 3000 ?', ['server.listen(3000)', 'server.start(3000)', 'server.run(3000)'], 'server.listen(3000)'],
      ['Quel type de contenu est envoyé dans l’exemple basique ?', ['Du texte brut', 'Un fichier ZIP', 'Une image binaire'], 'Du texte brut'],
    ],
    10: [
      ['Quel framework simplifie la création d’API HTTP avec Node.js ?', ['Express', 'Angular', 'Vitest'], 'Express'],
      ['Quel middleware permet de lire le JSON envoyé dans req.body ?', ['express.json()', 'express.static()', 'express.listen()'], 'express.json()'],
      ['Quelle route répond à POST /api/users ?', ['app.post("/api/users", handler)', 'app.get("/api/users", handler)', 'app.listen("/api/users")'], 'app.post("/api/users", handler)'],
      ['Quel objet contient les données envoyées au serveur ?', ['req.body', 'res.body', 'app.body'], 'req.body'],
      ['Quel appel démarre le serveur Express ?', ['app.listen(3000)', 'app.start(3000)', 'app.run(3000)'], 'app.listen(3000)'],
    ],
    11: [
      ['Que fait un middleware Express ?', ['Il intercepte une requête avant la suite du traitement', 'Il remplace uniquement le navigateur', 'Il ferme la base de données'], 'Il intercepte une requête avant la suite du traitement'],
      ['Quelle fonction transmet la requête au middleware suivant ?', ['next()', 'done()', 'send()'], 'next()'],
      ['Quel package est utilisé pour comparer un mot de passe haché ?', ['bcryptjs', 'express', 'dotenv'], 'bcryptjs'],
      ['Quelle méthode génère un hash de mot de passe ?', ['bcrypt.hash(password, 10)', 'bcrypt.compare(password, 10)', 'bcrypt.genSalt(password)'], 'bcrypt.hash(password, 10)'],
      ['À quoi sert bcrypt.compare(input, hash) ?', ['Vérifier si l’entrée correspond au hash', 'Créer une route Express', 'Lire une variable .env'], 'Vérifier si l’entrée correspond au hash'],
    ],
    12: [
      ['Quel outil de données définit un modèle Sequelize dans l’exemple ?', ['sequelize.define()', 'bcrypt.compare()', 'express.json()'], 'sequelize.define()'],
      ['Quel champ User doit être unique dans l’exemple ?', ['email', 'fullname', 'createdAt'], 'email'],
      ['Quelle méthode trouve tous les utilisateurs ?', ['User.findAll()', 'User.findByPk()', 'User.create()'], 'User.findAll()'],
      ['Quelle méthode récupère un utilisateur par sa clé primaire ?', ['User.findByPk(1)', 'User.findAll()', 'User.create()'], 'User.findByPk(1)'],
      ['Quelle méthode crée une nouvelle ligne utilisateur ?', ['User.create({ ... })', 'User.findAll({ ... })', 'User.findByPk({ ... })'], 'User.create({ ... })'],
    ],
    13: [
      ['Où stocke-t-on généralement les valeurs sensibles comme DB_PASSWORD ?', ['Dans un fichier .env', 'Dans un fichier HTML', 'Dans la feuille CSS'], 'Dans un fichier .env'],
      ['Quel module charge les variables d’environnement ?', ['dotenv', 'bcryptjs', 'express'], 'dotenv'],
      ['Quelle variable indique le port du serveur dans l’exemple ?', ['PORT', 'DB_HOST', 'DB_USER'], 'PORT'],
      ['Quelle méthode fournit une valeur de secours pour le port ?', ['process.env.PORT || 3000', 'process.env.PORT && 3000', 'env.PORT(3000)'], 'process.env.PORT || 3000'],
      ['Quel extrait charge dotenv au démarrage ?', ['require("dotenv").config()', 'import dotenv = "load"', 'config.dotenv()'], 'require("dotenv").config()'],
    ],
    14: [
      ['Pourquoi hache-t-on un mot de passe avant inscription ?', ['Pour ne pas stocker le mot de passe en clair', 'Pour accélérer les CSS', 'Pour supprimer l’utilisateur'], 'Pour ne pas stocker le mot de passe en clair'],
      ['Quel module compare un mot de passe saisi à son hash ?', ['bcrypt', 'express.static', 'dotenv'], 'bcrypt'],
      ['Quelle opération crée le sel d’un hash ?', ['bcrypt.genSalt(10)', 'bcrypt.compare(email, hash)', 'bcrypt.hash(password, email)'], 'bcrypt.genSalt(10)'],
      ['Quelle réponse confirme une inscription réussie ?', ['{ message: "Inscrit !" }', '{ message: "Erreur" }', '{ data: null }'], '{ message: "Inscrit !" }'],
      ['Quelle méthode vérifie les identifiants lors de la connexion ?', ['bcrypt.compare(password, user.password)', 'User.findAll(password)', 'bcrypt.hash(password, password)'], 'bcrypt.compare(password, user.password)'],
    ],
    15: [
      ['Quel dossier contient généralement les schémas Sequelize ?', ['models', 'routes', 'public'], 'models'],
      ['Quel dossier contient la logique métier derrière les requêtes ?', ['controllers', 'assets', 'node_modules'], 'controllers'],
      ['Quel dossier associe les chemins aux gestionnaires ?', ['routes', 'models', 'styles'], 'routes'],
      ['Quel fichier Express démarre l’application ?', ['server.js', 'User.js', 'authController.js'], 'server.js'],
      ['Quel est l’avantage principal d’une structure MVC ?', ['Séparer les responsabilités du serveur', 'Supprimer les routes', 'Compiler Angular côté navigateur'], 'Séparer les responsabilités du serveur'],
    ],
    16: [
      ['Quel outil lance un processus Node.js sous surveillance en production ?', ['PM2', 'Vitest', 'Prettier'], 'PM2'],
      ['Quelle commande nomme un processus API "api" ?', ['pm2 start server.js --name "api"', 'node server.js --stop', 'npm test server.js'], 'pm2 start server.js --name "api"'],
      ['Où configure-t-on habituellement les variables de production ?', ['Dans l’environnement ou un fichier .env protégé', 'Dans le fichier HTML', 'Dans un composant Angular'], 'Dans l’environnement ou un fichier .env protégé'],
      ['Quel élément vérifie qu’une API est prête avant publication ?', ['Des tests HTTP des routes principales', 'La couleur du terminal', 'La taille du favicon'], 'Des tests HTTP des routes principales'],
      ['Pourquoi relancer via un gestionnaire de processus ?', ['Pour garder le serveur disponible après arrêt ou redémarrage', 'Pour supprimer les logs', 'Pour désactiver Express'], 'Pour garder le serveur disponible après arrêt ou redémarrage'],
    ],
  };

  return banks[quizId].map(([question, options, correctAnswer]) => ({
    type: 'qcm',
    question,
    options,
    correctAnswer,
  }));
}

function createQuizzes() {
  const angularTitles = [
    ['Introduction à Angular', 'Découvrir Angular et son architecture.'],
    ['Composants', 'Créer des composants autonomes et réutilisables.'],
    ['Templates', 'Afficher des données avec les templates Angular.'],
    ['Directives', 'Utiliser les directives intégrées et personnalisées.'],
    ['Services', 'Partager la logique métier avec les services.'],
    ['Injection de dépendances', 'Configurer et injecter les dépendances.'],
    ['HTTP Client', 'Communiquer avec une API REST.'],
    ['Routing', 'Créer une navigation avec Angular Router.'],
  ];
  const nodeTitles = [
    ['Introduction à Node.js', 'Découvrir Node.js et son modèle événementiel.'],
    ['Express', 'Créer des routes avec Express.'],
    ['Middleware', 'Ajouter des fonctions intermédiaires aux requêtes.'],
    ['Sécurité', 'Protéger une API Node.js.'],
    ['Variables d’environnement', 'Configurer une application avec .env.'],
    ['Authentification', 'Inscrire et connecter des utilisateurs.'],
    ['Bases de données', 'Connecter une API à une base de données.'],
    ['Déploiement', 'Préparer une API Node.js pour la production.'],
  ];

  return [...angularTitles, ...nodeTitles].map(([title, description], index) => ({
    id: index + 1,
    technology: index < 8 ? 'Angular' : 'Node',
    title,
    description,
    points: JSON.stringify([
      'Concept principal expliqué',
      'Exemple pratique disponible',
      'Quiz pour vérifier les acquis',
    ]),
    questions: JSON.stringify(createQuestions(index + 1)),
  }));
}

app.get('/api/auth/health', (req, res) => {
  res.json({ status: 'ok', service: 'LearnAngular API' });
});

app.post('/api/auth/registre', async (req, res) => {
  const { fullname, email, password } = req.body;

  if (!fullname?.trim() || !email?.trim() || !password) {
    return res.status(400).json({ message: 'Tous les champs sont requis.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères.' });
  }

  const data = readData();
  const normalizedEmail = email.trim().toLowerCase();

  if (data.users.some((user) => user.email === normalizedEmail)) {
    return res.status(409).json({ message: 'Cette adresse email est déjà utilisée.' });
  }

  const user = {
    id: data.users.length ? Math.max(...data.users.map((item) => item.id)) + 1 : 1,
    fullname: fullname.trim(),
    email: normalizedEmail,
    password: await bcrypt.hash(password, 10),
  };
  data.users.push(user);
  writeData(data);

  res.status(201).json({
    message: 'Compte créé avec succès.',
    user: { id: user.id, fullname: user.fullname, email: user.email },
  });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email?.trim() || !password) {
    return res.status(400).json({ message: 'Email et mot de passe requis.' });
  }

  const data = readData();
  const user = data.users.find((item) => item.email === email.trim().toLowerCase());

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Identifiants invalides.' });
  }

  res.json({
    message: 'Connexion réussie.',
    user: { id: user.id, fullname: user.fullname, email: user.email },
  });
});

app.get('/api/auth/quizzes', (req, res) => {
  res.json(readData().quizzes);
});

app.get('/api/auth/quizzes/:id', (req, res) => {
  const quiz = readData().quizzes.find((item) => item.id === Number(req.params.id));
  if (!quiz) {
    return res.status(404).json({ message: 'Quiz introuvable.' });
  }
  res.json(quiz);
});

app.listen(port, () => {
  console.log(`LearnAngular API listening on http://localhost:${port}`);
});
