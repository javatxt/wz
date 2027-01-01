import { site } from "../data/content";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        {site.footer.replace("清闲自在", "")}<span className="heart">清闲自在</span>
      </div>
    </footer>
  );
}