import React, { useState, useEffect } from 'react';

export default function TypewriterPlaceholder({ lang = 'en', onTextChange }) {
  const phrasesEn = [
    'Search "Bathroom deep cleaning"...',
    'Search "Pipe leakage fix"...',
    'Search "Interior wall painting"...',
    'Search "Sofa & carpet shampoo"...',
    'Search "Kitchen chimney cleaning"...',
    'Search "Switch & socket repair"...',
  ];

  const phrasesTa = [
    '"குளியலறை முழு சுத்தம்" தேடுங்கள்...',
    '"குழாய் கசிவு சரிசெய்தல்" தேடுங்கள்...',
    '"சுவர் பெயிண்டிங் வேலை" தேடுங்கள்...',
    '"சோபா ஷாம்பு வாஷ்" தேடுங்கள்...',
    '"சமையலறை தூய்மைப்பணி" தேடுங்கள்...',
    '"மின் வயரிங் வேலை" தேடுங்கள்...',
  ];

  const phrases = lang === 'ta' ? phrasesTa : phrasesEn;
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [displayedText, setDisplayedText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentFullText = phrases[phraseIdx % phrases.length];
    let timer;

    if (!isDeleting) {
      if (displayedText.length < currentFullText.length) {
        timer = setTimeout(() => {
          setDisplayedText(currentFullText.slice(0, displayedText.length + 1));
        }, 50);
      } else {
        timer = setTimeout(() => setIsDeleting(true), 2000);
      }
    } else {
      if (displayedText.length > 0) {
        timer = setTimeout(() => {
          setDisplayedText(displayedText.slice(0, -1));
        }, 30);
      } else {
        setIsDeleting(false);
        setPhraseIdx((prev) => (prev + 1) % phrases.length);
      }
    }

    return () => clearTimeout(timer);
  }, [displayedText, isDeleting, phraseIdx, phrases]);

  return displayedText;
}
