import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <Link to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'} className="nav-brand">
        MediSlot
      </Link>

      <div className="nav-links">
        {!token && <Link to="/">Login</Link>}

        {token && role === 'patient' && (
          <>
            <Link to="/book">Book Appointment</Link>
            <Link to="/my-appointments">My Appointments</Link>
          </>
        )}

        {token && role === 'doctor' && <Link to="/doctor">Doctor Panel</Link>}

        {token && (
          <>
            <span style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
              {user?.name} ({role})
            </span>
            <button type="button" className="btn btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
