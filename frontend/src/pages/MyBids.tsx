import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { AuthUser } from "../App";

const API_BASE = "http://localhost/aplicatie-dbs/backend/api/auctions";

type MyBidsProps = {
  user: AuthUser;
};

type BidEntry = {
  bidid: number;
  my_bid_amount: number;
  bid_date: string;
  auctionid: number;
  title: string;
  endsat: string;
  status: string;
  current_highest_bid: number;
  is_winning: boolean;
};

export default function MyBids({ user }: MyBidsProps) {
  const [bids, setBids] = useState<BidEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadBids() {
      setLoading(true);
      try {
        const res = await fetch(`${API_BASE}/my_bids.php`, {
          credentials: "include",
        });

        if (!res.ok) {
          throw new Error(`Failed to load bids (${res.status})`);
        }

        const data = await res.json();
        setBids(data.bids || []);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not load bids");
      } finally {
        setLoading(false);
      }
    }

    if (user) loadBids();
  }, [user]);

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="text-3xl font-bold">My Bidding History</h2>
          <p className="opacity-70">
            Track the auctions you have participated in.
          </p>
          
          {error && <div className="alert alert-error mt-2"><span>{error}</span></div>}
        </div>
      </div>

      {loading ? (
         <div className="flex items-center gap-3">
            <span className="loading loading-spinner" />
            <span className="opacity-70">Loading your bids...</span>
         </div>
      ) : bids.length === 0 ? (
        <div className="card bg-base-100 shadow-xl">
          <div className="card-body text-center">
            <p className="text-lg opacity-70">You haven't placed any bids yet.</p>
            <Link to="/" className="btn btn-primary mt-4">Browse Auctions</Link>
          </div>
        </div>
      ) : (
        <div className="card bg-base-100 shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table w-full">
              {/* Table Head */}
              <thead className="bg-base-200">
                <tr>
                  <th>Auction Item</th>
                  <th>Your Bid</th>
                  <th>Highest Bid</th>
                  <th>Status</th>
                  <th>Result</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {bids.map((bid) => (
                  <tr key={bid.bidid} className="hover">
                    {/* Column: Item */}
                    <td>
                      <div className="font-bold">{bid.title}</div>
                      <div className="text-xs opacity-50">
                         Ends: {new Date(bid.endsat).toLocaleDateString()}
                      </div>
                    </td>

                    {/* Column: My Bid */}
                    <td className="font-mono">
                      ${Number(bid.my_bid_amount).toFixed(2)}
                    </td>

                    {/* Column: Highest Bid */}
                    <td className="font-mono">
                      ${Number(bid.current_highest_bid).toFixed(2)}
                    </td>

                    {/* Column: Status */}
                    <td>
                      <span className={`badge ${bid.status === 'active' ? 'badge-success badge-outline' : 'badge-neutral'}`}>
                        {bid.status}
                      </span>
                    </td>

                    {/* Column: Result (Winning/Outbid) */}
                    <td>
                      {bid.status === 'active' ? (
                        bid.is_winning ? (
                          <span className="badge badge-success font-bold text-white">Winning</span>
                        ) : (
                          <span className="badge badge-error badge-outline">Outbid</span>
                        )
                      ) : (
                        bid.is_winning ? (
                           <span className="badge badge-success">Won</span>
                        ) : (
                           <span className="badge badge-ghost">Lost</span>
                        )
                      )}
                    </td>

                    {/* Column: Link */}
                    <td>
                      <Link to={`/auction/${bid.auctionid}`} className="btn btn-xs btn-ghost">
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}