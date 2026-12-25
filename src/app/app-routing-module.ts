import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Home } from './home/home';
import { Login } from './login/login';
import { Register } from './registre/registre';
import { LessonsComponent } from './lessons/lessons';
import { QuizComponent } from './quiz/quiz';

export const routes: Routes = [
  { path: '', component: Home },         // http://localhost:4200/  -> Affiche l'accueil uniquement
  { path: 'login', component: Login },     // http://localhost:4200/login -> Affiche le login uniquement
  { path: 'registre', component: Register }, // http://localhost:4200/registre -> Affiche l'inscription
  { path: 'lessons', component: LessonsComponent },   // http://localhost:4200/lessons -> Affiche les leçons
  { path: 'quiz/:id', component: QuizComponent },
  { path: '**', redirectTo: '' }                  // Redirige les erreurs 404 vers l'accueil
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }