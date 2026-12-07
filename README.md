## LEDGER
---
The app which came to my mind by talking to ChatGPT and just wanting something to build which i can use and also can be useful for me in the future.
---
This is a web based application for money tracking.
More is coming to it as my ideas increase but yes for now this is the tech stack and idea behind it.
---
## Technology Stack

### Frontend & Application Layer
- **Build Tool:** Vite
- **Framework:** React
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Charts:** Recharts
- **Icons:** Lucide Icons

### Local Database & Portability
- **Local Storage Engine:** IndexedDB (managed via Dexie.js)
- **Backups & Exports:** JSON full-database backup/restore, CSV, and PDF exports

### Development Tools
- Visual Studio Code
- Node.js (LTS)
- Git & GitHub
- Antigravity (AI-assisted development)

### Why This Stack?
- **React + TypeScript** provides a modular, type-safe component architecture for building responsive financial interfaces.
- **Tailwind CSS** enables a fast, minimalist dark-mode design system without unnecessary CSS bloat.
- **IndexedDB (Dexie.js)** keeps all financial data strictly offline and local inside the browser with instant querying and zero backend server setup.
- **Recharts** renders clean, interactive visualizations for spending breakdowns and monthly comparisons.
---
## Future Ideas

- Recurring transactions and automatic bill reminders.
- Financial calendar view for daily spending visualization.
- Multi-currency support and conversion.
- Receipt attachment support.
- Optional desktop packaging via Tauri.
