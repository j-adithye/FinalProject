import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Card } from '../../shared/ui/card/card';
import { Auth } from '../auth';

@Component({
  selector: 'app-error-page',
  imports: [Card, RouterLink],
  templateUrl: './error-page.html',
  styleUrl: './error-page.scss',
})
export class ErrorPage {
  data = inject(ActivatedRoute).snapshot.data;
  home = inject(Auth).homeUrl() ?? '/login';
}
