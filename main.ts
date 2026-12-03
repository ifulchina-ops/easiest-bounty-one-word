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
// Resubmit revision: the first submission's word, "apricity", came back
// with identical_text_of pointing at another account's earlier entry —
// the exact same word was already in the field, so that entry is
// effectively dead: a duplicate cannot be a fresh choice (criterion 4)
// and cannot stand alone as this entry's own pick. The pairwise ranking
// below is therefore re-run with that fact included: apricity now loses
// to both rivals on freshness, and the previous runner-up, "zugzwang",
// becomes the pairwise winner. "susurrus" remains the next backup.
//
// Second resubmit revision: "zugzwang" then ALSO came back with
// identical_text_of (another account had entered it earlier), so it is
// dead by the same freshness logic. Re-running the ranking with both
// collisions included leaves "susurrus" as the only live candidate —
// and it is a strong one on its own terms: a word that enacts its
// meaning in one breath and stands alone with no explanation. It
// becomes the pairwise winner below.

import { mkdirSync, readFileSync, writeFileSync, chmodSync } from "node:fs";
import { join } from "node:path";

interface Candidate {
  word: string;
  // Why this word might win, in the judge's own terms.
  caseFor: string;
}

const CANDIDATES: Candidate[] = [
  {
    word: "apricity",
    caseFor:
      "The warmth of the sun in winter. A whole felt scene in one word: " +
      "cold air, low light, heat arriving on skin. Everyone has felt it, " +
      "almost no one has a word for it, so it lands with beauty and the " +
      "surprise of recognition at once. It needs no context to hit. " +
      "ELIMINATED on resubmit: already entered identically by another " +
      "account (identical_text_of), so it is no longer a fresh choice.",
  },
  {
    word: "zugzwang",
    caseFor:
      "Chess: the compulsion to move when every legal move makes your " +
      "position worse. Strangeness and power in one harsh, memorable " +
      "sound, and a whole drama of trapped agency — but the full charge " +
      "needs the chess idea behind it. ELIMINATED on second resubmit: " +
      "also already entered identically by another account " +
      "(identical_text_of), so it too is no longer a fresh choice.",
  },
  {
    word: "susurrus",
    caseFor:
      "A soft whispering or rustling sound. The word enacts its meaning: " +
      "saying it produces the hush it names, so it lands in one breath " +
      "and stands alone. Beautiful, but semantically thinner than a " +
      "word that carries a scene or a stake.",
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
// never decides here). Revised after TWO identical-text collisions:
// apricity and zugzwang are both already entered word-for-word by other
// accounts, so each fails criterion 4 (fresh, unexpected choice)
// against a rival that is not already in the field, whatever its other
// merits. Susurrus is the only candidate not already in the field.
const VERDICTS: Verdict[] = [
  {
    a: "apricity",
    b: "zugzwang",
    winner: "zugzwang",
    reason:
      "Both words are already in the field identically, so neither can " +
      "be this entry's fresh choice; on stakes alone zugzwang takes " +
      "the pair, but the win is moot — a dead word cannot be picked.",
  },
  {
    a: "apricity",
    b: "susurrus",
    winner: "susurrus",
    reason:
      "Apricity duplicates an existing entry, while susurrus is not " +
      "already in the field and enacts its own meaning in one breath. " +
      "A live word beats a dead, lovelier one.",
  },
  {
    a: "zugzwang",
    b: "susurrus",
    winner: "susurrus",
    reason:
      "Zugzwang's stakes edge is moot: it duplicates an existing " +
      "entry, so it fails freshness outright. Susurrus is live, and " +
      "its sound enacts its meaning — texture that stands alone.",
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
