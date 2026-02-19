const quotes = [
  "The best among you are those who have the best manners and character. — Prophet Muhammad ﷺ",
  "Whoever fasts Ramadan out of faith and seeking reward, his past sins will be forgiven.",
  "Do not lose hope, nor be sad. — Quran 3:139",
  "Verily, with hardship comes ease. — Quran 94:6",
  "The month of Ramadan is the one in which the Quran was revealed. — Quran 2:185",
  "When Ramadan begins, the gates of Paradise are opened. — Prophet Muhammad ﷺ",
  "Speak good or remain silent. — Prophet Muhammad ﷺ",
  "Indeed, Allah is with the patient. — Quran 2:153",
  "The best of deeds are those done consistently, even if small. — Prophet Muhammad ﷺ",
  "Be in this world as if you were a stranger or a traveler. — Prophet Muhammad ﷺ",
];

export function getQuoteOfTheDay(): string {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  return quotes[dayOfYear % quotes.length];
}
