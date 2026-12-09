const PHONE = "5541988387569";
const wa = (msg: string) => `https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}`;
export const WA = wa("Olá! Quero pedir o carvão Fogo Fácil.");
export const WA_REV = wa("Olá! Tenho um comércio e quero revender o carvão Fogo Fácil.");
export const PHONE_LABEL = "(41) 98838-7569";
export const INSTAGRAM = "https://www.instagram.com/fogo_facil/";
export const TIKTOK = "https://www.tiktok.com/@ofogofacil";

export const STEPS = [
  { lines: ["COLOQUE NA", "CHURRASQUEIRA"], title: "Coloque na churrasqueira", text: "Ponha o saco inteiro na churrasqueira, do jeito que ele veio." },
  { lines: ["ACENDA", "NO SELO"], title: "Acenda no selo", text: "Encoste o fogo no selo “Acenda aqui”. O acendedor já vem no saco: nada de álcool, jornal ou abanador." },
  { lines: ["ESPERE O", "CARVÃO PEGAR"], title: "Espere o carvão pegar", text: "Deixe o fogo trabalhar. A brasa fica no ponto e dura cerca de 30 minutos. Vá cuidar da carne e da bebida." },
];

export const FAQ: [string, string][] = [
  ["Como eu acendo?", "Coloque o saco inteiro na churrasqueira e encoste o fogo no selo “Acenda aqui”. O acendedor já vem no saco, então não precisa de álcool nem de jornal."],
  ["Quanto tempo dura a brasa?", "Cerca de 30 minutos de brasa, o tempo certo para um churrasco rápido ou um hambúrguer."],
  ["Quantos sacos para 8 pessoas?", "Cada saco de 1,5 kg serve até 4 pessoas. Para 8 pessoas, use 2 sacos."],
  ["Como faço o pedido?", "Pelo WhatsApp (41) 98838-7569. É só chamar e combinar a entrega ou a retirada."],
  ["Posso revender na minha loja?", "Pode. Chame no WhatsApp pelo botão “Quero revender” e a gente conversa sobre preço e entrega para o seu comércio."],
];

export type Drink = { id: string; img: string; name: string; tag: string; na?: boolean; time: string; serves: string; pair: string; ing: string[]; steps: string[]; tip: string };
export const DRINKS: Drink[] = [
  { id: "caipirinha", img: "/img/drinks/caipirinha.webp", name: "Caipirinha de gengibre", tag: "Clássico", time: "5 min", serves: "1 copo", pair: "Picanha e linguiça",
    ing: ["1 limão-taiti cortado em 8, sem o miolo branco", "3 rodelas finas de gengibre fresco", "2 colheres (chá) de açúcar", "60 ml de cachaça", "Gelo picado"],
    steps: ["No copo baixo, amasse o limão, o gengibre e o açúcar com o socador, sem exagero.", "Complete o copo com gelo picado.", "Adicione a cachaça e mexa de baixo para cima."],
    tip: "O gengibre corta a gordura da picanha. Quer mais leve? Troque a cachaça por vodca ou por água com gás." },
  { id: "michelada", img: "/img/drinks/michelada.webp", name: "Michelada", tag: "Latino", time: "5 min", serves: "1 copo", pair: "Costela e asinha",
    ing: ["1 long neck de cerveja pilsen bem gelada", "Suco de 1 limão", "4 gotas de molho inglês", "4 gotas de molho de pimenta", "Sal com pimenta (ou tajín) para a borda", "Gelo"],
    steps: ["Passe limão na borda do copo e mergulhe no sal com pimenta.", "No copo, coloque o suco de limão, os molhos e o gelo.", "Complete com a cerveja devagar, inclinando o copo."],
    tip: "É a cerveja do churrasco com sotaque mexicano. Combina com o reggaeton no volume alto." },
  { id: "paloma", img: "/img/drinks/paloma.webp", name: "Paloma", tag: "Latino", time: "3 min", serves: "1 copo", pair: "Frango e espetinho",
    ing: ["50 ml de tequila prata", "Suco de ½ limão", "120 ml de refrigerante de toranja (ou suco de toranja + água com gás)", "1 pitada de sal", "Gelo, 1 fatia de toranja e 1 ramo de alecrim"],
    steps: ["Se quiser, faça meia borda de sal no copo alto.", "Coloque gelo, a tequila, o limão e a pitada de sal.", "Complete com o refrigerante de toranja e decore com a fatia e o alecrim."],
    tip: "O drink mais pedido do México. Refrescante para aguentar o calor da churrasqueira." },
  { id: "limonada", img: "/img/drinks/limonada.webp", name: "Limonada suíça", tag: "Sem álcool", na: true, time: "5 min", serves: "4 copos", pair: "Hambúrguer",
    ing: ["4 limões-taiti lavados, sem as pontas, cortados em 4", "1 litro de água gelada", "4 colheres (sopa) de leite condensado", "3 colheres (sopa) de açúcar", "Gelo"],
    steps: ["Bata os limões com a água e o açúcar no liquidificador, pulsando por no máximo 10 segundos.", "Coe e volte o líquido ao liquidificador.", "Junte o leite condensado, bata por 5 segundos e sirva com gelo."],
    tip: "Bater demais deixa amargo: 10 segundos bastam. Para a turma toda e para quem vai dirigir." },
];

export type Playlist = { id: string; slug: string; name: string; sub: string };
export const PLAYLISTS: Playlist[] = [
  { id: "37i9dQZF1DX10zKzsJ2jva", slug: "viva-latino", name: "Viva Latino", sub: "Os maiores hits latinos do momento" },
  { id: "37i9dQZF1DWY7IeIP1cdjF", slug: "baila-reggaeton", name: "Baila Reggaeton", sub: "Reggaeton para dançar do começo ao fim" },
  { id: "37i9dQZF1DWZjqjZMudx9T", slug: "mansion-reggaeton", name: "Mansión Reggaetón", sub: "O reggaeton mais pesado da semana" },
  { id: "37i9dQZF1DWWU6Rfto8Ppm", slug: "reggaeton-viejito", name: "Reggaetón Viejito", sub: "Os clássicos que todo mundo canta" },
];
