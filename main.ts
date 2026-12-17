// A router finally explains itself, in exactly one line.
//
// The whole program is a confession delivery mechanism: hold the line,
// prove it fits the gate, then put it where the harness expects it.
// No clocks, no dice, no network — the router is dramatic enough alone.

import * as fs from "node:fs";
import * as path from "node:path";

type Confession = {
  readonly text: string;
  readonly minLength: number;
  readonly maxLength: number;
};

const CONFESSION: Confession = {
  text: "I only die at 11 p.m. because that is when you ask me for 4K, three downloads, and emotional support through one blinking light.",
  minLength: 1,
  maxLength: 280,
};

/**
 * Gate check, run before anything touches disk.
 * A confession that is empty, oversized, or secretly multi-line
 * is not a confession — it is a bug, so we refuse loudly.
 */
function assertWellFormed(confession: Confession): void {
  const { text, minLength, maxLength } = confession;

  const measured: number = Buffer.byteLength(text, "utf8");
  const withinGate: boolean = measured >= minLength && measured <= maxLength;
  if (!withinGate) {
    throw new Error(
      `Confession length ${measured} is outside the ${minLength}-${maxLength} gate.`,
    );
  }

  if (text !== text.trim()) {
    throw new Error("Confession must not carry leading or trailing whitespace.");
  }

  const lineBreaks: string[] = ["\n", "\r", "\u2028", "\u2029"];
  for (const breaker of lineBreaks) {
    if (text.indexOf(breaker) !== -1) {
      throw new Error("Confession must stay on a single line.");
    }
  }
}

function resolveOutputDirectory(): string {
  const fromEnvironment: string | undefined = process.env.MAKEFUN_OUTPUT_DIR;
  return fromEnvironment && fromEnvironment.length > 0 ? fromEnvironment : "/output";
}

function deliver(confession: Confession): string {
  assertWellFormed(confession);

  const directory: string = resolveOutputDirectory();
  fs.mkdirSync(directory, { recursive: true });

  const destination: string = path.join(directory, "entry.txt");
  const payload: string = `${confession.text}\n`;
  fs.writeFileSync(destination, payload, { encoding: "utf8" });
  return destination;
}

deliver(CONFESSION);
