import { useEffect, useMemo, useState } from "react";
import type { AuthUser } from "../types";
import AuctionCard, { type AuctionCardData } from "../components/AuctionCard";

const API_BASE = "http://localhost/aplicatie-dbs/backend/api/auctions";

type HomeProps = {
  user: AuthUser;
};

type AuctionRow = {
  auctionid: number;
  selleruserid: number;
  title: string;
  description?: string | null;
  startingprice: number;
  endsat?: string | null;
  status?: "active" | "ended" | string | null;
};

type ListResponse = {
  auctions?: AuctionRow[];
  error?: string;
};

function toCard(a: AuctionRow): AuctionCardData {
  return {
    auctionId: a.auctionid,
    title: a.title,
    description: a.description ?? undefined,
    startingPrice: Number(a.startingprice),
    endsAt: a.endsat ?? undefined,
    status: a.status === "ended" ? "ended" : "active",
  };
}

export default function Home({ user }: HomeProps) {
  console.log("Rendering Home component with data fetching logic");

  const [auctions, setAuctions] = useState<AuctionCardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [q, setQ] = useState("");

  async function loadActiveAuctions() {
    setLoading(true);
    setErr(null);
    console.log("Starting to load active auctions...");

    try {
      const res = await fetch(`${API_BASE}/list.php`, {
        method: "GET",
        credentials: "include",
      });

      console.log("Fetch response status:", res.status);
      const data: ListResponse = await res.json().catch((e) => {
        console.error("Error parsing JSON:", e);
        return { error: "Invalid JSON response from server." };
      });
      console.log("Parsed JSON data:", data);

      if (!res.ok) {
        throw new Error(data?.error || `Failed to load auctions (${res.status})`);
      }

      const rows = Array.isArray(data.auctions) ? data.auctions : [];
      console.log("Auction rows:", rows);
      setAuctions(rows.map(toCard));
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : "Failed to load auctions";
      console.error("Error loading auctions:", errorMessage);
      setErr(errorMessage);
    } finally {
      setLoading(false);
      console.log("Finished loading active auctions.");
    }
  }

  useEffect(() => {
    loadActiveAuctions();
  }, []);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return auctions;

    return auctions.filter((a) => {
      return (
        a.title.toLowerCase().includes(query) ||
        (a.description ?? "").toLowerCase().includes(query)
      );
    });
  }, [auctions, q]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold">Active Auctions</h1>
              <p className="opacity-70">
                {user ? `Logged in as ${user.username ?? ""} (${user.role})` : "Not logged in"}
              </p>
            </div>

            <button className="btn btn-outline" onClick={loadActiveAuctions} disabled={loading}>
              {loading ? <span className="loading loading-spinner" /> : "Refresh"}
            </button>
          </div>

          {/* Search */}
          <div className="mt-4">
            <label className="input input-bordered flex items-center gap-2 w-full">
              <input
                className="grow"
                placeholder="Search auctions..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <span className="opacity-60">⌕</span>
            </label>
          </div>

          {err && (
            <div className="alert alert-error mt-4">
              <span>{err}</span>
            </div>
          )}
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="flex items-center gap-3">
          <span className="loading loading-spinner" />
          <span className="opacity-70">Loading active auctions...</span>
        </div>
      ) : err ? (
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <p className="opacity-70 text-error">Could not load auctions: {err}</p>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body">
            <p className="opacity-70">No active auctions found.</p>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((a) => (
            <AuctionCard key={a.auctionId} auction={a} />
          ))}
        </div>
      )}
    </div>
  );
}
