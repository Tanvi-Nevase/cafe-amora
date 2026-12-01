
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

import Home from "./pages/home";
import Menu from "./pages/menu";
import Checkout from "./pages/checkout";
import Admin from "./pages/admin";
import Kitchen from "./pages/kitchen";

import { supabase } from "./supabase";
import "./App.css";

const ADMIN_UID = "ba4c55cd-9c47-48b3-83c8-12117824127c";
const STAFF_UID = "bd0e9f5d-1a37-428e-93c8-e7b7cb19a4e0";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    console.log("Logged in UID:", data?.user?.id);
    console.log("LOGIN ERROR:", error);
console.log("LOGIN USER:", data?.user);
console.log("Admin UID:", ADMIN_UID);
console.log("Staff UID:", STAFF_UID);

    if (error) {
      setError(error.message);
    } else if (data.user.id === ADMIN_UID) {
      navigate("/admin");
    } else if (data.user.id === STAFF_UID) {
      navigate("/kitchen");
    } else {
      await supabase.auth.signOut();
      setError("You are not authorized to access Cafe Amora.");
    }

    setLoading(false);
  }

  return (
    <div className="admin-login-page">
      <form className="admin-login-card" onSubmit={handleLogin}>
        <h1>Cafe Amora</h1>
        <p>Admin / Staff Login</p>

        <label>Email Address</label>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label>Password</label>
        <input
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        {error && <p className="admin-login-error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}


function ProtectedAdmin({ session }) {
  if (!session || session.user.id !== ADMIN_UID) {
    return <Navigate to="/admin-login" replace />;
  }

  return (
    <>
      <button
        className="admin-logout-button"
        onClick={() => supabase.auth.signOut()}
      >
        Logout
      </button>
      <Admin />
    </>
  );
}

function ProtectedKitchen({ session }) {
  if (
    !session ||
    (session.user.id !== ADMIN_UID && session.user.id !== STAFF_UID)
  ) {
    return <Navigate to="/admin-login" replace />;
  }

  return <Kitchen />;
}

export default function App() {
  const [session, setSession] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        console.error("Supabase connection error:", error.message);
      } else {
        setSession(data.session);
      }

      setCheckingAuth(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      setSession(currentSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (checkingAuth) {
    return <div>Loading Cafe Amora...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/menu" element={<Menu />} />
        <Route path="/checkout" element={<Checkout />} />

        <Route
          path="/admin-login"
          element={
            session?.user.id === ADMIN_UID ? (
              <Navigate to="/admin" replace />
            ) : session?.user.id === STAFF_UID ? (
              <Navigate to="/kitchen" replace />
            ) : (
              <Login />
            )
          }
        />

        <Route
          path="/admin"
          element={<ProtectedAdmin session={session} />}
        />

        <Route
          path="/kitchen"
          element={<ProtectedKitchen session={session} />}
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
