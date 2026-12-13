import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/authContext";
import Header from "../components/Header";
import Footer from "../components/Footer";
import {
  Admin,
  BuryProject,
  CreateGraveyard,
  Dashboard,
  Explore,
  Graveyard,
  Guidelines,
  Home,
  HowItWorks,
  NotFound,
  Privacy,
  Project,
  Resurrected,
  SignIn,
  SignUp,
} from "./pages";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Header />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/resurrected" element={<Resurrected />} />
          <Route path="/how" element={<HowItWorks />} />
          <Route path="/guidelines" element={<Guidelines />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/bury-project" element={<BuryProject />} />
          <Route path="/create-graveyard" element={<CreateGraveyard />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/graveyard/:id" element={<Graveyard />} />
          <Route path="/graveyards/:id" element={<Graveyard />} />
          <Route path="/projects/:id" element={<Project />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Footer />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
