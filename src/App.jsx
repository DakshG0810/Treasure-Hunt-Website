import { Routes, Route } from "react-router-dom";
import Layout from "./layout/Layout";
import Play from "./pages/Play";
import Admin from "./pages/Admin";

function Home() {
  return (
    <div>
      <h1>🏠 HOME PAGE</h1>
      <p>Scan your team QR to begin.</p>
    </div>
  );
}

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/play" element={<Play />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </Layout>
  );
}

export default App;