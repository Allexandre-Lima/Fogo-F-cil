import Anchor from "./Anchor";
import { WA, PHONE_LABEL, INSTAGRAM, TIKTOK } from "@/lib/site";

// End of the page: the visitor has decided, they only need to find WhatsApp. No animation.
export default function Footer() {
  return (
    <footer>
      <div className="wrap">
        <div className="fb"><Anchor href="#topo" className="logo" label="Fogo Fácil, início" /><p>A evolução do seu churrasco.<br />Rápido, prático e sem sujeira.</p></div>
        <div><h4>Fale com a gente</h4><ul><li><a href={WA} target="_blank" rel="noopener">WhatsApp {PHONE_LABEL}</a></li></ul></div>
        <div><h4>Redes</h4><ul><li><a href={INSTAGRAM} target="_blank" rel="noopener">Instagram</a></li><li><a href={TIKTOK} target="_blank" rel="noopener">TikTok</a></li></ul></div>
        <p className="copy">© 2026 Fogo Fácil. Beba com moderação.</p>
      </div>
    </footer>
  );
}
