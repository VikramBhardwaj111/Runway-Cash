import Logo from './Logo'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Logo size={20} />
          <span>Runway Cash</span>
        </div>
        <p className="footer-note">© {year} Runway Cash · Your money, your pace.</p>
        <p className="footer-fine">Saved in this browser · no account needed</p>
      </div>
    </footer>
  )
}
