import { Link } from "react-router-dom";

type Role = "bidder" | "seller" | "admin";

type AuthUser = {
  userId: number;
  role: Role;
} | null;

type NavbarProps = {
  user: AuthUser;
  onLogout: () => void;
};

const Navbar = ({ user, onLogout }: NavbarProps) => {
  return (
    <div className="navbar bg-base-100 shadow-md px-4">
      {/* LEFT */}
      <div className="navbar-start">
        {/* Mobile menu */}
        <div className="dropdown">
          <label tabIndex={0} className="btn btn-ghost lg:hidden">
            ☰
          </label>
          <ul
            tabIndex={0}
            className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52"
          >
            <li><Link to="/">Active Auctions</Link></li>

            {user?.role === "bidder" && (
              <li><Link to="/my-bids">My Bids</Link></li>
            )}

            {user?.role === "seller" && (
              <>
                {/* Updated Seller Links */}
                <li><Link to="/my-auctions">My Auctions</Link></li>
                <li><Link to="/sell">Create Auction</Link></li>
              </>
            )}

            {user?.role === "admin" && (
              <li><Link to="/admin/audit">Audit Logs</Link></li>
            )}
          </ul>
        </div>

        {/* Logo */}
        <Link to="/" className="btn btn-ghost text-xl font-bold">
          Bidly
        </Link>
      </div>

      {/* CENTER (desktop menu) */}
      <div className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal gap-2">
          <li><Link to="/">Active Auctions</Link></li>

          {user?.role === "bidder" && (
            <li><Link to="/my-bids">My Bids</Link></li>
          )}

          {user?.role === "seller" && (
            <>
              {/* Updated Seller Links */}
              <li><Link to="/my-auctions">My Auctions</Link></li>
              <li><Link to="/sell" className="font-bold text-primary">Sell Item</Link></li>
            </>
          )}

          {user?.role === "admin" && (
            <li><Link to="/admin/audit">Audit Logs</Link></li>
          )}
        </ul>
      </div>

      {/* RIGHT */}
      <div className="navbar-end gap-2">
        {!user ? (
          <>
            <Link to="/login" className="btn btn-outline btn-sm">
              Login
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm">
              Register
            </Link>
          </>
        ) : (
          <>
            <span className="badge badge-neutral capitalize">
              {user.role}
            </span>
            <button onClick={onLogout} className="btn btn-error btn-sm">
              Logout
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default Navbar;