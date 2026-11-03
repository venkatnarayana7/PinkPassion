-- Only owner-approved quotes belong here; drafts/consent records remain private.
-- Existing reviews_summary RLS restricts writes to allowlisted admins.
begin;
alter table public.reviews_summary add column if not exists testimonials jsonb not null default '[]'::jsonb;
alter table public.reviews_summary add constraint testimonials_shape check (
  jsonb_typeof(testimonials) = 'array' and jsonb_array_length(testimonials) <= 3
);
commit;
