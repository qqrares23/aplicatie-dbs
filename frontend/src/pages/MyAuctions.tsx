import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { AuthUser } from "../App";

const API_BASE = "http://localhost/aplicatie-dbs/backend/api/auctions";

type MyAuctionsProps = {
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

export default function MyAuctions({ user }: MyAuctionsProps) {
  const [auctions, setAuctions] = useState<Auction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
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
    if (user) loadAuctions();
  }, [user]);

  async function handleEndAuction(id: number) {
    if (!window.confirm("Are you sure you want to end this auction? The highest bidder will win immediately.")) {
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

  if (!user) return null;

  const activeCount = auctions.filter(a => a.status === "active").length;
  const endedCount = auctions.length - activeCount;

  return (
    <div className="space-y-6">
      {/* Header & Stats */}
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold">My Auctions</h2>
              <p className="opacity-70">Manage your listings and check their status.</p>
            </div>
            <button className="btn btn-outline" onClick={loadAuctions} disabled={loading}>
              {loading ? <span className="loading loading-spinner" /> : "Refresh List"}
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="stat bg-base-200 rounded-xl">
              <div className="stat-title">Total Auctions</div>
              <div className="stat-value text-xl">{auctions.length}</div>
            </div>
            <div className="stat bg-base-200 rounded-xl">
              <div className="stat-title">Active</div>
              <div className="stat-value text-success text-xl">{activeCount}</div>
            </div>
            <div className="stat bg-base-200 rounded-xl">
              <div className="stat-title">Ended</div>
              <div className="stat-value text-xl">{endedCount}</div>
            </div>
          </div>
          
          {error && <div className="alert alert-error mt-4"><span>{error}</span></div>}
        </div>
      </div>

      {/* Grid List */}
      {loading ? (
        <div className="flex items-center gap-3">
          <span className="loading loading-spinner" />
          <span className="opacity-70">Loading auctions...</span>
        </div>
      ) : auctions.length === 0 ? (
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body text-center">
            <p className="opacity-70 text-lg">You haven't listed anything yet.</p>
            <Link to="/sell" className="btn btn-primary mt-2">Create your first listing</Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {auctions.map((auction) => (
            <div key={auction.auctionid} className="card bg-base-100 shadow-xl border border-base-200">
              <div className="card-body">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="card-title line-clamp-1 text-lg">{auction.title}</h2>
                  <span className={`badge ${auction.status === "active" ? "badge-success" : "badge-neutral"}`}>
                    {auction.status || "active"}
                  </span>
                </div>

                <div className="py-2 space-y-1">
                   <div className="flex justify-between text-sm">
                    <span className="opacity-70">Starting Price</span>
                    <span className="font-mono font-bold">${Number(auction.startingprice).toFixed(2)}</span>
                  </div>
                  {auction.endsat && (
                    <div className="flex justify-between text-sm">
                      <span className="opacity-70">Ended At</span>
                      <span className="text-xs">{new Date(auction.endsat).toLocaleDateString()}</span>
                    </div>
                  )}
                </div>

                <div className="card-actions justify-end mt-4 items-center gap-2">
                  {auction.status === 'active' && (
                    <button 
                      className="btn btn-error btn-outline btn-sm"
                      onClick={() => handleEndAuction(auction.auctionid)}
                      disabled={endingId === auction.auctionid}
                    >
                      {endingId === auction.auctionid ? "Ending..." : "End Auction"}
                    </button>
                  )}
                  <Link to={`/auction/${auction.auctionid}`} className="btn btn-ghost btn-sm">
                    View
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}