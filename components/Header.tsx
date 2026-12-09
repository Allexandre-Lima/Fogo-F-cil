import Anchor from "./Anchor";
import { WA } from "@/lib/site";

// Static on purpose: it is there on every visit, so it never animates.
export default function Header() {
  return (
    <header>
      <div className="wrap">
        <Anchor href="#topo" className="logo" label="Fogo Fácil, início" />
        <nav className="nav" aria-label="Principal">
          <Anchor href="#como">Como funciona</Anchor>
          <Anchor href="#kit">Kit do churrasco</Anchor>
          <Anchor href="#onde">Onde comprar</Anchor>
          <Anchor href="#faq">Perguntas</Anchor>
        </nav>
        <a className="btn sm" href={WA} target="_blank" rel="noopener">WhatsApp</a>
      </div>
    </header>
  );
}
