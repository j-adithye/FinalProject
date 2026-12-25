# Clinic Management System: frontend rules

**Team:** read this before writing code.
**Using a chatbot:** paste this whole file first, then `_tokens.scss` and the files you're working on, then your question. Never paste real tokens or passwords.

## Instructions for the AI

- Angular 22. Use standalone components, signals, `inject()`, `@if` and `@for`. No NgModules, `*ngIf` or `*ngFor`.
- Style with SCSS. SCSS only.
- No Angular Material, Bootstrap or other new library.
- Colours, spacing, fonts and radii come only from the variables below. No hex codes, inline styles, `::ng-deep` or `!important`.
- Use the shared components. Don't create another button, input, table or card.
- API calls go in services, never in components. Use URLs starting with `/api/`, with the trailing slash.
- Don't guess API fields. If you don't have a sample response, ask for one.
- If something you need is missing, say so instead of inventing it.

## Who owns what

| Member | Folder in `src/app/features/` |
| ------ | ----------------------------- |
| 1      | `admin`, `doctor`             |
| 2      | `pharmacist`                  |
| 3      | `lab`                         |
| 4      | `receptionist`                |

Work only in your own folder. `core/`, `shared/ui/` and `src/styles/` belong to the lead.

## Look

Plain and simple: light background, white cards, one primary colour. No gradients or animations.

```scss
:root {
  --color-primary: #0f6e8c;
  --color-on-primary: #ffffff;
  --color-danger: #b3261e;
  --color-success: #2e7d32;
  --color-text: #1f2933;
  --color-bg: #f7f9fa;
  --color-surface: #ffffff;
  --color-border: #d9e0e4;
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 16px;
  --space-4: 24px;
  --radius: 6px;
  --font-family: system-ui, sans-serif;
  --font-size: 14px;
  --font-size-title: 20px;
}
```

## Shared components

| Selector     | Use for                                   |
| ------------ | ----------------------------------------- |
| `app-page`   | page title and layout                     |
| `app-button` | every button (primary, secondary, danger) |
| `app-input`  | every form field                          |
| `app-table`  | every list                                |
| `app-card`   | grouped content                           |
| `app-modal`  | popups and confirmations                  |

Import from `shared/ui/<name>/<name>`. Class names: `Page`, `Button`, `Input`, `Table`, `Card`, `Modal`.

```html
<app-page heading="Patients">
  <app-button actions (click)="openForm()">Add patient</app-button>
  <app-card heading="All patients">
    <app-table
      [columns]="columns"
      [rows]="patients()"
      [loading]="loading()"
      [error]="error()"
    >
      <ng-template let-row
        ><app-button variant="secondary" (click)="edit(row)"
          >Edit</app-button
        ></ng-template
      >
    </app-table>
  </app-card>
  <app-modal
    heading="New patient"
    [open]="showForm()"
    (closed)="showForm.set(false)"
  >
    <app-input label="Name" [(value)]="name" [error]="nameError()" />
    <app-button (click)="save()">Save</app-button>
  </app-modal>
</app-page>
```

`columns` is a `Column<Patient>[]`, like `[{ key: 'name', label: 'Name' }]`. Button variants: `primary`, `secondary`, `danger`.

### Component limits

- `app-input` works with `[(value)]` only, not `formControlName`. The value is always a string, even with `type="number"`, so convert it before sending it to the API.
- `app-table` handles loading, empty and error states itself. It can't read nested keys like `patient.name`, so flatten the data in the service.
- There is no shared select or textarea yet. Ask the lead to add one (following `app-input`). Don't build your own in a feature folder.

Every screen handles loading, empty and error states.

## Login

`POST /api/login/` returns:

```json
{
  "roleid": 1,
  "role": "Admin",
  "username": "admin2",
  "access": "<jwt>",
  "refresh": "<jwt>"
}
```

The interceptor sends `Authorization: Bearer <access>`, so services don't. The access token lasts 6 hours. There is no refresh route yet, so a 401 logs the user out.

## API routes

| Module       | Base                 | Routes                                                                                                                                                                          |
| ------------ | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Admin        | `/api/admin/`        | `staffs/`, `doctors/`, `appointments/`                                                                                                                                          |
| Doctor       | `/api/doctor/`       | `{doctorId}/appointments/`, `{doctorId}/appointments/{appointmentId}/prescription/`, `patient/{patientId}/medicines/`, `patient/{patientId}/tests/`, `patient/{patientId}/log/` |
| Lab          | `/api/lab/`          | `requests/`, `results/`                                                                                                                                                         |
| Receptionist | `/api/receptionist/` | `patients/`, `doctors/`, `appointments/`, `bills/`                                                                                                                              |
| Pharmacist   | `/api/pharmacist/`   | `medicines/`, `prescription-medicines/`                                                                                                                                         |

## Before you push

- The app builds with no errors.
- Work on a branch and open a pull request.
