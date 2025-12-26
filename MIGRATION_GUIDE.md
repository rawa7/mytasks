# Database Migration Guide

## Running the New Migration

You need to run the second migration to add the new features (Archive and Today view).

### Steps:

1. Go to your Supabase dashboard: https://mwxivkoyqdzbcjodsrpc.supabase.co
2. Click **SQL Editor** in the left sidebar
3. Click **New Query**
4. Copy the entire contents of `supabase/migrations/002_add_archive_and_today.sql`
5. Paste into the SQL editor
6. Click **Run** (or press Cmd/Ctrl + Enter)

You should see: **"Success. No rows returned"**

### What This Migration Does:

✅ Adds `archived_at` column to tasks and projects
✅ Adds `is_today` flag to tasks (for Today view)
✅ Adds `today_order` for custom ordering in Today view
✅ Creates indexes for better performance
✅ Creates optional auto-archive function (currently disabled)

### After Migration:

Your app will now have:
- 📅 **Today View** - Select tasks to focus on today
- 🎯 **Matrix View** - Eisenhower matrix with sticky notes
- 📦 **Archive View** - Completed tasks and projects
- ✨ **Professional Design** - Modern gradient UI with better UX

---

**Need help?** The migration is safe - it only adds new columns, doesn't modify existing data.

