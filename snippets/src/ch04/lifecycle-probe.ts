// src/ch04/lifecycle-probe.ts
import {
  AfterContentChecked, AfterContentInit, AfterViewChecked, AfterViewInit,
  Component, DestroyRef, DoCheck, inject, input, OnChanges, OnDestroy, OnInit,
  SimpleChanges,
} from '@angular/core';

/** Every hook call is appended here so a test can read the order. */
export const hookLog: string[] = [];

@Component({
  selector: 'app-lifecycle-probe',
  template: `<p>{{ label() }}</p>`,
})
export class LifecycleProbe
  implements OnChanges, OnInit, DoCheck, AfterContentInit, AfterContentChecked,
    AfterViewInit, AfterViewChecked, OnDestroy
{
  readonly label = input('probe');

  constructor() {
    hookLog.push('constructor');
    inject(DestroyRef).onDestroy(() => hookLog.push('DestroyRef.onDestroy'));
  }

  ngOnChanges(changes: SimpleChanges): void {
    hookLog.push(`ngOnChanges(${Object.keys(changes).join(',')})`);
  }
  ngOnInit(): void { hookLog.push('ngOnInit'); }
  ngDoCheck(): void { hookLog.push('ngDoCheck'); }
  ngAfterContentInit(): void { hookLog.push('ngAfterContentInit'); }
  ngAfterContentChecked(): void { hookLog.push('ngAfterContentChecked'); }
  ngAfterViewInit(): void { hookLog.push('ngAfterViewInit'); }
  ngAfterViewChecked(): void { hookLog.push('ngAfterViewChecked'); }
  ngOnDestroy(): void { hookLog.push('ngOnDestroy'); }
}
