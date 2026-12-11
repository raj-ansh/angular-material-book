// src/ch18/auth.ts — attach a token to API requests, and only to them
import { HttpInterceptorFn } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';

/** Holds the signed-in user's access token, in memory only. */
@Service()
export class AuthSession {
  readonly token = signal<string | null>(null);
}

/** Origins allowed to receive the token. Never send it to third parties. */
const TOKEN_ORIGINS = new Set([globalThis.location?.origin, 'https://api.example.com']);

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthSession).token();
  const origin = new URL(req.url, globalThis.location?.href).origin;
  if (!token || !TOKEN_ORIGINS.has(origin)) {
    return next(req);
  }
  // Requests are immutable: clone with the extra header.
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};
