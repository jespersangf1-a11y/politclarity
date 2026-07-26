import { Topic } from './types';

// Die App zieht alle Topics ausschließlich aus dem Live-Backend.
// Wenn das Backend nicht erreichbar ist, bleibt diese Map leer und die App
// zeigt einen ehrlichen Empty-State, statt fiktive Demo-Inhalte vorzugaukeln.
//
// Wer Demo-Inhalte für Screenshots oder Offline-Demos braucht: dieses
// Repo-Commit zurückrollen, oder eigene Topics als seeded data anlegen.
export const topics: Record<string, Topic> = {};
