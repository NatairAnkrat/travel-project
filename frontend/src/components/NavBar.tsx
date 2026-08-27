import { type MouseEvent as ReactMouseEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { LogoMark } from './LogoMark'

export function NavBar() {
  const { isAuthenticated, logout } = useAuth()

  function handleFaq(e: ReactMouseEvent) {
    // On the landing, smooth-scroll to the FAQ section instead of routing away;
    // elsewhere fall through to /#faq so the browser lands there and jumps.
    const el = document.getElementById('faq')
    if (el) {
      e.preventDefault()
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }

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
            <a href="/#faq" onClick={handleFaq}>FAQ</a>
            <Link to="/profile/settings">Profile</Link>
            <button type="button" onClick={() => logout()}>
              Log out
            </button>
          </>
        ) : (
          <>
            <a href="/#faq" onClick={handleFaq}>FAQ</a>
            <Link to="/login" className="nav-cta">
              Log in
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}
