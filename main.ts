// One-line ramen recipe, chosen by tournament from 28 candidates in 7 families.
// Brief: <=200 chars, one line, cookable as written: broth build, noodle type
// and time, seasoning, toppings, and one memorable trick. Concrete numbers
// beat slogans, so every candidate is scored on that basis below.
// Field note: miso, tonkotsu and black-garlic oil dominate the entries, so
// none of those three appear here; the field is clear broths and outliers.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

type Axes = {
  cookable: number; // could a home cook actually follow this as written?
  timing: number; // concrete times for broth and noodles, not "until done"
  seasoning: number; // named seasonings with amounts, not "season to taste"
  trick: number; // one memorable, specific move worth stealing
  compression: number; // how much real recipe fits the 200-char budget
};

type Candidate = { family: string; line: string; axes: Axes };

const CANDIDATES: Candidate[] = [
  // --- Family 1: yuzu-shio chicken chintan (clear, bright, the gap in field)
  {
    family: "yuzu-shio chintan",
    line: "Simmer 1kg chicken backs+onion+30g ginger in 1.5L water 90min, skim; 18g salt, 1tbsp yuzu, 1tsp sugar; 120g thin noodles 90sec; chashu, ajitama, scallion; trick: zest yuzu off-heat, never boiled.",
    axes: { cookable: 9, timing: 9, seasoning: 9, trick: 9, compression: 9 },
  },
  {
    family: "yuzu-shio chintan",
    line: "Poach 2 chicken legs in 1.2L water with kombu 45min at bare simmer; tare: 15g salt, 2tsp yuzu kosho, 1tsp mirin; 110g straight noodles 2min; shredded chicken, nori, spring onion; trick: add yuzu zest off-heat so it stays floral.",
    axes: { cookable: 8, timing: 8, seasoning: 9, trick: 9, compression: 7 },
  },
  {
    family: "yuzu-shio chintan",
    line: "Clear chicken broth, yuzu and salt, thin noodles, egg and scallion: bright, clean, perfect.",
    axes: { cookable: 3, timing: 1, seasoning: 3, trick: 1, compression: 4 },
  },
  {
    family: "yuzu-shio chintan",
    line: "Blanch 800g wings 5min, rinse, simmer in 1.4L water with leek tops 75min; 16g sea salt, 1tbsp lemon juice, white pepper; 120g thin noodles 100sec; chashu, menma, chives; trick: freeze broth surface fat, lift it off for glass-clear soup.",
    axes: { cookable: 8, timing: 9, seasoning: 8, trick: 9, compression: 6 },
  },

  // --- Family 2: shoyu chicken (classic Tokyo, distinct trick needed)
  {
    family: "shoyu chicken",
    line: "Simmer 1kg chicken carcasses + 200g pork belly in 1.6L water 2h; tare 60ml soy, 30ml mirin, 10g sugar per 350ml broth; 130g wavy noodles 2.5min; chashu, ajitama, spinach; trick: char the scallion whites in chicken fat first.",
    axes: { cookable: 8, timing: 9, seasoning: 9, trick: 8, compression: 7 },
  },
  {
    family: "shoyu chicken",
    line: "Stock from roast chicken bones 1h, soy sauce and mirin, medium noodles 3min, egg, nori, corn; trick: a spoon of the roasting pan drippings in each bowl.",
    axes: { cookable: 7, timing: 6, seasoning: 5, trick: 7, compression: 7 },
  },
  {
    family: "shoyu chicken",
    line: "Boil 500g chicken thighs in 1L dashi 25min, shred meat back in; 3tbsp dark soy, 1tbsp sugar, 1tsp sesame oil; 120g curly noodles 2min; egg, wakame, scallion; trick: steep dried shiitake in the tare overnight.",
    axes: { cookable: 9, timing: 8, seasoning: 8, trick: 7, compression: 8 },
  },
  {
    family: "shoyu chicken",
    line: "Old-school shoyu: rich broth, springy noodles, perfect egg, the way Tokyo intended.",
    axes: { cookable: 2, timing: 1, seasoning: 2, trick: 1, compression: 3 },
  },

  // --- Family 3: seafood shio (clam / dried fish, light and fast)
  {
    family: "seafood shio",
    line: "Steam 500g clams in 800ml water + 100ml sake 6min, strain; 12g salt, 1tsp fish sauce, knob of butter; 110g thin noodles 90sec; clams, wakame, lemon slice; trick: cook noodles in plain water, never the broth, to keep it clear.",
    axes: { cookable: 8, timing: 9, seasoning: 8, trick: 8, compression: 7 },
  },
  {
    family: "seafood shio",
    line: "Simmer 40g niboshi + 10g kombu in 1L water 20min, strain; 14g salt, 1tbsp sake; 120g straight noodles 2min; sardines, red onion, nori; trick: toast the niboshi 1min dry first to kill bitterness.",
    axes: { cookable: 7, timing: 8, seasoning: 7, trick: 9, compression: 8 },
  },
  {
    family: "seafood shio",
    line: "Prawn heads fried in oil, water, salt, noodles, prawns on top; trick: squeeze the heads.",
    axes: { cookable: 5, timing: 2, seasoning: 3, trick: 6, compression: 5 },
  },
  {
    family: "seafood shio",
    line: "Fry 200g shrimp shells in 2tbsp oil 4min, add 1L water, simmer 15min, strain; 13g salt, 1tsp sugar, chili oil; 120g thin noodles 100sec; shrimp, bean sprouts, cilantro; trick: blend half the shells into the broth for body.",
    axes: { cookable: 8, timing: 9, seasoning: 7, trick: 8, compression: 7 },
  },

  // --- Family 4: mushroom / vegetable shoyu (vegan, umami without meat)
  {
    family: "mushroom shoyu",
    line: "Soak 30g dried shiitake + 15g kombu in 1.2L water overnight, simmer 20min; 50ml soy, 20ml mirin, 1tbsp mushroom powder; 130g wavy noodles 2.5min; tofu, bok choy, chili crisp; trick: sear fresh mushrooms hard, deglaze into broth.",
    axes: { cookable: 8, timing: 8, seasoning: 8, trick: 8, compression: 7 },
  },
  {
    family: "mushroom shoyu",
    line: "Char 1 onion + 1 carrot, simmer with cabbage core in 1.5L water 40min; soy, salt, sesame oil; noodles 2min; corn, peas, scallion; trick: a spoon of peanut butter for body.",
    axes: { cookable: 7, timing: 7, seasoning: 4, trick: 7, compression: 7 },
  },
  {
    family: "mushroom shoyu",
    line: "Blend 300g roasted mushrooms into 1L kombu dashi, simmer 10min; 40ml soy, 10g sugar, black pepper; 120g thick noodles 3min; mushroom chashu, spinach, nori; trick: freeze dashi in cubes, drop one in to stop noodle cooking.",
    axes: { cookable: 7, timing: 8, seasoning: 7, trick: 8, compression: 7 },
  },
  {
    family: "mushroom shoyu",
    line: "Earthy mushroom broth, chewy noodles, greens: vegan ramen that misses nothing.",
    axes: { cookable: 2, timing: 1, seasoning: 2, trick: 2, compression: 3 },
  },

  // --- Family 5: spicy sesame tantan-style (no miso, heat + nutty)
  {
    family: "spicy sesame",
    line: "Brown 150g minced pork with 1tbsp doubanjiang 5min; broth 700ml chicken stock + 3tbsp sesame paste + 2tbsp soy; 120g medium noodles 2min; pork, bok choy, peanuts; trick: bloom chili flakes in the pork fat, pour over last.",
    axes: { cookable: 9, timing: 8, seasoning: 9, trick: 8, compression: 7 },
  },
  {
    family: "spicy sesame",
    line: "Whisk 2tbsp tahini, 1tbsp soy, 1tsp black vinegar, chili oil, hot stock; noodles 2min, greens, egg; trick: loosen tahini with noodle water first so it never clumps.",
    axes: { cookable: 8, timing: 5, seasoning: 8, trick: 8, compression: 8 },
  },
  {
    family: "spicy sesame",
    line: "Simmer 600ml stock with ginger + Sichuan pepper 10min; 2tbsp sesame paste, 1tbsp soy, 1tsp sugar; 110g thin noodles 90sec; minced chicken, mustard greens; trick: toast sesame seeds, crush half into the tare.",
    axes: { cookable: 8, timing: 8, seasoning: 8, trick: 7, compression: 8 },
  },
  {
    family: "spicy sesame",
    line: "Fiery, nutty, numbing: the tantanmen of your dreams in one bowl.",
    axes: { cookable: 1, timing: 1, seasoning: 2, trick: 1, compression: 2 },
  },

  // --- Family 6: curry ramen (Hokkaido-style, warming outlier)
  {
    family: "curry",
    line: "Fry 1 onion + 2tbsp curry powder in butter 6min, add 900ml chicken stock, simmer 15min; 1tbsp soy, 1tsp sugar; 130g thick wavy noodles 3min; fried chicken, corn, butter; trick: grate half an apple into the broth for sweetness.",
    axes: { cookable: 8, timing: 8, seasoning: 8, trick: 8, compression: 7 },
  },
  {
    family: "curry",
    line: "Leftover curry thinned with dashi 1:1, noodles 2.5min, egg, scallion, pickled ginger; trick: a raw egg yolk stirred in off-heat makes it silky.",
    axes: { cookable: 8, timing: 6, seasoning: 4, trick: 8, compression: 8 },
  },
  {
    family: "curry",
    line: "Simmer 800ml stock + 100g curry roux cubes + 200ml milk 8min; 120g curly noodles 2min; pork katsu strips, spinach; trick: finish with 1tsp instant coffee to deepen, not sweeten.",
    axes: { cookable: 9, timing: 7, seasoning: 7, trick: 8, compression: 8 },
  },
  {
    family: "curry",
    line: "Golden curry broth hugging springy noodles, pure comfort.",
    axes: { cookable: 2, timing: 1, seasoning: 2, trick: 1, compression: 2 },
  },

  // --- Family 7: tomato / cold hiyashi (summer outliers, differentiation)
  {
    family: "tomato",
    line: "Simmer 400g canned tomatoes + 600ml chicken stock + 3 garlic cloves 15min, blend; 12g salt, 1tbsp olive oil, basil; 120g thin noodles 90sec; mozzarella, basil, black pepper; trick: chill the bowl, serve lukewarm so tomato stays bright.",
    axes: { cookable: 8, timing: 8, seasoning: 8, trick: 7, compression: 7 },
  },
  {
    family: "hiyashi cold",
    line: "Chill 500ml dashi + 60ml soy + 40ml rice vinegar + 20g sugar; boil 130g noodles 3min, shock in ice water; cucumber, tomato, egg ribbons, ham; trick: freeze half the sauce, shave it over as granita.",
    axes: { cookable: 9, timing: 8, seasoning: 9, trick: 9, compression: 8 },
  },
  {
    family: "hiyashi cold",
    line: "Cold noodles, tangy sauce, crunchy veg: summer in a bowl, no sweat.",
    axes: { cookable: 3, timing: 1, seasoning: 2, trick: 2, compression: 3 },
  },
  {
    family: "tomato",
    line: "Fry 2tbsp tomato paste in oil 3min till brick-red, add 800ml stock, simmer 10min; 1tbsp soy, 1tsp sugar; 120g wavy noodles 2.5min; soft egg, parmesan, chives; trick: the fried paste gives umami no fresh tomato can.",
    axes: { cookable: 9, timing: 8, seasoning: 8, trick: 9, compression: 8 },
  },
];

