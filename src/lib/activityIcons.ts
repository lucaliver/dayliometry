import * as mdi from "./activityIconPaths";

/** Icon for each group of words in English, Italian, Spanish, French, German and Portuguese.
 * Three letters or fewer match a whole word, longer ones the start of a word, and several words
 * match as a phrase. The first match wins, so specific entries come first. */
const RULES: [string, string][] = [
  [
    mdi.sleepOff,
    "bad sleep, poor sleep, little sleep, insomn, dormito male, dormi mal, mal dormi, schlecht geschlafen, schlaflos",
  ],
  [
    mdi.sleep,
    "sleep, nap, sonno, dormi, dormir, sueno, siesta, sommeil, sieste, schlaf, sono, soneca, pisolino",
  ],
  [
    mdi.headache,
    "headache, migraine, emicrani, mal di testa, migrana, dolor de cabeza, mal de tete, kopfschmerz, dor de cabeca",
  ],
  [
    mdi.shower,
    "shower, bath, doccia, bagno, ducha, douche, dusche, skincare, self care, self-care",
  ],
  [
    mdi.sick,
    "sick, ill, flu, fever, cold, covid, malat, febbre, influenz, enferm, fiebre, malade, fievre, krank, fieber, doente, febre, pain, dolor, schmerz",
  ],
  [mdi.meditation, "meditat, medita, mindful, yoga, breath, respir"],
  [
    mdi.running,
    "run, running, jog, marathon, maraton, corsa, correre, correr, courir, laufen, corrida",
  ],
  [mdi.cycling, "bike, biking, cycl, bici, velo, fahrrad, radfahren"],
  [mdi.swimming, "swim, nuot, piscin, nadar, natac, nage, natation, schwimm, pool"],
  [mdi.football, "football, soccer, calcio, calcetto, futbol, fussball, futebol, futsal"],
  [mdi.skiing, "ski, skiing, sci, sciare, snowboard, esqui"],
  [
    mdi.gym,
    "gym, workout, exercis, sport, fitness, training, palestr, allenament, ejercicio, gimnasi, entren, muscul, treino, academia, climb, arrampic",
  ],
  [mdi.dog, "dog, cane, perro, chien, hund, cachorro"],
  [mdi.cat, "cat, cats, gatto, gato, chat, katze"],
  [
    mdi.walk,
    "walk, passeggi, cammin, camin, paseo, promenade, marche, spazier, hike, hiking, trekking, escursion, wander, randonn",
  ],
  [
    mdi.music,
    "music, musik, musique, guitar, chitarr, gitarre, piano, pianofort, sing, canto, cantar, concert, konzert, band",
  ],
  [
    mdi.gaming,
    "gaming, game, games, videog, videoj, giochi, giocare, juego, jeux, spiele, jogos, playstation, xbox, nintendo",
  ],
  [mdi.movie, "movie, film, cinema, cine, kino, pelicula, filme"],
  [mdi.tv, "tv, series, serie, netflix, televis, fernseh, youtube, anime"],
  [mdi.reading, "read, book, legg, lettur, libro, leer, lectur, lire, livre, lesen, buch, leitura"],
  [
    mdi.study,
    "study, studi, school, scuol, universit, exam, esame, estudi, escuela, etud, ecole, lernen, schule, escola, homework, compiti, class, lezion",
  ],
  [
    mdi.work,
    "work, job, office, lavor, uffici, trabaj, oficina, travail, bureau, arbeit, trabalh, escritorio, meeting, riunion, overtime, straordinar",
  ],
  [
    mdi.clean,
    "clean, chore, puli, faccende, limpi, menage, nettoy, putzen, haushalt, limpeza, laundry, bucato, lavander, tidy",
  ],
  [
    mdi.shopping,
    "shop, shopping, grocer, spesa, compras, comprar, courses, einkauf, supermerc, acquisti",
  ],
  [mdi.coffee, "coffee, caffe, cafe, kaffee, tea"],
  [mdi.fastFood, "fast food, junk, burger, pizza"],
  [
    mdi.healthyFood,
    "healthy, eat well, fruit, vegetab, salad, insalat, verdur, frutt, sano, saludable, gesund, saudavel",
  ],
  [mdi.cooking, "cook, cucin, cocin, cuisin, kochen, cozinh, bake, baking"],
  [
    mdi.restaurant,
    "restaurant, ristorant, restaurante, dinner, lunch, cena, pranzo, food, cibo, comida, diner, essen, jantar, eat, eating",
  ],
  [
    mdi.sweets,
    "sweet, dessert, dolci, chocolat, cioccolat, cake, torta, gelato, ice cream, sugar, dulces, suss, doces",
  ],
  [
    mdi.alcohol,
    "alcohol, beer, wine, drink, birra, vino, alcol, cerveza, biere, vin, bier, wein, cerveja, bar, pub, cocktail",
  ],
  [mdi.smoking, "smok, cigar, fumar, fumo, sigarett, rauch, tabac"],
  [
    mdi.party,
    "party, festa, fiesta, fete, feier, club, disco, birthday, complean, cumple, anniversa",
  ],
  [
    mdi.love,
    "date, love, romance, partner, girlfriend, boyfriend, wife, husband, amore, fidanz, ragazz, novi, amor, amour, copine, copain, freundin, liebe, namor, sex, kiss, marido, moglie",
  ],
  [
    mdi.family,
    "famil, famigl, parents, genitor, mum, mom, dad, mamma, papa, kids, child, figli, bambin, hijos, enfant, kinder, filhos, baby",
  ],
  [mdi.friends, "friend, amic, amig, ami, amis, freund, social, people"],
  [
    mdi.travel,
    "travel, trip, holiday, vacation, viagg, vacanz, viaj, vacacion, voyage, vacance, reise, urlaub, viagem, ferias, flight, volo",
  ],
  [mdi.car, "car, drive, driving, auto, macchin, guida, coche, conduc, voiture, carro"],
  [mdi.train, "train, treno, tren, trem, commut, pendol, metro, bus"],
  [mdi.beach, "beach, sea, spiaggia, mare, playa, plage, strand, praia"],
  [
    mdi.nature,
    "nature, natur, park, parco, forest, bosco, garden, giardin, jardin, mountain, montagn, montan, berge, outdoor",
  ],
  [mdi.writing, "writ, journal, diary, diario, scriv, scritt, escrib, ecrire, schreib, escrever"],
  [
    mdi.art,
    "art, paint, draw, disegn, dipin, pint, dessin, malen, zeichn, desenh, creativ, craft, hobby",
  ],
  [mdi.photo, "photo, foto"],
  [mdi.code, "code, coding, program, developer, side project"],
  [
    mdi.medicine,
    "medic, pill, farmac, medikament, therap, terapi, doctor, dottor, medecin, arzt, vitamin, psicolog",
  ],
  [mdi.relax, "relax, rest, chill, ripos, descans, repos, entspann, couch, divano, lazy"],
  [
    mdi.stress,
    "stress, anxi, ansia, estres, angst, argument, fight, litig, pelea, dispute, streit",
  ],
  [mdi.money, "money, saving, soldi, dinero, argent, geld, dinheiro"],
  [mdi.phone, "phone, call, telefon, chiamat, llamada, appel, instagram, tiktok, scroll"],
  [mdi.home, "home, house, casa, maison, zuhause"],
  [mdi.sun, "sun, sunny, sole, soleil, sonne"],
];

const PATTERNS = RULES.map(([path, words]) => ({
  path,
  stems: words.split(", ").map((word) => (word.length <= 3 ? ` ${word} ` : ` ${word}`)),
}));

const cache = new Map<string, string | null>();

function findIcon(name: string): string | null {
  // The user already chose a symbol.
  if (/\p{Extended_Pictographic}/u.test(name)) return null;
  const plain = name.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replaceAll("ß", "ss");
  const words = ` ${plain
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .join(" ")} `;
  return PATTERNS.find(({ stems }) => stems.some((s) => words.includes(s)))?.path ?? mdi.neutral;
}

/** Null when the name already has an emoji. */
export function activityIcon(name: string): string | null {
  let icon = cache.get(name);
  if (icon === undefined) {
    icon = findIcon(name);
    cache.set(name, icon);
  }
  return icon;
}
