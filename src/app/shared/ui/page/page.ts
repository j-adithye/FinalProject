import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page',
  templateUrl: './page.html',
  styleUrl: './page.scss',
})
export class Page {
  heading = input.required<string>();
}
