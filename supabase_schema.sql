-- SQL SCHEMA FOR FITBUDDY
-- This schema represents a robust production-ready backend for the fitness and nutrition tracking app.
-- Execute this SQL script in your Supabase SQL Editor.

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Profiles Table (Linked to Supabase Auth Users)
create table public.profiles (
    id uuid references auth.users on delete cascade primary key,
    username text unique,
    display_name text,
    avatar_url text,
    streak_count integer default 12,
    age integer,
    height float,
    weight float,
    goal text,
    diet_preference text,
    workout_experience text,
    workout_days integer,
    gym_home_preference text,
    has_onboarded boolean default false,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.profiles enable row level security;

-- Profiles Policies
create policy "Public profiles are viewable by everyone" on public.profiles
    for select using (true);

create policy "Users can update their own profile" on public.profiles
    for update using (auth.uid() = id);

-- 2. Fitness Goals Table
create table public.goals (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles on delete cascade not null,
    target_calories integer default 2200 not null,
    target_protein integer default 120 not null,
    target_carbs integer default 280 not null,
    target_fat integer default 70 not null,
    target_water float default 3.0 not null,
    updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.goals enable row level security;

create policy "Users can view their own goals" on public.goals
    for select using (auth.uid() = user_id);

create policy "Users can modify their own goals" on public.goals
    for all using (auth.uid() = user_id);

-- 3. Workouts Table
create table public.workouts (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles on delete cascade not null,
    name text not null,
    category text not null, -- e.g., Push, Pull, Legs, Cardio
    duration_minutes integer default 35 not null,
    difficulty text default 'Intermediate' not null,
    scheduled_date date default current_date not null,
    completed boolean default false not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.workouts enable row level security;

create policy "Users can view their own workouts" on public.workouts
    for select using (auth.uid() = user_id);

create policy "Users can manage their own workouts" on public.workouts
    for all using (auth.uid() = user_id);

-- 4. Workout Exercises Table (Sub-entity of Workouts)
create table public.workout_exercises (
    id uuid default uuid_generate_v4() primary key,
    workout_id uuid references public.workouts on delete cascade not null,
    name text not null,
    sets text not null, -- e.g., "4 x 8"
    rest text not null, -- e.g., "90s"
    sort_order integer default 0 not null,
    done boolean default false not null
);

alter table public.workout_exercises enable row level security;

create policy "Users can manage exercises of their own workouts" on public.workout_exercises
    for all using (
        exists (
            select 1 from public.workouts 
            where public.workouts.id = public.workout_exercises.workout_id 
            and public.workouts.user_id = auth.uid()
        )
    );

-- 5. Nutrition Logs Table
create table public.nutrition_logs (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles on delete cascade not null,
    meal_type text not null, -- Breakfast, Lunch, Snack, Dinner
    food_item text not null,
    calories integer default 0 not null,
    protein integer default 0 not null,
    carbs integer default 0 not null,
    fat integer default 0 not null,
    logged_date date default current_date not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.nutrition_logs enable row level security;

create policy "Users can manage their own nutrition logs" on public.nutrition_logs
    for all using (auth.uid() = user_id);

-- 6. Water Logs Table (Hydration tracking)
create table public.water_logs (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles on delete cascade not null,
    amount_liters float default 0.25 not null, -- e.g., 0.25 for 250ml
    logged_date date default current_date not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.water_logs enable row level security;

create policy "Users can manage their own water logs" on public.water_logs
    for all using (auth.uid() = user_id);

-- 7. Progress Logs Table (Weight trends tracking)
create table public.progress_logs (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles on delete cascade not null,
    weight_kg float not null,
    logged_date date default current_date not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.progress_logs enable row level security;

create policy "Users can manage their own progress logs" on public.progress_logs
    for all using (auth.uid() = user_id);

-- 8. AI Coach Chat History Table
create table public.chat_history (
    id uuid default uuid_generate_v4() primary key,
    user_id uuid references public.profiles on delete cascade not null,
    sender text check (sender in ('bot', 'user')) not null,
    message text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.chat_history enable row level security;

create policy "Users can manage their own chat history" on public.chat_history
    for all using (auth.uid() = user_id);

-- 9. Automatic Profile Trigger on Signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
    insert into public.profiles (id, username, display_name, avatar_url, streak_count)
    values (
        new.id,
        new.raw_user_meta_data->>'username',
        coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'username'),
        new.raw_user_meta_data->>'avatar_url',
        12
    );
    
    -- Insert default starting goals
    insert into public.goals (user_id, target_calories, target_protein, target_carbs, target_fat, target_water)
    values (new.id, 2200, 120, 280, 70, 3.0);
    
    return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
    after insert on auth.users
    for each row execute procedure public.handle_new_user();
