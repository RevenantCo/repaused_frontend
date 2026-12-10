import { BrowserRouter, Routes, Route } from "react-router-dom";
import SignUp from "./signUp";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/signup" element={<SignUp />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
