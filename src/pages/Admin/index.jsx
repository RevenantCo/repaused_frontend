import useAdminController from "./controller";
import AdminView from "./view";

export default function Admin() {
  const controller = useAdminController();
  return <AdminView {...controller} />;
}
