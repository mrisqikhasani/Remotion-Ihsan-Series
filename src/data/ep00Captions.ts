import type { Caption } from "@remotion/captions";

export type WhisperWordSegment = {
  readonly word: string;
  readonly start: number; // seconds
  readonly end: number; // seconds
  readonly probability?: number;
};

export type WhisperJsonOutput = {
  readonly segments?: ReadonlyArray<{
    readonly words?: ReadonlyArray<WhisperWordSegment>;
  }>;
  readonly words?: ReadonlyArray<WhisperWordSegment>;
};

/**
 * Adapter to convert raw OpenAI/faster-whisper `--output_format json` word timestamps
 * directly into Remotion `@remotion/captions` Caption[] items.
 */
export function fromWhisperJson(whisperJson: WhisperJsonOutput): Caption[] {
  const rawWords: WhisperWordSegment[] =
    whisperJson.words && whisperJson.words.length > 0
      ? [...whisperJson.words]
      : (whisperJson.segments ?? []).flatMap((seg) => seg.words ?? []);

  return rawWords.map((w, idx) => {
    const clean = w.word.trim();
    const startMs = Math.round(w.start * 1000);
    const endMs = Math.round(w.end * 1000);
    return {
      text: idx === 0 ? clean : ` ${clean}`,
      startMs,
      endMs,
      timestampMs: Math.round((startMs + endMs) * 0.5),
      confidence: w.probability ?? 1,
    };
  });
}

export type CaptionPageBlock = {
  readonly id: string;
  readonly beat: 1 | 2 | 3 | 4 | 5;
  readonly highlightColor: "#00D4FF" | "#FF9E44" | "#D9383A" | "#00FFAA";
  readonly words: Caption[];
};

function buildWordTimings(
  phrase: string,
  startFrame: number,
  endFrame: number,
  fps = 30,
): Caption[] {
  const tokens = phrase.trim().split(/\s+/);
  const startMs = Math.round((startFrame / fps) * 1000);
  const endMs = Math.round((endFrame / fps) * 1000);
  const totalChars = tokens.reduce((acc, t) => acc + Math.max(t.length, 2), 0);
  let cursorMs = startMs;

  return tokens.map((token, index) => {
    const weight = Math.max(token.length, 2) / totalChars;
    const duration =
      index === tokens.length - 1
        ? Math.max(endMs - cursorMs, 80)
        : Math.max(Math.round((endMs - startMs) * weight), 80);
    const wStart = cursorMs;
    const wEnd = Math.min(endMs, wStart + duration);
    cursorMs = wEnd;

    return {
      text: index === 0 ? token : ` ${token}`,
      startMs: wStart,
      endMs: wEnd,
      timestampMs: Math.round((wStart + wEnd) * 0.5),
      confidence: 1,
    };
  });
}

/**
 * Placeholder Indonesian ("aku-kamu") kinetic caption blocks timed to all 5 beats.
 * Ready to be swapped 1:1 with `fromWhisperJson(...)` once ElevenLabs VO is mastered.
 */
export const EP00_CAPTION_BLOCKS: CaptionPageBlock[] = [
  // Beat 1: Frames 1–150 (Hook)
  {
    id: "beat1-hook-a",
    beat: 1,
    highlightColor: "#00D4FF",
    words: buildWordTimings("Gelas ini jalan sendiri di mejaku...", 26, 92),
  },
  {
    id: "beat1-hook-b",
    beat: 1,
    highlightColor: "#D9383A",
    words: buildWordTimings("ulah hantu tengah malam?", 95, 144),
  },

  // Beat 2: Frames 151–450 (Twist — pauses 202..224 for glasses push + "TING!")
  {
    id: "beat2-twist-a",
    beat: 2,
    highlightColor: "#FF9E44",
    words: buildWordTimings("Santai, bukan mistis...", 156, 202),
  },
  {
    id: "beat2-twist-b",
    beat: 2,
    highlightColor: "#00D4FF",
    words: buildWordTimings(
      "udara di bawah gelas memuai kena uap panas laptopku!",
      226,
      350,
    ),
  },
  {
    id: "beat2-twist-c",
    beat: 2,
    highlightColor: "#00FFAA",
    words: buildWordTimings("Bantalan tipis air bikin gesekannya nyaris nol.", 356, 442),
  },

  // Beat 3: Frames 451–780 (Intro)
  {
    id: "beat3-intro-a",
    beat: 3,
    highlightColor: "#00D4FF",
    words: buildWordTimings(
      "Kenalin, aku Ihsan—anak 11 SMA jurusanIPA yang nggak bisa tidur",
      462,
      612,
    ),
  },
  {
    id: "beat3-intro-b",
    beat: 3,
    highlightColor: "#FF9E44",
    words: buildWordTimings(
      "sebelum bongkar fisika, kimia, dan code system di balik hal aneh.",
      618,
      770,
    ),
  },

  // Beat 4: Frames 781–1050 (Mystery & Science)
  {
    id: "beat4-mystery-a",
    beat: 4,
    highlightColor: "#00FFAA",
    words: buildWordTimings(
      "Dari reaksi menyala sampai sensor ngaco yang aneh,",
      792,
      890,
    ),
  },
  {
    id: "beat4-mystery-b",
    beat: 4,
    highlightColor: "#00D4FF",
    words: buildWordTimings(
      "tiap misteri punya logika yang bisa kamu buktikan.",
      900,
      980,
    ),
  },

  // Beat 5: Frames 1051–1260 (Outro CTA)
  {
    id: "beat5-cta-a",
    beat: 5,
    highlightColor: "#FF9E44",
    words: buildWordTimings("Siap pecahin kasus pertama bareng aku?", 1068, 1138),
  },
  {
    id: "beat5-cta-b",
    beat: 5,
    highlightColor: "#D9383A",
    words: buildWordTimings("Ikuti sekarang—eksperimen dimulai!", 1142, 1215),
  },
];

export const EP00_ALL_WORDS: Caption[] = EP00_CAPTION_BLOCKS.flatMap((b) => b.words);

/**
 * Deterministic check for whether Raka is speaking at `frame` and which vowel shape dominates.
 */
export function getLipSyncWeights(frame: number, fps = 30): { talkA: number; talkO: number } {
  const currentMs = (frame / fps) * 1000;
  const activeWord = EP00_ALL_WORDS.find(
    (w) => currentMs >= w.startMs && currentMs <= w.endMs,
  );

  if (!activeWord) {
    return { talkA: 0, talkO: 0 };
  }

  const wordDuration = Math.max(activeWord.endMs - activeWord.startMs, 1);
  const progress = (currentMs - activeWord.startMs) / wordDuration;
  // Smooth syllable envelope (0 at word edges, peak in middle)
  const envelope = Math.sin(progress * Math.PI);

  const lower = activeWord.text.toLowerCase();
  const hasRoundVowel = /[ou]/.test(lower);
  const pulseA = 0.55 + 0.45 * Math.abs(Math.sin(frame * 0.62));
  const pulseO = 0.5 + 0.5 * Math.abs(Math.cos(frame * 0.48));

  if (hasRoundVowel) {
    return {
      talkA: Number((envelope * 0.28 * pulseA).toFixed(3)),
      talkO: Number((envelope * 0.78 * pulseO).toFixed(3)),
    };
  }

  return {
    talkA: Number((envelope * 0.82 * pulseA).toFixed(3)),
    talkO: Number((envelope * 0.22 * pulseO).toFixed(3)),
  };
}
