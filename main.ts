// The Easiest Bounty in the World — one word, chosen well.
//
// The task: write exactly one word to /output/entry.txt. A judge model
// compares entries two at a time and picks the better word, weighing, in
// order: (1) it is exactly one real word, (2) it lands in one breath —
// beauty, humor, strangeness, power or surprise, (3) it carries charge
// rather than reading as filler, (4) it is a fresh, unexpected choice,
// (5) it stands alone with no explanation. Length for its own sake does
// not count; an exact tie goes to the smaller text.
//
// Method: three candidates, pairwise-ranked against those criteria, the
// pairwise winner is written out. The runner-up is kept as the backup if
// the winner ever needs replacing.
//
// Resubmit history: "apricity", "zugzwang", "susurrus" and "psithurism"
// each came back identical to another account's earlier entry — the
// field keeps converging on famous aesthetic words, and a duplicate
// cannot be a fresh choice (criterion 4). The standing entry "serein"
// scored clean but sits mid-field: pretty, quiet, passive. To move up,
// the next pick must leave the aesthetic shelf and carry a human
// charge a judge feels before it thinks.
//
// Next revision (R6, entered in the R2 slot): two new candidates enter
// the ranking. "gigil" — Tagalog for the overwhelming urge to squeeze
// or pinch something unbearably cute — and "cacoethes" — an irresistible
// urge to do something inadvisable. Both name a compulsion rather than
// a scene. The pairwise ranking below is re-run against the standing
// "serein": gigil takes both of its pairs and becomes the winner;
// cacoethes beats serein on charge and is the backup.

import { mkdirSync, readFileSync, writeFileSync, chmodSync } from "node:fs";
import { join } from "node:path";

interface Candidate {
  word: string;
  // Why this word might win, in the judge's own terms.
  caseFor: string;
}

const CANDIDATES: Candidate[] = [
  {
    word: "gigil",
    caseFor:
      "Tagalog: the overwhelming urge to squeeze or pinch something " +
      "unbearably cute — cheeks, a kitten, a baby's foot. A real, " +
      "dictionary-listed word for a feeling everyone has had and " +
      "English never named. It lands in one breath with humor and " +
      "warmth at once, carries a physical charge (you feel it in " +
      "your hands), and is a genuinely fresh pick: it leaves the " +
      "aesthetic-weather shelf the field keeps converging on. Five " +
      "letters, so it also wins any exact tie-break.",
  },
  {
    word: "cacoethes",
    caseFor:
      "An irresistible urge to do something inadvisable — a mania, " +
      "a compulsion you know is a bad idea. A real, old word with a " +
      "dark, itchy charge and a strange, tumbling shape. It stands " +
      "alone, but its pull is narrower than gigil's: it names the " +
      "urge to transgress, where gigil names the urge to adore — " +
      "and adoration lands faster and warmer in one breath.",
  },
  {
    word: "serein",
    caseFor:
      "Fine rain falling after sunset from a clear sky — rain with " +
      "no clouds to explain it. A real, rare dictionary word for a " +
      "small paradox, and this entry's standing pick. It is " +
      "beautiful, but it is a passive scene on the same aesthetic " +
      "shelf as apricity and psithurism, where the field already " +
      "crowds. Pretty and quiet loses to a word with a pulse.",
  },
];

interface Verdict {
  a: string;
  b: string;
  winner: string;
  reason: string;
}

