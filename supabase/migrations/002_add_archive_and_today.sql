-- Add archived_at column to tasks
ALTER TABLE tasks ADD COLUMN archived_at TIMESTAMPTZ;

-- Add archived_at column to projects
ALTER TABLE projects ADD COLUMN archived_at TIMESTAMPTZ;

-- Add is_today flag to tasks
ALTER TABLE tasks ADD COLUMN is_today BOOLEAN DEFAULT FALSE;

-- Add order field for today tasks
ALTER TABLE tasks ADD COLUMN today_order INTEGER;

-- Create index for archived tasks
CREATE INDEX idx_tasks_archived_at ON tasks(archived_at);
CREATE INDEX idx_projects_archived_at ON projects(archived_at);

-- Create index for today tasks
CREATE INDEX idx_tasks_is_today ON tasks(is_today);
CREATE INDEX idx_tasks_today_order ON tasks(today_order);

-- Create a function to auto-archive completed tasks (optional - can be called manually)
CREATE OR REPLACE FUNCTION archive_completed_task()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'done' AND OLD.status != 'done' THEN
    NEW.archived_at = NOW();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Note: Trigger is commented out - user can manually archive or auto-archive
-- Uncomment if you want automatic archiving:
-- CREATE TRIGGER auto_archive_completed_tasks
--   BEFORE UPDATE ON tasks
--   FOR EACH ROW
--   EXECUTE FUNCTION archive_completed_task();

