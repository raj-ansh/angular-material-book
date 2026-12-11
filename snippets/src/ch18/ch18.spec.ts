// src/ch18/ch18.spec.ts
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthSession, authInterceptor } from './auth';
import { TeamsWithObservable, TeamsWithResource } from './loading';
import { CommentView } from './safe-html';

function http(interceptors = [authInterceptor]) {
  TestBed.configureTestingModule({
    providers: [provideHttpClient(withInterceptors(interceptors)), provideHttpClientTesting()],
  });
  return TestBed.inject(HttpTestingController);
}

describe('chapter 18: interceptors, loading data, sanitization', () => {
  it('adds the bearer token to same-origin requests only', () => {
    const backend = http();
    TestBed.inject(AuthSession).token.set('abc123');
    const client = TestBed.inject(HttpClient);
    client.get('/api/teams').subscribe();
    client.get('https://cdn.example.net/fonts.json').subscribe();

    expect(backend.expectOne('/api/teams').request.headers.get('Authorization')).toBe('Bearer abc123');
    expect(backend.expectOne('https://cdn.example.net/fonts.json').request.headers.has('Authorization'))
      .toBe(false);
  });

  it('loads with toSignal(http.get(...)): nothing tells the template it is loading', async () => {
    const backend = http([]);
    const f = TestBed.createComponent(TeamsWithObservable);
    f.detectChanges();
    expect(f.nativeElement.textContent.trim()).toBe(''); // an empty list, not "Loading…"
    backend.expectOne('/api/teams').flush([{ id: 1, name: 'Platform' }]);
    await f.whenStable();
    expect(f.nativeElement.textContent).toContain('Platform');
  });

  it('loads with httpResource, shows errors and refetches when params change', async () => {
    const backend = http([]);
    const f = TestBed.createComponent(TeamsWithResource);
    f.detectChanges();
    TestBed.tick();
    const first = backend.expectOne((r) => r.url === '/api/teams');
    expect(first.request.params.get('office')).toBe('lisbon');
    expect(f.nativeElement.textContent).toContain('Loading…');
    first.flush(null, { status: 500, statusText: 'Server Error' });
    await f.whenStable();
    expect(f.nativeElement.querySelector('[role="alert"]')).not.toBeNull();

    f.componentInstance.office.set('porto');
    TestBed.tick();
    const second = backend.expectOne((r) => r.params.get('office') === 'porto');
    second.flush([{ id: 2, name: 'Design' }]);
    await f.whenStable();
    expect(f.nativeElement.textContent).toContain('Design');
  });

  it('escapes interpolation and strips scripts from [innerHTML]', async () => {
    const f = TestBed.createComponent(CommentView);
    f.componentRef.setInput('body', '<b>Hi</b><img src="x" onerror="alert(1)">');
    await f.whenStable();
    const el = f.nativeElement as HTMLElement;
    expect(el.querySelector('.as-text')!.textContent).toBe('<b>Hi</b><img src="x" onerror="alert(1)">');
    const html = el.querySelector('.as-html')!;
    expect(html.querySelector('b')?.textContent).toBe('Hi'); // safe markup kept
    expect(html.innerHTML).not.toContain('onerror'); // the dangerous attribute is removed
  });
});
