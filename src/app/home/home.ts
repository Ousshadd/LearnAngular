import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-home',
  standalone: false,
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  // Texte affiché dans le terminal
  currentText: string = '/Angular';

  ngOnInit(): void {
    // Animation désactivée pour afficher directement le texte de manière stable
  }
}



