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
// "susurrus" each came back with identical_text_of pointing at another
// account's earlier entry — the same word was already in the field, so
// each is effectively dead: a duplicate cannot be a fresh choice
// (criterion 4) and cannot stand alone as this entry's own pick.
//
// Third resubmit revision (R4): the standing entry "susurrus" is
// identical to an earlier entry by another account, so it is dead by
// the same freshness logic. Two new candidates enter the ranking:
// "psithurism" — the sound of wind in the trees — and "vellichor" —
// the strange wistfulness of used bookstores. Both are real single
// words, both carry a whole scene in one breath, and neither duplicates
// any of this entry's earlier picks. The pairwise ranking below is
// re-run with the susurrus collision included: psithurism takes both
// pairs and becomes the winner; vellichor is the backup.

import { mkdirSync, readFileSync, writeFileSync, chmodSync } from "node:fs";
import { join } from "node:path";

interface Candidate {
  word: string;
  // Why this word might win, in the judge's own terms.
  caseFor: string;
}

const CANDIDATES: Candidate[] = [
  {
    word: "susurrus",
    caseFor:
      "A soft whispering or rustling sound. The word enacts its meaning: " +
      "saying it produces the hush it names, so it lands in one breath " +
      "and stands alone. ELIMINATED on third resubmit: already entered " +
      "identically by another account (identical_text_of), so it is no " +
      "longer a fresh choice.",
  },
  {
    word: "vellichor",
    caseFor:
      "The strange wistfulness of used bookstores: shelves of books you " +
      "will never read, each holding a life you will not live. A precise, " +
      "aching mood in one word, and it stands alone — but the charge " +
      "leans on a niche scene, and the word itself is a recent coinage, " +
      "so its real-word footing is softer than an old dictionary word.",
  },
  {
    word: "psithurism",
    caseFor:
      "The sound of wind whispering through the trees. An old, real " +
      "dictionary word whose very spelling hisses and rustles — it " +
      "enacts the sound it names, lands in one breath, and carries a " +
      "whole outdoor scene (canopy, breeze, hush) with no explanation. " +
      "Strange to the eye, instantly felt once heard.",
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
// never decides here). Revised after the susurrus identical-text
// collision: susurrus is already entered word-for-word by another
// account, so it fails criterion 4 (fresh, unexpected choice) against
// any rival not already in the field, whatever its other merits.
const VERDICTS: Verdict[] = [
  {
    a: "susurrus",
    b: "vellichor",
    winner: "vellichor",
    reason:
      "Susurrus duplicates an existing entry, so it cannot be this " +
      "entry's fresh choice. Vellichor is live and carries a precise, " +
      "wistful scene in one breath. A live word beats a dead one.",
  },
  {
    a: "susurrus",
    b: "psithurism",
    winner: "psithurism",
    reason:
      "Susurrus's sound-enacting edge is moot: it duplicates an " +
      "existing entry and fails freshness outright. Psithurism is live, " +
      "and it enacts its own sound too — wind in leaves, spelled as a " +
      "hiss — so it matches susurrus on texture and beats it on " +
      "freshness.",
  },
  {
    a: "vellichor",
    b: "psithurism",
    winner: "psithurism",
    reason:
      "Both are live, fresh, and scene-carrying, so this pair must be " +
      "decided outright — an exact tie would go to the smaller text, " +
      "and vellichor (9 bytes) is smaller than psithurism (10). It is " +
      "decided on criteria 2 and 5: psithurism is an older dictionary " +
      "word whose sound performs its meaning for any listener, while " +
      "vellichor's wistfulness needs the used-bookstore scene to fully " +
      "land. Psithurism stands alone harder, so the pair is not a tie.",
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
