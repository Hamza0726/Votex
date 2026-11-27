# VOTEX — Privacy-Preserving Electronic Voting Platform (Frontend Prototype)

**Tagline:** *One Person. One Vote. Zero Compromise on Privacy.*

VOTEX is a dual-application frontend architecture designed for privacy-preserving, blockchain-auditable electronic elections. This repository currently implements the **complete frontend interfaces, navigation systems, mock datasets, and interactive demonstrations** for both the **Voter Mobile Application** and the **Administrator & Election Observer Web Console**.

> **Important Scope Notice:** This is the **UI/UX & Frontend Architecture phase**. Backend APIs, database persistence, smart contracts, and real cryptographic primitives are intentionally omitted and represented by clearly labelled **DEMO DATA** placeholders.

---

## Monorepo Structure

```text
VOTEX/
  apps/
    mobile/           # React Native + Expo Router (Android-first Voter App)
      app/            # File-based Expo Router screens & (tabs) navigation
      components/     # Reusable VOTEX mobile design system components
      constants/      # Brand palette, spacing, and fictional mock datasets
      hooks/          # Voter session & eligibility convenience hooks
      services/       # Local demo state context & Expo SecureStore placeholder
      types/          # TypeScript domain models
      assets/         # App icons and splash assets
    web/              # React + Vite + TypeScript + Tailwind CSS (Admin & Observer)
      src/
        components/   # Shared design system UI (badges, stat cards, modals, logos)
        layouts/      # Role-separated navigation shells
        pages/
          admin/      # Administrator dashboard, elections, voters, monitoring, tally, audit
          observer/   # Read-only observer overview, explorer, audit, result verification
        services/     # LocalStorage-backed demo state provider
        mock-data/    # Fictional cohort (1,500 eligible, 1,248 accepted, 83.2%)
        types/        # Shared web console TypeScript interfaces
  backend/            # Placeholder for future backend services
  blockchain/         # Placeholder for future smart contracts & ledger indexers
  cryptography/       # Placeholder for future ZK / threshold cryptography modules
  docs/               # Architecture documentation
```

---

## Design System

- **Primary:** Deep Navy (`#102A43`)
- **Secondary:** Royal Blue (`#2563EB`)
- **Background:** `#F8FAFC` | **Surface:** `#FFFFFF`
- **Status Colors:** Success (`#16A34A`), Warning (`#F59E0B`), Error (`#DC2626`)
- **Text:** Primary (`#172B4D`), Secondary (`#64748B`)
- **Icons:** Lucide (`lucide-react` on web, `lucide-react-native` on mobile)

---

## Installation & Running

### Prerequisites
- **Node.js** v20+ (verified with Node v24.12.0 and npm 11.6.2)
- For Mobile: **Android Studio / Android Emulator** or **Expo Go** on Android

### 1. Start the Web Application (Administrator & Observer Console)

```bash
cd apps/web
npm install
npm run dev
```

Or from the monorepo root:

```bash
npm run dev:web
```

To build for production:

```bash
npm run build:web
```

### 2. Start the Mobile Application (Voter Android-First App)

```bash
cd apps/mobile
npm install
npm run android
```

Or start the Expo dev server and press `a` for Android (or scan the QR code in Expo Go):

```bash
npm run dev:mobile
```

---

## Accessing Roles & Testing Demo Interactions

### Role 1: Voter (Mobile App — `apps/mobile`)
- **Login:** Select an existing isolated device profile (e.g., **Amina Farooq**, PIN `246810`, or **Daniel Osei**, PIN `135790`) or register a new profile, then complete the mock OTP screen.
- **Voter Registration:** Complete the 5-step registration workflow and toggle between `Pending verification`, `Approved`, `Additional verification required`, and `Rejected` on Step 5.
- **Voting Flow:** Open **Meridian Civic Council General Election 2026** (1,500 eligible voters, 1,248 accepted ballots, 83.2% participation, 5 fictional candidates), tap **Cast Your Vote**, select a candidate, confirm, and observe the simulated submission & `DEMO-TX-...` reference. Candidate selections never appear in public activity logs.
- **Digital Credential Wallet (Multi-Profile Isolation):** Open the **Wallet** tab to view Expo SecureStore placeholder status, simulate credential revoke/reissue, or switch between isolated voter profiles using each profile's independent PIN.
- **Live Transparency & Results:** Inspect live turnout and test personal status previews (`Not yet voted`, `Submission pending`, `Vote accepted`, `Verification pending`, `Submission failed`), and view verified results on the completed **Westgate Citizens’ Library & Digital Commons Board** election.

### Role 2: Administrator (Web App — `apps/web`)
- On the `/login` screen, select **Administrator**, submit the pre-filled demo credentials, and confirm the simulated 2FA code (`482910`).
- Test creating a draft election, editing details, adding candidates with file upload, publishing/activating/closing elections with confirmation dialogs, reviewing voters (Approve / More Info / Reject / Issue / Revoke credential), simulating real-time ballot events in **Live Monitoring**, stepping through **Closure & Tallying** with trustee approvals, and exporting CSV/JSON reports in **Audit & Reports**.

### Role 3: Election Observer (Web App — `apps/web`)
- On the `/login` screen, select **Observer (Read-Only)** and complete the mock 2FA prompt.
- In development mode (`npm run dev`), a **Dev-Only Role Switcher** is also available in the sidebar footer to toggle between **Administrator** and **Observer**; this switcher is automatically excluded from production builds (`import.meta.env.DEV`).
- Test searching transaction references and nullifier hashes in **Blockchain Explorer**, inspecting sealed ballot references and duplicate rejection events in **Election Audit**, and verifying tallied results in **Result Verification**. All write/admin/voting actions are strictly unavailable to observers.
