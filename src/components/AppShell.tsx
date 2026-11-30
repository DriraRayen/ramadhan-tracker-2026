import { useEffect, type ReactNode } from "react";
import { BookOpen, CalendarDays, LayoutDashboard, LogOut, MoonStar, ShieldCheck } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { getCurrentUser, logout } from "../lib/auth";
import ThemeToggle from "./ThemeToggle";

export function Brand() {
   return (
      <span className="brand">
         <span className="brand-mark"><MoonStar aria-hidden="true" size={23} /></span>
         <span>رفيق رمضان <small>متابع العبادات اليومية</small></span>
      </span>
   );
}

export default function AppShell({ children }: { children: ReactNode }) {
   const user = getCurrentUser();
   const navigate = useNavigate();

   useEffect(() => { window.scrollTo(0, 0); }, []);

   const links = [
      { path: "/", label: "المتابعة اليومية", icon: LayoutDashboard },
      { path: "/history", label: "سجل الإنجاز", icon: CalendarDays },
      ...(user?.isAdmin ? [{ path: "/admin", label: "الإدارة", icon: ShieldCheck }] : []),
   ];

   const handleLogout = async () => {
      await logout();
      navigate("/login", { replace: true });
   };

   return (
      <div className="app-shell">
         <aside className="app-sidebar">
            <Link to="/" className="sidebar-brand"><Brand /></Link>
            <nav className="app-nav" aria-label="التنقل الرئيسي">
               {links.map(({ path, label, icon: Icon }) => (
                  <NavLink key={path} to={path} end>
                     <Icon size={20} aria-hidden="true" />
                     <span>{label}</span>
                  </NavLink>
               ))}
            </nav>
            <div className="sidebar-decoration" aria-hidden="true"><BookOpen size={46} strokeWidth={0.75} /></div>
            <ThemeToggle showLabel />
            <div className="sidebar-account">
               <span className="account-avatar" aria-hidden="true">{user?.displayName?.trim()[0]}</span>
               <div className="account-name">
                  <strong>{user?.displayName}</strong>
                  <small>حسابي</small>
               </div>
               <button className="icon-button" onClick={handleLogout} aria-label="تسجيل الخروج" title="تسجيل الخروج"><LogOut size={19} /></button>
            </div>
         </aside>
         <header className="app-mobile-header">
            <Link to="/"><Brand /></Link>
            <div className="mobile-header-actions">
               <ThemeToggle />
               <button className="icon-button" onClick={handleLogout} aria-label="تسجيل الخروج"><LogOut size={19} /></button>
            </div>
         </header>
         <main className="app-content">{children}</main>
      </div>
   );
}
