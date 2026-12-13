// Static sample content only; nothing on this page talks to the API yet.
export const SAMPLE = {
  title: "Hackathon Hauntings",
  description:
    "A resting place for weekend hacks that never saw a second commit. Every project here was built in the dark and abandoned at sunrise.",
  visibility: "public",
};

export const VISIBILITY_OPTIONS = [
  { value: "public", label: "Public — anyone can explore it" },
  { value: "private", label: "Private — only you can see it" },
];

export const PREVIEW_GRAVEYARD = {
  id: "preview",
  title: SAMPLE.title,
  description: SAMPLE.description,
  owner: { initials: "GW", handle: "ghostwriter" },
  count: 0,
};

export default function useCreateGraveyardController() {
  // Nothing is sent anywhere yet; this only stops the browser from reloading.
  function handleSubmit(event) {
    event.preventDefault();
  }

  return {
    sample: SAMPLE,
    visibilityOptions: VISIBILITY_OPTIONS,
    previewGraveyard: PREVIEW_GRAVEYARD,
    handleSubmit,
  };
}
