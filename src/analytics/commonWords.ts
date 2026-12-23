/** Function words per language, in the form left by `splitWords`. */
const COMMON_WORDS = [
  // English
  `a about after again all also am an and any are aren't as at be because been before being but by
  can can't could couldn't did didn't do does doesn't doing don't done down each else even every for
  from get got had has have haven't having he he's her here him his how i i'd i'll i'm i've if in
  into is isn't it it's its just like me more most much my myself no not now of off on once one only
  or other our out over own really same she she's should so some still such than that that's the
  their them then there there's these they they're this those through to too under until up us very
  was wasn't we we'll we're we've were what when where which while who why will with won't would
  wouldn't you you're your`,
  // Italian
  `a ad ai al alla alle allo anche ancora avere aveva avevo c'è che chi ci come con così cosa cui da
  dai dal dalla dalle davvero degli dei del della delle dello di dopo dove due e ed era erano ero è
  essere fa fare fatto fino fra già gli ha hai hanno ho i il in io la le lei li lo loro lui ma me
  meno mentre mi mia mie miei mio molto ne nei nel nella nelle nello niente noi non nostro o ogni per
  perché però più poco poi prima proprio qualche quando quanto quella quelle quello questa queste
  questi questo qui sarà se sei sempre senza si sia siamo sono sta stata stati stato su sua sue sugli
  sui sul sulla sulle suo tra troppo tu tutta tutte tutti tutto un una uno va vi`,
  // Spanish
  `a al algo antes así aunque como con cuando de del desde donde dos durante e el ella ellos en entre
  era eran eres es esa ese eso esta está estaba estado estar este esto estoy fue ha había hacer hago
  han hasta hay he hemos la las le les lo los más me mi mis mucho muy nada ni no nos nosotros o otra
  otro para pero poco por porque que qué quien se ser si sí sido siempre sin sobre solo son soy su
  sus también tan tanto te tengo tiene todo todos tu un una uno unos y ya yo`,
  // French
  `a ai alors après au aussi autre aux avais avait avant avec avoir beaucoup bien c'est ça ce cela
  ces cet cette chez comme dans de depuis des deux donc du elle elles en encore est et étaient étais
  était été être eu eux fait faire il ils j'ai j'étais je jusqu'à l'on la là le les leur lui ma mais
  me même mes moi moins mon ne nos notre nous on ont ou où par parce pas pendant peu plus pour
  pourquoi qu'il quand que quel quelle qui quoi rien sa sans se sera ses si son sont suis sur ta tous
  tout toute toutes très trop tu un une vous y`,
  // German
  `aber alle alles als also am an auch auf aus bei bin bis bisschen da dann das dass dem den der des
  die doch du durch ein eine einem einen einer eines er es etwas für ganz gar habe haben hat hatte
  hatten ich ihm ihn ihr im immer in ist ja jetzt kann kein keine man mehr mein meine meinem meinen
  meiner mich mir mit nach nicht nichts noch nun nur ob oder ohne schon sehr sein sich sie sind so
  über um und uns unter viel vom von vor war waren was weil wenn wie wieder wir wird wo würde zu zum
  zur`,
  // Portuguese
  `a ainda ao aos as às até com como da das de dela dele depois do dos e é ela ele eles em entre era
  essa esse esta está estava este eu foi foram há isso isto já lhe mais mas me mesmo meu meus minha
  minhas muito na não nas nem no nos nós num numa o os ou para pela pelo pelos por porque quando que
  quem são se sem ser seu seus só sua também te tem tenho ter tinha toda todos tudo um uma vou`,
].map((words) => new Set(words.split(/\s+/)));

/** A language is used when it is the best match for at least this share of the notes. */
const MIN_LANGUAGE_SHARE = 0.1;

/** The common words of the languages the notes are written in. Other languages are left out
 * because the lists clash: "war" is a verb in German and "sin" a preposition in Spanish. */
export function getCommonWords(notes: string[][]): Set<string> {
  const notesPerLanguage = COMMON_WORDS.map(() => 0);
  let recognised = 0;

  for (const words of notes) {
    const hits = COMMON_WORDS.map((common) => words.filter((w) => common.has(w)).length);
    const best = Math.max(...hits);
    const winners = hits.flatMap((count, i) => (count === best ? [i] : []));
    if (best === 0 || winners.length > 1) continue;
    notesPerLanguage[winners[0]]++;
    recognised++;
  }

  return new Set(
    COMMON_WORDS.flatMap((common, i) =>
      notesPerLanguage[i] > 0 && notesPerLanguage[i] / recognised >= MIN_LANGUAGE_SHARE
        ? [...common]
        : [],
    ),
  );
}
