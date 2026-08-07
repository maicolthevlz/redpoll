import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { timeout } from 'rxjs';

type ApiStatus = 'checking' | 'available' | 'unavailable';

interface HealthResponse { status: string; service: string; }

@Injectable({ providedIn: 'root' })
export class ApiHealthService {
  private readonly http = inject(HttpClient);
  readonly status = signal<ApiStatus>('checking');

  constructor() { this.check(); }

  check(): void {
    this.status.set('checking');
    this.http.get<HealthResponse>('http://localhost:5051/api/health')
      .pipe(timeout({ first: 2000 }))
      .subscribe({
        next: (response) => this.status.set(response.status === 'ok' ? 'available' : 'unavailable'),
        error: () => this.status.set('unavailable'),
      });
  }
}
