'use client';
// For lms.wefik.in (Next.js). Copy this file with wefik-player.js, sources.js and gate.js into the LMS.
import { useEffect, useRef } from 'react';

type Question = { q: string; options: string[] };
type Marked = { score: number; passed: boolean; results: { correct: boolean; answer: number; why: string }[] };
type Progress = { segments: [number, number][]; positionSec: number; durationSec: number; furthestSec: number };
type Lesson = {
  title: string; youtubeId: string; captions?: string; poster?: string; task?: string; next?: boolean;
  furthest?: number; watched?: boolean; quiz: { passPercent: number; questions: Question[] };
};
type Props = {
  lesson: Lesson;
  /** Marks the answers on the server, so the right answers are never sent to the browser early. */
  checkQuiz: (answers: number[]) => Promise<Marked>;
  onProgress: (progress: Progress) => void;
  onWatched: () => void;
  onQuiz: (result: { score: number; passed: boolean }) => void;
  onNext?: () => void;
};

export function WefikPlayer({ lesson, ...handlers }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const latest = useRef(handlers);
  latest.current = handlers;

  useEffect(() => {
    let player: HTMLElement | undefined;
    let gone = false;
    void import('./wefik-player.js').then(() => {
      if (gone || !box.current) return;
      player = document.createElement('wefik-player');
      Object.assign(player, { checkQuiz: (answers: number[]) => latest.current.checkQuiz(answers), lesson: { ...lesson } });
      const on = (name: string, run: (detail: never) => void) => player?.addEventListener(`wefik:${name}`, (e) => run((e as CustomEvent).detail as never));
      on('progress', (d) => latest.current.onProgress(d));
      on('watched', () => latest.current.onWatched());
      on('quiz', (d) => latest.current.onQuiz(d));
      on('next', () => latest.current.onNext?.());
      box.current.replaceChildren(player);
    });
    return () => { gone = true; player?.remove(); };
    // A new video means a new player. Other changes must not restart the lesson.
  }, [lesson.youtubeId]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div ref={box} />;
}
