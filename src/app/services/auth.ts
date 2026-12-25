import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    // L'URL de ton API Node.js qu'on vient de créer ensemble
    private apiUrl = 'http://localhost:3001/api/auth';

    constructor(private http: HttpClient) { }

    // Fonction pour envoyer les données d'inscription au backend
    register(userData: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/registre`, userData);
    }

    // Fonction pour envoyer les données de connexion au backend
    login(credentials: any): Observable<any> {
        return this.http.post(`${this.apiUrl}/login`, credentials);
    }

    // Fonction pour récupérer la liste des quiz depuis le backend
    getQuizzes(): Observable<any> {
        return this.http.get(`${this.apiUrl}/quizzes`);
    }
    getQuizById(id: number): Observable<any> {
        return this.http.get<any>(`${this.apiUrl}/quizzes/${id}`);
    }
}