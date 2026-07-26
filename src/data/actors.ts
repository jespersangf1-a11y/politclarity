import { Actor } from './types';

// Akteure werden ausschließlich aus dem Live-Backend gezogen, siehe
// /api/v1/actors. Die statische Map bleibt für Fallback leer.
export const actors: Record<string, Actor> = {};
