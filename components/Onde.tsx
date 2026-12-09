import { WA, WA_REV, INSTAGRAM } from "@/lib/site";
import { IconWA } from "./Icons";

// Reference information: no entrance animation.
export default function Onde() {
  return (
    <section id="onde" aria-labelledby="t7">
      <div className="wrap">
        <p className="eyebrow">Onde comprar</p>
        <h2 className="h2" id="t7">Peça direto<br />ou <em>revenda.</em></h2>
        <div className="ogrid">
          <div className="ocard">
            <h3>Para o seu churrasco</h3>
            <p>Peça pelo WhatsApp e combine a entrega. Os pontos de venda estão no destaque “Pontos de venda” do <a className="flink" href={INSTAGRAM} target="_blank" rel="noopener">Instagram</a>.</p>
            <a className="btn" href={WA} target="_blank" rel="noopener"><IconWA />Pedir pelo WhatsApp</a>
          </div>
          <div className="ocard rev">
            <h3>Seja revendedor</h3>
            <p>Tem mercado, empório, açougue ou conveniência? O Fogo Fácil vende sozinho na prateleira: é só o cliente ver o selo “Acenda aqui”.</p>
            <a className="btn" href={WA_REV} target="_blank" rel="noopener"><IconWA />Quero revender</a>
          </div>
        </div>
      </div>
    </section>
  );
}
