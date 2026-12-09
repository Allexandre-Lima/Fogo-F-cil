import Motion from "@/components/Motion";
import BagStage from "@/components/BagStage";
import Brush from "@/components/Brush";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Como from "@/components/Como";
import Numeros from "@/components/Numeros";
import Diferente from "@/components/Diferente";
import QuemFaz from "@/components/QuemFaz";
import Kit from "@/components/Kit";
import Onde from "@/components/Onde";
import Faq from "@/components/Faq";
import Footer from "@/components/Footer";
import WaFix from "@/components/WaFix";

// Layers: brush lettering (0) < WebGL bag (1) < content (2)
export default function Page() {
  return (
    <>
      <Motion />
      <Brush />
      <BagStage />
      <Header />
      <main>
        <Hero />
        <Como />
        <Numeros />
        <Diferente />
        <QuemFaz />
        <Kit />
        <Onde />
        <Faq />
      </main>
      <Footer />
      <WaFix />
    </>
  );
}
