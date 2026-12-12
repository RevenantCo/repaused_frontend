import SignInController from "./controller";
import SignInView from "./view";

export default function SignIn() {
  const controller = SignInController();
  return <SignInView {...controller} />;
}
