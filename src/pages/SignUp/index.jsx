import SignUpController from "./controller";
import SignUpView from "./view";

export default function SignUp() {
  const controller = SignUpController();
  return <SignUpView {...controller} />;
}
