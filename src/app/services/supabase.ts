import { Injectable, signal  } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable({
  providedIn: 'root'
})
export class SupabaseService {
  surveys = signal<any[]>([]);

  private supabase: SupabaseClient;

  private supabaseUrl = 'https://hkmynanswupttyxljoae.supabase.co';
  private supabaseKey = 'sb_publishable_UkO8RziGBiQIgEijNoLDcg_J_rxL_5T';

  constructor() {
    this.supabase = createClient(this.supabaseUrl, this.supabaseKey);
  }

  get client() {
    return this.supabase;
  }

  async getSurveys() {
  const { data, error } = await this.supabase
    .from('surveys')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

async getSurveyById(id: string) {
  const { data, error } = await this.supabase
    .from('surveys')
    .select('*, questions(*)')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
}

async updateQuestionOptions(questionId: string, optionsData: any[]) {
  const { error } = await this.supabase
    .from('questions')
    .update({ options_data: optionsData })
    .eq('id', questionId);

  if (error) throw error;
}

async loadSurveys() {
    const { data, error } = await this.supabase
      .from('surveys')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    this.surveys.set(data ?? []);
  }

async createSurvey(formData: any) {
    const { data: survey, error } = await this.supabase
      .from('surveys')
      .insert({
        title: formData.surveyName,
        end_date: formData.endDate || null,
        category: formData.category,
        description: formData.description || null,
        status: 'published',
      })
      .select()
      .single();

    if (error) throw error;
    await this.createQuestions(survey.id, formData.questions);
    await this.loadSurveys(); 
    return survey;
  }

private async createQuestions(surveyId: string, questions: any[]) {
  const rows = questions.map((q) => ({
    survey_id: surveyId,
    question_text: q.questionText,
    allow_multiple: q.allowMultiple,
    options_data: q.answers.map((a: any) => ({ label: a.answerText, votes: 0 })),
  }));

  const { error } = await this.supabase.from('questions').insert(rows);
  if (error) throw error;
}
}