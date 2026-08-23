import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { LogoMark } from './LogoMark'

export function NavBar() {
  const { isAuthenticated, logout } = useAuth()

  return (
    <nav className="nav-bar">
      <Link to="/" className="brand">
        <LogoMark size={26} />
        <span>
          Trav<span className="accent">ello</span>
        </span>
      </Link>
      <div className="nav-links">
        {isAuthenticated ? (
          <>
            <Link to="/groups">Groups</Link>
            <Link to="/faq">FAQ</Link>
            <Link to="/profile/settings">Profile</Link>
            <button type="button" onClick={() => logout()}>
              Log out
            </button>
          </>
        ) : (
          <>
            <Link to="/faq">FAQ</Link>
            <Link to="/login" className="nav-cta">
              Log in
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}
