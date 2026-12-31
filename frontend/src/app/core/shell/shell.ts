import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Button } from '../../shared/ui/button/button';
import { Auth } from '../auth';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, Button, RouterLink, RouterLinkActive],
  templateUrl: './shell.html',
  styleUrl: './shell.scss',
})
export class Shell {
  auth = inject(Auth);
  private router = inject(Router);

  links: Record<string, { path: string; label: string }[]> = {
    Admin: [
      { path: '/admin/staff', label: 'Staff' },
      { path: '/admin/doctors', label: 'Doctors' },
      { path: '/admin/appointments', label: 'Appointments' },
      { path: '/admin/logs', label: 'Activity log' },
    ],
    Doctor: [{ path: '/doctor', label: "Today's appointments" }],
    Pharmacist: [
      { path: '/pharmacist', label: 'Issue medicine' },
      { path: '/pharmacist/medicines', label: 'Medicines' },
    ],
    Receptionist: [
      { path: '/receptionist', label: 'Patients' },
      { path: '/receptionist/appointments', label: 'Appointments' },
      { path: '/receptionist/doctors', label: 'Doctors' },
      { path: '/receptionist/bills', label: 'Bills' },
    ],
    LabTechnician: [
      { path: '/lab', label: 'Requests' },
      { path: '/lab/tests', label: 'Tests' },
    ],
  };

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}