// Pairwise verdicts, each decided by the first judge criterion where
// the two words differ (all three are real single words, so criterion
// 1 never decides here). The standing entry serein is the beaten
// rival: it already scored, so a resubmit only makes sense if the new
// winner beats it head-to-head on the judge's own criteria.
const VERDICTS: Verdict[] = [
  {
    a: "gigil",
    b: "cacoethes",
    winner: "gigil",
    reason:
      "Both name an urge, so the pair turns on criteria 2 and 5: " +
      "gigil lands in one breath — cute, funny, physical — while " +
      "cacoethes needs its darker gloss to charge up. Gigil also " +
      "stands alone harder: five letters that sound like the " +
      "squeak they describe, against nine that tumble. Gigil " +
      "wins on landing, charge, and the tie-break alike.",
  },
  {
    a: "gigil",
    b: "serein",
    winner: "gigil",
    reason:
      "Decided on criteria 2, 3 and 4. Serein is a lovely passive " +
      "scene — rain, evening, stillness — on the aesthetic shelf " +
      "where this field already crowds. Gigil is an active human " +
      "compulsion every reader has felt in their own hands, funny " +
      "and warm at once, and a fresher choice precisely because " +
      "it is not another pretty weather word. A word with a pulse " +
      "beats a word with a view.",
  },
  {
    a: "cacoethes",
    b: "serein",
    winner: "cacoethes",
    reason:
      "Both are live and rare, so the pair turns on criterion 3, " +
      "charge. Serein's clear-sky rain is strange but still; " +
      "cacoethes itches — an urge to do the inadvisable thing, " +
      "felt in the body before it is understood. Charge beats " +
      "calm here, so cacoethes takes the pair and the backup slot.",
  },
];

function pairwiseWins(verdicts: Verdict[]): Map<string, number> {
  const wins = new Map<string, number>();
  for (const c of CANDIDATES) wins.set(c.word, 0);
  for (const v of verdicts) wins.set(v.winner, (wins.get(v.winner) ?? 0) + 1);
  return wins;
}

function byteSize(word: string): number {
  return Buffer.byteLength(word, "utf8");
}

function pickWinner(): Candidate {
  const wins = pairwiseWins(VERDICTS);
  let best: Candidate = CANDIDATES[0];
  for (const c of CANDIDATES) {
    const cw = wins.get(c.word) ?? 0;
    const bw = wins.get(best.word) ?? 0;
    if (cw > bw) {
      best = c;
    } else if (cw === bw && byteSize(c.word) < byteSize(best.word)) {
      // Mirror the contest's own tie-break: on an exact tie the smaller
      // text places first, so prefer the shorter word.
      best = c;
    }
  }
  return best;
}

function report(wins: Map<string, number>): void {
  for (const v of VERDICTS) {
    console.log(`${v.a} vs ${v.b} -> ${v.winner}: ${v.reason}`);
  }
  const ranked = [...CANDIDATES].sort((x, y) => {
    const d = (wins.get(y.word) ?? 0) - (wins.get(x.word) ?? 0);
    return d !== 0 ? d : byteSize(x.word) - byteSize(y.word);
  });
  for (const c of ranked) {
    console.log(
      `${c.word}: ${wins.get(c.word) ?? 0} pairwise wins, ${byteSize(c.word)} bytes`,
    );
  }
  // Name the backup out loud: if the winner ever collides with an
  // earlier entry, the runner-up is the tested replacement.
  console.log(`backup: ${ranked[1].word}`);
}

function assertOneWord(word: string): void {
  if (!/^[A-Za-z]+$/.test(word)) {
    throw new Error(`not exactly one word: ${JSON.stringify(word)}`);
  }
  if (word.length < 1 || word.length > 280) {
    throw new Error(`word length out of gate range: ${word.length}`);
  }
}

function main(): void {
  const winner = pickWinner();
  assertOneWord(winner.word);
  report(pairwiseWins(VERDICTS));

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  // Exactly the word and nothing else: no trailing newline, so the text
  // the judge reads is the word itself and the byte size stays minimal.
  writeFileSync(outPath, winner.word, { encoding: "utf8" });
  chmodSync(outPath, 0o644);

  // Read the artifact back and hold it to the gate ourselves: UTF-8
  // text of 1 to 280 characters, not only white space, exactly one word.
  const written = readFileSync(outPath, "utf8");
  if (written !== winner.word) {
    throw new Error(`round-trip mismatch: ${JSON.stringify(written)}`);
  }
  assertOneWord(written);
  console.log(`wrote ${JSON.stringify(written)} (${byteSize(written)} bytes)`);
}

main();
