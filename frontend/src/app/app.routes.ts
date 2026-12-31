import { Routes } from '@angular/router';
import { authGuard } from './core/auth-guard';
import { guestGuard } from './core/guest-guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: '',
    loadComponent: () => import('./core/shell/shell').then((m) => m.Shell),
    canActivate: [authGuard],
    children: [
      {
        path: 'admin',
        canActivate: [authGuard],
        data: { role: 'Admin' },
        loadComponent: () =>
          import('./features/admin/admin-home/admin-home').then((m) => m.AdminHome),
      },
      { path: '', redirectTo: '/login', pathMatch: 'full' },
      {
        path: 'admin/staff',
        canActivate: [authGuard],
        data: { role: 'Admin' },
        loadComponent: () =>
          import('./features/admin/staff-list/staff-list').then((m) => m.StaffList),
      },
      {
        path: 'admin/doctors',
        canActivate: [authGuard],
        data: { role: 'Admin' },
        loadComponent: () =>
          import('./features/admin/doctor-list/doctor-list').then((m) => m.DoctorList),
      },
      {
        path: 'admin/appointments',
        canActivate: [authGuard],
        data: { role: 'Admin' },
        loadComponent: () =>
          import('./features/admin/appointment-list/appointment-list').then(
            (m) => m.AppointmentList,
          ),
      },
      {
        path: 'doctor',
        canActivate: [authGuard],
        data: { role: 'Doctor' },
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/doctor/doctor-home/doctor-home').then((m) => m.DoctorHome),
          },
          {
            path: 'patient/:id/:tab',
            loadComponent: () =>
              import('./features/doctor/patient-history/patient-history').then(
                (m) => m.PatientHistory,
              ),
          },
        ],
      },
      {
        path: 'pharmacist',
        canActivate: [authGuard],
        data: { role: 'Pharmacist' },
        children: [
          {
            path: '',
            data: { tab: 'issue' },
            loadComponent: () =>
              import('./features/pharmacist/pharmacist').then((m) => m.Pharmacist),
          },
          {
            path: 'medicines',
            data: { tab: 'medicines' },
            loadComponent: () =>
              import('./features/pharmacist/pharmacist').then((m) => m.Pharmacist),
          },
        ],
      },
      {
        path: 'receptionist',
        canActivate: [authGuard],
        data: { role: 'Receptionist' },
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/receptionist/receptionist-home/receptionist-home').then(
                (m) => m.ReceptionistHome,
              ),
          },
          {
            path: 'appointments',
            loadComponent: () =>
              import('./features/receptionist/pages/appointments/appointments').then(
                (m) => m.Appointments,
              ),
          },
          {
            path: 'doctors',
            loadComponent: () =>
              import('./features/receptionist/pages/doctors/doctors').then((m) => m.Doctors),
          },
          {
            path: 'bills',
            loadComponent: () =>
              import('./features/receptionist/pages/bills/bills').then((m) => m.Bills),
          },
        ],
      },
      {
        path: 'lab',
        canActivate: [authGuard],
        data: { role: 'LabTechnician' },
        children: [
          {
            path: '',
            loadComponent: () => import('./features/lab/lab-home/lab-home').then((m) => m.LabHome),
          },
          {
            path: 'tests',
            loadComponent: () =>
              import('./features/lab/test-catalog/test-catalog').then((m) => m.TestCatalog),
          },
        ],
      },
      {
        path: 'admin/logs',
        canActivate: [authGuard],
        data: { role: 'Admin' },
        loadComponent: () =>
          import('./features/admin/activity-log/activity-log').then((m) => m.ActivityLog),
      },
    ],
  },
  {
    path: 'access-denied',
    loadComponent: () => import('./core/error-page/error-page').then((m) => m.ErrorPage),
    data: {
      code: '403',
      heading: 'Access denied',
      message: "You don't have permission to view this page.",
    },
  },
  {
    path: '**',
    loadComponent: () => import('./core/error-page/error-page').then((m) => m.ErrorPage),
    data: {
      code: '404',
      heading: 'Page not found',
      message: "The page you're looking for doesn't exist.",
    },
  },
];
