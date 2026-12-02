# CampusConnect — Mobile & Web Campus Platform

CampusConnect is an installable **Progressive Web App (PWA)** built with React, TypeScript, Tailwind CSS, Express, Firebase, Leaflet, and Gemini AI. It works on desktop browsers **and** installs directly onto Android & iPhone home screens with a native-style mobile bottom navigation bar and offline support.

---

## 1. How to Post This Project to Your GitHub (Easiest Ways)

### Option A: Using GitHub Desktop (No Terminal Needed — Recommended)
1. Download and install **GitHub Desktop** ([desktop.github.com](https://desktop.github.com)) and sign in with your GitHub account.
2. Download your project folder from Google AI Studio (click **Download / Export project** in the top menu and unzip the folder on your computer).
3. Open **GitHub Desktop** → click **File → Add local repository** → choose the unzipped folder.
   - If it asks to initialize a repository, click **Create a repository**.
4. In the bottom-left summary box, type `Initial commit` and click **Commit to main**.
5. Click **Publish repository** at the top → choose **Private** or **Public** → click **Publish repository**.

> Note: `.gitignore` automatically protects `.env` secret files and `node_modules/` so your API keys are never uploaded.

### Option B: Using Terminal / VS Code
Open a terminal inside the unzipped project folder and run:

```bash
git init
git add .
git commit -m "Initial commit - CampusConnect phone & web app"
git branch -M main
git remote add origin https://github.com/<YOUR-USERNAME>/<YOUR-REPO-NAME>.git
git push -u origin main
```

---

## 2. How to Use It as a Phone App (Android & iPhone)

Once your project is deployed online (for example, by connecting your GitHub repo to **Render**, **Railway**, **Cloud Run**, or **Vercel**):

1. Open your live app URL on your phone:
   - **Android (Chrome):** Tap the **Install App** button in the top bar (or open Chrome's `⋮` menu → **Install app** / **Add to Home screen**).
   - **iPhone / iPad (Safari):** Tap **Share** (`↑`) → **Add to Home Screen**.
2. CampusConnect opens full-screen from your home screen with its custom app icon, mobile bottom navigation bar, and offline caching.

### Want a `.apk` / Play Store Package Too?
After deploying your live HTTPS URL:
1. Go to [pwabuilder.com](https://www.pwabuilder.com) and paste your live app URL.
2. Click **Package for Stores → Android** to download a ready-to-install Android `.apk` / `.aab` (Trusted Web Activity) without writing Android Studio code.

---

## 3. Running Locally on Your Computer

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your environment variables (`GEMINI_API_KEY`, Firebase keys, optional Gmail SMTP).
3. Start the app:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).
4. Production build:
   ```bash
   npm run build
   npm start
   ```
