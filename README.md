# POLITclarity

Eine Mobile-App, die das politische Geschehen strukturiert nach Aktivitätstyp aufbereitet – Gesetzgebung, Reden, Urteile, Personalien, Wahlen, Internationales – über alle Jurisdiktionsebenen hinweg (Bund, Länder, EU). Vollautomatische, KI-gestützte Aufbereitung mit klarer Quellenhierarchie.

Gebaut mit React Native, Expo SDK 52 und Expo Router.

## Voraussetzungen

- Node.js 18 oder höher
- npm oder yarn
- Auf dem Handy zum Testen: die Expo-Go-App ([iOS](https://apps.apple.com/de/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent))

Für native Builds zusätzlich Xcode (iOS) oder Android Studio (Android).

## Installation

Im Projektverzeichnis:

```bash
npm install
```

## Starten

```bash
npx expo start
```

Dann auf dem Handy:

1. Expo Go öffnen.
2. Den im Terminal angezeigten QR-Code scannen (iOS: Kamera-App; Android: direkt aus Expo Go heraus).
3. Die App lädt und startet.

Im Browser geht auch:

```bash
npx expo start --web
```

## Was drin ist

### Kern-Features

- **Onboarding** beim ersten Start (drei Schritte: Konzept, Quellen, Folgen).
- **Übersicht** mit sechs Reihen pro Aktivitätstyp und gemischten Kachelgrößen.
  - Hero-Kachel mit Verfahrens-Stepper (Gesetzgebung).
  - Pull-Quote-Layout mit Sprecher-Avatar (Reden).
  - Frist-Balken auf Urteils-Kacheln.
  - Personenkarten mit 3-Schritt-Verfahrens-Stepper (Personalien).
  - Kalender-Pills auf Wahl-Kacheln.
  - Beteiligten-Streifen plus Treffen-Kalender (Internationales).
- **„Heute besonders aktiv"-Pin** querbeet über Kategorien.
- **Themen/Akteure-Toggle** wechselt die Übersicht.
- **Themen-Detailseite** mit Status-Karte, Was-als-nächstes-Timeline, Beteiligte-Akteure-mit-Positionen, Streitpunkten, Auswirkungen, aufklappbaren Hintergrund/Verlauf/Quellen-Sektionen.
- **Akteurs-Profil** mit Beschreibung, drei Stat-Karten, 7-Tage-Aktivitätsbalken, aktiven Themen, jüngsten Stellungnahmen.
- **Folgen-Tab** mit Pull-to-Refresh und persistenter Subscription-Liste (AsyncStorage).
- **Suche** mit Live-Filter über Themen und Akteure.
- **Profil & Einstellungen**: Theme (System/Hell/Dunkel), Push-Benachrichtigungen, „Wie diese App funktioniert" mit Quellen-Hierarchie, Impressum.
- **Teilen** auf Themenseiten via System-Share-Sheet.
- **Hell/Dunkel-Modus** folgt System oder manueller Auswahl.

### Robustheit

- Error-Boundary auf Root-Ebene mit „Erneut versuchen"-Knopf.
- Fallback-Profile für unbekannte Akteure.
- Pull-to-Refresh auf den scrollbaren Seiten.
- Accessibility-Labels und -Roles auf allen interaktiven Elementen.

### App-Identität

- App-Icon, Adaptive-Icon-Foreground (Android), Splash-Screen (Hell und Dunkel) – alle programmatisch generiert via `scripts/generate_assets.py` (Stepper-Motiv).

## Projektstruktur

```
politclarity/
├── app/                              Expo-Router-Seiten
│   ├── _layout.tsx                  Root-Layout, Routing-Logik
│   ├── (tabs)/                      Untere Tab-Navigation
│   │   ├── _layout.tsx
│   │   ├── index.tsx                Übersicht (Themen + Akteure)
│   │   ├── folgen.tsx               Abonnements
│   │   ├── suche.tsx                Live-Suche
│   │   └── profil.tsx               Einstellungs-Hub
│   ├── topic/[id].tsx               Themen-Detailseite
│   ├── actor/[id].tsx               Akteurs-Profil
│   ├── onboarding.tsx               Erststart-Flow
│   └── settings/                    Einstellungs-Detailseiten
│       ├── theme.tsx
│       ├── notifications.tsx
│       ├── about.tsx
│       └── imprint.tsx
│
├── assets/                          Icon, Splash, Favicon
├── scripts/generate_assets.py       Asset-Generator (Pillow)
│
├── src/
│   ├── components/                  Wiederverwendbare UI
│   │   ├── tiles/                   Kachel-Typen pro Aktivität
│   │   ├── viz/                     Visualisierungen (Stepper, Frist, Cal, …)
│   │   ├── Avatar.tsx
│   │   ├── ErrorBoundary.tsx
│   │   ├── HeuteAktivPin.tsx
│   │   ├── Icon.tsx
│   │   ├── RowLabel.tsx
│   │   └── ScreenHeader.tsx
│   ├── data/                        Mock-Daten und Typen
│   ├── store/                       Follow-Store + Settings-Store (Zustand + AsyncStorage)
│   └── theme/                       Farben, Theme-Hook
│
├── app.json                         Expo-Konfiguration
├── package.json
└── tsconfig.json
```

## Architektur-Notizen

- Kein Backend. Alle Daten als TypeScript-Mock unter `src/data/`. Schemas in `src/data/types.ts` sind so geschnitten, dass eine spätere KI-Pipeline 1:1 abbildet (Tier-1- bis Tier-3-Quellen, Verfahrensstand, Streitpunkte, Auswirkungen).
- State-Management mit Zustand für Follow-Store und Settings-Store. Persistenz per AsyncStorage.
- Navigation über Expo Router mit File-based Routing; Tabs als Untergruppe `(tabs)`, Detail-Seiten als Stack.
- Icons als Inline-SVG via `react-native-svg`. Keine externen Icon-Pakete, damit Bundle klein bleibt.
- Quote-Schrift via System-Serif (Georgia auf iOS und Android verfügbar). Kein Web-Font-Loading nötig.

## Build für Stores

Mit Expo EAS:

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform ios
eas build --platform android
```

Voraussetzung: Apple-Developer-Account bzw. Google-Play-Console-Account.

## Bekannte Einschränkungen

- Daten sind Mock; eine Aktualisierung im Pull-to-Refresh ändert nichts. Sobald ein Backend angeschlossen wird, ersetzen die Fetches die Statics in `src/data/`.
- Push-Benachrichtigungen sind als Einstellung vorhanden, aber noch nicht an Expo Notifications angebunden.
- Quellenlinks sind aktuell nur Titel; ein `url`-Feld in `Quelle` und `Linking.openURL` reicht zur Aktivierung.
