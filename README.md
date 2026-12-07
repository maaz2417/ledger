 ## Ledger

A passion project which ill be starting.

This project is defined as a **A private, local first personal finance management application for myself**.

The idea came from me calculating how much money i have spent over the past few days because i wanna save money and also have a spending limit for the last month of this year aka 2026.

So i was chatting with ChatGPT and i got this idea and i wrote it down in my BrainScrapyard and today is the day where i start working on this.

The main functionality which i pointed out in this repo is in the following lines:
    **Project Name:** Ledger
    **Project Type:** Desktop Application / browser
    **Platform:** browser????
    **Development Approach:** Long term, milestone based development
    **Initial Currency:** PKR (Pakistani Rupee)
    **Storage:** Local SQLite Database
    **Internet Requirement:** None for core functionality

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
