import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../services/auth';

@Component({
  selector: 'app-lessons',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './lessons.html',
  styleUrl: './lessons.css',
  encapsulation: ViewEncapsulation.None // <-- Force l'application du CSS global et du fond sombre
})
export class LessonsComponent implements OnInit {
  quizzes: any[] = [];
  isAngularOpen: boolean = false;
  isNodeOpen: boolean = false;

  // Variable li ghadi t-stocker l'ID dyal l'chapitre li mfta7 daba
  activeSubSectionId: number | null = null;

  constructor(private authService: AuthService) { }

  ngOnInit(): void {
    this.authService.getQuizzes().subscribe({
      next: (data: any) => {
        this.quizzes = data;
      },
      error: (err: any) => {
        console.error('Erreur lors de la récupération des quiz :', err);
      }
    });
  }

  // Sécurisation du parsing des points (puces) pour éviter tout crash d'affichage
  parsePoints(pointsStr: any): string[] {
    if (!pointsStr) return [];

    // Si Sequelize ou l'API renvoie déjà un tableau d'objets au lieu d'une chaîne
    if (Array.isArray(pointsStr)) {
      return pointsStr;
    }

    try {
      return JSON.parse(pointsStr);
    } catch (e) {
      return [pointsStr]; // Au cas où c'est du texte brut simple
    }
  }

  toggleSection(tech: string) {
    if (tech === 'angular') {
      this.isAngularOpen = !this.isAngularOpen;
    } else if (tech === 'node') {
      this.isNodeOpen = !this.isNodeOpen;
    }
    // Melli n-seddo section principale, n-seddo hta les sous-sections
    this.activeSubSectionId = null;
  }

  // Fonction dyal l'ouverture/fermeture dyal les détails d l'chapitre
  toggleSubSection(quizId: number) {
    if (this.activeSubSectionId === quizId) {
      this.activeSubSectionId = null; // ila bghina n-seddouh
    } else {
      this.activeSubSectionId = quizId; // ila bghina n-fta7ouh
    }
  }

  // Filtrage robuste insensible à la casse et aux espaces ("Angular" vs "angular")
  getQuizzesByTech(tech: string) {
    if (!this.quizzes || !Array.isArray(this.quizzes)) return [];
    return this.quizzes.filter(q =>
      q.technology && q.technology.toLowerCase().trim() === tech.toLowerCase().trim()
    );
  }
  // Exemples de code pour chaque chapitre (Angular: 1-8, Node: 9-16)
  getExampleCode(id: number): string {
    switch (id) {
      case 1:
        return `// app.component.ts
@Component({
  selector: 'app-root',
  standalone: true,
  template: '<h1>Hello Angular!</h1>'
})
export class AppComponent { }`;
      case 2:
        return `// user.component.ts
@Component({
  selector: 'app-user',
  standalone: true,
  templateUrl: './user.component.html',
  styleUrl: './user.component.css'
})
export class UserComponent {
  username = 'Oussama';
}`;
      case 3:
        return `<!-- Interpolation -->
<h1>Bonjour {{ username }}</h1>

<!-- Property Binding -->
<img [src]="photoUrl" [alt]="username">

<!-- Event Binding -->
<button (click)="sauvegarder()">Valider</button>

<!-- Two-Way Binding -->
<input [(ngModel)]="username">`;
      case 4:
        return `<!-- *ngIf : Affichage conditionnel -->
<div *ngIf="isLoggedIn">
  <p>Bienvenue sur votre espace.</p>
</div>

<!-- *ngFor : Boucle sur un tableau -->
<ul>
  <li *ngFor="let cours of quizzes; let i = index">
    {{ i + 1 }}. {{ cours.title }}
  </li>
</ul>`;
      case 5:
        return `<!-- Pipes natifs -->
<p>Date : {{ today | date:'dd/MM/yyyy' }}</p>
<p>Prix : {{ total | currency:'EUR' }}</p>
<p>Nom : {{ name | uppercase }}</p>

<!-- Pipes chaînés -->
<p>{{ description | uppercase | slice:0:50 }}</p>`;
      case 6:
        return `// data.service.ts
@Injectable({ providedIn: 'root' })
export class DataService {
  private items: string[] = [];

  constructor(private http: HttpClient) {}

  getAll(): Observable<any> {
    return this.http.get('/api/items');
  }
}`;
      case 7:
        return `// Appel HTTP avec gestion d'erreurs
this.authService.getQuizzes().subscribe({
  next: (data) => {
    this.quizzes = data;
    console.log('Données chargées !');
  },
  error: (err) => {
    console.error('Erreur API :', err);
  }
});`;
      case 8:
        return `// app-routing-module.ts
export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'lessons', component: LessonsComponent },
  { path: 'quiz/:id', component: QuizComponent },
  { path: '**', redirectTo: '' }
];`;

      // === Node.js Chapitres ===
      case 9:
        return `// Créer un serveur HTTP basique
const http = require('http');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Hello Node.js !');
});

server.listen(3000, () => {
  console.log('Serveur sur http://localhost:3000');
});`;
      case 10:
        return `// server.js avec Express
const express = require('express');
const app = express();

app.use(express.json());

app.get('/api/users', (req, res) => {
  res.json([{ name: 'Oussama' }]);
});

app.post('/api/users', (req, res) => {
  const { name } = req.body;
  res.status(201).json({ message: 'Créé !', name });
});

app.listen(3000);`;
      case 11:
        return `// Middleware personnalisé
const logger = (req, res, next) => {
  console.log(req.method, req.url);
  next(); // Passer au middleware suivant
};
app.use(logger);

// Hachage de mot de passe avec bcrypt
const bcrypt = require('bcryptjs');
const hash = await bcrypt.hash(password, 10);
const isValid = await bcrypt.compare(input, hash);`;
      case 12:
        return `// Définition d'un modèle Sequelize
const User = sequelize.define('User', {
  fullname: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    unique: true
  }
});

// Requêtes CRUD
const users = await User.findAll();
const user  = await User.findByPk(1);
const newUser = await User.create({ ... });`;
      case 13:
        return `// .env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=secret
PORT=3000

// Chargement dans Node.js
require('dotenv').config();
const port = process.env.PORT || 3000;
const dbHost = process.env.DB_HOST;`;
      case 14:
        return `// Inscription avec hachage
exports.register = async (req, res) => {
  const { email, password } = req.body;
  const salt = await bcrypt.genSalt(10);
  const hash = await bcrypt.hash(password, salt);
  await User.create({ email, password: hash });
  res.status(201).json({ message: 'Inscrit !' });
};

// Connexion avec vérification
const isMatch = await bcrypt.compare(
  password, user.password
);`;
      case 15:
        return `// Structure MVC
backend/
├── models/
│   └── User.js        // Schéma de données
├── controllers/
│   └── authController.js  // Logique métier
├── routes/
│   └── authRoutes.js  // Mapping URL
└── server.js          // Point d'entrée`;
      case 16:
        return `// Lancer avec PM2 en production
pm2 start server.js --name "api"
pm2 list
pm2 logs api
pm2 restart api

// Sécuriser avec Helmet
const helmet = require('helmet');
app.use(helmet());`;
      default:
        return `// Exemple en cours de chargement...`;
    }
  }
}