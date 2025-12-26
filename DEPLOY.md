# 🚀 Deployment Guide

## Quick Deploy to Vercel (5 minutes)

### Option 1: Deploy via Vercel CLI (Fastest)

1. **Install Vercel CLI**
```bash
npm install -g vercel
```

2. **Deploy**
```bash
cd /Users/golden.bylt/mytasks
vercel
```

Follow the prompts:
- Set up and deploy? **Yes**
- Which scope? Choose your account
- Link to existing project? **No**
- What's your project's name? **mytasks** (or any name)
- In which directory is your code? **./** (press Enter)
- Want to override settings? **No**

3. **Add Environment Variables**

After first deploy, add your environment variables:

```bash
vercel env add NEXT_PUBLIC_SUPABASE_URL
# Paste: https://mwxivkoyqdzbcjodsrpc.supabase.co

vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
# Paste: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im13eGl2a295cWR6YmNqb2RzcnBjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY3Njk0MzMsImV4cCI6MjA4MjM0NTQzM30.YHZzGbQwgWf4YlRl4uI_mKw9qDCdwgacniDOm135ubY
```

4. **Redeploy with environment variables**
```bash
vercel --prod
```

Your app will be live at: **https://mytasks-xxx.vercel.app**

---

### Option 2: Deploy via GitHub + Vercel Dashboard

#### Step 1: Push to GitHub

1. **Create a new repository on GitHub**
   - Go to: https://github.com/new
   - Name: `mytasks`
   - Don't initialize with README (we already have one)
   - Click "Create repository"

2. **Push your code**
```bash
cd /Users/golden.bylt/mytasks
git remote add origin https://github.com/YOUR_USERNAME/mytasks.git
git branch -M main
git push -u origin main
```

#### Step 2: Deploy on Vercel

1. **Go to Vercel**
   - Visit: https://vercel.com/new
   - Sign in with GitHub

2. **Import Repository**
   - Click "Import Project"
   - Select your `mytasks` repository
   - Click "Import"

3. **Configure Project**
   - Framework Preset: **Next.js** (auto-detected)
   - Root Directory: `./`
   - Build Command: `npm run build`
   - Output Directory: `.next`

4. **Add Environment Variables**

Click "Environment Variables" and add:

```
NEXT_PUBLIC_SUPABASE_URL
https://mwxivkoyqdzbcjodsrpc.supabase.co

NEXT_PUBLIC_SUPABASE_ANON_KEY
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im13eGl2a295cWR6YmNqb2RzcnBjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY3Njk0MzMsImV4cCI6MjA4MjM0NTQzM30.YHZzGbQwgWf4YlRl4uI_mKw9qDCdwgacniDOm135ubY
```

5. **Deploy**
   - Click "Deploy"
   - Wait 2-3 minutes
   - Done! 🎉

---

## Post-Deployment Setup

### 1. Update Supabase Auth Redirect URLs

1. Go to Supabase Dashboard: https://mwxivkoyqdzbcjodsrpc.supabase.co
2. Go to: **Authentication** → **URL Configuration**
3. Add your Vercel URL to **Redirect URLs**:
   ```
   https://your-app-name.vercel.app/**
   ```

### 2. Run Database Migrations (If Not Done)

Make sure you've run both migrations in Supabase SQL Editor:
- ✅ `001_initial_schema.sql`
- ✅ `002_add_archive_and_today.sql`

### 3. Test Your Deployment

1. Visit your Vercel URL
2. Sign up with a test account
3. Create a task
4. Test the timer
5. Test Today/Matrix/Archive views

---

## 🎉 You're Live!

Your task management app is now deployed and accessible worldwide!

### Next Steps:

- **Custom Domain**: Add your own domain in Vercel settings
- **Analytics**: Enable Vercel Analytics for insights
- **Monitor**: Check Vercel logs for any issues
- **Share**: Share your app URL with others!

### Useful Commands:

```bash
# Deploy to preview
vercel

# Deploy to production
vercel --prod

# View logs
vercel logs

# List deployments
vercel ls
```

---

Need help? Check the [Vercel Documentation](https://vercel.com/docs)

