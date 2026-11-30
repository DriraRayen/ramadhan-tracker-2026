import { MoonStar } from "lucide-react";
import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <main className="grid min-h-screen place-items-center p-4">
      <section className="surface empty-state w-full max-w-md">
        <span className="section-icon"><MoonStar size={23} aria-hidden="true" /></span>
        <h1 className="text-2xl">الصفحة غير موجودة</h1>
        <Link to="/" className="primary-button">العودة إلى المتابعة اليومية</Link>
      </section>
    </main>
  );
};

export default NotFound;
