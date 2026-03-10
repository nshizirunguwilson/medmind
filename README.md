# MedMind - Medication Adherence Companion

**Smart medication tracking that saves lives.**

125,000+ Americans die annually from medication non-adherence, costing $300B+. MedMind fixes this with intelligent reminders, dose tracking, drug interaction warnings, and caregiver alerts — all in a beautiful, offline-first mobile app.

---

## Features

- **Smart Dose Tracking** — One-tap logging with take, skip, and snooze actions
- **Drug Interaction Warnings** — 30+ real clinical interactions checked when adding medications
- **Adherence Calendar** — Color-coded monthly view showing your medication history at a glance
- **Circular Progress Ring** — Daily adherence percentage on your dashboard
- **Caregiver Alerts** — Add family/caregivers who get notified on missed doses or low refills
- **Refill Management** — Automatic projections of when you'll run out based on usage
- **CSV Data Export** — Share your medication history with your doctor
- **Push Notifications** — Configurable reminders with sound, vibration, and missed-dose alerts
- **Offline-First** — Everything stored locally via SQLite. No account required. No cloud dependency.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React Native + Expo SDK 55 |
| Navigation | Expo Router (file-based) |
| Language | TypeScript (strict mode) |
| Database | expo-sqlite with WAL mode |
| State | React Context + useReducer |
| Notifications | expo-notifications |
| Animations | react-native-reanimated |
| Icons | @expo/vector-icons (Ionicons) |
| Charts | react-native-svg (ProgressRing) |

---

## Project Structure

```
medmind/
├── app/                          # Expo Router screens
│   ├── (onboarding)/             # Welcome, features, profile setup
│   ├── (tabs)/                   # Main tab navigator
│   │   ├── index.tsx             #   Today dashboard
│   │   ├── medications.tsx       #   Medication list
│   │   ├── history.tsx           #   Calendar + logs
│   │   └── profile.tsx           #   Settings & profile
│   ├── medication/               # Add, view, edit medications
│   ├── caregiver/                # Caregiver management
│   ├── refill/                   # Refill projections
│   └── settings/                 # Notifications, export, about
├── src/
│   ├── components/
│   │   ├── ui/                   # Button, Card, Input, Badge, ProgressRing
│   │   ├── dashboard/            # DoseCard
│   │   ├── medication/           # MedicationIcon, MedicationCard
│   │   ├── history/              # CalendarGrid, DoseLogItem
│   │   └── shared/               # EmptyState, ConfirmDialog
│   ├── constants/                # Theme tokens, medication presets
│   ├── context/                  # User, Medication, Dose, Caregiver providers
│   ├── services/
│   │   ├── database/             # SQLite migrations, DatabaseProvider
│   │   └── repositories/         # Medication, Dose, User, Caregiver, Settings
│   ├── types/                    # TypeScript interfaces
│   └── utils/                    # Date, schedule, validation, ID generation
```

---

## Getting Started

```bash
# Install dependencies
npm install --legacy-peer-deps

# Start on iOS simulator
npx expo start --ios --clear

# Start on Android emulator
npx expo start --android --clear
```

Requires: Node 18+, Expo CLI, Xcode (iOS) or Android Studio (Android).

---

## Architecture Highlights

- **Repository pattern** abstracts all SQLite queries behind clean async interfaces
- **Versioned migrations** with `PRAGMA user_version` for safe schema evolution
- **Separate state/actions contexts** to prevent unnecessary re-renders
- **`generateScheduledDoses()`** joins medications + dose logs to compute today's schedule
- **Drug interaction service** uses bidirectional lookup with normalized drug names
- **Refill projection** calculates daily usage rate and estimates empty date

---

## License

MIT
