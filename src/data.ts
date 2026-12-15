export const WHATS = '5541988387569';
export const waLink = (msg: string) => `https://wa.me/${WHATS}?text=${encodeURIComponent(msg)}`;

export type Drink = { aba?: string; sub?: string; id: 'michelada' | 'paloma' | 'caipirinha' | 'limonada'; nome: string; origem: string; combina: string; tempo: string; cor: string; tinta: string; ingredientes: string[]; passos: string[] };
export const DRINKS: Drink[] = [
  { id: 'michelada', nome: 'Michelada', origem: 'México', combina: 'Hambúrguer e carne vermelha', tempo: '3 min', cor: '#3a1408', tinta: '#e0662a',
    ingredientes: ['1 lata de cerveja lager bem gelada', 'Suco de 1 limão', '3 gotas de molho inglês', '3 gotas de molho de pimenta', 'Sal e pimenta em pó para a borda', 'Gelo'],
    passos: ['Passe limão na borda do copo e mergulhe no sal com pimenta.', 'Coloque gelo, o suco de limão e os molhos.', 'Complete com a cerveja devagar e mexa uma vez.'] },
  { id: 'paloma', nome: 'Paloma', origem: 'México', combina: 'Frango e porco', tempo: '3 min', cor: '#3a1514', tinta: '#f08a78',
    ingredientes: ['50 ml de tequila', '100 ml de refrigerante de toranja (ou suco de toranja + água com gás)', 'Suco de ½ limão', '1 pitada de sal', 'Gelo, rodela de toranja e alecrim'],
    passos: ['Encha o copo alto de gelo.', 'Junte tequila, limão e a pitada de sal.', 'Complete com o refrigerante e decore com toranja e alecrim.'] },
  { aba: 'CAIPIRINHA', sub: 'LIMÃO E GENGIBRE', id: 'caipirinha', nome: 'Caipirinha de limão e gengibre', origem: 'Brasil', combina: 'Picanha e linguiça', tempo: '4 min', cor: '#1d2410', tinta: '#a6c94a',
    ingredientes: ['1 limão taiti em pedaços, sem o miolo branco', '3 fatias finas de gengibre fresco', '2 colheres (sopa) de açúcar', '50 ml de cachaça', 'Gelo e 1 gomo de limão para decorar'],
    passos: ['Amasse o limão, o gengibre e o açúcar no copo, sem exagerar.', 'Encha de gelo.', 'Complete com a cachaça, mexa bem e decore com o gomo na borda.'] },
  { id: 'limonada', nome: 'Limonada suíça', origem: 'Sem álcool', combina: 'Todo mundo: crianças e quem vai dirigir', tempo: '5 min', cor: '#1f2414', tinta: '#d9e49a',
    ingredientes: ['2 limões com casca, em quartos', '500 ml de água gelada', '4 colheres (sopa) de açúcar', '3 colheres (sopa) de leite condensado', 'Gelo'],
    passos: ['Bata tudo no liquidificador por no máximo 10 segundos.', 'Coe na hora, para não amargar.', 'Sirva com bastante gelo.'] },
];

export type Playlist = { id: string; nome: string; clima: string; spotify: string; capa: string };
export const PLAYLISTS: Playlist[] = [
  { id: 'baila', nome: 'Baila Reggaeton', clima: 'Festa, hits do momento', spotify: '37i9dQZF1DWY7IeIP1cdjF', capa: './img/cover-baila.webp' },
  { id: 'mansion', nome: 'Mansión Reggaetón', clima: 'Noite, batida pesada', spotify: '37i9dQZF1DWZjqjZMudx9T', capa: './img/cover-mansion.webp' },
  { id: 'viva', nome: 'Viva Latino', clima: 'Pop latino para todo mundo', spotify: '37i9dQZF1DX10zKzsJ2jva', capa: './img/cover-viva.webp' },
  { id: 'oldschool', nome: 'Old School Reggaeton', clima: 'Clássicos dos anos 2000', spotify: '37i9dQZF1DX8SfyqmSFDwe', capa: './img/cover-oldschool.webp' },
];
