import { Link } from "react-router-dom";

export type AuctionCardData = {
  auctionId: number;
  title: string;
  description?: string;
  startingPrice: number;
  currentPrice?: number;
  endsAt?: string;
  status?: "active" | "ended";
};

export type AuctionCardProps = {
  auction: AuctionCardData;
};

function formatMoney(value: number) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatTimeLeft(endsAt?: string) {
  if (!endsAt) return null;
  const end = new Date(endsAt).getTime();
  const now = Date.now();
  const diffMs = end - now;

  if (Number.isNaN(end)) return null;
  if (diffMs <= 0) return "Ended";

  const totalMinutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 48) {
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h left`;
  }

  return `${hours}h ${minutes}m left`;
}

export default function AuctionCard({ auction }: AuctionCardProps) {
  const priceToShow =
    auction.currentPrice !== undefined ? auction.currentPrice : auction.startingPrice;

  const timeLeft = formatTimeLeft(auction.endsAt);
  const isEnded = auction.status === "ended" || timeLeft === "Ended";

  return (
    <div className="card bg-base-100 shadow-md hover:shadow-lg transition">
      <div className="card-body">
        <div className="flex items-start justify-between gap-3">
          <h2 className="card-title line-clamp-1">{auction.title}</h2>

          <span className={`badge ${isEnded ? "badge-neutral" : "badge-success"}`}>
            {isEnded ? "Ended" : "Active"}
          </span>
        </div>

        {auction.description && (
          <p className="text-sm opacity-70 line-clamp-2">{auction.description}</p>
        )}

        <div className="mt-3 flex flex-col gap-1">
          <div className="flex justify-between text-sm">
            <span className="opacity-70">Starting</span>
            <span className="font-mono">{formatMoney(auction.startingPrice)}</span>
          </div>

          <div className="flex justify-between text-sm">
            <span className="opacity-70">Current</span>
            <span className="font-mono font-semibold">{formatMoney(priceToShow)}</span>
          </div>

          {timeLeft && (
            <div className="flex justify-between text-sm">
              <span className="opacity-70">Time</span>
              <span className="font-mono">{timeLeft}</span>
            </div>
          )}
        </div>

        <div className="card-actions justify-end mt-4">
          <Link to={`/auction/${auction.auctionId}`} className="btn btn-primary btn-sm">
            View
          </Link>
        </div>
      </div>
    </div>
  );
}