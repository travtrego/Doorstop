const KEYWORD_EMOJI: [RegExp, string][] = [
  [/\b(door|front door|back door)\b/i, '🚪'],
  [/\block/i, '🔒'],
  [/\bwindow/i, '🪟'],
  [/\bstove|oven/i, '🔥'],
  [/\boven/i, '🍽️'],
  [/\blight/i, '💡'],
  [/\blamp/i, '💡'],
  [/\bfan\b/i, '🌀'],
  [/\bac\b|air ?condition/i, '❄️'],
  [/\bheat(er|ing)?\b|thermostat/i, '🌡️'],
  [/\bgarage/i, '🚗'],
  [/\bcar\b|keys?\b/i, '🔑'],
  [/\bwallet/i, '👛'],
  [/\bphone/i, '📱'],
  [/\blaptop|computer/i, '💻'],
  [/\bbag|backpack/i, '🎒'],
  [/\bcoffee/i, '☕'],
  [/\bwater/i, '💧'],
  [/\bfaucet|sink|tap\b/i, '🚰'],
  [/\bplant|water.*plant/i, '🪴'],
  [/\bpet|dog|cat|feed/i, '🐾'],
  [/\bbaby|kids?\b/i, '🍼'],
  [/\btrash|garbage|bin/i, '🗑️'],
  [/\bmail|package/i, '📬'],
  [/\balarm|security/i, '🚨'],
  [/\bcandle/i, '🕯️'],
  [/\biron\b/i, '🔌'],
  [/\bwallet|purse/i, '👛'],
  [/\bglasses|sunglasses/i, '🕶️'],
  [/\bumbrella|rain/i, '☂️'],
  [/\bcharger|charging/i, '🔌'],
  [/\bmedicine|pills?/i, '💊'],
  [/\bgym|workout/i, '🏋️'],
  [/\btv|television/i, '📺'],
  [/\boutlet|plug/i, '🔌'],
  [/\bcurtain|blinds/i, '🪟'],
  [/\bgas\b/i, '⛽'],
];

const FALLBACKS = ['✅', '📌', '🧾', '🗒️'];

export function emojiForLabel(label: string): string {
  for (const [pattern, emoji] of KEYWORD_EMOJI) {
    if (pattern.test(label)) return emoji;
  }
  let hash = 0;
  for (let i = 0; i < label.length; i++) hash = (hash * 31 + label.charCodeAt(i)) >>> 0;
  return FALLBACKS[hash % FALLBACKS.length];
}
