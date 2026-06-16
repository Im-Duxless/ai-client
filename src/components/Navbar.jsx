import { NavLink } from 'react-router-dom'

export default function Navbar() {
  return (
    <header className="navbar">
      <div className="navbar__brand">AI Client</div>
      <nav className="navbar__links">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/chatterblast">ChatterBlast</NavLink>
        <NavLink to="/dreamweaver">DreamWeaver</NavLink>
        <NavLink to="/mindreader">MindReader</NavLink>
      </nav>
    </header>
  )
}
