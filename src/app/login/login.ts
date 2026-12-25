import { Component, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
  encapsulation: ViewEncapsulation.None
})
export class Login {
  credentials = { email: '', password: '' };
  errorMessage: string = '';

  constructor(private authService: AuthService, private router: Router) { }

  onSubmit() {
    this.authService.login(this.credentials).subscribe({
      next: (response) => {
        console.log('Connexion réussie !', response);

        // Sauvegarder les infos de l'utilisateur pour savoir s'il est connecté
        localStorage.setItem('user', JSON.stringify(response.user));

        // REDIRECTION VERS LA NOUVELLE PAGE !
        this.router.navigate(['/lessons']);
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = err.error?.message || "Identifiants invalides.";
      }
    });
  }
}