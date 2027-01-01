import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { SupabaseService } from '../../services/supabase';
import { CreateSurveyModalComponent } from '../create-survey-modal/create-survey-modal';

@Component({
  selector: 'app-survey-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, CreateSurveyModalComponent],
  templateUrl: './survey-detail.html',
  styleUrls: ['./survey-detail.scss']
})
export class SurveyDetailComponent implements OnInit {
  String = String;
  survey = signal<any>(null);
  hasResults = signal<boolean>(false);
  isModalOpen = false;

  constructor(
    private route: ActivatedRoute,
    private supabaseService: SupabaseService
  ) {}

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) await this.loadSurvey(id);
  }

  async loadSurvey(id: string) {
    try {
      const data = await this.supabaseService.getSurveyById(id);
      console.log('Geladene Umfrage:', data);
      this.survey.set(data);
      this.checkIfHasResults(data);
    } catch (err) {
      console.error('Fehler beim Laden der Umfrage:', err);
    }
  }

  checkIfHasResults(data: any) {
    const questions = data?.questions || [];
    const totalVotes = questions.reduce((sum: number, q: any) =>
      sum + (q.options_data || []).reduce((s: number, o: any) => s + (o.votes || 0), 0), 0
    );
    this.hasResults.set(totalVotes > 0);
  }

  toggleOption(question: any, option: any): void {
    if (!question.allow_multiple) {
      question.options_data.forEach((opt: any) => (opt.selected = false));
    }
    option.selected = !option.selected;
  }

  getPercentage(question: any, votes: number): number {
    const total = (question.options_data || []).reduce((sum: number, opt: any) => sum + (opt.votes || 0), 0);
    return total === 0 ? 0 : Math.round(((votes || 0) / total) * 100);
  }

  async completeSurvey() {
    const current = this.survey();
    if (!current) return;

    for (const q of current.questions) {
      const updatedOptions = q.options_data.map((opt: any) => ({
        label: opt.label,
        votes: opt.selected ? (opt.votes || 0) + 1 : (opt.votes || 0)
      }));
      await this.supabaseService.updateQuestionOptions(q.id, updatedOptions);
      q.options_data = updatedOptions;
    }
    this.survey.set({ ...current });
    this.hasResults.set(true);
  }
}