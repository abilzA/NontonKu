import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

function Login({ setIsLogin }) {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState("");
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const savedUsers = localStorage.getItem("users");
    if (savedUsers) {
      setUsers(JSON.parse(savedUsers));
    }
  }, []);

  const handleLogin = () => {
    setError("");
    
    if (!username.trim()) {
      setError("Masukkan username!");
      return;
    }

    const existingUser = users.find(u => u.username.toLowerCase() === username.toLowerCase());
    
    if (existingUser) {
      localStorage.setItem("login", "true");
      localStorage.setItem("user", existingUser.username);
      localStorage.setItem("currentUserId", existingUser.id);
      setIsLogin(true);
      navigate("/");
    } else {
      const newUser = { 
        id: Date.now(),
        username: username.trim(), 
        email: email.trim() || `${username.trim().toLowerCase()}@example.com`, 
        joined: new Date().toISOString(),
        avatar: "👤"
      };
      const newUsers = [...users, newUser];
      setUsers(newUsers);
      localStorage.setItem("users", JSON.stringify(newUsers));
      localStorage.setItem("login", "true");
      localStorage.setItem("user", newUser.username);
      localStorage.setItem("currentUserId", newUser.id);
      setIsLogin(true);
      navigate("/");
    }
  };

  const handleRegister = () => {
    setError("");
    
    if (!username.trim()) {
      setError("Masukkan username!");
      return;
    }
    
    if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
      setError("Username sudah digunakan!");
      return;
    }
    
    const newUser = { 
      id: Date.now(),
      username: username.trim(), 
      email: email.trim() || `${username.trim().toLowerCase()}@example.com`,
      joined: new Date().toISOString(),
      avatar: "👤"
    };
    
    const newUsers = [...users, newUser];
    setUsers(newUsers);
    localStorage.setItem("users", JSON.stringify(newUsers));
    localStorage.setItem("login", "true");
    localStorage.setItem("user", newUser.username);
    localStorage.setItem("currentUserId", newUser.id);
    setIsLogin(true);
    navigate("/");
  };

  const toggleMode = () => {
    setIsRegister(!isRegister);
    setError("");
    setUsername("");
    setEmail("");
  };

  const handleGuestLogin = () => {
    localStorage.setItem("login", "true");
    localStorage.setItem("user", "Guest");
    localStorage.setItem("currentUserId", "guest");
    setIsLogin(true);
    navigate("/");
  };

  return (
    <div className="login-body">
      <div className="login-bg">
        <div className="login-bg-gradient"></div>
      </div>

      <motion.div 
        className="login-container"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <motion.div 
          className="login-logo"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring" }}
        >
          🎬
        </motion.div>
        
        <h1>NontonKu</h1>
        
        <p className="login-subtitle">
          {isRegister ? "Buat akun baru" : "Selamat datang kembali 👋"}
        </p>

        {error && (
          <motion.div 
            className="login-error"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            ⚠️ {error}
          </motion.div>
        )}

        <motion.input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          onKeyPress={(e) => e.key === "Enter" && (isRegister ? handleRegister() : handleLogin())}
          whileFocus={{ scale: 1.02 }}
        />

        {isRegister && (
          <motion.input
            type="email"
            placeholder="Email (opsional)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
          />
        )}

        <motion.button
          onClick={isRegister ? handleRegister : handleLogin}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {isRegister ? "🚀 Daftar Sekarang" : "▶ Login"}
        </motion.button>

        <div className="login-divider">
          <span></span>
          <span>atau</span>
          <span></span>
        </div>

        <button className="login-guest" onClick={handleGuestLogin}>
          🎭 Lanjut sebagai Tamu
        </button>

        <p className="login-toggle">
          {isRegister ? "Sudah punya akun?" : "Belum punya akun?"}
          <button onClick={toggleMode}>
            {isRegister ? "Login disini" : "Daftar disini"}
          </button>
        </p>

        <div className="login-admin-link">
          <button onClick={() => navigate("/admin-login")}>
            👑 Login sebagai Admin
          </button>
        </div>

        <div className="login-featured">
          <p>🔥 Populer saat ini:</p>
          <div className="login-featured-list">
            <span>One Piece</span>
            <span>Jujutsu Kaisen</span>
            <span>Jurassic World</span>
            <span>Monarch</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

export default Login;