// Weights mirror the judging: cookable as written first, then concrete
// detail (timing + seasoning), then the memorable trick; compression last
// because a short vague line must never beat a longer cookable one.
const WEIGHTS: Axes = {
  cookable: 3,
  timing: 2,
  seasoning: 2,
  trick: 2,
  compression: 1,
};

function score(c: Candidate): number {
  const a = c.axes;
  // Hard penalty: a line over the 200-char budget cannot be submitted as-is.
  const over = Math.max(0, c.line.length - 200);
  return (
    a.cookable * WEIGHTS.cookable +
    a.timing * WEIGHTS.timing +
    a.seasoning * WEIGHTS.seasoning +
    a.trick * WEIGHTS.trick +
    a.compression * WEIGHTS.compression -
    over
  );
}

// --- Pairwise tournament of the top 5 -------------------------------------
const ranked = [...CANDIDATES].sort((a, b) => score(b) - score(a));
const top5 = ranked.slice(0, 5);
console.log(`candidates: ${CANDIDATES.length} across ${new Set(CANDIDATES.map((c) => c.family)).size} families`);
for (const c of top5) console.log(`  top5 [${c.family}] score=${score(c)} len=${c.line.length}`);

const wins = new Map<Candidate, number>(top5.map((c) => [c, 0]));
for (let i = 0; i < top5.length; i++) {
  for (let j = i + 1; j < top5.length; j++) {
    const a = top5[i];
    const b = top5[j];
    // Head-to-head on the same 5 axes; ties go to the shorter line.
    const winner =
      score(a) !== score(b)
        ? score(a) > score(b)
          ? a
          : b
        : a.line.length <= b.line.length
          ? a
          : b;
    wins.set(winner, (wins.get(winner) ?? 0) + 1);
    console.log(`  ${a.family} vs ${b.family} -> ${winner.family}`);
  }
}
const champion = [...top5].sort(
  (a, b) => (wins.get(b) ?? 0) - (wins.get(a) ?? 0) || score(b) - score(a),
)[0];
console.log(`champion: [${champion.family}] wins=${wins.get(champion)} score=${score(champion)}`);

