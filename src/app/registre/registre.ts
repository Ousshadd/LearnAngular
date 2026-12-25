import { Component, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth'; // Vérifie bien que le chemin vers ton service est correct

@Component({
  selector: 'app-registre',
  standalone: true, // 1. PASSE ICI À TRUE pour activer l'architecture autonome
  imports: [
    CommonModule,
    RouterModule,
    FormsModule // 2. Maintenant, cet import est actif et règle le problème du ngModel !
  ],
  templateUrl: './registre.html',
  styleUrl: './registre.css',
  encapsulation: ViewEncapsulation.None // 3. Rappelle-toi de notre correctif pour le design sombre global !
})
export class Register {
  // Objet qui va stocker ce que l'étudiant écrit dans le formulaire
  userData = {
    fullname: '',
    email: '',
    password: '',
    confirmPassword: ''
  };

  errorMessage: string = '';

  constructor(private authService: AuthService, private router: Router) { }

  // Fonction qui se déclenche quand on clique sur "Créer mon compte"
  onSubmit() {
    // Petite vérification locale sur les mots de passe
    if (this.userData.password !== this.userData.confirmPassword) {
      this.errorMessage = "Les mots de passe ne correspondent pas.";
      return;
    }

    // Envoi des données à Node.js
    this.authService.register(this.userData).subscribe({
      next: (response) => {
        console.log('Inscription réussie !', response);
        alert('Compte créé avec succès !');
        this.router.navigate(['/login']); // Redirige automatiquement vers la page de connexion
      },
      error: (err) => {
        console.error('Erreur lors de l\'inscription', err);
        this.errorMessage = err.error?.message || "Une erreur est survenue.";
      }
    });
  }
}