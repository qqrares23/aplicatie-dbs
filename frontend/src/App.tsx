import { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import AuctionDetails from "./pages/AuctionDetails";

// Import all specific role pages
import MyAuctions from "./pages/MyAuctions";
import CreateAuction from "./pages/CreateAuction";
import MyBids from "./pages/MyBids"; 
import AdminAudit from "./pages/AdminAudit"; // <--- 1. Import this!

import type { Role, AuthUser } from "./types";

function RequireRole({
  user,
  role,
  children,
}: {
  user: AuthUser;
  role: Role | Role[];
  children: JSX.Element;
}) {
  if (!user) return <Navigate to="/login" replace />;
  const allowed = Array.isArray(role) ? role.includes(user.role) : user.role === role;
  if (!allowed) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const [user, setUser] = useState<AuthUser>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMe = async () => {
      try {
        const res = await fetch("http://localhost/aplicatie-dbs/backend/api/auth/me.php", {
          credentials: "include",
        });

        if (res.ok) {
          const data = await res.json().catch(() => ({}));
          const u = data?.user ?? null;

          if (u && typeof u.userId === "number" && typeof u.role === "string") {
            setUser(u);
          } else {
            setUser(null);
          }
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadMe();
  }, []);

  const onLogout = async () => {
    try {
      await fetch("http://localhost/aplicatie-dbs/backend/api/auth/logout.php", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // ignore
    }
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-base-200">
        <div className="text-center">
          <span className="loading loading-spinner loading-lg text-primary"></span>
          <p className="mt-4 text-base-content/70">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-200">
      <Navbar user={user} onLogout={onLogout} />

      <div className="max-w-6xl mx-auto px-4 py-6">
        <Routes>
          {/* PUBLIC ROUTES */}
          <Route path="/" element={<Home user={user} />} />
          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route path="/register" element={<Register setUser={setUser} />} />
          <Route path="/auction/:id" element={<AuctionDetails user={user} />} />

          {/* BIDDER ROUTES */}
          <Route
            path="/my-bids"
            element={
              <RequireRole user={user} role="bidder">
                <MyBids user={user} />
              </RequireRole>
            }
          />

          {/* SELLER ROUTES */}
          <Route
            path="/my-auctions"
            element={
              <RequireRole user={user} role="seller">
                <MyAuctions user={user} />
              </RequireRole>
            }
          />

          <Route
            path="/sell"
            element={
              <RequireRole user={user} role="seller">
                <CreateAuction user={user} />
              </RequireRole>
            }
          />

          {/* ADMIN ROUTES */}
          <Route
            path="/admin/audit"
            element={
              <RequireRole user={user} role="admin">
                {/* 2. Use the component here instead of the placeholder div */}
                <AdminAudit user={user} />
              </RequireRole>
            }
          />

          {/* FALLBACK */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </div>
  );
}