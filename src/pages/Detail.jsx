import { useParams, useNavigate } from "react-router-dom";
import { useRef, useState, useEffect } from "react";
import { useWatchlist } from "../hooks/useWatchlist";
import CommentSection from "../components/CommentSection";
import Toast from "../components/Toast";

function Detail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const [toast, setToast] = useState(null);
  const [movie, setMovie] = useState(null);
  const [hasSavedToHistory, setHasSavedToHistory] = useState(false);
  const { isInWatchlist, toggleWatchlist } = useWatchlist();
  const currentUser = localStorage.getItem("user") || "Guest";

  useEffect(() => {
    const savedMovies = localStorage.getItem("moviesData");
    if (savedMovies) {
      const movies = JSON.parse(savedMovies);
      const foundMovie = movies.find(m => m.id == id);
      setMovie(foundMovie);
      console.log("Movie found:", foundMovie);
    }
  }, [id]);

  // Save to watch history when movie is loaded
  useEffect(() => {
    if (movie && !hasSavedToHistory) {
      const history = localStorage.getItem("watchHistory");
      let historyData = history ? JSON.parse(history) : [];
      
      // Check if already in history
      const exists = historyData.some(item => item.id === movie.id && 
        new Date(item.timestamp).toDateString() === new Date().toDateString());
      
      if (!exists) {
        const newHistory = [
          {
            id: movie.id,
            title: movie.title,
            image: movie.image,
            genres: movie.genres,
            timestamp: new Date().toISOString()
          },
          ...historyData
        ].slice(0, 100); // Keep last 100 items
        
        localStorage.setItem("watchHistory", JSON.stringify(newHistory));
        setHasSavedToHistory(true);
      }
    }
  }, [movie, hasSavedToHistory]);

  useEffect(() => {
    if (videoRef.current && movie) {
      const savedTime = localStorage.getItem(`progress-${movie.id}`);
      if (savedTime) {
        videoRef.current.currentTime = savedTime;
      }
    }
  }, [movie]);

  const saveProgress = () => {
    if (videoRef.current && movie) {
      localStorage.setItem(`progress-${movie.id}`, videoRef.current.currentTime);
    }
  };

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const handleAddToWatchlist = () => {
    if (!movie) return;
    const added = toggleWatchlist(movie);
    if (added) {
      showToast(`✅ ${movie.title} ditambahkan ke My List`, "success");
    } else {
      showToast(`🗑️ ${movie.title} dihapus dari My List`, "info");
    }
  };

  if (!movie) {
    return (
      <div style={{ color: "white", padding: "20px", textAlign: "center", background: "#0a0a0a", minHeight: "100vh" }}>
        <h1>Film tidak ditemukan ❌</h1>
        <button onClick={() => navigate("/")} style={{ padding: "10px 20px", background: "#e50914", border: "none", color: "white", borderRadius: "8px", cursor: "pointer" }}>
          Kembali ke Home
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px", color: "white", background: "#0a0a0a", minHeight: "100vh" }}>
      <button onClick={() => navigate("/")} style={{ marginBottom: "20px", padding: "8px 20px", background: "#e50914", border: "none", color: "white", borderRadius: "8px", cursor: "pointer" }}>
        ⬅ Kembali
      </button>

      <video
        ref={videoRef}
        src={movie.video}
        controls
        autoPlay
        onTimeUpdate={saveProgress}
        style={{ width: "100%", maxHeight: "550px", borderRadius: "12px", background: "#000" }}
      />

      <div style={{ maxWidth: "900px", marginTop: "20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "15px" }}>
          <h1>{movie.title}</h1>
          <div style={{ display: "flex", gap: "10px" }}>
            <button 
              onClick={() => navigate("/dashboard")} 
              style={{ padding: "8px 20px", background: "#333", border: "none", borderRadius: "8px", color: "white", cursor: "pointer" }}
            >
              📊 Dashboard
            </button>
            <button onClick={handleAddToWatchlist} style={{ padding: "8px 20px", background: isInWatchlist(movie.id) ? "#333" : "#e50914", border: "none", borderRadius: "8px", color: "white", cursor: "pointer", fontWeight: "bold" }}>
              {isInWatchlist(movie.id) ? "✓ My List" : "+ My List"}
            </button>
          </div>
        </div>

        <div style={{ display: "flex", gap: "15px", marginBottom: "15px", color: "#aaa" }}>
          <span>⭐ {movie.rating}</span>
          <span>HD</span>
          <span>120 min</span>
          <span>📅 {movie.release}</span>
        </div>

        <div style={{ display: "flex", gap: "10px", marginBottom: "15px", flexWrap: "wrap" }}>
          {movie.genres.map((g, i) => (
            <span key={i} style={{ background: "#222", padding: "5px 12px", borderRadius: "20px", fontSize: "12px" }}>{g}</span>
          ))}
        </div>

        <p>{movie.desc}</p>

        <div style={{ marginBottom: "15px", color: "#bbb" }}>
          <p><b>Studio:</b> {movie.studio}</p>
          <p><b>Negara:</b> {movie.country}</p>
          <p><b>Rilis:</b> {movie.release}</p>
          <p><b>Pemain:</b> {movie.cast.join(", ")}</p>
        </div>

        <CommentSection movieId={movie.id} currentUser={currentUser} />
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

export default Detail;