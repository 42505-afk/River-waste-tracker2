-- River Waste Tracker: นำไฟล์นี้ไปวางใน Supabase SQL Editor แล้วกด Run
create table if not exists public.waste_records (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recorded_at date not null default current_date,
  waste_type text not null check (waste_type in ('ขยะทั่วไป', 'ขยะรีไซเคิล', 'ขยะอินทรีย์', 'ขยะอันตราย')),
  amount numeric(10, 2) not null check (amount >= 0),
  location text not null default 'ตลาดริมน้ำ',
  note text,
  created_at timestamptz not null default now()
);

alter table public.waste_records enable row level security;

-- สิทธิ์ระดับตารางสำหรับผู้ใช้ที่ Login แล้ว
grant usage on schema public to authenticated;
grant select, insert, update, delete on table public.waste_records to authenticated;

-- ทำให้ SQL ชุดนี้รันซ้ำได้โดยไม่เจอ policy already exists
drop policy if exists "Users can view their own waste records" on public.waste_records;
drop policy if exists "Users can insert their own waste records" on public.waste_records;
drop policy if exists "Users can update their own waste records" on public.waste_records;
drop policy if exists "Users can delete their own waste records" on public.waste_records;

create policy "Users can view their own waste records" on public.waste_records for select using (auth.uid() = user_id);
create policy "Users can insert their own waste records" on public.waste_records for insert with check (auth.uid() = user_id);
create policy "Users can update their own waste records" on public.waste_records for update using (auth.uid() = user_id);
create policy "Users can delete their own waste records" on public.waste_records for delete using (auth.uid() = user_id);
