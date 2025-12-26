# Quick Setup Instructions

## Step 1: Install Dependencies

Open your terminal in this folder and run:

```bash
npm install
```

## Step 2: Create Database Tables in Supabase

1. Go to your Supabase dashboard: https://mwxivkoyqdzbcjodsrpc.supabase.co
2. Click on the **SQL Editor** in the left sidebar
3. Click **New Query**
4. Copy the entire contents of `supabase/migrations/001_initial_schema.sql`
5. Paste it into the SQL editor
6. Click **Run** (or press Cmd/Ctrl + Enter)

You should see: "Success. No rows returned"

This creates:
- ✅ 3 tables (projects, tasks, work_sessions)
- ✅ Security policies (RLS)
- ✅ Automatic triggers for time calculation

## Step 3: Run the App

```bash
npm run dev
```

## Step 4: Create Your Account

1. Open http://localhost:3000
2. Click "Sign Up"
3. Enter email and password
4. Sign in!

## That's It!

You now have a fully functional task management app with:
- ✅ Projects
- ✅ 4-quadrant task organization
- ✅ Time tracking with stopwatch
- ✅ Multi-user support
- ✅ Real-time updates
- ✅ Secure data isolation

## Quick Test

1. **Create a project**: Click + in the sidebar
2. **Add a task**: Click "+ New Task" → choose a quadrant
3. **Start timer**: Click ▶️ Start on the task
4. **Stop timer**: Click ⏸️ Stop (watch the time get added!)
5. **Mark done**: Click ✓ Done to complete

---

## Troubleshooting

**"Failed to create table" error?**
- Make sure you're using the correct Supabase project
- The URL in `.env.local` should match your dashboard URL

**Can't sign up?**
- Check Supabase → Authentication → Settings
- Email confirmation might be required (check your inbox)
- Or disable email confirmation in Supabase settings for easier testing

**Need help?**
- Check the full README.md for detailed documentation
- View Supabase logs: Dashboard → Logs → API

---

Happy task managing! 🚀

