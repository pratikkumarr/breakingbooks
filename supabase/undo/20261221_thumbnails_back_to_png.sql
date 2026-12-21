-- Undo for the 2026-12-21 thumbnail WebP conversion: points courses back at their original PNGs.
-- The PNG files were not deleted. Run in the Supabase SQL editor only if you need to revert.
update public.courses set thumbnail_url = 'https://jhpncvubqwgnzgzqyxlr.supabase.co/storage/v1/object/public/course-thumbnails/kyif4k56z5a_1786518649605.png' where slug = 'ai-417-class-9-2026-27';
update public.courses set thumbnail_url = 'https://jhpncvubqwgnzgzqyxlr.supabase.co/storage/v1/object/public/course-thumbnails/4vr5a9lyi8s_1786518865870.png' where slug = 'it-402-class-9-2026-27';
update public.courses set thumbnail_url = 'https://jhpncvubqwgnzgzqyxlr.supabase.co/storage/v1/object/public/course-thumbnails/lofnueabhkd_1786519029549.png' where slug = 'ai-843-class-12';
update public.courses set thumbnail_url = 'https://jhpncvubqwgnzgzqyxlr.supabase.co/storage/v1/object/public/course-thumbnails/tat999zeo6_1784193055722.png' where slug = 'it-402-10';
update public.courses set thumbnail_url = 'https://jhpncvubqwgnzgzqyxlr.supabase.co/storage/v1/object/public/course-thumbnails/1yok321xvsr_1786518955326.png' where slug = 'ai-843-class-11';
update public.courses set thumbnail_url = 'https://jhpncvubqwgnzgzqyxlr.supabase.co/storage/v1/object/public/course-thumbnails/zaj974uc2f_1786518266219.png' where slug = 'ai-417-class-10-2026-27';
update public.courses set thumbnail_url = 'https://jhpncvubqwgnzgzqyxlr.supabase.co/storage/v1/object/public/course-thumbnails/47gj9bc4lsv_1786518763320.png' where slug = 'it-402-class-10-2026-27';
