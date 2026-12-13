import "server-only";
import { randomInt } from "node:crypto";

/**
 * Follow-up codes look like "teal-river-swift-eagle-4821": easy to write down, and they
 * match followUpCodeSchema (four a-z words of 2 to 12 letters, then 4 digits).
 * The code is the only key to a reporter's chat, so it must be hard to guess:
 * 64^4 x 10,000 = about 168 billion codes, and failed lookups are rate-limited.
 */
const FIRST = [
  "amber", "azure", "bold", "brave", "bright", "calm", "clear", "cool", "coral", "crisp", "dawn", "deep",
  "eager", "early", "fair", "fresh", "gentle", "glad", "golden", "grand", "green", "happy", "honest", "jade",
  "keen", "kind", "light", "lively", "lucky", "lunar", "mellow", "mild", "misty", "noble", "olive", "open",
  "pearl", "plain", "proud", "quick", "quiet", "rapid", "ready", "royal", "ruby", "rustic", "safe", "sandy",
  "silver", "simple", "smooth", "solar", "steady", "still", "sunny", "swift", "teal", "tidy", "true", "vivid",
  "warm", "wild", "wise", "young",
];
const SECOND = [
  "anchor", "apple", "arrow", "badge", "bamboo", "beacon", "bird", "breeze", "bridge", "brook", "candle", "canyon",
  "cedar", "cloud", "comet", "coral", "creek", "dune", "eagle", "ember", "falcon", "fern", "field", "forest",
  "garden", "harbor", "hill", "island", "lake", "lantern", "leaf", "lotus", "maple", "meadow", "moon", "mountain",
  "ocean", "orchid", "otter", "palm", "panda", "path", "pebble", "pine", "planet", "pond", "rain", "reef",
  "river", "robin", "sail", "shell", "sky", "spring", "star", "stone", "stream", "sun", "tiger", "trail",
  "valley", "wave", "willow", "wind",
];

export function generateFollowUpCode(): string {
  const word = (list: string[]) => list[randomInt(list.length)];
  const n = randomInt(10000).toString().padStart(4, "0");
  return `${word(FIRST)}-${word(SECOND)}-${word(FIRST)}-${word(SECOND)}-${n}`;
}
