// Component decorator factory from Angular core.
import { Component } from '@angular/core';
// The Patients component we generated, so this page can render it.
import { Patients } from '../pages/patients/patients';

@Component({
  // Tag used in HTML: <app-receptionist-home />
  selector: 'app-receptionist-home',
  // Components used inside this component's template.
  imports: [Patients],
  // Path to this component's HTML file.
  templateUrl: './receptionist-home.html',
  // Path to this component's SCSS file.
  styleUrl: './receptionist-home.scss',
})
// Class name, exported so the router can import it.
export class ReceptionistHome {}
