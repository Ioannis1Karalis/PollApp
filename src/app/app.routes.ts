import { Routes } from '@angular/router';
import { MainPage } from './main-page/main-page';
import { SurveyDetailComponent } from './components/survey-detail/survey-detail';

export const routes: Routes = [
  { path: '', component: MainPage },
  { path: 'survey/:id', component: SurveyDetailComponent },
];