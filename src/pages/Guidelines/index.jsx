import InfoPage, { ContactLink, InlineLink, List, Term } from "../../../components/InfoPage";

const sections = [
  {
    id: "belongs",
    title: "What belongs here",
    content: (
      <>
        <p>
          RePaused is for projects that have genuinely stopped: side projects,
          hackathon builds, abandoned startups, half-finished experiments.
        </p>
        <List>
          <li>
            Bury projects you built, co-built, or have permission to share.
            Please don’t bury someone else’s repository.
          </li>
          <li>
            Bury projects that are no longer active. This isn’t a place to
            promote something you are still shipping.
          </li>
          <li>No spam, advertising or duplicate listings.</li>
        </List>
      </>
    ),
  },
  {
    id: "writing",
    title: "Epitaphs and causes of death",
    content: (
      <>
        <p>
          Funny, wistful and dramatic are all welcome. Roast your own code as
          much as you like.
        </p>
        <List>
          <li>
            Don’t harass, threaten or demean anyone, and don’t use hateful or
            sexually explicit content, or anything illegal.
          </li>
          <li>
            Be careful when explaining what killed a project. Describe what
            happened without blaming or naming collaborators.
          </li>
          <li>
            Keep other people’s personal information, such as emails, phone
            numbers or private messages, out of what you write.
          </li>
        </List>
      </>
    ),
  },
  {
    id: "github",
    title: "GitHub imports",
    content: (
      <>
        <p>
          Importing works with public repositories. RePaused copies in the
          README and other metadata as it is, so before you bury a project:
        </p>
        <List>
          <li>
            Check the README for API keys, tokens, personal details or anything
            else you wouldn’t want on a public page. Imported text is shown as
            written unless you edit it.
          </li>
          <li>
            Imported text keeps the license of the repository it came from. You
            are responsible for what appears on your project’s page.
          </li>
          <li>
            You can edit every imported value. Use that to correct mistakes, not
            to mislead, for example by inflating stars or commits.
          </li>
        </List>
      </>
    ),
  },
  {
    id: "resurrection",
    title: "Resurrection and prayers",
    content: (
      <>
        <p>
          <Term>If you own a project:</Term> only enable resurrection if you are
          happy for someone to continue it. You decide on every prayer, and
          accepting or rejecting one is always your call.
        </p>
        <p>
          <Term>If you are sending a prayer:</Term> say who you are and what you
          want to do with the project. Write one thoughtful message. If the
          owner rejects it, accept that and don’t keep asking.
        </p>
        <p>
          An accepted prayer doesn’t change a repository’s license or give
          anyone rights the license doesn’t already give.
        </p>
      </>
    ),
  },
  {
    id: "flowers",
    title: "Flowers",
    content: (
      <>
        <p>
          Flowers should mean real interest. Don’t create extra accounts or
          trade flowers to push a project’s count up.
        </p>
      </>
    ),
  },
  {
    id: "moderation",
    title: "Moderation",
    content: (
      <>
        <p>
          Admins can hide, archive or restore graveyards and projects that break
          these guidelines. Moderation never deletes anything: hidden and
          archived content is removed from public view, and its owner can still
          see it in their dashboard.
        </p>
        <p>
          Content may also be hidden while it is being reviewed. If you think a
          decision was a mistake, write to us and we’ll take another look.
        </p>
      </>
    ),
  },
  {
    id: "report",
    title: "Reporting a problem",
    content: (
      <>
        <p>
          If you see something that doesn’t belong here, or something of yours
          has been hidden and you don’t know why, email <ContactLink /> with a
          link to the graveyard or project.
        </p>
        <p>
          For how your information is handled, see the{" "}
          <InlineLink to="/privacy">privacy page</InlineLink>.
        </p>
      </>
    ),
  },
];

export default function GuidelinesView() {
  return (
    <InfoPage
      eyebrow="House rules"
      title="Community guidelines"
      intro="RePaused only works if burying a project stays fun, honest and kind. These are the rules of the cemetery."
      showUpdated
      sections={sections}
      related={[
        { to: "/how-it-works", label: "How it works" },
        { to: "/privacy", label: "Privacy" },
      ]}
    />
  );
}