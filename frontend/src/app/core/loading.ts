import { Service, computed, signal } from '@angular/core';

@Service()
export class Loading {
  private count = signal(0);
  active = computed(() => this.count() > 0);

  start() {
    this.count.update((n) => n + 1);
  }

  stop() {
    this.count.update((n) => n - 1);
  }
}