// --- Three compressions of the champion -----------------------------------
// (1) keeps the skimmed-fat return but busts the budget; (2) drops the
// never-boiled warning for a drain-hard note; (3) keeps every number and
// the trick, and uses the most of the 170-200 budget without crossing it.
const COMPRESSIONS: string[] = [
  "Simmer 1kg chicken backs+onion+30g ginger in 1.5L water 90min, skim; 18g salt, 1tbsp yuzu, 1tsp sugar; 120g thin noodles 90sec; chashu, ajitama, scallion; trick: return 1tsp skimmed fat, zest yuzu off-heat.",
  "Simmer 1kg chicken backs+onion+30g ginger in 1.5L water 90min, skim; 18g salt, 1tbsp yuzu, 1tsp sugar; 120g thin noodles 90sec, drain hard; chashu, ajitama, scallion; trick: zest yuzu off-heat.",
  champion.line,
];
for (const c of COMPRESSIONS) console.log(`  compression len=${c.length}: ${c}`);

const eligible = COMPRESSIONS.filter((c) => c.length >= 170 && c.length <= 200);
// Use the budget: among eligible compressions the longest carries the most
// concrete detail (numbers, toppings, trick) for the same one line.
const finalLine = eligible.sort((a, b) => b.length - a.length)[0];
if (!finalLine) throw new Error("no compression landed in 170-200 chars");
if (finalLine.includes("\n")) throw new Error("final entry must be one line");
if (finalLine.length > 200) throw new Error(`final entry ${finalLine.length} chars > 200`);
if (finalLine.length < 170) throw new Error(`final entry ${finalLine.length} chars < 170`);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.txt");
mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, finalLine + "\n", "utf8");
console.log(`wrote ${outPath} (${finalLine.length} chars)`);
console.log(finalLine);
