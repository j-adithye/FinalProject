import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ReceptionistHome } from './features/receptionist/receptionist-home/receptionist-home';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ReceptionistHome],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
