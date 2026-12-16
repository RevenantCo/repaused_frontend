import InfoPage, { InlineLink, List, Term } from "../../../components/InfoPage";

const sections = [
  {
    id: "browsing",
    title: "Browsing without an account",
    content: (
      <>
        <p>
          Anyone can explore public graveyards and read the projects buried in
          them. Each project shows its epitaph, its cause of death, the details
          imported from GitHub, how many flowers it has received, and whether it
          can be resurrected.
        </p>
        <p>
          Private graveyards, and the projects inside them, are visible only to
          their owner.
        </p>
      </>
    ),
  },
  {
    id: "account",
    label: "Step 1",
    title: "Create an account",
    content: (
      <>
        <p>
          Sign up with your name, a nickname, your email, your GitHub username
          and a password. Nicknames and GitHub usernames are unique, and the
          sign-up form lets you check whether one is taken before you submit.
        </p>
        <p>
          You log in with your nickname and password. You can update your name,
          email and GitHub username later, or delete your account. See the{" "}
          <InlineLink to="/privacy">privacy page</InlineLink> for what deletion
          means.
        </p>
      </>
    ),
  },
  {
    id: "graveyard",
    label: "Step 2",
    title: "Open a graveyard",
    content: (
      <>
        <p>
          A graveyard groups your dead projects. Give it a name (up to 150
          characters) and a short description, then choose who can visit:
        </p>
        <List>
          <li>
            <Term>Public</Term> graveyards appear in Explore for everyone.
          </li>
          <li>
            <Term>Private</Term> graveyards stay yours.
          </li>
        </List>
        <p>
          You can own as many graveyards as you like and change their details
          later.
        </p>
      </>
    ),
  },
  {
    id: "bury",
    label: "Step 3",
    title: "Bury a project",
    content: (
      <>
        <p>
          Pick one of your graveyards, name the project, carve a one-line
          epitaph, and write its cause of death: what killed it, what it almost
          became, and who was there.
        </p>
        <p>
          If the project lives on GitHub, paste the repository URL. RePaused
          imports the README, repository name and description, stars, main
          language, creation date and last commit date. The commit count is
          typed in by hand.
        </p>
        <p>
          Everything imported stays editable. The automatic import only fills
          fields that are empty or still hold the last imported value, so your
          own edits are safe. Pressing <Term>Import / re-import</Term> replaces
          the imported fields with GitHub’s current values.
        </p>
      </>
    ),
  },
  {
    id: "resurrection",
    title: "Resurrection and prayers",
    content: (
      <>
        <p>
          Resurrection is <Term>off by default</Term>. While it is off, nobody
          can ask to continue your project.
        </p>
        <p>
          If you turn it on, signed-in visitors can send a prayer: a request,
          with a message, to continue the project as a fork. Incoming prayers
          show up in your dashboard, and you accept or reject each one. You can
          switch resurrection off again at any time.
        </p>
        <p>
          RePaused records your decision. The forking itself, and any licensing
          questions, happen on GitHub.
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
          Signed-in users can leave flowers on a project to show they would like
          to see it come back. Each person can give a project one flower, and
          the flower count is visible to everyone.
        </p>
        <p>
          The projects you have flowered are collected in your dashboard so you
          can keep track of what you care about.
        </p>
      </>
    ),
  },
  {
    id: "dashboard",
    title: "Your dashboard",
    content: (
      <>
        <p>Your dashboard has three places to look:</p>
        <List>
          <li>
            <Term>Your graveyards and projects</Term>, with edit controls that
            only you see.
          </li>
          <li>
            <Term>Incoming prayers</Term> on projects where resurrection is on.
          </li>
          <li>
            <Term>Flowered projects</Term> you have given flowers to.
          </li>
        </List>
      </>
    ),
  },
  {
    id: "moderation",
    title: "Visibility and moderation",
    content: (
      <>
        <p>
          Admins can hide, archive or restore graveyards and projects. Hidden
          and archived content disappears from public listings but is not
          deleted, and its owner can still see it in their dashboard.
        </p>
        <p>
          Admins can also see a list of active users with their name, nickname
          and GitHub username. The{" "}
          <InlineLink to="/guidelines">community guidelines</InlineLink> explain
          what moderation is for.
        </p>
      </>
    ),
  },
];

export default function HowItWorksView() {
  return (
    <InfoPage
      eyebrow="The basics"
      title="How RePaused works"
      intro="RePaused is a place to lay abandoned projects to rest, and to give the ones worth saving a chance at a second life."
      sections={sections}
      related={[
        { to: "/guidelines", label: "Community guidelines" },
        { to: "/privacy", label: "Privacy" },
      ]}
    />
  );
}