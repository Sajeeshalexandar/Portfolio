# Sajeesh Alexandar - Web Developer Portfolio

Personal portfolio website showcasing web development projects, skills, and interactive experiences.

## 🚀 Features

- **Responsive Design**: Modern UI/UX with smooth animations and mobile support.
- **Interactive Projects**: Showcases various web apps and games.
- **Resume Showcase**: View the embedded PDF resume, download it, and browse a concise profile snapshot.
- **WhatsApp Contact Widget**: Provides an accessible contact preview and opens a prefilled WhatsApp conversation.
- **Zee AI Portfolio Companion**: Answers portfolio questions using verified site content, guides visitors through a project brief, and offers direct navigation/contact actions.
- **Automated Email Contact Service**:
  - Direct message forwarding to `sajeeshalexander@gmail.com`.
  - Instant branded thank-you / confirmation email sent to the visitor.
  - Form validation with real-time status feedback (loading spinner, success, and error alerts).

---

## 🛠️ Local Development & Running the Email Service

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Environment Variables**:
   A `.env` file contains your credentials (protected by `.gitignore` so your App Password is never exposed publicly):
   ```env
   PORT=5000
   EMAIL_USER=sajeeshalexander@gmail.com
   EMAIL_PASS=<your-gmail-app-password>
   ```

3. **Start the local server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:5000](http://localhost:5000) in your browser. The contact form will submit to `/api/contact`, send you the message, and send an automated thank-you note to the visitor.

   Zee AI loads a quantized open-weight model inside the visitor's browser only after the user chooses “Start local AI.” Without WebGPU or before initialization, it uses verified local portfolio facts. Chat history remains in page memory and is not sent to an AI provider.

## Zee AI public knowledge ingestion

Set `ZEE_OWNER_PASSWORD` in `.env` or in the deployment environment. The private dashboard is available at `/knowledge-admin`.

The dashboard accepts public HTTP/HTTPS sources, applies same-domain and private-network protections, displays extracted pages and discovered links, supports review and approval, and exports `approvedKnowledge.json`.

For approved knowledge to be used publicly:

1. Export the approved JSON.
2. Replace `src/data/approvedKnowledge.json` with the export.
3. Keep rejected or pending items out of `approvedKnowledge`.
4. Run `npm run build`.

The Python ingestion utility is an owner-controlled alternative:

```bash
cd ingestion
python -m pip install -r requirements.txt
python main.py https://example.com --platform website --max-pages 12 --output ../src/data/approvedKnowledge.json
```

The Python utility creates pending review data and failures; it does not approve or publish knowledge automatically. Social platforms and restricted pages may require an owner-provided export and may not allow automated extraction.

---

## 🌐 Deployment Options

### Option 1: Vercel (Recommended - Free & 1-Click)
1. Push your repository to GitHub (the `.env` file is protected and won't be pushed).
2. Go to [Vercel](https://vercel.com/) and click **"Add New Project"** -> import your GitHub repository.
3. In **Environment Variables**, add:
   - `EMAIL_USER`: `sajeeshalexander@gmail.com`
   - `EMAIL_PASS`: your Gmail app password
4. Click **Deploy**. Vercel will host both your portfolio and the serverless email API (`api/contact.js`) seamlessly!

### Option 2: Render.com / Railway (Deploy Backend with GitHub Pages)
If you keep hosting the static HTML on GitHub Pages:
1. Deploy `server.js` to [Render](https://render.com/) or [Railway](https://railway.app/) as a Web Service.
2. Add the environment variables `EMAIL_USER` and `EMAIL_PASS` in your service settings.
3. Once deployed, copy your service URL (e.g. `https://sajeesh-portfolio-api.onrender.com`).
4. In `index.html`, set `window.PORTFOLIO_API_URL` to your live endpoint:
   ```javascript
   window.PORTFOLIO_API_URL = 'https://sajeesh-portfolio-api.onrender.com/api/contact';
   ```
