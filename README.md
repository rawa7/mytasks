# MyTasks - Professional Task Management System

A beautiful, modern task management application with time tracking, Eisenhower Matrix, and archive functionality. Built with Next.js and Supabase.

![Version](https://img.shields.io/badge/version-2.0-blue)
![Next.js](https://img.shields.io/badge/Next.js-15-black)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-green)

## ✨ Features

### 📅 Today View
- **Focus on what matters** - Select specific tasks to work on today
- **Visual sticky notes** - Colorful cards for each task
- **Quick add** - Add tasks from your matrix with one click
- **Progress tracking** - See how many tasks you've planned

### 🎯 Matrix View (Eisenhower Matrix)
- **4-Quadrant System** for prioritization:
  - 🔥 **Important + Urgent** - Do these first
  - 📅 **Important + Not Urgent** - Schedule these
  - ⚡ **Not Important + Urgent** - Delegate if possible
  - 📝 **Not Important + Not Urgent** - Minimize these
- **Sticky Note Design** - Visual, colorful task cards
- **Project Filtering** - View tasks by project or all tasks

### 📦 Archive
- **Completed Tasks** - All done tasks go to archive automatically
- **Project Archive** - Archive old projects
- **Restore** - Bring tasks/projects back anytime
- **Permanent Delete** - Clean up when ready

### ⏱️ Time Tracking
- **Stopwatch Timer** - Track time spent on each task
- **Work Sessions** - Multiple sessions per task
- **Total Time** - See cumulative time on completion
- **Active Timer Banner** - Always visible when running

### 📁 Projects
- **Organize Tasks** - Group by project or use inbox
- **Color Coding** - Visual identification
- **Quadrant Assignment** - Projects can have priorities too
- **Archive Projects** - Keep workspace clean

### 🔒 Security
- **Multi-User** - Each user has isolated data
- **Row Level Security** - Database-level protection
- **Real-time Sync** - Changes appear instantly across devices

## 🎨 Design Features

- **Modern Gradients** - Professional color schemes
- **Sticky Note Cards** - Fun, visual task organization
- **Smooth Animations** - Polished interactions
- **Responsive Layout** - Works on all screen sizes
- **Tab Navigation** - Easy switching between views

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Styling**: Tailwind CSS
- **Language**: TypeScript
- **Real-time**: Supabase Realtime

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Database Setup

Run **both** migrations in your Supabase SQL Editor:

**First Migration** (if not done already):
```sql
-- Copy contents of: supabase/migrations/001_initial_schema.sql
```

**Second Migration** (NEW - required for Archive & Today features):
```sql
-- Copy contents of: supabase/migrations/002_add_archive_and_today.sql
```

See `MIGRATION_GUIDE.md` for detailed steps.

### 3. Environment Variables

Already configured in `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=your-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-key
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 📖 User Guide

### Getting Started

1. **Sign up** with email and password
2. **Create a project** (optional) or use inbox
3. **Add tasks** to the Matrix view
4. **Select tasks** for Today view
5. **Start timer** to track work
6. **Mark done** when complete (auto-archives)

### Today View Workflow

1. Switch to **Today** tab
2. Click **+** on tasks you want to focus on
3. Tasks appear as sticky notes in Today view
4. Start timer, work, mark done
5. View in Archive when complete

### Matrix View Workflow

1. Switch to **Matrix** tab
2. Create tasks in appropriate quadrants
3. Use sticky note cards to organize
4. Click 📅 button to add to Today
5. Start timers to track work
6. Complete tasks (auto-archives)

### Archive Management

1. Switch to **Archive** tab
2. View completed tasks and archived projects
3. **Restore** to bring back to active
4. **Delete** to remove permanently

### Project Organization

1. Create projects in left sidebar
2. Assign color for visual identification
3. Filter tasks by project in Matrix view
4. Archive projects when done
5. Restore from Archive if needed

## 🗂️ Database Schema

### Tasks Table
```sql
- id: UUID
- user_id: UUID (references auth.users)
- project_id: UUID (nullable, references projects)
- title: TEXT
- notes: TEXT (nullable)
- quadrant: TEXT (important-urgent, important-not-urgent, etc.)
- status: TEXT (todo, in_progress, done)
- total_tracked_seconds: INTEGER
- is_today: BOOLEAN (for Today view)
- today_order: INTEGER (custom ordering)
- archived_at: TIMESTAMPTZ (nullable)
- completed_at: TIMESTAMPTZ (nullable)
```

### Projects Table
```sql
- id: UUID
- user_id: UUID (references auth.users)
- name: TEXT
- description: TEXT (nullable)
- quadrant: TEXT (nullable)
- color: TEXT
- archived_at: TIMESTAMPTZ (nullable)
```

### Work Sessions Table
```sql
- id: UUID
- user_id: UUID (references auth.users)
- task_id: UUID (references tasks)
- started_at: TIMESTAMPTZ
- ended_at: TIMESTAMPTZ (null while running)
- duration_seconds: INTEGER (auto-calculated)
- note: TEXT (nullable)
```

## 🎯 Keyboard Shortcuts (Coming Soon)

- `T` - Switch to Today view
- `M` - Switch to Matrix view
- `A` - Switch to Archive view
- `N` - New task
- `Space` - Start/Stop timer
- `D` - Mark task done

## 🚀 Deployment

### Deploy to Vercel

1. Push to GitHub
2. Import to Vercel
3. Add environment variables
4. Deploy!

### Production Checklist

- [ ] Run both database migrations in production
- [ ] Configure Supabase Auth redirect URLs
- [ ] Enable email confirmation (optional)
- [ ] Set up custom domain (optional)
- [ ] Test all features in production

## 💡 Tips & Best Practices

### Using the Eisenhower Matrix

1. **Important + Urgent**: Crisis, deadlines, problems
   - Do these immediately
   - Keep this quadrant small

2. **Important + Not Urgent**: Planning, prevention, improvement
   - Schedule time for these
   - Focus here for long-term success

3. **Not Important + Urgent**: Interruptions, some emails
   - Delegate when possible
   - Batch process

4. **Not Important + Not Urgent**: Time wasters, distractions
   - Minimize or eliminate
   - Say no more often

### Productivity Workflow

1. **Morning**: Review Today view, plan your day
2. **During Work**: Use timer for deep focus
3. **End of Day**: Mark tasks done, review archive
4. **Weekly**: Review matrix, archive old projects

### Time Tracking Tips

- Track honestly - it's for you!
- Use one timer at a time
- Stop timer during breaks
- Review total time to improve estimates

## 🐛 Troubleshooting

**Tasks not showing?**
- Run the second migration (002_add_archive_and_today.sql)
- Check if tasks are archived (go to Archive view)
- Verify you're logged in

**Can't create tasks?**
- Make sure both migrations are run
- Check browser console for errors
- Verify Supabase connection

**Timer not working?**
- Refresh the page
- Check work_sessions table in Supabase
- Only one timer can run at a time

## 📝 Changelog

### Version 2.0 (Current)
- ✨ Added Today view with task selection
- 📦 Added Archive for completed items
- 🎨 Professional UI redesign with gradients
- 📝 Sticky note design for tasks
- 🔄 Auto-archive on completion
- 📁 Project archiving
- 🎯 Improved Matrix view
- ⏱️ Enhanced timer display

### Version 1.0
- Initial release
- Basic task management
- Time tracking
- Project organization
- Eisenhower Matrix

## 🤝 Contributing

This is a personal project, but suggestions are welcome!

## 📄 License

MIT License - Use freely for personal or commercial projects

---

**Built with ❤️ using Next.js and Supabase**

Need help? Check `MIGRATION_GUIDE.md` and `SETUP_INSTRUCTIONS.md`
