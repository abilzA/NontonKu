import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import Toast from "../components/Toast";

function AdminPanel({ setIsAdmin, moviesData, setMoviesData }) {
  const [movies, setMovies] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);
  const [toast, setToast] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    image: "",
    video: "",
    desc: "",
    rating: "",
    genres: "",
    studio: "",
    country: "",
    release: "",
    cast: "",
    isNew: false
  });

  useEffect(() => {
    setMovies(moviesData);
  }, [moviesData]);

  const showToastMessage = (message, type = "success") => {
    setToast({ message, type });
  };

  const handleLogout = () => {
    localStorage.removeItem("isAdmin");
    setIsAdmin(false);
    navigate("/");
    showToastMessage("Logged out from admin panel", "info");
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const handleAddMovie = () => {
    if (!formData.title || !formData.image || !formData.video) {
      showToastMessage("Title, Image Path, and Video Path are required!", "error");
      return;
    }

    const newId = movies.length > 0 ? Math.max(...movies.map(m => m.id)) + 1 : 0;
    
    const newMovie = {
      id: newId,
      title: formData.title,
      image: formData.image,
      video: formData.video,
      desc: formData.desc || "No description",
      rating: parseFloat(formData.rating) || 4.0,
      genres: formData.genres.split(",").map(g => g.trim()),
      studio: formData.studio || "Unknown Studio",
      country: formData.country || "Unknown",
      release: formData.release || new Date().getFullYear().toString(),
      cast: formData.cast.split(",").map(c => c.trim()),
      isNew: formData.isNew,
      year: formData.release || new Date().getFullYear().toString()
    };

    const updatedMovies = [...movies, newMovie];
    setMovies(updatedMovies);
    setMoviesData(updatedMovies);
    
    localStorage.setItem("moviesData", JSON.stringify(updatedMovies));
    
    setShowAddForm(false);
    resetForm();
    
    showToastMessage(`✅ ${newMovie.title} added successfully!`, "success");
  };

  const handleEditMovie = (movie) => {
    setEditingMovie(movie);
    setFormData({
      title: movie.title,
      image: movie.image,
      video: movie.video,
      desc: movie.desc,
      rating: movie.rating.toString(),
      genres: movie.genres.join(", "),
      studio: movie.studio,
      country: movie.country,
      release: movie.release,
      cast: movie.cast.join(", "),
      isNew: movie.isNew
    });
    setShowAddForm(true);
  };

  const handleUpdateMovie = () => {
    if (!editingMovie) return;

    const updatedMovie = {
      ...editingMovie,
      title: formData.title,
      image: formData.image,
      video: formData.video,
      desc: formData.desc || "No description",
      rating: parseFloat(formData.rating) || 4.0,
      genres: formData.genres.split(",").map(g => g.trim()),
      studio: formData.studio || "Unknown Studio",
      country: formData.country || "Unknown",
      release: formData.release || new Date().getFullYear().toString(),
      cast: formData.cast.split(",").map(c => c.trim()),
      isNew: formData.isNew,
      year: formData.release || new Date().getFullYear().toString()
    };

    const updatedMovies = movies.map(m => m.id === editingMovie.id ? updatedMovie : m);
    setMovies(updatedMovies);
    setMoviesData(updatedMovies);
    
    localStorage.setItem("moviesData", JSON.stringify(updatedMovies));
    
    setShowAddForm(false);
    setEditingMovie(null);
    resetForm();
    
    showToastMessage(`✏️ ${updatedMovie.title} updated successfully!`, "success");
  };

  const handleDeleteMovie = (movieId, movieTitle) => {
    if (window.confirm(`Delete "${movieTitle}"? This action cannot be undone!`)) {
      const updatedMovies = movies.filter(m => m.id !== movieId);
      setMovies(updatedMovies);
      setMoviesData(updatedMovies);
      
      localStorage.setItem("moviesData", JSON.stringify(updatedMovies));
      localStorage.removeItem(`progress-${movieId}`);
      
      const watchlist = JSON.parse(localStorage.getItem("watchlist") || "[]");
      const updatedWatchlist = watchlist.filter(m => m.id !== movieId);
      localStorage.setItem("watchlist", JSON.stringify(updatedWatchlist));
      
      showToastMessage(`🗑️ ${movieTitle} deleted!`, "error");
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      image: "",
      video: "",
      desc: "",
      rating: "",
      genres: "",
      studio: "",
      country: "",
      release: "",
      cast: "",
      isNew: false
    });
  };

  const filteredMovies = movies.filter(m =>
    m.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="admin-panel">
      <header className="admin-header">
        <div className="admin-header-left">
          <h1 onClick={() => navigate("/")}>🎬 NontonKu</h1>
          <span className="admin-badge">ADMIN PANEL</span>
        </div>
        <div className="admin-header-right">
          <div className="search-container">
            <input
              type="text"
              className="search-bar"
              placeholder="🔍 Search movies..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="admin-logout" onClick={handleLogout}>🚪 Logout</button>
        </div>
      </header>

      <div className="admin-content">
        <div className="admin-header-actions">
          <h2>Movie Management</h2>
          <button className="btn-add" onClick={() => { setEditingMovie(null); resetForm(); setShowAddForm(true); }}>+ Add New Movie</button>
        </div>

        <div className="admin-stats">
          <div className="stat-card"><div className="stat-icon">🎬</div><div className="stat-info"><h3>{movies.length}</h3><p>Total Movies</p></div></div>
          <div className="stat-card"><div className="stat-icon">⭐</div><div className="stat-info"><h3>{(movies.reduce((sum, m) => sum + m.rating, 0) / movies.length || 0).toFixed(1)}</h3><p>Average Rating</p></div></div>
          <div className="stat-card"><div className="stat-icon">🆕</div><div className="stat-info"><h3>{movies.filter(m => m.isNew).length}</h3><p>New Releases</p></div></div>
        </div>

        <div className="movie-table-container">
          <table className="movie-table">
            <thead><tr><th>ID</th><th>Poster</th><th>Title</th><th>Rating</th><th>Genres</th><th>Year</th><th>Actions</th></tr></thead>
            <tbody>
              {filteredMovies.map(movie => (
                <tr key={movie.id}>
                  <td>{movie.id}</td>
                  <td><img src={movie.image} alt={movie.title} className="table-poster" onError={(e) => { e.target.src = "https://via.placeholder.com/50x70?text=No+Image"; }} /></td>
                  <td>{movie.title}{movie.isNew && <span className="table-new-badge">NEW</span>}</td>
                  <td>⭐ {movie.rating}</td>
                  <td>{movie.genres.slice(0, 2).join(", ")}</td>
                  <td>{movie.year}</td>
                  <td>
                    <button className="btn-edit" onClick={() => handleEditMovie(movie)}>✏️ Edit</button>
                    <button className="btn-delete" onClick={() => handleDeleteMovie(movie.id, movie.title)}>🗑️ Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredMovies.length === 0 && <div className="no-results"><p>No movies found</p></div>}
        </div>
      </div>

      <AnimatePresence>
        {showAddForm && (
          <motion.div className="modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowAddForm(false)}>
            <motion.div className="modal-content" initial={{ scale: 0.9, y: 50 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 50 }} onClick={(e) => e.stopPropagation()}>
              <h2>{editingMovie ? "✏️ Edit Movie" : "➕ Add New Movie"}</h2>
              <div className="form-grid">
                <div className="form-group full-width"><label>Title *</label><input type="text" name="title" value={formData.title} onChange={handleInputChange} placeholder="Movie title" /></div>
                <div className="form-group"><label>Image Path *</label><input type="text" name="image" value={formData.image} onChange={handleInputChange} placeholder="OnePiece.jpg" /><small>Letakkan file di folder public/ (tanpa slash /)</small></div>
                <div className="form-group"><label>Video Path *</label><input type="text" name="video" value={formData.video} onChange={handleInputChange} placeholder="OnePieceAMV.mp4" /><small>Letakkan file di folder public/ (tanpa slash /)</small></div>
                <div className="form-group full-width"><label>Description</label><textarea name="desc" value={formData.desc} onChange={handleInputChange} placeholder="Movie description" rows="3" /></div>
                <div className="form-group"><label>Rating (1-5)</label><input type="number" name="rating" value={formData.rating} onChange={handleInputChange} step="0.1" min="0" max="5" placeholder="4.5" /></div>
                <div className="form-group"><label>Genres (comma separated)</label><input type="text" name="genres" value={formData.genres} onChange={handleInputChange} placeholder="Action, Adventure, Anime" /></div>
                <div className="form-group"><label>Studio</label><input type="text" name="studio" value={formData.studio} onChange={handleInputChange} placeholder="Production studio" /></div>
                <div className="form-group"><label>Country</label><input type="text" name="country" value={formData.country} onChange={handleInputChange} placeholder="Country" /></div>
                <div className="form-group"><label>Release Year</label><input type="text" name="release" value={formData.release} onChange={handleInputChange} placeholder="2024" /></div>
                <div className="form-group"><label>Cast (comma separated)</label><input type="text" name="cast" value={formData.cast} onChange={handleInputChange} placeholder="Actor 1, Actor 2" /></div>
                <div className="form-group checkbox"><label><input type="checkbox" name="isNew" checked={formData.isNew} onChange={handleInputChange} /> Mark as New Release</label></div>
              </div>
              <div className="modal-buttons"><button className="btn-cancel" onClick={() => setShowAddForm(false)}>Cancel</button><button className="btn-save" onClick={editingMovie ? handleUpdateMovie : handleAddMovie}>{editingMovie ? "Update Movie" : "Add Movie"}</button></div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}

export default AdminPanel;