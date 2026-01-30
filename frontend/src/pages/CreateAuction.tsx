import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { AuthUser } from "../App";

const API_BASE = "http://localhost/aplicatie-dbs/backend/api/auctions";

type CreateAuctionProps = {
  user: AuthUser;
};

export default function CreateAuction({ user }: CreateAuctionProps) {
  const navigate = useNavigate();
  
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startingPrice, setStartingPrice] = useState("");
  
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError("Title is required");
      return;
    }

    const price = Number(startingPrice);
    if (!Number.isFinite(price) || price <= 0) {
      setError("Starting price must be a positive number");
      return;
    }

    setCreating(true);

    try {
      const res = await fetch(`${API_BASE}/create.php`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || "",
          startingPrice: price,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || `Create failed (${res.status})`);
      }

      // Success! Redirect to the list
      navigate("/my-auctions");
      
    } catch (e) {
      setError(e instanceof Error ? e.message : "Create failed");
    } finally {
      setCreating(false);
    }
  }

  if (!user) return null;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="text-3xl font-bold mb-6">Sell an Item</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-semibold">Item Title</span>
              </label>
              <input
                type="text"
                className="input input-bordered w-full"
                placeholder="e.g. Vintage 1980s Camera"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={255}
                required
              />
            </div>

            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-semibold">Description</span>
              </label>
              <textarea
                className="textarea textarea-bordered h-32"
                placeholder="Describe the condition, features, and details..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-semibold">Starting Price ($)</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                className="input input-bordered w-full"
                placeholder="10.00"
                value={startingPrice}
                onChange={(e) => setStartingPrice(e.target.value)}
                required
              />
            </div>

            {error && (
              <div className="alert alert-error">
                <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                <span>{error}</span>
              </div>
            )}

            <div className="card-actions justify-end mt-4">
              <button 
                type="submit" 
                className="btn btn-primary min-w-[150px]"
                disabled={creating}
              >
                {creating ? <span className="loading loading-spinner" /> : "List Item"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}