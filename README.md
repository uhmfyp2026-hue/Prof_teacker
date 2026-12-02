# Professor Outreach Tracker

A personal tracker for MS outreach emails. Static site (GitHub Pages) + Firebase for login and sync, so the same email login shows the same data on phone and laptop. Data stays until you delete it.

## One-time setup (about 10 minutes, free)

1. Go to https://console.firebase.google.com and create a project (Analytics not needed).
2. **Build > Authentication > Get started > Email/Password > Enable.**
3. **Build > Firestore Database > Create database** (production mode, any region).
4. In Firestore **Rules**, paste this and Publish (only you can read your own data):
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```
5. **Project settings (gear icon) > Your apps > Web (</>)**: register an app, copy the `firebaseConfig` values into `firebase-config.js`.
6. Upload all files in this folder to a new GitHub repo (the files must be at the repo root).
7. Repo **Settings > Pages**: Source = "Deploy from a branch", branch `main`, folder `/ (root)`. Your site will be at `https://USERNAME.github.io/REPO/`.
8. Firebase **Authentication > Settings > Authorized domains > Add domain**: `USERNAME.github.io`.
9. Open the site, click **Create account**, and start adding professors. Sign in with the same email on any device.

Tip: the Firebase config values are not secrets; the security rules above protect your data. Do not delete the account or the Firestore data if you want to keep your records. Use Settings > Export JSON backup now and then.

## Screenshot to draft email
1. Settings > AI screenshot import: pick a provider and paste an API key (Google Gemini has a free key at aistudio.google.com/apikey; Anthropic needs paid credits). "About me" is already filled in from your CV (edit it any time), so drafts pick the most relevant parts of your background for each professor.
2. Click **From screenshot** (or press Ctrl+V with a screenshot copied) and choose the image of the professor's page.
3. The app fills in name, university, email, research areas and paper, and writes a draft email. Check it, then Open in Gmail or Save.
If the professor is already in your list, it opens the existing entry instead so you can see when you emailed them.

## Features
Professor database, duplicate warning, "Did I already email them?" quick check, email history (sent/reply), dashboard with follow-ups due/overdue, reply rate, weekly chart, country and pipeline charts, deadlines, auto follow-up schedule (configurable), snooze, templates with placeholders, open in Gmail / mail app / copy, status board (drag and drop), tags, priority A/B/C, document checklist, filters and sorting, CSV/JSON import and export, calendar (.ics) export of follow-ups, offline cache, dark mode.
