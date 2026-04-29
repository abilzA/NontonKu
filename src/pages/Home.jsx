import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useWatchlist } from "../hooks/useWatchlist";
import Toast from "../components/Toast";
import "../style.css";

const defaultMoviesData = [
  {
    id: 0,
    title: "One Piece",
    image: "/OnePiece.jpg",
    video: "/OnePieceAMV.mp4",
    desc: "Petualangan Luffy mencari One Piece ☠️",
    rating: 4.8,
    genres: ["Action", "Adventure", "Anime"],
    studio: "Toei Animation",
    country: "Japan",
    release: "2024",
    cast: ["Luffy", "Zoro", "Nami"],
    isNew: false,
    year: "2024"
  },
  {
    id: 1,
    title: "Hunter x Hunter",
    image: "/HunterXHunter.jpg",
    video: "/HunterXHunter.mp4",
    desc: "Petualangan Gon menjadi Hunter terbaik",
    rating: 4.7,
    genres: ["Adventure", "Fantasy"],
    studio: "Madhouse",
    country: "Japan",
    release: "2011",
    cast: ["Gon", "Killua", "Kurapika"],
    isNew: false,
    year: "2011"
  },
  {
    id: 2,
    title: "One Punch Man",
    image: "/OnePunchMan.jpg",
    video: "/OnePunchMan.mp4",
    desc: "Saitama, pahlawan satu pukulan",
    rating: 4.6,
    genres: ["Action", "Comedy"],
    studio: "Madhouse",
    country: "Japan",
    release: "2015",
    cast: ["Saitama", "Genos"],
    isNew: false,
    year: "2015"
  },
  {
    id: 3,
    title: "Jurassic World Rebirth",
    image: "/JurassicWorldRebirth.jpg",
    video: "/JurassicWorldRebirth.mp4",
    desc: "Petualangan baru di dunia dinosaurus yang lebih ganas dan misterius.",
    rating: 4.9,
    genres: ["Action", "Adventure", "Sci-Fi", "Thriller"],
    studio: "Universal Pictures",
    country: "USA",
    release: "2025",
    cast: ["Chris Pratt", "Scarlett Johansson"],
    isNew: true,
    year: "2025"
  },
  {
    id: 4,
    title: "Monarch: Legacy Of Monsters",
    image: "/MonarchLegacy.jpg",
    video: "/MonarchLegacy.mp4",
    desc: "Kong dan Godzilla bersatu melawan Titan baru.",
    rating: 4.9,
    genres: ["Action", "Adventure", "Sci-Fi", "Monster"],
    studio: "Legendary Pictures",
    country: "USA",
    release: "2024",
    cast: ["Kurt Russell", "Wyatt Russell"],
    isNew: true,
    year: "2024"
  },
  {
    id: 5,
    title: "Jujutsu Kaisen",
    image: "/JujutsuKaisen.jpg",
    video: "/JujutsuKaisen.mp4",
    desc: "Petualangan Yuji Itadori dalam dunia kutukan.",
    rating: 4.9,
    genres: ["Action", "Anime", "Supernatural", "Fantasy"],
    studio: "MAPPA",
    country: "Japan",
    release: "2023",
    cast: ["Yuji Itadori", "Satoru Gojo"],
    isNew: false,
    year: "2023"
  }
];

