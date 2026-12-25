import { ChangeDetectionStrategy, ChangeDetectorRef, Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth';

@Component({
  selector: 'app-quiz',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './quiz.html',
  styleUrl: './quiz.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class QuizComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly changeDetectorRef = inject(ChangeDetectorRef);

  quizId!: number;
  quizData: any = null;
  questions: any[] = [];
  isLoading = true;
  loadError = '';

  // Progression & Score
  currentQuestionIndex: number = 0;
  score: number = 0;
  quizFinished: boolean = false;

  // Réponses par type (requis par quiz.html)
  selectedAnswer: string = '';   // Pour QCM
  textAnswer: string = '';       // Pour Text
  fillAnswers: string[] = [];    // Pour Fill-in-the-blank

  // Feedback (requis par quiz.html)
  isAnswerChecked: boolean = false;
  answerFeedback: 'correct' | 'incorrect' | null = null;

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService,
    private router: Router
  ) { }

  ngOnInit(): void {
    // Traquer l'ID depuis l'URL en temps réel
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(params => {
      const idParam = params.get('id');
      this.quizId = Number(idParam);

      if (!idParam || isNaN(this.quizId)) {
        console.error('Quiz Component: quizId is invalid or NaN!');
        return;
      }

      this.isLoading = true;
      this.loadError = '';
      this.quizData = null;
      this.questions = [];

      // Appeler le Service
      this.authService.getQuizById(this.quizId).subscribe({
        next: (data: any) => {
          this.quizData = data;

          try {
            if (data && data.questions) {
              let parsedQuestions = typeof data.questions === 'string'
                ? JSON.parse(data.questions)
                : data.questions;

              if (Array.isArray(parsedQuestions)) {
                this.questions = parsedQuestions.map((q: any) => {
                  q.questionText = q.questionText ?? q.question ?? '';
                  if (typeof q.options === 'string') {
                    try { q.options = JSON.parse(q.options); } catch (e) { q.options = []; }
                  }
                  if (typeof q.blanks === 'string') {
                    try { q.blanks = JSON.parse(q.blanks); } catch (e) { q.blanks = []; }
                  }
                  return q;
                });
              } else {
                this.questions = [];
              }
            } else {
              this.questions = [];
            }
          } catch (e) {
            console.error('Error parsing quiz questions:', e);
            this.questions = [];
          }

          // Réinitialiser les états du quiz
          this.currentQuestionIndex = 0;
          this.score = 0;
          this.quizFinished = false;
          this.initCurrentQuestion();
          this.isLoading = false;
          this.changeDetectorRef.markForCheck();
        },
        error: (err: any) => {
          console.error('Erreur lors du chargement du quiz via l\'API:', err);
          this.isLoading = false;
          this.loadError = 'Impossible de charger le quiz. Vérifiez que le serveur API est démarré.';
          this.changeDetectorRef.markForCheck();
        }
      });
    });
  }

  currentQuestion: any = null;

  // Pourcentage de progression (requis par quiz.html)
  get progressPercent(): number {
    if (!this.questions || this.questions.length === 0) return 0;
    return Math.round(((this.currentQuestionIndex + 1) / this.questions.length) * 100);
  }

  // Pourcentage du score final (requis par quiz.html)
  get scorePercent(): number {
    if (!this.questions || this.questions.length === 0) return 0;
    return Math.round((this.score / this.questions.length) * 100);
  }

  // Label du type de question (requis par quiz.html)
  getTypeLabel(type: string | undefined | null): string {
    if (!type) return 'Question';
    switch (type) {
      case 'qcm': return 'QCM';
      case 'text': return 'Réponse libre';
      case 'fill': return 'Complétez le code';
      default: return 'Question';
    }
  }

  // Initialiser la question courante (requis par quiz.html)
  initCurrentQuestion(): void {
    this.currentQuestion = this.questions && this.questions.length > 0
      ? this.questions[this.currentQuestionIndex]
      : null;

    this.selectedAnswer = '';
    this.textAnswer = '';
    this.isAnswerChecked = false;
    this.answerFeedback = null;

    const q = this.currentQuestion;
    if (q && q.type === 'fill' && Array.isArray(q.blanks)) {
      this.fillAnswers = new Array(q.blanks.length).fill('');
    } else {
      this.fillAnswers = [];
    }
  }

  // Vérifier si l'utilisateur peut soumettre (requis par quiz.html)
  canSubmit(): boolean {
    if (this.isAnswerChecked) return false;
    const q = this.currentQuestion;
    if (!q) return false;

    switch (q.type) {
      case 'qcm':
        return this.selectedAnswer !== '';
      case 'text':
        return (this.textAnswer || '').trim() !== '';
      case 'fill':
        return this.fillAnswers.length > 0 && this.fillAnswers.every(a => (a || '').trim() !== '');
      default:
        return this.selectedAnswer !== '';
    }
  }

  // Vérifier la réponse (requis par quiz.html)
  checkAnswer(): void {
    const q = this.currentQuestion;
    if (!q) return;

    let isCorrect = false;

    switch (q.type) {
      case 'qcm':
        isCorrect = this.selectedAnswer === q.correctAnswer;
        break;
      case 'text':
        isCorrect = (this.textAnswer || '').trim().toLowerCase() === (q.correctAnswer || '').trim().toLowerCase();
        break;
      case 'fill':
        if (q.blanks && Array.isArray(q.blanks)) {
          isCorrect = q.blanks.every((blank: string, i: number) =>
            (this.fillAnswers[i] || '').trim().toLowerCase() === (blank || '').trim().toLowerCase()
          );
        }
        break;
      default:
        isCorrect = this.selectedAnswer === q.correctAnswer;
    }

    if (isCorrect) {
      this.score++;
      this.answerFeedback = 'correct';
    } else {
      this.answerFeedback = 'incorrect';
    }

    this.isAnswerChecked = true;
  }

  // Passer à la question suivante (requis par quiz.html)
  nextQuestion(): void {
    if (this.questions && this.currentQuestionIndex < this.questions.length - 1) {
      this.currentQuestionIndex++;
      this.initCurrentQuestion();
    } else {
      this.quizFinished = true;
      this.saveScore();
    }
  }

  // Obtenir la bonne réponse formatée pour l'affichage feedback (requis par quiz.html)
  getCorrectAnswerDisplay(): string {
    const q = this.currentQuestion;
    if (!q) return '';

    switch (q.type) {
      case 'qcm':
        return q.correctAnswer || '';
      case 'text':
        return q.correctAnswer || '';
      case 'fill':
        return q.blanks && Array.isArray(q.blanks) ? q.blanks.join(', ') : '';
      default:
        return q.correctAnswer || '';
    }
  }

  // Pour les questions "fill": découper le code en segments autour de ___ (requis par quiz.html)
  getCodeSegments(): string[] {
    const q = this.currentQuestion;
    if (!q || q.type !== 'fill' || !q.code) return [];
    return q.code.split('___');
  }

  // Obtenir la valeur attendue pour un blanc spécifique (requis par quiz.html)
  getBlankValue(index: number): string {
    const q = this.currentQuestion;
    return q && q.blanks && q.blanks[index] ? q.blanks[index] : '';
  }

  // Recommencer le quiz (requis par quiz.html)
  restartQuiz(): void {
    this.currentQuestionIndex = 0;
    this.score = 0;
    this.quizFinished = false;
    this.initCurrentQuestion();
  }

  saveScore(): void {
    console.log(`Quiz terminé ! Score final de l'étudiant : ${this.score}/${this.questions.length}`);
  }
}