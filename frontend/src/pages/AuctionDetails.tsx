import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import type { AuthUser } from "../App";

const API_BASE = "http://localhost/aplicatie-dbs/backend/api/auctions";

// 1. MATCH TYPES EXACTLY TO YOUR DATABASE/BACKEND RESPONSE
type Bid = {
  bidid: number;
  price: number;        // DB Column: price
  username: string;     // DB Column: username (from users table)
  createdat: string;    // DB Column: createdat
};

type Auction = {
  auctionid: number;
  title: string;
  description: string;
  startingprice: number;
  status: string;
  endsat: string;
  seller_username: string | null;
  current_bid: number | null;
  bids: Bid[]; // The array of bids
};

type AuctionDetailsProps = {
  user: AuthUser;
};

export default function AuctionDetails({ user }: AuctionDetailsProps) {
  const { id } = useParams<{ id: string }>();
  
  const [auction, setAuction] = useState<Auction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Bidding State
  const [bidAmount, setBidAmount] = useState("");
  const [isBidding, setIsBidding] = useState(false);
  const [bidMsg, setBidMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // 2. LOAD DATA
  async function loadAuction() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/get.php?id=${id}`, { credentials: "include" });
      
      if (!res.ok) {
        throw new Error(`Error ${res.status}: Failed to load data`);
      }
      
      const data = await res.json();
      
      // Safety check: Ensure the response has the auction object
      if (!data.ok || !data.auction) {
        throw new Error(data.error || "Invalid server response");
      }
      
      console.log("Auction Data Loaded:", data.auction); // Check console to verify bids exist
      setAuction(data.auction);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load auction");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (id) loadAuction();
  }, [id]);

  // 3. HANDLE BID SUBMISSION
  async function handlePlaceBid(e: React.FormEvent) {
    e.preventDefault();
    setBidMsg(null);
    setIsBidding(true);

    try {
      const res = await fetch(`${API_BASE}/place.php`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ auctionId: Number(id), price: Number(bidAmount) }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Bid failed");
      }

      setBidMsg({ type: 'success', text: "Bid placed successfully!" });
      setBidAmount("");
      await loadAuction(); // Reload page data to show the new bid immediately
    } catch (e) {
      setBidMsg({ type: 'error', text: e instanceof Error ? e.message : "Bid failed" });
    } finally {
      setIsBidding(false);
    }
  }

  if (loading) return <div className="p-10 text-center"><span className="loading loading-spinner loading-lg"></span></div>;
  if (error) return <div className="alert alert-error m-4">{error}</div>;
  if (!auction) return <div className="alert m-4">Auction not found</div>;

  // 4. CALCULATE DISPLAY LOGIC
  const startPrice = Number(auction.startingprice);
  const currentMax = Number(auction.current_bid || 0);
  const displayPrice = Math.max(startPrice, currentMax);
  const minBid = displayPrice + 1; 

  const isEnded = auction.status !== 'active' || new Date(auction.endsat).getTime() <= Date.now();
  const canBid = user && user.role === 'bidder' && !isEnded;

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-10">
      
      {/* CARD 1: AUCTION DETAILS */}
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold">{auction.title}</h1>
              <p className="opacity-70 text-sm mt-1">
                Seller: <span className="font-semibold">{auction.seller_username || "Unknown"}</span>
              </p>
            </div>
            <div className={`badge ${!isEnded ? "badge-success" : "badge-neutral"} p-3`}>
              {auction.status.toUpperCase()}
            </div>
          </div>

          <p className="py-4 whitespace-pre-wrap text-lg">{auction.description}</p>

          <div className="stats shadow w-full bg-base-200 mt-4">
            <div className="stat">
              <div className="stat-title">Current Price</div>
              <div className="stat-value text-primary">${displayPrice.toFixed(2)}</div>
              <div className="stat-desc">Starts at ${startPrice.toFixed(2)}</div>
            </div>
            <div className="stat">
              <div className="stat-title">Ends At</div>
              <div className="stat-value text-lg whitespace-normal">
                {new Date(auction.endsat).toLocaleString()}
              </div>
            </div>
            <div className="stat">
              <div className="stat-title">Total Bids</div>
              <div className="stat-value">{auction.bids.length}</div>
            </div>
          </div>
        </div>
      </div>

      {/* CARD 2: PLACE BID FORM */}
      {canBid && (
        <div className="card bg-base-100 shadow-xl border-2 border-primary/20">
          <div className="card-body">
            <h2 className="card-title text-primary">Place a Bid</h2>
            <form onSubmit={handlePlaceBid} className="flex flex-col gap-4">
              <div className="join w-full">
                <div className="join-item flex items-center bg-base-200 px-4 font-bold text-lg border border-base-300">
                  $
                </div>
                <input 
                  type="number" 
                  step="0.01" 
                  min={minBid}
                  className="input input-bordered join-item w-full text-lg"
                  placeholder={`Min: ${minBid.toFixed(2)}`}
                  value={bidAmount}
                  onChange={e => setBidAmount(e.target.value)}
                  disabled={isBidding}
                  required
                />
                <button 
                  type="submit" 
                  className="btn btn-primary join-item min-w-[120px]"
                  disabled={isBidding}
                >
                  {isBidding ? <span className="loading loading-spinner"/> : "Bid Now"}
                </button>
              </div>
              {bidMsg && (
                <div className={`alert ${bidMsg.type === 'success' ? 'alert-success' : 'alert-error'} py-2 text-sm font-bold`}>
                  {bidMsg.text}
                </div>
              )}
            </form>
          </div>
        </div>
      )}

      {/* CARD 3: BID HISTORY TABLE */}
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="card-title mb-4">Bidding History</h2>
          
          {auction.bids.length === 0 ? (
            <div className="text-center py-8 opacity-50 bg-base-200 rounded-lg">
              No bids yet. Be the first to place a bid!
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table table-zebra w-full">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Price</th>
                    <th>User</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  {auction.bids.map((bid, index) => (
                    <tr key={bid.bidid} className={index === 0 ? "font-bold bg-base-200" : ""}>
                      <td>
                        {index === 0 ? "👑 Highest" : `#${index + 1}`}
                      </td>
                      <td className="font-mono text-lg text-success">
                        ${Number(bid.price).toFixed(2)}
                      </td>
                      <td>
                        {bid.username}
                        {user?.username === bid.username && (
                          <span className="badge badge-xs badge-info ml-2">YOU</span>
                        )}
                      </td>
                      <td className="text-sm opacity-70">
                        {new Date(bid.createdat).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}