function Home() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("Semua");
  const [heroIndex, setHeroIndex] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [toast, setToast] = useState(null);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const navigate = useNavigate();
  const { watchlist, isInWatchlist } = useWatchlist();

  const user = localStorage.getItem("user") || "Guest";

  useEffect(() => {
    const adminStatus = localStorage.getItem("isAdmin");
    setIsAdmin(adminStatus === "true");
  }, []);

  useEffect(() => {
    const loadMovies = () => {
      const savedMovies = localStorage.getItem("moviesData");
      
      if (savedMovies) {
        setMovies(JSON.parse(savedMovies));
      } else {
        localStorage.setItem("moviesData", JSON.stringify(defaultMoviesData));
        setMovies(defaultMoviesData);
      }
      setLoading(false);
    };

    loadMovies();

    const recent = localStorage.getItem("recentlyViewed");
    if (recent) {
      setRecentlyViewed(JSON.parse(recent));
    }
  }, []);

  const heroMovies = movies.filter(m => m.rating >= 4.8).slice(0, 4);
  const allGenres = ["Semua", ...new Set(movies.flatMap(m => m.genres))];
  const genres = allGenres.slice(0, 12);

  useEffect(() => {
    if (heroMovies.length === 0) return;
    const interval = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroMovies.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [heroMovies.length]);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 500);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const logout = () => {
    localStorage.removeItem("login");
    localStorage.removeItem("user");
    localStorage.removeItem("currentUserId");
    navigate("/login");
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const getFilteredByGenre = () => {
    let filtered = movies;
    if (selectedGenre !== "Semua") {
      filtered = movies.filter(m => m.genres.includes(selectedGenre));
    }
    if (searchTerm) {
      filtered = filtered.filter(m =>
        m.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    return filtered;
  };

  const getTopRated = () => {
    return [...movies].sort((a, b) => b.rating - a.rating).slice(0, 6);
  };

  const getNewReleases = () => {
    return movies.filter(m => m.isNew).slice(0, 6);
  };

  const continueWatching = movies.filter(m =>
    localStorage.getItem(`progress-${m.id}`)
  );

  const filteredMovies = getFilteredByGenre();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading movies...</p>
      </div>
    );
  }

  return (
    <>
      <header className="header">
        <h1 onClick={() => navigate("/")}>NontonKu</h1>
        <div className="search-container">
          <input
            type="text"
            className="search-bar"
            placeholder="🔍 Cari film..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="profile">
          <div className="avatar">{user.charAt(0)}</div>
          <span>{user}</span>
          {isAdmin && (
            <button className="admin-btn" onClick={() => navigate("/admin")}>
              👑 Admin
            </button>
          )}
          <button onClick={logout}>Logout</button>
        </div>
      </header>

      {!searchTerm && heroMovies.length > 0 && (
        <div className="hero">
          <video autoPlay loop muted className="hero-video" key={heroMovies[heroIndex]?.id}>
            <source src={heroMovies[heroIndex]?.video} type="video/mp4" />
          </video>
          <div className="hero-content">
            <h1>{heroMovies[heroIndex]?.title}</h1>
            <p>{heroMovies[heroIndex]?.desc}</p>
            <div className="hero-buttons">
              <button onClick={() => navigate(`/movie/${heroMovies[heroIndex]?.id}`)}>▶ Play</button>
              <button className="hero-info" onClick={() => navigate(`/movie/${heroMovies[heroIndex]?.id}`)}>ℹ️ Info</button>
            </div>
          </div>
          <div className="hero-dots">
            {heroMovies.map((_, idx) => (
              <span key={idx} className={`dot ${idx === heroIndex ? "active" : ""}`} onClick={() => setHeroIndex(idx)} />
            ))}
          </div>
        </div>
      )}

      {!searchTerm && (
        <div className="genre-filter">
          {genres.map(genre => (
            <button key={genre} className={`genre-btn ${selectedGenre === genre ? "active" : ""}`} onClick={() => setSelectedGenre(genre)}>
              {genre}
            </button>
          ))}
        </div>
      )}

      {watchlist.length > 0 && !searchTerm && (
        <>
          <h2 className="section-title">⭐ My List</h2>
          <div className="slider">
            {watchlist.map(m => (
              <motion.div key={m.id} className="card" whileHover={{ scale: 1.08 }} onClick={() => navigate(`/movie/${m.id}`)}>
                <img src={m.image} alt={m.title} />
                <div className="overlay">
                  <h3>{m.title}</h3>
                  <p>{m.desc.substring(0, 60)}...</p>
                  <div className="rating">⭐ {m.rating}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}

      {continueWatching.length > 0 && !searchTerm && (
        <>
          <h2 className="section-title">⏯️ Lanjut Nonton</h2>
          <div className="slider">
            {continueWatching.map(m => {
              const progress = localStorage.getItem(`progress-${m.id}`);
              const progressPercent = (progress / 120) * 100;
              return (
                <div key={m.id} className="card" onClick={() => navigate(`/movie/${m.id}`)}>
                  <img src={m.image} alt={m.title} />
                  <div className="overlay">
                    <h3>{m.title}</h3>
                    <p>⏱️ {Math.floor(progress)} detik</p>
                    <div className="progress-bar-small">
                      <div className="progress-fill" style={{ width: `${Math.min(progressPercent, 100)}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {recentlyViewed.length > 0 && !searchTerm && (
        <>
          <h2 className="section-title">🕐 Baru Ditonton</h2>
          <div className="slider">
            {recentlyViewed.slice(0, 6).map(m => (
              <motion.div key={m.id} className="card" whileHover={{ scale: 1.08 }} onClick={() => navigate(`/movie/${m.id}`)}>
                <img src={m.image} alt={m.title} />
                <div className="overlay">
                  <h3>{m.title}</h3>
                  <p>{m.desc.substring(0, 60)}...</p>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}

      {getNewReleases().length > 0 && !searchTerm && (
        <>
          <h2 className="section-title">🆕 New Releases</h2>
          <div className="slider">
            {getNewReleases().map(m => (
              <motion.div key={m.id} className="card" whileHover={{ scale: 1.08 }} onClick={() => navigate(`/movie/${m.id}`)}>
                <div className="new-badge">NEW</div>
                <img src={m.image} alt={m.title} />
                <div className="overlay">
                  <h3>{m.title}</h3>
                  <p>{m.desc.substring(0, 60)}...</p>
                  <div className="rating">⭐ {m.rating}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}

      {!searchTerm && (
        <>
          <h2 className="section-title">🏆 Top Rated</h2>
          <div className="slider">
            {getTopRated().map(m => (
              <motion.div key={m.id} className="card" whileHover={{ scale: 1.08 }} onClick={() => navigate(`/movie/${m.id}`)}>
                <img src={m.image} alt={m.title} />
                <div className="rating-badge">⭐ {m.rating}</div>
                <div className="overlay">
                  <h3>{m.title}</h3>
                  <p>{m.desc.substring(0, 60)}...</p>
                </div>
              </motion.div>
            ))}
          </div>
        </>
      )}

      <h2 className="section-title">
        {searchTerm ? `🔍 Hasil: "${searchTerm}"` : selectedGenre === "Semua" ? "📺 Semua Film" : `🎬 ${selectedGenre}`}
      </h2>

      <div className="slider">
        {filteredMovies.map(m => (
          <motion.div key={m.id} className="card" whileHover={{ scale: 1.08 }} onClick={() => navigate(`/movie/${m.id}`)}>
            {m.isNew && <div className="new-badge">NEW</div>}
            <img src={m.image} alt={m.title} />
            <div className="overlay">
              <h3>{m.title}</h3>
              <p>{m.desc.substring(0, 60)}...</p>
              <div className="rating">⭐ {m.rating}</div>
              {isInWatchlist(m.id) && <div className="watchlist-badge">✓ My List</div>}
            </div>
          </motion.div>
        ))}
      </div>

      {filteredMovies.length === 0 && (
        <div className="no-results">
          <p>😢 Tidak ada hasil untuk "{searchTerm}"</p>
        </div>
      )}

      {showScrollTop && (
        <button className="scroll-top" onClick={scrollToTop}>↑</button>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  );
}

export default Home;
export { defaultMoviesData as moviesData };