// Static sample content only; nothing on this page talks to the API yet.
export const SAMPLE = {
  graveyard: "hackathon-hauntings",
  name: "Weather or Not",
  repositoryUrl: "https://github.com/ghostwriter/weather-or-not",
  epitaph: "Accurate for exactly one neighbourhood.",
  description:
    "A weather app built in one weekend. It was accurate for exactly one neighbourhood, and only when the wind was right. Three teammates, zero sleep, one very committed bug.",
  language: "javascript",
  stars: "42",
  commits: "87",
};

export const GRAVEYARDS = [
  { value: "hackathon-hauntings", label: "Hackathon Hauntings" },
  { value: "weekend-experiments", label: "Weekend Experiments" },
  { value: "the-great-refactor", label: "The Great Refactor" },
];

export const LANGUAGES = [
  { value: "javascript", label: "JavaScript" },
  { value: "typescript", label: "TypeScript" },
  { value: "python", label: "Python" },
  { value: "rust", label: "Rust" },
  { value: "go", label: "Go" },
];

export const PREVIEW_PROJECT = {
  title: SAMPLE.name,
  period: "2023 — 2024",
  resurrected: false,
  epitaph: SAMPLE.epitaph,
  author: { initials: "GW", handle: "@ghostwriter" },
  flowers: 3,
};

export const PREVIEW_METADATA = [
  { type: "language", label: "JavaScript" },
  { type: "stars", label: SAMPLE.stars },
  { type: "commits", label: SAMPLE.commits },
];

export default function useBuryProjectController() {
  // Nothing is sent anywhere yet; this only stops the browser from reloading.
  function handleSubmit(event) {
    event.preventDefault();
  }

  return {
    sample: SAMPLE,
    graveyards: GRAVEYARDS,
    languages: LANGUAGES,
    previewProject: PREVIEW_PROJECT,
    previewMetadata: PREVIEW_METADATA,
    handleSubmit,
  };
}
