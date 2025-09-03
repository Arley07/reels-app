import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import ReelsPlayer from "./components/ReelsPlayer";
import ReelsAdmin from "./components/ReelsAdmin";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<ReelsPlayer />} />
        <Route path="/admin/reels" element={<ReelsAdmin />} />
      </Routes>
    </Router>
  );
}

export default App;
