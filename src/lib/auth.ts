// Authentication system with Supabase + localStorage fallback

import { supabase, USE_SUPABASE } from "./supabase";

export interface User {
   id?: string;
   username: string;
   password?: string; // Only used in localStorage mode
   isAdmin: boolean;
   displayName: string;
}

const USERS_KEY = "ramadan-users";
const CURRENT_USER_KEY = "ramadan-current-user";
const DEFAULT_USERS: User[] = [];

// ===== SUPABASE MODE =====

async function loginWithSupabase(
   username: string,
   password: string,
): Promise<User | null> {
   if (!supabase) return null;

   try {
      // Sign in with email (username@ramadan.app)
      const email = `${username}@ramadan.app`;
      const { data, error } = await supabase.auth.signInWithPassword({
         email,
         password,
      });

      if (error || !data.user) return null;

      // Fetch user profile
      const { data: profile, error: profileError } = await supabase
         .from("users")
         .select("*")
         .eq("id", data.user.id)
         .single();

      if (profileError || !profile) return null;

      const user: User = {
         id: profile.id,
         username: profile.username,
         displayName: profile.display_name,
         isAdmin: profile.is_admin,
      };

      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      return user;
   } catch {
      return null;
   }
}

async function registerWithSupabase(
   username: string,
   password: string,
   displayName: string,
): Promise<boolean> {
   if (!supabase) return false;

   try {
      const email = `${username}@ramadan.app`;

      // Check if username exists
      const { data: existing } = await supabase
         .from("users")
         .select("username")
         .eq("username", username)
         .single();

      if (existing) return false;

      const { data, error } = await supabase.auth.signUp({
         email,
         password,
         options: {
            data: {
               username,
               display_name: displayName,
               is_admin: false,
            },
         },
      });

      if (error || !data.user) return false;
      return true;
   } catch {
      return false;
   }
}

async function logoutWithSupabase(): Promise<void> {
   if (!supabase) return;
   await supabase.auth.signOut();
   localStorage.removeItem(CURRENT_USER_KEY);
}

async function getCurrentUserFromSupabase(): Promise<User | null> {
   if (!supabase) return null;

   try {
      const {
         data: { user },
      } = await supabase.auth.getUser();
      if (!user) return null;

      const { data: profile } = await supabase
         .from("users")
         .select("*")
         .eq("id", user.id)
         .single();

      if (!profile) return null;

      return {
         id: profile.id,
         username: profile.username,
         displayName: profile.display_name,
         isAdmin: profile.is_admin,
      };
   } catch {
      return null;
   }
}

async function getAllUsersFromSupabase(): Promise<User[]> {
   if (!supabase) return [];

   try {
      const { data, error } = await supabase
         .from("users")
         .select("*")
         .order("created_at", { ascending: true });

      if (error || !data) return [];

      return data.map((profile) => ({
         id: profile.id,
         username: profile.username,
         displayName: profile.display_name,
         isAdmin: profile.is_admin,
      }));
   } catch {
      return [];
   }
}

// ===== LOCALSTORAGE MODE =====

function initializeUsers(): void {
   const existing = localStorage.getItem(USERS_KEY);
   if (!existing) {
      localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
   }

   promoteAdmins();
}

// Function to promote users with specific display name to admin
function promoteAdmins(): void {
   const users = getAllUsersFromLocalStorage();
   let modified = false;

   // Promote all users with the special display name
   users.forEach((user) => {
      if (user.displayName === "صاحب الفخامة و السمو" && !user.isAdmin) {
         user.isAdmin = true;
         modified = true;
      }
   });

   // Remove old admin account if exists
   const oldAdminIndex = users.findIndex((u) => u.username === "admin");
   if (oldAdminIndex !== -1) {
      users.splice(oldAdminIndex, 1);
      modified = true;
   }

   if (modified) {
      saveUsersToLocalStorage(users);

      // Update current user session if they were promoted
      const currentUser = getCurrentUserFromLocalStorage();
      if (currentUser && currentUser.displayName === "صاحب الفخامة و السمو") {
         currentUser.isAdmin = true;
         localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
      }
   }
}

function getAllUsersFromLocalStorage(): User[] {
   try {
      const raw = localStorage.getItem(USERS_KEY);
      return raw ? JSON.parse(raw) : DEFAULT_USERS;
   } catch {
      return DEFAULT_USERS;
   }
}

function saveUsersToLocalStorage(users: User[]): void {
   localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function loginWithLocalStorage(
   username: string,
   password: string,
): User | null {
   const users = getAllUsersFromLocalStorage();
   const user = users.find(
      (u) => u.username === username && u.password === password,
   );

   if (user) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      return user;
   }

   return null;
}

function registerWithLocalStorage(
   username: string,
   password: string,
   displayName: string,
): boolean {
   const users = getAllUsersFromLocalStorage();

   if (users.find((u) => u.username === username)) {
      return false;
   }

   // Auto-promote specific display name to admin
   const isAdmin = displayName === "صاحب الفخامة و السمو";

   const newUser: User = {
      username,
      password,
      isAdmin,
      displayName,
   };

   users.push(newUser);
   saveUsersToLocalStorage(users);

   return true;
}

function getCurrentUserFromLocalStorage(): User | null {
   try {
      const raw = localStorage.getItem(CURRENT_USER_KEY);
      return raw ? JSON.parse(raw) : null;
   } catch {
      return null;
   }
}

function logoutFromLocalStorage(): void {
   localStorage.removeItem(CURRENT_USER_KEY);
}

// ===== PUBLIC API (Auto-switches between Supabase and localStorage) =====

export async function login(
   username: string,
   password: string,
): Promise<User | null> {
   if (USE_SUPABASE) {
      return await loginWithSupabase(username, password);
   }
   return loginWithLocalStorage(username, password);
}

export async function register(
   username: string,
   password: string,
   displayName: string,
): Promise<boolean> {
   if (USE_SUPABASE) {
      return await registerWithSupabase(username, password, displayName);
   }
   return registerWithLocalStorage(username, password, displayName);
}

export function getCurrentUser(): User | null {
   // Synchronous for compatibility, reads from localStorage cache
   return getCurrentUserFromLocalStorage();
}

export async function refreshCurrentUser(): Promise<User | null> {
   if (USE_SUPABASE) {
      const user = await getCurrentUserFromSupabase();
      if (user) {
         localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
      }
      return user;
   }
   return getCurrentUser();
}

export async function getAllUsers(): Promise<User[]> {
   if (USE_SUPABASE) {
      return await getAllUsersFromSupabase();
   }
   return getAllUsersFromLocalStorage();
}

export async function logout(): Promise<void> {
   if (USE_SUPABASE) {
      await logoutWithSupabase();
   } else {
      logoutFromLocalStorage();
   }
}

export function isAuthenticated(): boolean {
   return getCurrentUser() !== null;
}

export function isAdmin(): boolean {
   const user = getCurrentUser();
   return user?.isAdmin || false;
}

// Initialize localStorage mode if needed
if (!USE_SUPABASE) {
   initializeUsers();
}

// Export function to check and promote admins (can be called on app load)
export function checkAndPromoteAdmins(): void {
   if (!USE_SUPABASE) {
      promoteAdmins();
   }
}
