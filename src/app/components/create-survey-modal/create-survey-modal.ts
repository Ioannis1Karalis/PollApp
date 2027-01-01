import { Component, EventEmitter, Output, signal } from '@angular/core';
import { Router } from '@angular/router'; 
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { SupabaseService } from '../../services/supabase'; 

@Component({
  selector: 'app-create-survey-modal',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule], 
  templateUrl: './create-survey-modal.html',
  styleUrls: ['./create-survey-modal.scss']
})
export class CreateSurveyModalComponent {
  @Output() close = new EventEmitter<void>(); 
  surveyForm: FormGroup;

  String = String;
  isCategoryOpen = false;
  showPublishedOverlay = signal(false);
  isPublishing = signal(false);
  createdSurveyId: string | number | null = null;

  categories = [
    'Team Activities',
    'Health & Wellness',
    'Gaming & Entertainment',
    'Education & Learning',
    'Lifestyle & Preferences',
    'Technology & Innovation',
  ];

  constructor(

    private fb: FormBuilder, 
    private router: Router,
    private supabaseService: SupabaseService) {

    this.surveyForm = this.fb.group({
      surveyName: ['', Validators.required],
      endDate: [''],
      category: ['', Validators.required],
      description: [''],
      questions: this.fb.array([this.createQuestion()])
    });

  }

  toggleCategory() {
    this.isCategoryOpen = !this.isCategoryOpen;
  }

  selectCategory(cat: string) {
    this.surveyForm.get('category')?.setValue(cat);
    this.surveyForm.get('category')?.markAsTouched();
    this.isCategoryOpen = false;
  }

  createQuestion(): FormGroup {
    return this.fb.group({
      questionText: ['', Validators.required], 
      allowMultiple: [false],
      answers: this.fb.array([this.createAnswer(), this.createAnswer()])
    });
  }

  createAnswer(): FormGroup {
    return this.fb.group({
      answerText: ['', Validators.required]
    });
  }

  get questions() {
    return this.surveyForm.get('questions') as FormArray;
  }

  getAnswers(questionIndex: number) {
    return this.questions.at(questionIndex).get('answers') as FormArray;
  }

  addQuestion() {
    this.questions.push(this.createQuestion());
  }

  addAnswer(questionIndex: number) {
    this.getAnswers(questionIndex).push(this.createAnswer());
  }

  clearField(fieldName: string) {
    this.surveyForm.get(fieldName)?.reset('');
  }

  removeQuestion(index: number) {
    if (this.questions.length > 1) {
      this.questions.removeAt(index);
    } else {
      this.questions.setControl(index, this.createQuestion());
    }
  }

  removeAnswer(questionIndex: number, answerIndex: number) {
    const answers = this.getAnswers(questionIndex);
    if (answers.length > 1) {
      answers.removeAt(answerIndex);
    } else {
      answers.at(answerIndex).reset({ answerText: '' });
    }
  }

  closeModal() {
    this.close.emit();
  }

async publish() {
    if (this.surveyForm.invalid || this.isPublishing()) {
      this.surveyForm.markAllAsTouched();
      return;
    }

    this.isPublishing.set(true);
    try {
      const survey = await this.supabaseService.createSurvey(this.surveyForm.value);
      this.createdSurveyId = survey.id;
      this.showPublishedOverlay.set(true);
    } catch (err) {
      console.error('Fehler beim Speichern:', err);
    } finally {
      this.isPublishing.set(false);
    }
  }

 closePublishedOverlay() {
    this.showPublishedOverlay.set(false);
    this.closeModal();
    if (this.createdSurveyId) {
      this.router.navigate(['/survey', this.createdSurveyId]);
    }
  }

}