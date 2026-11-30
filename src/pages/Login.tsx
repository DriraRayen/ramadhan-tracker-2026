import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Brand } from "../components/AppShell";
import ThemeToggle from "../components/ThemeToggle";
import { isAuthenticated, login, register } from "../lib/auth";
import { USE_SUPABASE } from "../lib/supabase";

export default function Login() {
   const [isLogin, setIsLogin] = useState(true);
   const [username, setUsername] = useState("");
   const [password, setPassword] = useState("");
   const [displayName, setDisplayName] = useState("");
   const [showPassword, setShowPassword] = useState(false);
   const [error, setError] = useState("");
   const [notice, setNotice] = useState("");
   const [loading, setLoading] = useState(false);
   const navigate = useNavigate();

   useEffect(() => {
      if (isAuthenticated()) navigate("/", { replace: true });
   }, [navigate]);

   const handleSubmit = async (event: FormEvent) => {
      event.preventDefault();
      setError("");
      setNotice("");
      setLoading(true);

      try {
         if (!isLogin) {
            const created = await register(username, password, displayName);
            if (!created) {
               setError("تعذّر إنشاء الحساب. تأكّد من أن اسم المستخدم متاح.");
               return;
            }
            if (USE_SUPABASE) {
               setPassword("");
               setShowPassword(false);
               setIsLogin(true);
               setNotice("تم إنشاء الحساب. يمكنك تسجيل الدخول الآن.");
               return;
            }
         }

         const user = await login(username, password);
         if (user) navigate("/", { replace: true });
         else setError("اسم المستخدم أو كلمة المرور غير صحيحة.");
      } catch {
         setError(isLogin ? "حدث خطأ أثناء تسجيل الدخول." : "حدث خطأ أثناء إنشاء الحساب.");
      } finally {
         setLoading(false);
      }
   };

   return (
      <main className="login-page">
         <section className="login-form-side">
            <div className="login-form-wrap">
               <div className="login-brand-row"><Brand /><ThemeToggle /></div>
               <header className="login-heading">
                  <h1>{isLogin ? "أهلًا بعودتك" : "أنشئ حسابك"}</h1>
                  <p>{isLogin ? "سجّل دخولك لمتابعة عباداتك وإنجازاتك." : "ابدأ بتسجيل عباداتك اليومية وحدّد هدفك للقرآن."}</p>
               </header>

               <form className="login-form" onSubmit={handleSubmit}>
                  <label className="form-field" htmlFor="username">
                     <span>اسم المستخدم</span>
                     <span className="login-input">
                        <UserRound aria-hidden="true" size={18} />
                        <input id="username" autoComplete="username" dir="auto" value={username}
                           onChange={(event) => setUsername(event.target.value)} placeholder="أدخل اسم المستخدم" required />
                     </span>
                  </label>
                  {!isLogin && (
                     <label className="form-field" htmlFor="display-name">
                        <span>الاسم الظاهر</span>
                        <span className="login-input">
                           <UserRound aria-hidden="true" size={18} />
                           <input id="display-name" autoComplete="nickname" value={displayName}
                              onChange={(event) => setDisplayName(event.target.value)} placeholder="أدخل اسمك" required />
                        </span>
                     </label>
                  )}
                  <div className="form-field">
                     <label htmlFor="password">كلمة المرور</label>
                     <div className="login-input">
                        <LockKeyhole aria-hidden="true" size={18} />
                        <input id="password" type={showPassword ? "text" : "password"} dir="auto"
                           autoComplete={isLogin ? "current-password" : "new-password"} value={password}
                           onChange={(event) => setPassword(event.target.value)} placeholder="أدخل كلمة المرور" required />
                        <button type="button" className="icon-button" onClick={() => setShowPassword(!showPassword)}
                           aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}>
                           {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                     </div>
                  </div>
                  {error && <p className="form-error" role="alert">{error}</p>}
                  {notice && <p className="form-notice" role="status">{notice}</p>}
                  <button type="submit" className="primary-button" disabled={loading}>
                     {loading ? "يرجى الانتظار…" : isLogin ? "تسجيل الدخول" : "إنشاء الحساب"}
                     <ArrowLeft size={18} aria-hidden="true" />
                  </button>
               </form>
               <p className="login-switch">
                  {isLogin ? "ليس لديك حساب؟" : "لديك حساب؟"}{" "}
                  <button type="button" disabled={loading} onClick={() => {
                     setIsLogin(!isLogin);
                     setShowPassword(false);
                     setError("");
                     setNotice("");
                  }}>{isLogin ? "أنشئ حسابًا" : "سجّل الدخول"}</button>
               </p>
            </div>
         </section>
         <section className="login-hero">
            <div className="login-hero-copy">
               <p>رفيق رمضان</p>
               <h2>رمضان مبارك</h2>
               <p>تابع صلواتك، وسجّل تلاوتك، وراجع تقدّمك يومًا بيوم.</p>
            </div>
         </section>
      </main>
   );
}
