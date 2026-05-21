export type ActivityLevel = 'active' | 'stable';
export type AvatarTint = 'av-purple' | 'av-teal' | 'av-amber' | 'av-coral' | 'av-info';
export type TopicType = 'gesetzgebung' | 'reden' | 'urteile' | 'personalien' | 'wahlen' | 'internationales';
export type Trend = 'up' | 'flat' | 'down';
export type Stance = 'pro' | 'contra' | 'neutral' | 'mixed';
export type Jurisdiction = 'bund' | 'land' | 'eu' | 'international';

export interface LegislativeStep {
  current: number;
  total: number;
  currentLabel: string;
}

export interface NextStep { date: string; text: string; }

export interface ActorPosition {
  actorId: string;
  actor: string;
  position: string;
  stance?: Stance;
}

export interface VoteResult {
  yes: number;
  no: number;
  abstain?: number;
  context?: string;
}

export interface Streitpunkt { headline: string; detail: string; }
export interface Auswirkung { group: string; detail: string; }
export interface VerlaufEntry { date: string; event: string; }

export interface Quelle {
  tier: 'Tier 1' | 'Tier 2' | 'Tier 3';
  title: string;
  url?: string;
  date?: string;
  extractedFact?: string;
  extractor?: string;
  confidence?: number;
  page?: string;
  lastVerifiedISO?: string;
  verificationTargetDays?: number;
}

export interface DataGap {
  topic: string;
  description: string;
  attempt?: string;
}

export interface VotingMatrixCell {
  actorA: string;
  actorB: string;
  agreementPct: number;
}

export interface Person {
  initials: string;
  tint: AvatarTint;
  role: string;
}

export interface CalendarPillData { month: string; day: string; }

export interface InternationalMeeting {
  cal: CalendarPillData;
  label: string;
  value: string;
}

export type Confidence = 'high' | 'medium' | 'low';

export interface Perspective {
  label: string;
  viewpoint: string;
  representedBy: string[];
  reasoning?: string;
}

export interface LargerContext {
  programLabel: string;
  description: string;
  buildsOn?: string[];
  replaces?: string[];
  historicalRoot?: string;
}

export interface UpdateEntry {
  date: string;
  change: string;
  triggeredBy?: string;
}

export interface CivicAction {
  type: 'petition' | 'letter' | 'event' | 'verband' | 'kontakt';
  label: string;
  description: string;
  url?: string;
}

export interface FactCheckClaim {
  claim: string;
  by: string;
  status: 'bestätigt' | 'bestritten' | 'teilweise' | 'unbelegt';
  detail: string;
  sources?: string[];
}

export interface Topic {
  id: string;
  type: TopicType;
  juris: string;
  title: string;
  statusSentence: string;
  statusFull: string;
  actorChips: string[];
  activity: ActivityLevel;
  lastUpdate: string;
  legislativeStep?: LegislativeStep;
  personalienStep?: LegislativeStep;
  person?: Person;
  cal?: CalendarPillData;
  timeUntil?: string;
  intlActors?: string[];
  intlMeeting?: InternationalMeeting;
  quote?: string;
  speaker?: string;
  speakerRole?: string;
  nextSteps: NextStep[];
  actorPositions: ActorPosition[];
  streitpunkte: Streitpunkt[];
  auswirkungen: Auswirkung[];
  hintergrund: string;
  verlauf: VerlaufEntry[];
  quellen: Quelle[];
  voteResult?: VoteResult;
  relatedTopics?: string[];
  trend?: Trend;
  jurisdiction?: Jurisdiction;
  sourceCount?: { tier1: number; tier2: number; tier3: number };
  fullText?: string;
  fullTextLabel?: string;
  fullTextSource?: string;
  perspectives?: Perspective[];
  largerContext?: LargerContext;
  updateLog?: UpdateEntry[];
  confidence?: Confidence;
  civicActions?: CivicAction[];
  factCheck?: FactCheckClaim[];
  einfacheSprache?: { statusSentence: string; statusFull: string };
  juniorMode?: { statusSentence: string; statusFull: string };
  dataGaps?: DataGap[];
  urgencyClass?: 'realtime' | 'breaking' | 'active' | 'regular' | 'background';
  lastCheckedISO?: string;
  lastVerifiedManuallyISO?: string;
  sectionFreshness?: Partial<Record<
    'status' | 'nextSteps' | 'positions' | 'voteResult' | 'factCheck' |
    'perspectives' | 'streitpunkte' | 'auswirkungen' | 'hintergrund' | 'verlauf' | 'quellen',
    { lastCheckedISO: string; changedRecently?: boolean }
  >>;
}

export interface Statement { meta: string; quote: string; }
export interface ActorStat { v: string; l: string; }

export interface Actor {
  id: string;
  name: string;
  role: string;
  initials: string;
  tint: AvatarTint;
  description: string;
  stats: ActorStat[];
  activeTopics: string[];
  statements: Statement[];
  activity: number[];
  activityLabels: string[];
}

export type RowLayout = 'feat' | 'feat-quote' | 'feat-intl' | 'two' | 'three' | 'quad';

export interface Row {
  id: string;
  icon: string;
  label: string;
  layout: RowLayout;
  hero?: string;
  stack?: string[];
  items?: string[];
  fristMap?: Record<string, { pct: number; l: string; r: string; muted: boolean }>;
}

export interface ActorRow {
  id: string;
  label: string;
  items: string[];
}

export interface GlossarEntry {
  term: string;
  definition: string;
  category?: 'verfahren' | 'institution' | 'begriff' | 'recht';
  related?: string[];
}

export interface MediaSubmission {
  id: string;
  type: 'podcast' | 'artikel' | 'talkshow' | 'video';
  source: string;
  title: string;
  date: string;
  duration?: string;
  summary: string;
  claims: FactCheckClaim[];
}
