import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState } from "react";
import Navbar from "./components/Navbar";
import Chatbot from "./components/Chatbot";
import ImpactTicker from "./components/ImpactTicker";
import Home from "./pages/Home";
import Donor from "./pages/Donor";
import NGO from "./pages/NGO";
import AvailableFoods from "./pages/AvailableFoods";
import TrustedNGOs from "./pages/TrustedNGOs";
import Dashboard from "./pages/Dashboard";
import Leaderboard from "./pages/Leaderboard";
import Chef from "./pages/Chef";

function App() {
  const [darkMode, setDarkMode] = useState(false);

  return (
    <BrowserRouter>
      <div className={darkMode ? "dark app" : "app"}>
        <ImpactTicker />
        <Navbar darkMode={darkMode} setDarkMode={setDarkMode} />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/donor" element={<Donor />} />
          <Route path="/ngo" element={<NGO />} />
          <Route path="/foods" element={<AvailableFoods />} />
          <Route path="/trusted-ngos" element={<TrustedNGOs />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="/chef" element={<Chef />} />
        </Routes>
        <Chatbot />
      </div>
    </BrowserRouter>
  );
}

export default App;






