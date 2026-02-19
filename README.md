# Welcome to Ramadan Companion 🌙

A comprehensive Ramadan tracking application with cloud sync, authentication, and progress monitoring.

## ✨ Features

- 📊 **Daily Progress Tracking** - Prayers, Quran reading, Adhkar, good deeds
- 🏆 **Leaderboard & Challenges** - Compete with family/friends
- 📖 **Personal Quran Goals** - Set and track your Quran reading goals
- 🌙 **Laylat al-Qadr Detection** - Special visual indicators for last 10 days
- ☁️ **Cloud Sync** - Access your data from any device (optional)
- 📱 **Offline First** - Works without internet, syncs when online
- ⌨️ **Keyboard Shortcuts** - Navigate quickly with hotkeys
- 🎯 **Admin Dashboard** - Track family/group progress

## 🚀 Quick Start

### Option 1: Local Only (No Setup Required)

```sh
# Install dependencies
npm i

# Start development server
npm run dev
```

Your data will be saved in browser localStorage (device-specific).

### Option 2: Cloud Sync (Recommended)

For multi-device access and data backup:

1. Follow the [**Database Setup Guide**](./SETUP_DATABASE.md)
2. Create your `.env` file with Supabase credentials
3. Run the app:

```sh
npm run dev
```

## 🗄️ Database Setup

**See [SETUP_DATABASE.md](./SETUP_DATABASE.md) for complete instructions.**

The app supports two modes:

- **LocalStorage Mode** (default) - No setup required
- **Supabase Mode** - Cloud sync across devices (free tier available)

## How can I edit this code?

**Use your preferred IDE**

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS
- Supabase (optional, for cloud sync)
