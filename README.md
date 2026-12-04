# GHS PHOTOGRAPHY - Luxury Studio Website & Admin Management Atelier

A complete photography and videography studio website for **GHS PHOTOGRAPHY**, directed by **Ganapathi Naik**, with an editorial layout and portfolio.

Built with modern semantic **HTML5, CSS3, Vanilla JavaScript, and a lightweight Node.js/Express backend**.

---

## 🌟 Key Features

1. **Editorial Studio UI / UX:**
   - Deep cinematic dark theme (`#080808`) with champagne gold accents.
   - Glassmorphic sticky header with smooth-scrolling navigation.
   - Fullscreen cinematic hero banner with video showcase & sound controls.
   - Floating quick-action **WhatsApp Concierge** button.

2. **10 Bespoke, 100% Original Categories:**
   - **Signature Archive:** Complete studio showcase.
   - **Cinematic Visuals:** Video reels, movie trailers, and motion films.
   - **Sacred Weddings:** Traditional muhurtham, sacred rituals & royal receptions.
   - **Haldi & Festivities:** Auspicious yellow rituals & celebratory joy.
   - **Pre-Wedding Tales:** Stylized romantic couple sessions & conceptual stories.
   - **Outdoor Frames:** Scenic landscape & natural golden-hour photography.
   - **Raw Candid Moments:** Unposed tears, laughter, and authentic human emotions.
   - **Aerial Drone Visions:** Sweeping 4K/5K bird’s-eye perspective over venues.
   - **Fine-Art Portraits:** Heirloom bridal & couple portraits with dramatic lighting.
   - **Life Celebrations:** Monumental birthdays, anniversaries, and family galas.

3. **Interactive Visual Modals:**
   - **Full-Screen Photo Lightbox:** Keyboard navigation (Arrow keys, ESC), smooth zoom, and captions.
   - **Cinema Theater Video Player Modal:** Embedded HTML5 video player with fullscreen playback.

4. **Interactive Booking & Custom Quote Flow (Option A):**
   - Tailored for destination studios: Name, Phone, WhatsApp, Email, Service dropdown, Event Date, Destination City, and Message.
   - Instant confirmation with a one-click **"Fast-Track on WhatsApp"** button.

5. **Secure Studio Admin Dashboard (`/admin`):**
   - Requires the configured `ADMIN_EMAIL` and `ADMIN_PASSWORD` credentials.
   - Admin actions require a signed, expiring authorization token; login attempts are rate-limited.
   - Admin pages are marked `noindex` and disallowed in `robots.txt`.
   - **Inquiries Manager:** Live tracking of all client booking submissions with status tags (*New*, *Contacted*, *Booked*) and direct one-click WhatsApp/Phone client calling.
   - **Portfolio Media Manager:** Upload photos/videos directly from computer (up to 100MB), or paste external URLs (Drive/YouTube/Vimeo), tag categories, and delete old items.
   - **Studio Contact Manager:** Live updates for phone numbers, email, WhatsApp, Instagram, and brand philosophy without touching code.

---

## 🚀 Quick Start Guide (Run Locally)

### 1. Requirements
- Node.js (v20 or higher installed)

### 2. Run the Development Server
Open your terminal in the project directory:
```bash
cd path\to\ghs-photography
$env:ADMIN_PASSWORD = "choose-a-strong-local-password"
$env:ADMIN_EMAIL = "ghsstudio1@gmail.com"
$env:SMTP_USER = "ghsstudio1@gmail.com"
$env:SMTP_PASS = "your-16-character-gmail-app-password"
$env:APP_BASE_URL = "http://localhost:3000"
npm start
```

On macOS/Linux, export the same variables before starting the server.

To enable password reset emails, turn on 2-Step Verification for the Gmail
sender account and create a Google App Password. Set it as `SMTP_PASS`; do not
use your normal Gmail password or commit the App Password. Enter the 16-character
App Password without spaces. `SMTP_USER` is the
sender account and defaults to `ADMIN_EMAIL`. Reset links are sent to `ADMIN_EMAIL`.
In production, set `APP_BASE_URL` to the HTTPS origin of the deployed site.

