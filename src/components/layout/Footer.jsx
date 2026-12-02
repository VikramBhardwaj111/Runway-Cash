import Logo from '../ui/Logo.jsx'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Logo size={20} />
          <span>Runway Cash</span>
        </div>
        <p className="footer-note">© {year} Runway Cash · Saved in this browser, not on a server.</p>
        <nav className="footer-links" aria-label="Free budgeting tools">
          <a href="./how-long-will-my-money-last.html">How long will my money last?</a>
          <a href="./safe-to-spend-calculator.html">Safe to spend</a>
          <a href="./privacy.html">Privacy</a>
        </nav>
      </div>
    </footer>
  )
}
