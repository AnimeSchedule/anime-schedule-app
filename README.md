
# 🌸 Anime Schedule - Modern Weekly Anime Release Tracker

[![CI](https://github.com/AnimeSchedule/anime-schedule-app/actions/workflows/ci.yml/badge.svg)](https://github.com/AnimeSchedule/anime-schedule-app/actions/workflows/ci.yml)

A **clean and modern** anime schedule tracker that fetches **detailed weekly airing schedules** and provides **quick torrent access** for each show.

This project uses:

* **Next.js 16**
* **React 19**
* **Tailwind CSS**
* **[Anime Schedule API](https://github.com/itszechs/anime-schedule-api)**
* **[Nyaa API](https://github.com/realzechs/nyaa-api)** 

---

## ✨ Features

* 📅 **Daily Anime Schedule** - See what’s airing today and throughout the week.
* 🖼 **Clean & Modern UI** - Built with Tailwind and follows a minimal aesthetic.
* 🔍 **Anime Details** - View synopsis, genres, episode counts, and airing time.
* 📚 **Airing Archive** - Browse archived shows while their metadata loads progressively.
* 🧲 **Torrent Fetching** - Instantly search torrents for any show via Nyaa API.
* 🌙 **Dark Mode First** - Designed to look nice on OLED screens.
* ⚡ **Fast** - Powered by Next.js server components and caching.

---
## 🖼️ Screenshots

| Schedule View | Details + Torrent View |
|---|---|
| ![Schedule](https://github.com/user-attachments/assets/7def90fd-5dbe-4dd3-bbf0-ce3b0e22f2c6) | ![Details](https://github.com/user-attachments/assets/165ab918-07f1-4c12-918a-17dbd78b88ff) |

---

## 🧩 Tech Stack

| Layer                  | Technology                    |
| ---------------------- | ----------------------------- |
| Frontend Framework     | **Next.js 16**                |
| UI Library             | **React 19**                  |
| Styling                | **Tailwind CSS**              |
| Data Source (Schedule) | Anime Schedule API            |
| Torrent Search         | Nyaa API                      |
| Deployment             | Vercel / Docker / Your choice |

---

## 🚀 Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/AnimeSchedule/anime-schedule-app.git
cd anime-schedule-app
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create `.env.local`:

```bash
ANIMESCHEDULE_API_URL=https://your-anime-schedule-api-deployment-url
NEXT_PUBLIC_NYAA_API_URL=https://your-nyaa-api-deployment-url
```

`ANIMESCHEDULE_API_URL` should point to the deployed Anime Schedule API, and
`NEXT_PUBLIC_NYAA_API_URL` should point to your Nyaa API deployment.

### 4. Start development server

```bash
npm run dev
```

App will run at:

```
http://localhost:3000
```

---
