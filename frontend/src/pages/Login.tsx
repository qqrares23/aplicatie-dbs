import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiPost } from "../lib/api";
import type { AuthUser } from "../App";

type LoginResponse = {
  ok: true;
  user: NonNullable<AuthUser>;
};

type LoginProps = {
  setUser: React.Dispatch<React.SetStateAction<AuthUser>>;
};

export default function Login({ setUser }: LoginProps) {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const data = await apiPost<LoginResponse>("/api/auth/login.php", {
        username,
        password,
      });

      setUser(data.user);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="card w-full max-w-md bg-base-100 shadow-xl">
        <div className="card-body">
          <h1 className="card-title text-2xl">Login</h1>
          <p className="opacity-70 text-sm">Sign in to bid, sell, or view admin logs.</p>

          {error && (
            <div className="alert alert-error mt-3">
              <span>{error}</span>
            </div>
          )}

          <form className="mt-4 space-y-3" onSubmit={onSubmit}>
            <label className="form-control w-full">
              <div className="label">
                <span className="label-text">Username</span>
              </div>
              <input
                type="text"
                className="input input-bordered w-full"
                placeholder="seller1"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </label>

            <label className="form-control w-full">
              <div className="label">
                <span className="label-text">Password</span>
              </div>
              <input
                type="password"
                className="input input-bordered w-full"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>

            <button
              type="submit"
              className={`btn btn-primary w-full ${loading ? "btn-disabled" : ""}`}
            >
              {loading ? (
                <>
                  <span className="loading loading-spinner" />
                  Signing in...
                </>
              ) : (
                "Login"
              )}
            </button>
          </form>

          <div className="divider" />

          <p className="text-sm opacity-70">
            Don’t have an account?{" "}
            <Link className="link link-primary" to="/register">
              Register
            </Link>
          </p>

          {/* Optional demo fill */}
          <div className="mt-3 grid grid-cols-1 gap-2">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setUsername("seller1");
                setPassword("sellerpass");
              }}
            >
              Fill Seller Demo
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setUsername("bidder1");
                setPassword("bidderpass");
              }}
            >
              Fill Bidder Demo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
