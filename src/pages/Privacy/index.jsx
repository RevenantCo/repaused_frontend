import InfoPage, { ContactLink, InlineLink, List, Term } from "../../../components/InfoPage";

const sections = [
  {
    id: "summary",
    title: "The short version",
    content: (
      <List>
        <li>
          We collect what an account needs: your name, nickname, email, GitHub
          username and password.
        </li>
        <li>
          Your password is stored only as a salted hash. Your email is never
          shown on public pages.
        </li>
        <li>
          Other visitors see your nickname next to the graveyards and projects
          you publish. Private graveyards are visible only to you and to admins
          moderating the site.
        </li>
        <li>
          Deleting your account is a soft delete: you disappear from the
          platform, and your data is kept rather than erased immediately.
        </li>
        <li>We don’t sell your data.</li>
      </List>
    ),
  },
  {
    id: "collect",
    title: "What we collect",
    content: (
      <>
        <p>
          <Term>Account details.</Term> Your name, nickname, email, GitHub
          username and password. The password is stored as a salted hash, never
          as plain text.
        </p>
        <p>
          <Term>Content you create.</Term> Your graveyards and projects,
          including epitaphs, descriptions and the GitHub information you import
          or edit. Also the prayers you send (message, status and date) and the
          flowers you give.
        </p>
        <p>
          <Term>Sign-in information.</Term> When you log in, a token is kept in
          your browser so the site can recognise you on authenticated pages.
        </p>
      </>
    ),
  },
  {
    id: "visibility",
    title: "Who can see what",
    content: (
      <>
        <p>
          <Term>Everyone</Term> can see the content of public graveyards and
          projects, the nickname of the person who published them, and flower
          counts.
        </p>
        <p>
          <Term>Project owners</Term> can see prayers sent to their projects,
          including the sender and their message.
        </p>
        <p>
          <Term>Admins</Term> can see a list of active users showing name,
          nickname and GitHub username, and can see every graveyard and project
          to moderate it, including private, hidden and archived ones. The
          admin user list does not include emails or passwords.
        </p>
        <p>
          <Term>Only you</Term> can see your email address and the list of
          projects you have given flowers to.
        </p>
      </>
    ),
  },
  {
    id: "github",
    title: "GitHub",
    content: (
      <>
        <p>
          When you import a repository, the URL you paste is used to fetch that
          repository’s public information from GitHub. Only public repositories
          can be imported, and RePaused never asks for your GitHub password.
        </p>
        <p>
          The GitHub username you give at sign-up is stored on your account and
          checked for uniqueness. It is used to identify accounts and is shown
          to admins.
        </p>
      </>
    ),
  },
  {
    id: "use",
    title: "How we use your information",
    content: (
      <List>
        <li>To create your account and keep you signed in.</li>
        <li>To show your graveyards, projects, prayers and flowers where they belong.</li>
        <li>To moderate content under the community guidelines.</li>
        <li>To keep the site secure and working.</li>
      </List>
    ),
  },
  {
    id: "security",
    title: "Keeping it safe",
    content: (
      <>
        <p>
          Passwords are salted and hashed, and actions on your account require a
          valid sign-in token. No system is perfectly secure, so use a password
          you don’t use anywhere else.
        </p>
      </>
    ),
  },
  {
    id: "deleting",
    title: "Deleting your account",
    content: (
      <>
        <p>
          You can delete your account from your profile. Deletion is soft: your
          account is archived, you can no longer sign in, and you disappear from
          the platform, but your data is not irrecoverably erased right away.
        </p>
        <p>
          If you want your data permanently erased, email <ContactLink /> from
          the address on your account.
        </p>
      </>
    ),
  },
  {
    id: "choices",
    title: "Your choices",
    content: (
      <List>
        <li>Update your name, email and GitHub username at any time.</li>
        <li>Keep a graveyard private so only you and moderating admins can see it.</li>
        <li>Edit or correct anything you imported from GitHub.</li>
        <li>Ask for a copy of your data or for its permanent erasure by email.</li>
      </List>
    ),
  },
  {
    id: "changes",
    title: "Changes and contact",
    content: (
      <>
        <p>
          If this policy changes in a way that matters, we’ll update the date at
          the top of this page. Questions can go to <ContactLink />.
        </p>
        <p>
          See also the{" "}
          <InlineLink to="/guidelines">community guidelines</InlineLink>.
        </p>
      </>
    ),
  },
];

export default function PrivacyView() {
  return (
    <InfoPage
      eyebrow="Your data"
      title="Privacy"
      intro="What RePaused collects, who can see it, and what you can do about it, in plain language."
      showUpdated
      sections={sections}
      related={[
        { to: "/how-it-works", label: "How it works" },
        { to: "/guidelines", label: "Community guidelines" },
      ]}
    />
  );
}