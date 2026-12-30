'use client';

import React, { useEffect, useState } from 'react';

interface HeadlinePhrase {
  primaryPart: string;
  secondaryPart: string;
}

// Concise, grounded phrases matched in length so they stay on 1 crisp line on desktop
const PHRASES: HeadlinePhrase[] = [
  { primaryPart: 'From idea ', secondaryPart: 'to code.' },
  { primaryPart: 'Zero setup ', secondaryPart: 'to live.' },
  { primaryPart: 'One tab ', secondaryPart: 'to shipped.' },
];

export default function TypewriterHeadline() {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [introReady, setIntroReady] = useState(false);

  const current = PHRASES[phraseIndex];
  const fullText = current.primaryPart + current.secondaryPart;

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (document.documentElement.dataset.cgIntro !== 'play') {
      setIntroReady(true);
      return;
    }

    let done = false;
    const unlock = () => {
      if (done) return;
      done = true;
      setIntroReady(true);
    };

    window.addEventListener('cg:intro-revealed', unlock, { once: true });
    const fallbackTimer = setTimeout(unlock, 3500);

    return () => {
      window.removeEventListener('cg:intro-revealed', unlock);
      clearTimeout(fallbackTimer);
    };
  }, []);

  useEffect(() => {
    if (!introReady) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setCharCount(fullText.length);
      return;
    }

    let timeout: ReturnType<typeof setTimeout>;

    if (!isDeleting && charCount < fullText.length) {
      timeout = setTimeout(() => setCharCount((c) => c + 1), 68);
    } else if (!isDeleting && charCount === fullText.length) {
      timeout = setTimeout(() => setIsDeleting(true), 2300);
    } else if (isDeleting && charCount > 0) {
      timeout = setTimeout(() => setCharCount((c) => c - 1), 34);
    } else if (isDeleting && charCount === 0) {
      timeout = setTimeout(() => {
        setIsDeleting(false);
        setPhraseIndex((idx) => (idx + 1) % PHRASES.length);
      }, 320);
    }

    return () => clearTimeout(timeout);
  }, [introReady, charCount, isDeleting, fullText.length]);

  const visiblePrimary = current.primaryPart.slice(
    0,
    Math.min(charCount, current.primaryPart.length)
  );
  const visibleSecondary =
    charCount > current.primaryPart.length
      ? current.secondaryPart.slice(0, charCount - current.primaryPart.length)
      : '';

  return (
    <h1 className="min-h-[2.2em] lg:min-h-[1.12em] text-5xl sm:text-6xl lg:text-[62px] font-bold tracking-[-0.035em] leading-[1.06] lg:whitespace-nowrap">
      <span className="text-zinc-950 dark:text-zinc-100">{visiblePrimary}</span>
      <span className="whitespace-nowrap text-zinc-800 dark:text-zinc-400">
        {visibleSecondary}
        <span
          aria-hidden="true"
          className="ml-1.5 inline-block h-[0.78em] w-[2.5px] translate-y-[0.06em] align-baseline bg-zinc-950 animate-terminal-cursor dark:bg-zinc-200"
        />
      </span>
    </h1>
  );
}
