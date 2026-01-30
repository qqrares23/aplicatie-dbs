import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { AuthUser } from "../App";
import { apiPost } from "../lib/api";

type RegisterResponse = {
  ok: true;
  user: NonNullable<AuthUser>;
};

type RegisterProps = {
  setUser: React.Dispatch<React.SetStateAction<AuthUser>>;
};

export default function Register({ setUser }: RegisterProps) {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [role, setRole] = useState<"bidder" | "seller">("bidder");
  const [company, setCompany] = useState("");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (role === "seller" && company.trim().length < 2) {
      setError("Company is required for sellers.");
      return;
    }

    setLoading(true);
    try {
      const payload: any = { username, password, role };
      if (role === "seller") payload.company = company;

      const data = await apiPost<RegisterResponse>("/api/auth/register.php", payload);

      setUser(data.user);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Register failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="card w-full max-w-md bg-base-100 shadow-xl">
        <div className="card-body">
          <h1 className="card-title text-2xl">Register</h1>
          <p className="opacity-70 text-sm">
            Create an account to start bidding or selling.
          </p>

          {error && (
            <div className="alert alert-error mt-3">
              <span>{error}</span>
            </div>
          )}

          <form className="mt-4 space-y-4" onSubmit={onSubmit}>
            <label className="form-control w-full">
              <div className="label py-2">
                <span className="label-text">Username</span>
              </div>
              <input
                className="input input-bordered w-full"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="rares23"
                required
              />
            </label>

            <label className="form-control w-full">
              <div className="label py-2">
                <span className="label-text">Account type</span>
              </div>
              <select
                className="select select-bordered w-full"
                value={role}
                onChange={(e) => setRole(e.target.value as "bidder" | "seller")}
              >
                <option value="bidder">Bidder</option>
                <option value="seller">Seller</option>
              </select>
            </label>

            {role === "seller" && (
              <label className="form-control w-full">
                <div className="label py-2">
                  <span className="label-text">Company</span>
                </div>
                <input
                  className="input input-bordered w-full"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="My Company SRL"
                  required
                />
              </label>
            )}

            <label className="form-control w-full mb-2">
              <div className="label py-2">
                <span className="label-text">Password</span>
              </div>
              <input
                type="password"
                className="input input-bordered w-full"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </label>

            <label className="form-control w-full">
              <div className="label py-2">
                <span className="label-text">Confirm password</span>
              </div>
              <input
                type="password"
                className="input input-bordered w-full"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </label>

            <button
              type="submit"
              className={`btn btn-primary w-full mt-2 ${loading ? "btn-disabled" : ""}`}
            >
              {loading ? (
                <>
                  <span className="loading loading-spinner" />
                  Creating account...
                </>
              ) : (
                "Create account"
              )}
            </button>
          </form>

          <div className="divider" />

          <p className="text-sm opacity-70">
            Already have an account?{" "}
            <Link className="link link-primary" to="/login">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
