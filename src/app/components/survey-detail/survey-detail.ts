import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

interface SurveyOption {
  label: string;
  votes: number;
  selected?: boolean;
}

interface SurveyQuestion {
  id: number;
  text: string;
  allowMultiple: boolean;
  options: SurveyOption[];
}

@Component({
  selector: 'app-survey-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './survey-detail.html',
  styleUrls: ['./survey-detail.scss']
})

export class SurveyDetailComponent {
  String = String;

  // Zum Testen einfach auf false stellen, um die "no results yet"-Ansicht zu sehen
  hasResults = true;

  survey = {
    title: "Let's Plan the Next Team Event Together",
    endDate: '01.09.2025',
    category: 'Team activities',
    description: 'We want to create team activities that everyone will enjoy – share your preferences and ideas in our survey to help us plan better experiences together.',
    questions: [
      {
        id: 1,
        text: 'Which date would work best for you?',
        allowMultiple: true,
        options: [
          { label: '19.09.2025, Friday', votes: 27 },
          { label: '10.10.2025, Friday', votes: 44 },
          { label: '11.10.2025, Saturday', votes: 3 },
          { label: '31.10.2025, Friday', votes: 26 }
        ]
      },
      {
        id: 2,
        text: 'Choose the activities you prefer',
        allowMultiple: true,
        options: [
          { label: 'Outdoor adventure like kayaking', votes: 60 },
          { label: 'Office Costume Party', votes: 0 },
          { label: 'Bowling, mini-golf, volleyball', votes: 14 },
          { label: 'Beach party, Music & cocktails', votes: 26 },
          { label: 'Escape room', votes: 0 }
        ]
      }
    ] as SurveyQuestion[]
  };

  toggleOption(question: SurveyQuestion, option: SurveyOption): void {
    if (!question.allowMultiple) {
      question.options.forEach(opt => (opt.selected = false));
    }
    option.selected = !option.selected;
  }

  getPercentage(question: SurveyQuestion, votes: number): number {
    const total = question.options.reduce((sum, opt) => sum + opt.votes, 0);
    return total === 0 ? 0 : Math.round((votes / total) * 100);
  }

  completeSurvey(): void {
    this.survey.questions.forEach(q => {
      q.options.forEach(opt => {
        if (opt.selected) {
          opt.votes += 1;
          opt.selected = false;
        }
      });
    });
    this.hasResults = true;
  }
}