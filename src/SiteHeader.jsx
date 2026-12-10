const css = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
.sh{height:72px;display:flex;align-items:center;padding:0 28px;background:#FEFAF8;border-bottom:1px solid #F0E4DA;font-family:'Inter',system-ui,sans-serif;position:sticky;top:0;z-index:50}
.sh-logo{display:flex;align-items:center;gap:8px;text-decoration:none}
.sh-logo img{height:50px;width:auto;mix-blend-mode:multiply}
.sh-logo span{font-size:20px;font-weight:800;line-height:.98;color:#1c1c1c;letter-spacing:-.3px}
.sh-nav{margin-left:auto;display:flex;gap:28px}
.sh-nav a{font-size:14.5px;font-weight:500;color:#222;text-decoration:none}
.sh-nav a:hover{color:#FF6A00}
@media (max-width:600px){.sh{padding:0 14px;height:62px}.sh-logo img{height:42px}.sh-logo span{font-size:17px}.sh-nav{gap:14px}.sh-nav a{font-size:13px}}
`;
export default function SiteHeader() {
  return (
    <>
      <style>{css}</style>
      <header className="sh">
        <a className="sh-logo" href="/" aria-label="Food Continent home">
          <img src="/img/logo.webp" alt="" />
          <span>Food<br />Continent</span>
        </a>
        <nav className="sh-nav">
          <a href="/">Home</a>
          <a href="/guides">Guides</a>
          <a href="/about">About</a>
          <a href="/contact">Contact</a>
        </nav>
      </header>
    </>
  );
}
