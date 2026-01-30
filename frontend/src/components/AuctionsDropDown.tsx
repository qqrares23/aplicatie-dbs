import { useState } from "react";
import { Link } from "react-router-dom";

export type Auction = {
  auctionId: number;
  title: string;
  status: "active" | "ended";
  currentPrice?: number;
};

export type AuctionsDropDownProps = {
  auctions: Auction[];
};

const AuctionsDropDown = ({ auctions }: AuctionsDropDownProps) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="card bg-base-100 shadow-lg">
      {/* Header */}
      <div
        className="card-body cursor-pointer select-none"
        onClick={() => setOpen(!open)}
      >
        <div className="flex justify-between items-center">
          <h2 className="card-title">My Auctions</h2>
          <span className="text-sm opacity-70">
            {open ? "▲ Hide" : "▼ Show"}
          </span>
        </div>
      </div>

      {/* Dropdown content */}
      {open && (
        <div className="border-t px-6 pb-6">
          {auctions.length === 0 ? (
            <p className="text-sm opacity-60 mt-4">
              You have no auctions yet.
            </p>
          ) : (
            <ul className="space-y-3 mt-4">
              {auctions.map((auction) => (
                <li
                  key={auction.auctionId}
                  className="flex justify-between items-center p-3 rounded-lg bg-base-200 hover:bg-base-300 transition"
                >
                  <div>
                    <h3 className="font-semibold">{auction.title}</h3>
                    <span
                      className={`badge badge-sm ${
                        auction.status === "active"
                          ? "badge-success"
                          : "badge-neutral"
                      }`}
                    >
                      {auction.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    {auction.currentPrice !== undefined && (
                      <span className="font-mono text-sm">
                        ${auction.currentPrice.toFixed(2)}
                      </span>
                    )}

                    <Link
                      to={`/auction/${auction.auctionId}`}
                      className="btn btn-sm btn-outline"
                    >
                      View
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default AuctionsDropDown;