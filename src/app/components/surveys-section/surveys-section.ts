import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SupabaseService } from '../../services/supabase'; 

@Component({
  selector: 'app-surveys-section',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './surveys-section.html',
  styleUrl: './surveys-section.scss',
})
export class SurveysSection implements OnInit {
  
  constructor(private supabaseService: SupabaseService) {}

  ngOnInit() {
    this.supabaseService.loadSurveys();
  }

  get surveys() {
    return this.supabaseService.surveys();
  }

  get endingSoonSurveys() {
    return this.surveys.slice(0, 3);
  }

getEndsInLabel(endDate: string | null): string {
  if (!endDate) return 'No end date';
  const diffMs = new Date(endDate).getTime() - Date.now();
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (days < 0) return 'Ended';
  if (days === 0) return 'Ends today';
  return days === 1 ? 'Ends in 1 Day' : `Ends in ${days} Days`;
}
}