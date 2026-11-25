-- 0010_ai_lines_default_2.sql
-- WEB-069: new ai_lines rows default to 2 simultaneous calls.
-- Additive. Changes the column default only. Does not update existing rows.
-- Run 0008 first. HQ applies this. Do not run it from the app.

alter table ai_lines alter column max_concurrent set default 2;
