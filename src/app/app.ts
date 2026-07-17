import { Component, signal } from '@angular/core';
import { HealthService } from './core/services/health.service';

@Component({
  selector: 'app-root',
  imports: [],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  result = signal('');

  constructor(private healthService: HealthService) {}

  probar() {
    this.healthService.check().subscribe(res => this.result.set(res));
  }
}
