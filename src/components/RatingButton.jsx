import { useState, useEffect } from "react";
import { motion } from "framer-motion";

function RatingButton({ movieId, onRate }) {
  const [userRating, setUserRating] = useState(null);
  const [likes, setLikes] = useState(0);
  const [dislikes, setDislikes] = useState(0);

  useEffect(() => {
    // Load rating from localStorage
    const savedRating = localStorage.getItem(`rating-${movieId}`);
    if (savedRating) {
      setUserRating(parseInt(savedRating));
    }
    
    // Load likes/dislikes
    const savedLikes = localStorage.getItem(`likes-${movieId}`);
    const savedDislikes = localStorage.getItem(`dislikes-${movieId}`);
    setLikes(parseInt(savedLikes) || 0);
    setDislikes(parseInt(savedDislikes) || 0);
  }, [movieId]);

  const handleRating = (rating) => {
    if (userRating === rating) {
      // Unlike
      localStorage.removeItem(`rating-${movieId}`);
      setUserRating(null);
      if (rating === 1) {
        const newLikes = likes - 1;
        setLikes(newLikes);
        localStorage.setItem(`likes-${movieId}`, newLikes);
      } else {
        const newDislikes = dislikes - 1;
        setDislikes(newDislikes);
        localStorage.setItem(`dislikes-${movieId}`, newDislikes);
      }
      onRate?.(null);
    } else {
      // Like/Dislike
      if (userRating) {
        // Remove previous rating
        if (userRating === 1) {
          setLikes(likes - 1);
          localStorage.setItem(`likes-${movieId}`, likes - 1);
        } else {
          setDislikes(dislikes - 1);
          localStorage.setItem(`dislikes-${movieId}`, dislikes - 1);
        }
      }
      
      localStorage.setItem(`rating-${movieId}`, rating);
      setUserRating(rating);
      
      if (rating === 1) {
        const newLikes = (userRating === -1 ? likes : likes) + 1;
        setLikes(newLikes);
        localStorage.setItem(`likes-${movieId}`, newLikes);
      } else {
        const newDislikes = (userRating === 1 ? dislikes : dislikes) + 1;
        setDislikes(newDislikes);
        localStorage.setItem(`dislikes-${movieId}`, newDislikes);
      }
      onRate?.(rating);
    }
  };

  const buttonStyle = {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "rgba(255,255,255,0.1)",
    border: "none",
    padding: "8px 16px",
    borderRadius: "50px",
    color: "white",
    cursor: "pointer",
    transition: "all 0.2s"
  };

  return (
    <div style={{ display: "flex", gap: "10px" }}>
      <motion.button
        style={{
          ...buttonStyle,
          background: userRating === 1 ? "#e50914" : "rgba(255,255,255,0.1)"
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => handleRating(1)}
      >
        👍 {likes > 0 && <span style={{ fontSize: "12px" }}>({likes})</span>}
      </motion.button>
      
      <motion.button
        style={{
          ...buttonStyle,
          background: userRating === -1 ? "#e50914" : "rgba(255,255,255,0.1)"
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => handleRating(-1)}
      >
        👎 {dislikes > 0 && <span style={{ fontSize: "12px" }}>({dislikes})</span>}
      </motion.button>
    </div>
  );
}

export default RatingButton;