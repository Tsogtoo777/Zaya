import { readFileSync } from "node:fs";

const source = readFileSync("src/Vocabulary.tsx", "utf8");
const pattern = /\{en:"([^"]+)",mn:"([^"]*)",ipa:"([^"]*)",pos:"([^"]*)",example:"([^"]*)",translation:"([^"]*)",level:"(A0|A1|A2|B1|B2|C1)"\}/g;
const entries = [...source.matchAll(pattern)].map((m) => ({
  en: m[1], mn: m[2], ipa: m[3], pos: m[4],
  example: m[5], translation: m[6], level: m[7],
}));

if (entries.length === 0) {
  console.error("No vocabulary entries found. Check the Entry format.");
  process.exit(1);
}

const errors = [];
const seen = new Map();
for (const [index, word] of entries.entries()) {
  const label = `#${index + 1} ${word.en}`;
  for (const field of ["en", "mn", "ipa", "pos", "example", "translation", "level"]) {
    if (!word[field]?.trim()) errors.push(`${label}: missing ${field}`);
  }
  const normalized = word.en.trim().toLocaleLowerCase("en");
  if (seen.has(normalized)) {
    errors.push(`Duplicate English word "${word.en}" (entries ${seen.get(normalized)} and ${index + 1})`);
  } else {
    seen.set(normalized, index + 1);
  }
}

const counts = Object.fromEntries(["A0", "A1", "A2", "B1", "B2", "C1"].map(
  (level) => [level, entries.filter((word) => word.level === level).length]
));

console.log(`Vocabulary entries: ${entries.length}`);
console.log("CEFR distribution:", counts);
if (errors.length) {
  console.error(`Validation failed with ${errors.length} issue(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}
console.log("Vocabulary validation passed: required fields present, no duplicate English entries.");
