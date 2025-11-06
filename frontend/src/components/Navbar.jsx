import { Link } from 'react-router-dom';

function Navbar({ user, onLogout }) {
  return (
    <div className="navbar">
      <div className="navbar-content">
        <h1>SlotSwapper</h1>
        <nav>
          <Link to="/calendar">My Calendar</Link>
          <Link to="/marketplace">Marketplace</Link>
          <Link to="/requests">Requests</Link>
          <span>Hi, {user?.name}!</span>
          <button onClick={onLogout}>Logout</button>
        </nav>
      </div>
    </div>
  );
}

export default Navbar;