### 3. Open in Browser
- **Live Website:** [http://localhost:3000](http://localhost:3000)
- **Admin Control Center:** [http://localhost:3000/admin](http://localhost:3000/admin)
  - **Admin email:** the value set in `ADMIN_EMAIL` (defaults to `ghsstudio1@gmail.com`)
  - **Admin password:** the value set in `ADMIN_PASSWORD` until changed through the reset link

---

## 📹 Integrating Your 3 Authentic Google Drive Videos

You have two simple ways to link your 3 Google Drive videos:

### Method A: Direct Upload via Admin Panel (Easiest)
1. Go to [http://localhost:3000/admin](http://localhost:3000/admin) and log in.
2. Click **Portfolio Media Manager**.
3. Under **Upload File from Computer**, choose your video file (`.mp4` or `.mov`).
4. Select **Cinematic Visuals** or **Aerial Drone Visions** as the category.
5. Set media type to **Cinema Video Reel**.
6. Click **Add Media to Portfolio**. It will immediately appear on the live website!

### Method B: Google Drive Video Embed
1. In Google Drive, right-click the video -> **Share** -> Change to **"Anyone with the link can view"**.
2. Copy the file ID from the link (`https://drive.google.com/file/d/FILE_ID/view`).
3. In `/admin`, paste `https://drive.google.com/file/d/FILE_ID/preview` into the **Media URL** field.

---

## 🌐 Deploying Live to the Internet

### 1. Push the project to a new GitHub repository

1. On GitHub, create a new **empty** repository named `ghs`. Do not initialize it with a README, license, or `.gitignore`.
2. Open PowerShell in this project folder and push the files:

   ```powershell
   git init
   git add .
   git status
   git commit -m "Prepare GHS Photography for deployment"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/ghs.git
   git push -u origin main
   ```

   Check `git status` before committing. Do not commit `.env`, customer inquiries, or uploaded files.

### 2. Deploy on Render

1. Sign in to Render and choose **New → Web Service**.
2. Connect GitHub and select the `ghs` repository.
3. Use the Node runtime, build command `npm install`, and start command `npm start`. Choose the Free instance for a no-cost demo.
4. In the service's **Environment** settings, add `ADMIN_PASSWORD` with a strong, unique password, `ADMIN_EMAIL=ghsstudio1@gmail.com`, `SMTP_USER=ghsstudio1@gmail.com`, `SMTP_PASS` with the Gmail App Password, and `APP_BASE_URL` with the deployed HTTPS origin. Never put secrets in GitHub or source code.
5. Deploy, then use the Render URL to open the website and `/admin` to verify the dashboard.

### 3. Keep inquiries and uploaded photos

The Free Render filesystem is temporary, so inquiries and uploads can disappear after a restart or deploy. For persistence, use a Render plan that supports a persistent disk, mount it at `/var/data`, and set `STORAGE_DIR` to `/var/data`. This keeps JSON data, the hashed reset password credential, and uploaded media on that disk. Without persistent storage, a password changed through reset can be lost when the service restarts or redeploys. Back up the disk. If staying on the Free plan, use a managed database and external object storage instead; do not rely on local files for customer data.

### 4. Submit the public site to Google

1. Replace `YOUR-DOMAIN.com` in the canonical and Open Graph URLs in `public/index.html`, the sitemap URL in `public/sitemap.xml`, and the sitemap reference in `public/robots.txt` with the exact deployed hostname. Commit and redeploy.
2. In [Google Search Console](https://search.google.com/search-console), add a **URL-prefix** property for the complete HTTPS site URL.
3. Complete ownership verification using one of Google's offered methods. For HTML-file verification, put the downloaded file in `public/` and redeploy; for meta-tag verification, add Google's tag inside `public/index.html` and redeploy.
4. In Search Console, open **Sitemaps**, submit `sitemap.xml`, then use **URL Inspection** on the homepage and request indexing.

Google decides when and whether to index a submitted page; submission is not an indexing guarantee.

---

© 2026 GHS PHOTOGRAPHY. Creative Direction by Ganapathi Naik. All Rights Reserved.
