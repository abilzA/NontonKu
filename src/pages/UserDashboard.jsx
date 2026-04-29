import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";

function UserDashboard() {
  const [watchHistory, setWatchHistory] = useState([]);
  const [stats, setStats] = useState({
    totalHours: 0,
    totalMovies: 0,
    uniqueMovies: 0,
    currentStreak: 0,
    longestStreak: 0,
    favoriteGenre: "",
    favoriteMovie: "",
    mostWatchedDay: "",
    watchTimeByHour: {},
    genreCount: {},
    monthlyActivity: {}
  });
  const [selectedPeriod, setSelectedPeriod] = useState("all"); // all, week, month
  const navigate = useNavigate();
  const currentUser = localStorage.getItem("user") || "Guest";

  useEffect(() => {
    loadHistoryAndStats();
  }, [selectedPeriod]);

  const loadHistoryAndStats = () => {
    // Load watch history
    const history = localStorage.getItem("watchHistory");
    let historyData = history ? JSON.parse(history) : [];
    
    // Filter by period
    const now = new Date();
    if (selectedPeriod === "week") {
      const weekAgo = new Date(now.setDate(now.getDate() - 7));
      historyData = historyData.filter(item => new Date(item.timestamp) > weekAgo);
    } else if (selectedPeriod === "month") {
      const monthAgo = new Date(now.setMonth(now.getMonth() - 1));
      historyData = historyData.filter(item => new Date(item.timestamp) > monthAgo);
    }
    
    setWatchHistory(historyData);
    calculateStats(historyData);
  };

  const calculateStats = (history) => {
    if (history.length === 0) {
      setStats({
        totalHours: 0,
        totalMovies: 0,
        uniqueMovies: 0,
        currentStreak: 0,
        longestStreak: 0,
        favoriteGenre: "-",
        favoriteMovie: "-",
        mostWatchedDay: "-",
        watchTimeByHour: {},
        genreCount: {},
        monthlyActivity: {}
      });
      return;
    }

    // Calculate total watch time (assuming each movie ~120 min = 2 hours)
    const totalHours = (history.length * 2).toFixed(1);
    
    // Unique movies
    const uniqueMovies = [...new Set(history.map(item => item.id))].length;
    
    // Calculate streaks
    const dates = [...new Set(history.map(item => new Date(item.timestamp).toDateString()))];
    dates.sort((a, b) => new Date(a) - new Date(b));
    
    let currentStreak = 0;
    let longestStreak = 0;
    let streak = 1;
    
    for (let i = 1; i <= dates.length; i++) {
      const prevDate = new Date(dates[i-1]);
      const currDate = new Date(dates[i]);
      const diffDays = (currDate - prevDate) / (1000 * 60 * 60 * 24);
      
      if (diffDays === 1) {
        streak++;
      } else {
        longestStreak = Math.max(longestStreak, streak);
        streak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, streak);
    
    // Check if watched today
    const today = new Date().toDateString();
    const watchedToday = dates.some(date => date === today);
    if (watchedToday) {
      let streakCount = 1;
      let checkDate = new Date();
      for (let i = 1; i <= 30; i++) {
        checkDate.setDate(checkDate.getDate() - 1);
        const checkDateStr = checkDate.toDateString();
        if (dates.includes(checkDateStr)) {
          streakCount++;
        } else {
          break;
        }
      }
      currentStreak = streakCount;
    }
    
    // Favorite genre
    const genreCount = {};
    const movieProgress = {};
    
    history.forEach(item => {
      if (item.genres) {
        item.genres.forEach(genre => {
          genreCount[genre] = (genreCount[genre] || 0) + 1;
        });
      }
      
      // Track movie watch count
      movieProgress[item.title] = (movieProgress[item.title] || 0) + 1;
    });
    
    const favoriteGenre = Object.entries(genreCount).sort((a, b) => b[1] - a[1])[0]?.[0] || "-";
    const favoriteMovie = Object.entries(movieProgress).sort((a, b) => b[1] - a[1])[0]?.[0] || "-";
    
    // Most watched day
    const dayCount = {};
    history.forEach(item => {
      const day = new Date(item.timestamp).toLocaleDateString('id-ID', { weekday: 'long' });
      dayCount[day] = (dayCount[day] || 0) + 1;
    });
    const mostWatchedDay = Object.entries(dayCount).sort((a, b) => b[1] - a[1])[0]?.[0] || "-";
    
    // Watch time by hour
    const hourCount = {};
    history.forEach(item => {
      const hour = new Date(item.timestamp).getHours();
      hourCount[hour] = (hourCount[hour] || 0) + 1;
    });
    
    // Monthly activity
    const monthCount = {};
    history.forEach(item => {
      const month = new Date(item.timestamp).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
      monthCount[month] = (monthCount[month] || 0) + 1;
    });
    
    setStats({
      totalHours,
      totalMovies: history.length,
      uniqueMovies,
      currentStreak,
      longestStreak,
      favoriteGenre,
      favoriteMovie,
      mostWatchedDay,
      watchTimeByHour: hourCount,
      genreCount,
      monthlyActivity: monthCount
    });
  };

  const clearHistory = () => {
    if (window.confirm("Hapus semua riwayat tontonan?")) {
      localStorage.removeItem("watchHistory");
      setWatchHistory([]);
      calculateStats([]);
    }
  };

  const styles = {
    container: {
      padding: "20px",
      background: "#0a0a0a",
      minHeight: "100vh",
      color: "white"
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "30px",
      flexWrap: "wrap",
      gap: "15px"
    },
    title: {
      fontSize: "28px",
      background: "linear-gradient(135deg, #e50914, #ff6b6b)",
      WebkitBackgroundClip: "text",
      backgroundClip: "text",
      color: "transparent"
    },
    periodSelect: {
      padding: "8px 16px",
      background: "#1a1a1a",
      border: "1px solid #333",
      borderRadius: "8px",
      color: "white",
      cursor: "pointer"
    },
    statsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
      gap: "20px",
      marginBottom: "30px"
    },
    statCard: {
      background: "#111",
      padding: "20px",
      borderRadius: "12px",
      textAlign: "center",
      border: "1px solid #222",
      transition: "transform 0.2s"
    },
    statValue: {
      fontSize: "32px",
      fontWeight: "bold",
      color: "#e50914"
    },
    statLabel: {
      fontSize: "12px",
      color: "#888",
      marginTop: "8px"
    },
    section: {
      background: "#111",
      borderRadius: "12px",
      padding: "20px",
      marginBottom: "20px",
      border: "1px solid #222"
    },
    sectionTitle: {
      fontSize: "18px",
      marginBottom: "15px",
      color: "#e0e0e0"
    },
    historyList: {
      maxHeight: "400px",
      overflowY: "auto"
    },
    historyItem: {
      display: "flex",
      alignItems: "center",
      gap: "15px",
      padding: "12px",
      borderBottom: "1px solid #222",
      cursor: "pointer",
      transition: "background 0.2s"
    },
    historyPoster: {
      width: "50px",
      height: "70px",
      objectFit: "cover",
      borderRadius: "6px"
    },
    historyInfo: {
      flex: 1
    },
    historyTitle: {
      fontWeight: "bold",
      marginBottom: "5px"
    },
    historyDate: {
      fontSize: "12px",
      color: "#666"
    },
    clearBtn: {
      padding: "8px 20px",
      background: "#ef4444",
      border: "none",
      borderRadius: "8px",
      color: "white",
      cursor: "pointer",
      marginBottom: "15px"
    },
    progressBar: {
      height: "8px",
      background: "#333",
      borderRadius: "4px",
      overflow: "hidden",
      marginTop: "8px"
    },
    progressFill: {
      height: "100%",
      background: "#e50914",
      borderRadius: "4px"
    },
    barChart: {
      display: "flex",
      alignItems: "flex-end",
      gap: "10px",
      height: "200px",
      marginTop: "20px"
    },
    bar: {
      flex: 1,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "5px"
    },
    barFill: {
      width: "100%",
      background: "#e50914",
      borderRadius: "4px",
      transition: "height 0.3s"
    },
    genreBadge: {
      display: "inline-block",
      padding: "4px 12px",
      background: "#1a1a1a",
      borderRadius: "20px",
      margin: "4px",
      fontSize: "12px"
    }
  };

  const maxHourCount = Math.max(...Object.values(stats.watchTimeByHour), 1);
  const maxMonthCount = Math.max(...Object.values(stats.monthlyActivity), 1);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>📊 Dashboard Saya</h1>
        <div>
          <span style={{ marginRight: "15px", color: "#888" }}>👤 {currentUser}</span>
          <button onClick={() => navigate("/")} style={{ padding: "8px 20px", background: "#e50914", border: "none", borderRadius: "8px", color: "white", cursor: "pointer" }}>
            ⬅ Kembali
          </button>
        </div>
      </div>

      {/* Period Filter */}
      <div style={{ marginBottom: "20px", textAlign: "right" }}>
        <select style={styles.periodSelect} value={selectedPeriod} onChange={(e) => setSelectedPeriod(e.target.value)}>
          <option value="all">📅 Semua Waktu</option>
          <option value="week">📆 7 Hari Terakhir</option>
          <option value="month">📆 30 Hari Terakhir</option>
        </select>
      </div>

      {/* Stats Cards */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statValue}>{stats.totalHours}</div>
          <div style={styles.statLabel}>Total Jam Nonton</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statValue}>{stats.totalMovies}</div>
          <div style={styles.statLabel}>Total Tontonan</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statValue}>{stats.uniqueMovies}</div>
          <div style={styles.statLabel}>Film Berbeda</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statValue}>
            {stats.currentStreak > 0 ? `🔥 ${stats.currentStreak}` : "0"}
          </div>
          <div style={styles.statLabel}>Hari Berturut-turut</div>
          {stats.currentStreak > 0 && <div style={styles.progressBar}>
            <div style={{ ...styles.progressFill, width: `${(stats.currentStreak / (stats.longestStreak || 1)) * 100}%` }} />
          </div>}
        </div>
        <div style={styles.statCard}>
          <div style={styles.statValue}>🏆 {stats.longestStreak}</div>
          <div style={styles.statLabel}>Rekor Terpanjang</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statValue}>⭐ {stats.favoriteMovie.length > 20 ? stats.favoriteMovie.substring(0, 20) + "..." : stats.favoriteMovie}</div>
          <div style={styles.statLabel}>Film Favorit</div>
        </div>
      </div>

      {/* Favorite Genre & Most Watched Day */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statValue}>🎭 {stats.favoriteGenre}</div>
          <div style={styles.statLabel}>Genre Favorit</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statValue}>📆 {stats.mostWatchedDay}</div>
          <div style={styles.statLabel}>Hari Paling Aktif</div>
        </div>
      </div>

      {/* Genre Distribution */}
      {Object.keys(stats.genreCount).length > 0 && (
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>📊 Distribusi Genre</h3>
          <div style={{ display: "flex", flexWrap: "wrap" }}>
            {Object.entries(stats.genreCount).map(([genre, count]) => (
              <div key={genre} style={styles.genreBadge}>
                {genre} ({count})
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Watch Time by Hour */}
      {Object.keys(stats.watchTimeByHour).length > 0 && (
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>⏰ Jam Nonton Favorit</h3>
          <div style={styles.barChart}>
            {Array.from({ length: 24 }, (_, i) => i).map(hour => {
              const count = stats.watchTimeByHour[hour] || 0;
              const height = (count / maxHourCount) * 150;
              return (
                <div key={hour} style={styles.bar}>
                  <div style={{ ...styles.barFill, height: `${height}px` }} />
                  <span style={{ fontSize: "10px", color: "#666" }}>{hour}:00</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Monthly Activity */}
      {Object.keys(stats.monthlyActivity).length > 0 && (
        <div style={styles.section}>
          <h3 style={styles.sectionTitle}>📅 Aktivitas Bulanan</h3>
          <div style={styles.barChart}>
            {Object.entries(stats.monthlyActivity).slice(-6).map(([month, count]) => {
              const height = (count / maxMonthCount) * 150;
              return (
                <div key={month} style={styles.bar}>
                  <div style={{ ...styles.barFill, height: `${height}px` }} />
                  <span style={{ fontSize: "10px", color: "#666", textAlign: "center" }}>{month.slice(0, 7)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Watch History */}
      <div style={styles.section}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px", flexWrap: "wrap", gap: "10px" }}>
          <h3 style={styles.sectionTitle}>🕐 Riwayat Tontonan ({watchHistory.length})</h3>
          {watchHistory.length > 0 && (
            <button style={styles.clearBtn} onClick={clearHistory}>
              🗑️ Hapus Semua
            </button>
          )}
        </div>
        
        <div style={styles.historyList}>
          {watchHistory.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px", color: "#666" }}>
              <p>Belum ada riwayat tontonan</p>
              <button onClick={() => navigate("/")} style={{ marginTop: "10px", padding: "8px 20px", background: "#e50914", border: "none", borderRadius: "8px", color: "white", cursor: "pointer" }}>
                Mulai Nonton Sekarang →
              </button>
            </div>
          ) : (
            watchHistory.slice(0, 20).map((item, index) => (
              <motion.div
                key={index}
                style={styles.historyItem}
                whileHover={{ background: "#1a1a1a" }}
                onClick={() => navigate(`/movie/${item.id}`)}
              >
                <img src={item.image} alt={item.title} style={styles.historyPoster} onError={(e) => { e.target.src = "https://via.placeholder.com/50x70?text=No+Image"; }} />
                <div style={styles.historyInfo}>
                  <div style={styles.historyTitle}>{item.title}</div>
                  <div style={styles.historyDate}>
                    📅 {new Date(item.timestamp).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
                <span style={{ color: "#e50914" }}>▶</span>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default UserDashboard;