const MAX = 84;

/** Captions of at most 84 characters, split between words and preferably at the end of a sentence. */
export function buildCues(timing) {
  const cues = [];
  for (const line of Object.values(timing.lines)) {
    let group = [];
    const flush = () => {
      if (!group.length) return;
      cues.push({
        start: line.start + group[0].start,
        end: line.start + group.at(-1).end,
        text: group.map((w) => w.text).join(' '),
      });
      group = [];
    };
    for (const word of line.words) {
      const length = [...group, word].map((w) => w.text).join(' ').length;
      if (length > MAX) flush();
      group.push(word);
      if (/[.?!]$/.test(word.text) && group.length > 3) flush();
    }
    flush();
  }
  return cues;
}

const stamp = (s) => {
  const ms = Math.round(s * 1000);
  const pad = (n, size = 2) => String(n).padStart(size, '0');
  return `${pad(Math.floor(ms / 3600000))}:${pad(Math.floor(ms / 60000) % 60)}:${pad(Math.floor(ms / 1000) % 60)}.${pad(ms % 1000, 3)}`;
};

export const toVtt = (cues) =>
  `WEBVTT\n\n${cues.map((c) => `${stamp(c.start)} --> ${stamp(c.end)}\n${c.text}\n`).join('\n')}`;
