import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { AuthUser } from "../App";

const API_BASE = "http://localhost/aplicatie-dbs/backend/api/auctions";

type SellerDashboardProps = {
  user: AuthUser;
};

type Auction = {
  auctionid: number;
  title: string;
  description?: string | null;
  startingprice: number;
  endsat?: string | null;
  status?: string | null;
};

export default function SellerDashboard({ user }: SellerDashboardProps) {
  if (!user) return null;

  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [startingPrice, setStartingPrice] = useState("10");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  
  // Ending state
  const [endingId, setEndingId] = useState<number | null>(null);

  async function loadAuctions() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_BASE}/list.php?mine=1`, {
        credentials: "include",
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || `Failed to load auctions (${res.status})`);
      }

      const data = await res.json();
      setAuctions(data?.auctions ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load auctions");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAuctions();
  }, []);

  async function handleCreateAuction() {
    setCreateError(null);

    if (!title.trim()) {
      setCreateError("Title is required");
      return;
    }

    const price = Number(startingPrice);
    if (!Number.isFinite(price) || price <= 0) {
      setCreateError("Starting price must be a positive number");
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

      // Reset form and close modal
      setTitle("");
      setDescription("");
      setStartingPrice("10");
      setShowCreateModal(false);
      
      // Reload auctions
      await loadAuctions();
    } catch (e) {
      setCreateError(e instanceof Error ? e.message : "Create failed");
    } finally {
      setCreating(false);
    }
  }

  // New function to end auction
  async function handleEndAuction(id: number) {
    if (!window.confirm("Are you sure you want to end this auction now? The highest bidder will win.")) {
      return;
    }

    setEndingId(id);
    try {
      const res = await fetch(`${API_BASE}/end.php`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ auctionId: id }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Failed to end auction");
      }

      await loadAuctions();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed to end auction");
    } finally {
      setEndingId(null);
    }
  }

  const activeCount = auctions.filter(a => a.status === "active").length;
  const endedCount = auctions.length - activeCount;

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold">Seller Dashboard</h2>
              <p className="opacity-70">
                Welcome{user.username ? `, ${user.username}` : ""}. Manage your auctions here.
              </p>
            </div>

            <div className="flex gap-2">
              <button 
                className="btn btn-outline" 
                onClick={loadAuctions}
                disabled={loading}
              >
                {loading ? <span className="loading loading-spinner" /> : "Refresh"}
              </button>
              <button 
                className="btn btn-primary"
                onClick={() => setShowCreateModal(true)}
              >
                + Create Auction
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="stat bg-base-200 rounded-xl">
              <div className="stat-title">Total</div>
              <div className="stat-value text-xl">{auctions.length}</div>
            </div>
            <div className="stat bg-base-200 rounded-xl">
              <div className="stat-title">Active</div>
              <div className="stat-value text-xl">{activeCount}</div>
            </div>
            <div className="stat bg-base-200 rounded-xl">
              <div className="stat-title">Ended</div>
              <div className="stat-value text-xl">{endedCount}</div>
            </div>
          </div>

          {error && (
            <div className="alert alert-error mt-4">
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>

      {/* Auctions List */}
      {loading ? (
        <div className="flex items-center gap-3">
          <span className="loading loading-spinner" />
          <span className="opacity-70">Loading your auctions...</span>
        </div>
      ) : auctions.length === 0 ? (
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <p className="opacity-70">No auctions found. Create your first auction to start selling.</p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {auctions.map((auction) => (
            <div key={auction.auctionid} className="card bg-base-100 shadow-xl">
              <div className="card-body">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="card-title line-clamp-1">{auction.title}</h2>
                  <span className={`badge ${auction.status === "active" ? "badge-success" : "badge-neutral"}`}>
                    {auction.status || "active"}
                  </span>
                </div>

                {auction.description && (
                  <p className="text-sm opacity-70 line-clamp-2">{auction.description}</p>
                )}

                <div className="mt-3">
                  <div className="flex justify-between text-sm">
                    <span className="opacity-70">Starting Price</span>
                    <span className="font-mono font-semibold">${Number(auction.startingprice).toFixed(2)}</span>
                  </div>
                  {auction.endsat && (
                    <div className="flex justify-between text-sm mt-1">
                      <span className="opacity-70">Ends</span>
                      <span className="text-xs">{new Date(auction.endsat).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>

                <div className="card-actions justify-end mt-4 items-center gap-2">
                  {/* END AUCTION BUTTON (Only for active auctions) */}
                  {auction.status === 'active' && (
                    <button 
                      className="btn btn-error btn-outline btn-sm"
                      onClick={() => handleEndAuction(auction.auctionid)}
                      disabled={endingId === auction.auctionid}
                    >
                      {endingId === auction.auctionid ? "Ending..." : "End Now"}
                    </button>
                  )}
                  
                  <Link to={`/auction/${auction.auctionid}`} className="btn btn-primary btn-sm">
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg">Create Auction</h3>
            <p className="text-sm opacity-70 mt-1">Fill in the details below</p>

            {createError && (
              <div className="alert alert-error mt-4">
                <span>{createError}</span>
              </div>
            )}

            <div className="mt-4 space-y-3">
              <label className="form-control w-full">
                <div className="label">
                  <span className="label-text">Title *</span>
                </div>
                <input
                  className="input input-bordered w-full"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Vintage Camera"
                  maxLength={255}
                />
              </label>

              <label className="form-control w-full">
                <div className="label">
                  <span className="label-text">Description *</span>
                </div>
                <textarea
                  className="textarea textarea-bordered w-full"
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your item..."
                />
              </label>

              <label className="form-control w-full">
                <div className="label">
                  <span className="label-text">Starting Price ($) *</span>
                </div>
                <input
                  className="input input-bordered w-full"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={startingPrice}
                  onChange={(e) => setStartingPrice(e.target.value)}
                />
              </label>
            </div>

            <div className="modal-action">
              <button
                className="btn btn-ghost"
                onClick={() => {
                  if (!creating) {
                    setCreateError(null);
                    setTitle("");
                    setDescription("");
                    setStartingPrice("10");
                    setShowCreateModal(false);
                  }
                }}
                disabled={creating}
              >
                Cancel
              </button>

              <button 
                className="btn btn-primary" 
                onClick={handleCreateAuction}
                disabled={creating}
              >
                {creating ? (
                  <>
                    <span className="loading loading-spinner" />
                    Creating...
                  </>
                ) : (
                  "Create"
                )}
              </button>
            </div>
          </div>

          <div
            className="modal-backdrop"
            onClick={() => {
              if (!creating) {
                setCreateError(null);
                setShowCreateModal(false);
              }
            }}
          />
        </div>
      )}
    </div>
  );
}