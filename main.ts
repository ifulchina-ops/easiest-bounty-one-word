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
// Resubmit revisions so far: "apricity", then "zugzwang", then
// "susurrus", then "psithurism" each came back with identical_text_of
// pointing at another account's earlier entry — the same word was
// already in the field, so each is effectively dead: a duplicate cannot
// be a fresh choice (criterion 4) and cannot stand alone as this
// entry's own pick. The field keeps converging on famous aesthetic
// words, so the next pick must be a real dictionary word that is rare
// enough to plausibly still be unclaimed.
//
// Fourth resubmit revision (R5): the standing entry "psithurism" is
// identical to an earlier entry by another account, so it is dead by
// the same freshness logic. Two new candidates enter the ranking:
// "serein" — fine rain falling after sunset from a clear sky — and
// "aubade" — a dawn song or poem. Both are real single words, both
// carry a whole scene in one breath, and neither duplicates any of
// this entry's earlier picks. The pairwise ranking below is re-run
// with the psithurism collision included: serein takes both pairs and
// becomes the winner; aubade is the backup.

import { mkdirSync, readFileSync, writeFileSync, chmodSync } from "node:fs";
import { join } from "node:path";

interface Candidate {
  word: string;
  // Why this word might win, in the judge's own terms.
  caseFor: string;
}

const CANDIDATES: Candidate[] = [
  {
    word: "psithurism",
    caseFor:
      "The sound of wind whispering through the trees. An old, real " +
      "dictionary word whose very spelling hisses and rustles — it " +
      "enacts the sound it names, lands in one breath, and carries a " +
      "whole outdoor scene (canopy, breeze, hush) with no explanation. " +
      "ELIMINATED on fourth resubmit: already entered identically by " +
      "another account (identical_text_of), so it is no longer a " +
      "fresh choice.",
  },
  {
    word: "aubade",
    caseFor:
      "A song or poem for dawn: lovers parting at first light, the " +
      "brief bright edge before the day begins. A real, old word with " +
      "a tender charge and a clean, musical shape — six letters, " +
      "stands alone. Its scene is beautiful but familiar: dawn songs " +
      "are a well-worn poetic trope, so the surprise is softer.",
  },
  {
    word: "serein",
    caseFor:
      "Fine rain falling after sunset from a clear sky — rain with " +
      "no clouds to explain it. A real, rare dictionary word for a " +
      "small paradox: you feel it on your skin while the evening sky " +
      "stays open, calm, and already darkening. It lands in one " +
      "breath, carries mystery and strangeness at once, and stands " +
      "alone — the image needs no setup and no scene-setting. Six " +
      "letters, so it also wins any exact tie-break.",
  },
];

interface Verdict {
  a: string;
  b: string;
  winner: string;
  reason: string;
}

// Pairwise verdicts, each decided by the first judge criterion where the
// two words differ (all three are real single words, so criterion 1
// never decides here). Revised after the psithurism identical-text
// collision: psithurism is already entered word-for-word by another
// account, so it fails criterion 4 (fresh, unexpected choice) against
// any rival not already in the field, whatever its other merits.
const VERDICTS: Verdict[] = [
  {
    a: "psithurism",
    b: "aubade",
    winner: "aubade",
    reason:
      "Psithurism duplicates an existing entry, so it cannot be this " +
      "entry's fresh choice. Aubade is live and carries a precise, " +
      "tender dawn scene in one breath. A live word beats a dead one.",
  },
  {
    a: "psithurism",
    b: "serein",
    winner: "serein",
    reason:
      "Psithurism's sound-enacting edge is moot: it duplicates an " +
      "existing entry and fails freshness outright. Serein is live, " +
      "and its clear-sky evening rain is stranger and more surprising " +
      "than a wind sound — it beats psithurism on freshness and " +
      "matches it on charge.",
  },
  {
    a: "aubade",
    b: "serein",
    winner: "serein",
    reason:
      "Both are live, fresh, and scene-carrying, and both are six " +
      "bytes, so the tie-break cannot separate them — this pair must " +
      "be decided outright. It is decided on criteria 2 and 4: " +
      "serein names a rarer, more distinctive moment — rain falling " +
      "from a clear evening sky — whose paradox lands as surprise, " +
      "while aubade's dawn song, though lovely, is a familiar poetic " +
      "trope. Serein stands alone harder, so the pair is not a tie.",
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
  for (const c of CANDIDATES) {
    console.log(
      `${c.word}: ${wins.get(c.word) ?? 0} pairwise wins, ${byteSize(c.word)} bytes`,
    );
  }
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
