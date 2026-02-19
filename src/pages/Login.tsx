import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { login, register, isAuthenticated } from "../lib/auth";
import { USE_SUPABASE } from "../lib/supabase";

const Login = () => {
   const [isLoginMode, setIsLoginMode] = useState(true);
   const [username, setUsername] = useState("");
   const [password, setPassword] = useState("");
   const [displayName, setDisplayName] = useState("");
   const [error, setError] = useState("");
   const [loading, setLoading] = useState(false);
   const navigate = useNavigate();

   useEffect(() => {
      if (isAuthenticated()) {
         navigate("/");
      }
   }, [navigate]);

   const handleLogin = async (e: React.FormEvent) => {
      e.preventDefault();
      setError("");
      setLoading(true);

      try {
         const user = await login(username, password);
         if (user) {
            navigate("/");
         } else {
            setError("اسم المستخدم أو كلمة المرور غير صحيحة");
         }
      } catch (err) {
         setError("حدث خطأ أثناء تسجيل الدخول");
      } finally {
         setLoading(false);
      }
   };

   const handleRegister = async (e: React.FormEvent) => {
      e.preventDefault();
      setError("");
      setLoading(true);

      if (!username || !password || !displayName) {
         setError("الرجاء ملء جميع الحقول");
         setLoading(false);
         return;
      }

      try {
         const success = await register(username, password, displayName);
         if (success) {
            if (USE_SUPABASE) {
               setError("");
               setIsLoginMode(true);
               setPassword("");
               alert("تم إنشاء الحساب بنجاح! الرجاء تسجيل الدخول.");
            } else {
               const user = await login(username, password);
               if (user) {
                  navigate("/");
               }
            }
         } else {
            setError("اسم المستخدم موجود مسبقاً");
         }
      } catch (err) {
         setError("حدث خطأ أثناء إنشاء الحساب");
      } finally {
         setLoading(false);
      }
   };

   return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
         <div className="max-w-md w-full">
            <div className="bg-card rounded-2xl border-2 border-border p-8 shadow-lg">
               <div className="text-center mb-8">
                  <h1 className="text-3xl font-black text-foreground mb-2">
                     🌙 رفيق رمضان
                  </h1>
                  <p className="text-muted-foreground">
                     {isLoginMode ? "تسجيل الدخول" : "إنشاء حساب جديد"}
                  </p>
               </div>

               <form
                  onSubmit={isLoginMode ? handleLogin : handleRegister}
                  className="space-y-4"
               >
                  <div>
                     <label className="block text-sm font-bold text-foreground mb-2">
                        اسم المستخدم
                     </label>
                     <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg border-2 border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                        placeholder="أدخل اسم المستخدم"
                        required
                     />
                  </div>

                  {!isLoginMode && (
                     <div>
                        <label className="block text-sm font-bold text-foreground mb-2">
                           الاسم الظاهر
                        </label>
                        <input
                           type="text"
                           value={displayName}
                           onChange={(e) => setDisplayName(e.target.value)}
                           className="w-full px-4 py-3 rounded-lg border-2 border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                           placeholder="أدخل اسمك"
                           required={!isLoginMode}
                        />
                     </div>
                  )}

                  <div>
                     <label className="block text-sm font-bold text-foreground mb-2">
                        كلمة المرور
                     </label>
                     <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg border-2 border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
                        placeholder="أدخل كلمة المرور"
                        required
                     />
                  </div>

                  {error && (
                     <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3">
                        <p className="text-destructive text-sm font-medium text-center">
                           {error}
                        </p>
                     </div>
                  )}

                  <button
                     type="submit"
                     disabled={loading}
                     className="w-full bg-accent text-accent-foreground font-bold py-3 rounded-lg hover:bg-accent/90 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                     {loading
                        ? "جاري المعالجة..."
                        : isLoginMode
                          ? "تسجيل الدخول"
                          : "إنشاء حساب"}
                  </button>
               </form>

               <div className="mt-6 text-center">
                  <button
                     onClick={() => {
                        setIsLoginMode(!isLoginMode);
                        setError("");
                     }}
                     className="text-accent hover:underline text-sm font-medium"
                  >
                     {isLoginMode
                        ? "ليس لديك حساب؟ سجل الآن"
                        : "لديك حساب؟ سجل دخولك"}
                  </button>
               </div>
            </div>
         </div>
      </div>
   );
};

export default Login;
