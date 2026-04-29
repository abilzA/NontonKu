import { Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import Login from "./pages/Login";
import Home from "./pages/Home";
import Detail from "./pages/Detail";
import AdminLogin from "./pages/AdminLogin";
import AdminPanel from "./pages/AdminPanel";
import UserDashboard from "./pages/UserDashboard"; // TAMBAHKAN

import { moviesData as defaultMovies } from "./pages/Home";

function App() {
  const [isLogin, setIsLogin] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [moviesData, setMoviesData] = useState([]);

  useEffect(() => {
    const status = localStorage.getItem("login");
    setIsLogin(status === "true");
    
    const adminStatus = localStorage.getItem("isAdmin");
    setIsAdmin(adminStatus === "true");
    
    const saved = localStorage.getItem("moviesData");
    if (saved) {
      setMoviesData(JSON.parse(saved));
    } else {
      setMoviesData(defaultMovies);
      localStorage.setItem("moviesData", JSON.stringify(defaultMovies));
    }
  }, []);

  return (
    <Routes>
      <Route path="/" element={isLogin ? <Home /> : <Navigate to="/login" />} />
      <Route path="/login" element={<Login setIsLogin={setIsLogin} />} />
      <Route path="/movie/:id" element={isLogin ? <Detail /> : <Navigate to="/login" />} />
      <Route path="/dashboard" element={isLogin ? <UserDashboard /> : <Navigate to="/login" />} /> {/* TAMBAHKAN */}
      <Route path="/admin-login" element={<AdminLogin setIsAdmin={setIsAdmin} />} />
      <Route 
        path="/admin" 
        element={
          isAdmin ? (
            <AdminPanel 
              setIsAdmin={setIsAdmin} 
              moviesData={moviesData}
              setMoviesData={setMoviesData}
            />
          ) : (
            <Navigate to="/admin-login" />
          )
        } 
      />
    </Routes>
  );
}

export default App;