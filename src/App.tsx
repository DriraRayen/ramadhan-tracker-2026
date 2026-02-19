import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { isAuthenticated, isAdmin, checkAndPromoteAdmins } from "./lib/auth";
import Index from "./pages/Index";
import History from "./pages/History";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import NotFound from "./pages/NotFound";
import { useEffect } from "react";

const queryClient = new QueryClient();

// Protected Route Component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
   return isAuthenticated() ? <>{children}</> : <Navigate to="/login" />;
};

// Admin Route Component
const AdminRoute = ({ children }: { children: React.ReactNode }) => {
   return isAuthenticated() && isAdmin() ? (
      <>{children}</>
   ) : (
      <Navigate to="/" />
   );
};

const App = () => {
   useEffect(() => {
      // Check and promote admins on every app load
      checkAndPromoteAdmins();
   }, []);

   return (
      <QueryClientProvider client={queryClient}>
         <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
               <Routes>
                  <Route path="/login" element={<Login />} />
                  <Route
                     path="/"
                     element={
                        <ProtectedRoute>
                           <Index />
                        </ProtectedRoute>
                     }
                  />
                  <Route
                     path="/history"
                     element={
                        <ProtectedRoute>
                           <History />
                        </ProtectedRoute>
                     }
                  />
                  <Route
                     path="/admin"
                     element={
                        <AdminRoute>
                           <Admin />
                        </AdminRoute>
                     }
                  />
                  <Route path="*" element={<NotFound />} />
               </Routes>
            </BrowserRouter>
         </TooltipProvider>
      </QueryClientProvider>
   );
};

export default App;
