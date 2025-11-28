import React, { createContext, useContext, useState, useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import "./App.css";
const AuthContext = createContext();

const useAuth = () => useContext(AuthContext);

function AuthProvider({ children }) {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("auth_user")) || null
  );

  const login = ({ email, password }) => {
    if (!email || !password) return { ok: false, message: "Missing credentials" };

    const token = "token_" + Date.now();
    const data = { email, token };

    localStorage.setItem("auth_user", JSON.stringify(data));
    setUser(data);

    return { ok: true };
  };

  const logout = () => {
    localStorage.removeItem("auth_user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  );
}
function RequireAuth({ children }) {
  const auth = useAuth();
  const location = useLocation();
  return auth.isAuthenticated ? (
    children
  ) : (
    <Navigate to="/login" state={{ from: location }} replace />
  );
}
const initialProducts = [
  { id: 1, name: "Lamp", price: 1299, stock: 12 },
  { id: 2, name: "Chair", price: 4999, stock: 5 },
  { id: 3, name: "Desk", price: 14999, stock: 3 },
];
function LoginPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = auth.login({ email, password });
    if (res.ok) navigate(from, { replace: true });
    else setErr(res.message);
  };

  return (
    <div className="login-wrapper">
      <div className="login-box">
        <h2 style={{ marginBottom: "16px" }}>Login</h2>
        {err && <p style={{ color: "red" }}>{err}</p>}

        <form onSubmit={handleSubmit}>
          <input
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            placeholder="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button className="btn">Login</button>
        </form>
      </div>
    </div>
  );
}

function DashboardLayout({ children }) {
  const auth = useAuth();
  const navigate = useNavigate();

  return (
    <>
      <header className="header">
        <h1>Product Dashboard</h1>

        <div>
          {auth.user?.email}
          <button
            className="btn-logout"
            onClick={() => {
              auth.logout();
              navigate("/login");
            }}
          >
            Logout
          </button>
        </div>
      </header>

      <div className="dashboard-container">{children}</div>
    </>
  );
}

function ProductsPage() {
  const [products, setProducts] = useState(
    JSON.parse(localStorage.getItem("products")) || initialProducts
  );

  useEffect(() => {
    localStorage.setItem("products", JSON.stringify(products));
  }, [products]);

  return (
    <>
      <h2 style={{ marginBottom: "20px" }}>Products</h2>
      <div className="card-grid">
        {products.map((p) => (
          <div className="card" key={p.id}>
            <h3>{p.name}</h3>
            <p>Price: ₹{p.price}</p>
            <p>Stock: {p.stock}</p>
          </div>
        ))}
      </div>
    </>
  );
}

function Home() {
  return (
    <div style={{ padding: "40px", textAlign: "center" }}>
      <h2>Welcome</h2>
      <br />
      <Link to="/dashboard">Go to Dashboard</Link>
      <br />
      <Link to="/login">Login</Link>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />

          <Route path="/login" element={<LoginPage />} />

          <Route
            path="/dashboard"
            element={
              <RequireAuth>
                <DashboardLayout>
                  <ProductsPage />
                </DashboardLayout>
              </RequireAuth>
            }
          />

          <Route path="*" element={<h1>404 Not Found</h1>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
