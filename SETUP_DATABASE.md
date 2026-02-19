# 🗄️ Database Setup Guide - Ramadan Companion

This app now supports **cloud sync across devices** using Supabase! Your data will automatically sync between all your devices.

## 📋 Quick Start (2 modes available)

### Mode 1: LocalStorage (Current - Works Offline)

✅ **Already active** - No setup needed

- Data saved in browser only
- Works offline
- No account sync across devices

### Mode 2: Supabase (Cloud Sync)

⭐ **Recommended** - Access from any device

- Real-time sync across all devices
- Secure authentication
- Data backup
- **FREE** tier available

---

## 🚀 Supabase Setup (Step-by-Step)

### Step 1: Create Supabase Account

1. Go to [https://supabase.com](https://supabase.com)
2. Click **"Start your project"** → Sign up (free)
3. Verify your email

### Step 2: Create New Project

1. Click **"New Project"**
2. Fill in:
   - **Name**: `ramadan-companion`
   - **Database Password**: Choose a strong password (save it!)
   - **Region**: Select nearest to you
3. Click **"Create new project"**
4. Wait 1-2 minutes for setup to complete

### Step 3: Get Your API Credentials

1. In your project dashboard, click ⚙️ **Settings** (left sidebar)
2. Click **API** section
3. Copy these two values:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon public** key (the long string under "Project API keys")

### Step 4: Configure Your App

1. In your project folder, create a file named `.env` (no .txt extension)
2. Copy the content from `.env.example` and update:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
VITE_SUPABASE_ANON_KEY=your_long_anon_key_here
```

3. Replace `YOUR_PROJECT_ID` and `your_long_anon_key_here` with your actual values

### Step 5: Run Database Migration

1. In Supabase dashboard, click **SQL Editor** (left sidebar)
2. Click **"New query"**
3. Open the file `supabase-schema.sql` in your project folder
4. Copy **ALL** the SQL code
5. Paste it into the SQL Editor
6. Click **"Run"** (or press Ctrl/Cmd + Enter)
7. You should see: ✅ **"Success. No rows returned"**

### Step 6: Configure Email for Signup (Important!)

Since we use the format `username@ramadan.app`, you need to disable email confirmation:

1. Go to **Authentication** → **Providers** (left sidebar)
2. Click **Email** provider
3. **Disable** "Confirm email"
4. Click **"Save"**

### Step 7: Restart Your App

```bash
npm run dev
```

🎉 **Done!** Your app now syncs to the cloud!

---

## ✅ Testing Cloud Sync

1. **Create an account** with username and password
2. Add some tracking data
3. **Open app on another device/browser**
4. Login with same username
5. Your data should appear! 🎊

---

## 🔐 Admin Setup

To make a user an admin:

1. Go to Supabase dashboard
2. Click **Table Editor** → **users** table
3. Find your user row
4. Check the `is_admin` box
5. Click **Save**

Now you'll see the 👑 Admin button in your app!

---

## 🆘 Troubleshooting

### "Data not syncing"

- Make sure `.env` file exists and has correct credentials
- Restart the dev server: `npm run dev`
- Check browser console for errors (F12)

### "Can't create account"

- Verify email confirmation is disabled (Step 6)
- Check Supabase dashboard → Authentication → Users
- Username might already be taken

### "Want to switch back to localStorage"

- Delete or rename the `.env` file
- Restart the app
- App will automatically use localStorage mode

### "Data disappeared after hard refresh"

In Supabase mode:

- First load fetches from cloud (may take 1-2 seconds)
- Data is cached locally for instant access
- Check your internet connection

In localStorage mode:

- Data should persist automatically
- Check if browser is in private/incognito mode
- Try different browser to isolate issue

---

## 📊 Database Structure

### Tables Created:

1. **users** - User profiles (username, display name, admin status)
2. **day_data** - Daily tracking data (prayers, Quran, etc.)
3. **user_goals** - Personal goals (Quran pages, etc.)

### Security:

- ✅ Row Level Security (RLS) enabled
- ✅ Users can only see their own data
- ✅ Admins can view all users (for leaderboard)
- ✅ Secure password hashing via Supabase Auth

---

## 💰 Cost

**FREE Tier Includes:**

- 500MB database
- 1GB file storage
- 2GB bandwidth
- 50,000 monthly active users

**This is more than enough for personal/family use!** 🎉

---

## 🔄 Migrating Existing Data

If you already have data in localStorage and want to move to Supabase:

### Option 1: Manual Transfer (Small amount of data)

- Set up Supabase
- Login with new account
- Manually re-enter your tracking data

### Option 2: Export/Import (Lots of data)

1. Before enabling Supabase:
   - Open browser console (F12)
   - Run: `console.log(localStorage)`
   - Copy your `ramadan-tracker-*` data
2. After Supabase setup:
   - Contact developer for migration script
   - Or manually enter through History page

---

## 🎯 Benefits of Cloud Sync

✅ **Access from anywhere** - Phone, tablet, computer  
✅ **Never lose data** - Automatic cloud backup  
✅ **Share with family** - Everyone uses same database  
✅ **Compete in challenges** - Real-time leaderboard  
✅ **Admin dashboard** - Track family progress

---

## 📞 Support

Having issues?

1. Check this guide again
2. Search Supabase docs: https://supabase.com/docs
3. Check browser console for errors (F12)
4. Create GitHub issue with error details

---

## 🔒 Privacy & Security

- Your data is stored in **Supabase cloud** (secure, encrypted)
- Only you can access your data (via RLS policies)
- Passwords are hashed (not stored in plain text)
- Supabase complies with GDPR
- You can export or delete your data anytime

---

**Happy tracking! رمضان مبارك 🌙**
