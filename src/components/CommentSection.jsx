import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

function CommentSection({ movieId, currentUser }) {
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [sortBy, setSortBy] = useState("newest"); // newest, oldest, popular

  // Load comments from localStorage
  useEffect(() => {
    const savedComments = localStorage.getItem(`comments-${movieId}`);
    if (savedComments) {
      setComments(JSON.parse(savedComments));
    }
  }, [movieId]);

  // Save comments to localStorage
  const saveComments = (newComments) => {
    setComments(newComments);
    localStorage.setItem(`comments-${movieId}`, JSON.stringify(newComments));
  };

  const addComment = () => {
    if (!newComment.trim()) return;

    const comment = {
      id: Date.now(),
      text: newComment,
      user: currentUser,
      rating: rating,
      date: new Date().toISOString(),
      likes: 0,
      dislikes: 0,
      replies: [],
      likedBy: [],
      dislikedBy: []
    };

    saveComments([comment, ...comments]);
    setNewComment("");
    setRating(0);
  };

  const deleteComment = (commentId) => {
    if (window.confirm("Hapus komentar ini?")) {
      const updatedComments = comments.filter(c => c.id !== commentId);
      saveComments(updatedComments);
    }
  };

  const editComment = (commentId, newText) => {
    const updatedComments = comments.map(c =>
      c.id === commentId ? { ...c, text: newText, edited: true } : c
    );
    saveComments(updatedComments);
    setEditingId(null);
  };

  const likeComment = (commentId) => {
    const updatedComments = comments.map(c => {
      if (c.id === commentId) {
        const hasLiked = c.likedBy?.includes(currentUser);
        const hasDisliked = c.dislikedBy?.includes(currentUser);
        
        if (hasLiked) {
          return {
            ...c,
            likes: c.likes - 1,
            likedBy: c.likedBy.filter(u => u !== currentUser)
          };
        } else {
          return {
            ...c,
            likes: c.likes + 1,
            likedBy: [...(c.likedBy || []), currentUser],
            dislikes: hasDisliked ? c.dislikes - 1 : c.dislikes,
            dislikedBy: hasDisliked ? c.dislikedBy.filter(u => u !== currentUser) : (c.dislikedBy || [])
          };
        }
      }
      return c;
    });
    saveComments(updatedComments);
  };

  const dislikeComment = (commentId) => {
    const updatedComments = comments.map(c => {
      if (c.id === commentId) {
        const hasDisliked = c.dislikedBy?.includes(currentUser);
        const hasLiked = c.likedBy?.includes(currentUser);
        
        if (hasDisliked) {
          return {
            ...c,
            dislikes: c.dislikes - 1,
            dislikedBy: c.dislikedBy.filter(u => u !== currentUser)
          };
        } else {
          return {
            ...c,
            dislikes: c.dislikes + 1,
            dislikedBy: [...(c.dislikedBy || []), currentUser],
            likes: hasLiked ? c.likes - 1 : c.likes,
            likedBy: hasLiked ? c.likedBy.filter(u => u !== currentUser) : (c.likedBy || [])
          };
        }
      }
      return c;
    });
    saveComments(updatedComments);
  };

  const addReply = (commentId, replyText) => {
    if (!replyText.trim()) return;

    const reply = {
      id: Date.now(),
      text: replyText,
      user: currentUser,
      date: new Date().toISOString(),
      likes: 0,
      dislikes: 0
    };

    const updatedComments = comments.map(c =>
      c.id === commentId
        ? { ...c, replies: [reply, ...(c.replies || [])] }
        : c
    );
    saveComments(updatedComments);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000 / 60);
    
    if (diff < 1) return "Baru saja";
    if (diff < 60) return `${diff} menit lalu`;
    if (diff < 1440) return `${Math.floor(diff / 60)} jam lalu`;
    return `${Math.floor(diff / 1440)} hari lalu`;
  };

  const getSortedComments = () => {
    const sorted = [...comments];
    if (sortBy === "newest") {
      return sorted.sort((a, b) => new Date(b.date) - new Date(a.date));
    } else if (sortBy === "oldest") {
      return sorted.sort((a, b) => new Date(a.date) - new Date(b.date));
    } else if (sortBy === "popular") {
      return sorted.sort((a, b) => b.likes - a.likes);
    }
    return sorted;
  };

  const averageRating = comments.length > 0
    ? (comments.reduce((sum, c) => sum + (c.rating || 0), 0) / comments.length).toFixed(1)
    : 0;

  const ratingDistribution = {
    5: comments.filter(c => c.rating === 5).length,
    4: comments.filter(c => c.rating === 4).length,
    3: comments.filter(c => c.rating === 3).length,
    2: comments.filter(c => c.rating === 2).length,
    1: comments.filter(c => c.rating === 1).length
  };

  const styles = {
    container: {
      marginTop: "40px",
      padding: "20px",
      background: "#111",
      borderRadius: "12px"
    },
    title: {
      fontSize: "20px",
      marginBottom: "20px",
      color: "#e0e0e0"
    },
    ratingSummary: {
      display: "flex",
      gap: "30px",
      marginBottom: "30px",
      padding: "20px",
      background: "#1a1a1a",
      borderRadius: "12px",
      flexWrap: "wrap"
    },
    avgRating: {
      textAlign: "center"
    },
    avgNumber: {
      fontSize: "48px",
      fontWeight: "bold",
      color: "#e50914"
    },
    avgStars: {
      fontSize: "20px",
      letterSpacing: "2px"
    },
    ratingBars: {
      flex: 1,
      minWidth: "200px"
    },
    ratingBar: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      marginBottom: "8px"
    },
    barLabel: {
      width: "30px",
      fontSize: "12px"
    },
    barBg: {
      flex: 1,
      height: "8px",
      background: "#333",
      borderRadius: "4px",
      overflow: "hidden"
    },
    barFill: {
      height: "100%",
      background: "#e50914",
      borderRadius: "4px"
    },
    barCount: {
      width: "40px",
      fontSize: "12px",
      color: "#888"
    },
    inputSection: {
      marginBottom: "30px",
      padding: "20px",
      background: "#1a1a1a",
      borderRadius: "12px"
    },
    ratingStars: {
      display: "flex",
      gap: "5px",
      marginBottom: "15px"
    },
    star: {
      fontSize: "28px",
      cursor: "pointer",
      transition: "transform 0.2s"
    },
    textarea: {
      width: "100%",
      padding: "12px",
      background: "#2a2a2a",
      border: "1px solid #333",
      borderRadius: "8px",
      color: "white",
      fontSize: "14px",
      resize: "vertical",
      marginBottom: "10px"
    },
    button: {
      padding: "10px 24px",
      background: "#e50914",
      border: "none",
      borderRadius: "8px",
      color: "white",
      cursor: "pointer",
      fontWeight: "bold"
    },
    commentCard: {
      padding: "15px",
      background: "#1a1a1a",
      borderRadius: "12px",
      marginBottom: "15px"
    },
    commentHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "10px",
      flexWrap: "wrap",
      gap: "10px"
    },
    commentUser: {
      display: "flex",
      alignItems: "center",
      gap: "10px"
    },
    userAvatar: {
      width: "32px",
      height: "32px",
      borderRadius: "50%",
      background: "#e50914",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontWeight: "bold"
    },
    userName: {
      fontWeight: "bold"
    },
    commentRating: {
      fontSize: "12px",
      color: "#ffd700"
    },
    commentDate: {
      fontSize: "11px",
      color: "#666"
    },
    commentText: {
      marginBottom: "12px",
      lineHeight: "1.5"
    },
    commentActions: {
      display: "flex",
      gap: "15px",
      marginTop: "10px"
    },
    actionBtn: {
      background: "none",
      border: "none",
      color: "#888",
      cursor: "pointer",
      fontSize: "12px",
      display: "flex",
      alignItems: "center",
      gap: "5px"
    },
    replySection: {
      marginLeft: "40px",
      marginTop: "15px",
      paddingLeft: "15px",
      borderLeft: "2px solid #333"
    },
    replyInput: {
      display: "flex",
      gap: "10px",
      marginTop: "10px"
    },
    sortSelect: {
      padding: "8px 12px",
      background: "#2a2a2a",
      border: "1px solid #333",
      borderRadius: "8px",
      color: "white",
      marginBottom: "20px",
      cursor: "pointer"
    }
  };

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>💬 Ulasan & Komentar ({comments.length})</h3>

      {/* Rating Summary */}
      <div style={styles.ratingSummary}>
        <div style={styles.avgRating}>
          <div style={styles.avgNumber}>{averageRating}</div>
          <div style={styles.avgStars}>
            {"★".repeat(Math.round(averageRating))}
            {"☆".repeat(5 - Math.round(averageRating))}
          </div>
          <div style={{ fontSize: "12px", color: "#888" }}>{comments.length} ulasan</div>
        </div>
        <div style={styles.ratingBars}>
          {[5, 4, 3, 2, 1].map(star => (
            <div key={star} style={styles.ratingBar}>
              <span style={styles.barLabel}>{star} ★</span>
              <div style={styles.barBg}>
                <div style={{ ...styles.barFill, width: `${(ratingDistribution[star] / comments.length) * 100 || 0}%` }} />
              </div>
              <span style={styles.barCount}>{ratingDistribution[star]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Add Comment Section */}
      <div style={styles.inputSection}>
        <div style={styles.ratingStars}>
          {[1, 2, 3, 4, 5].map(star => (
            <span
              key={star}
              style={{
                ...styles.star,
                color: (hoverRating || rating) >= star ? "#ffd700" : "#555",
                transform: hoverRating >= star ? "scale(1.1)" : "scale(1)"
              }}
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              onClick={() => setRating(star)}
            >
              ★
            </span>
          ))}
          {rating > 0 && <span style={{ marginLeft: "10px", fontSize: "12px", color: "#888" }}>Rating: {rating}/5</span>}
        </div>
        <textarea
          style={styles.textarea}
          rows="3"
          placeholder="Tulis ulasan atau komentar Anda..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
        />
        <button style={styles.button} onClick={addComment}>
          Kirim Ulasan
        </button>
      </div>

      {/* Sort Options */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <span style={{ fontSize: "14px", color: "#888" }}>{comments.length} komentar</span>
        <select style={styles.sortSelect} value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="newest">Terbaru</option>
          <option value="oldest">Terlama</option>
          <option value="popular">Terpopuler</option>
        </select>
      </div>

      {/* Comments List */}
      <div>
        {getSortedComments().map(comment => (
          <motion.div
            key={comment.id}
            style={styles.commentCard}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div style={styles.commentHeader}>
              <div style={styles.commentUser}>
                <div style={styles.userAvatar}>{comment.user?.charAt(0) || "?"}</div>
                <div>
                  <div style={styles.userName}>{comment.user || "Anonymous"}</div>
                  <div style={styles.commentDate}>{formatDate(comment.date)}</div>
                </div>
              </div>
              {comment.rating > 0 && (
                <div style={styles.commentRating}>
                  {"★".repeat(comment.rating)}{"☆".repeat(5 - comment.rating)}
                </div>
              )}
            </div>

            {editingId === comment.id ? (
              <div>
                <textarea
                  style={styles.textarea}
                  rows="2"
                  value={editText}
                  onChange={(e) => setEditText(e.target.value)}
                />
                <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
                  <button style={styles.button} onClick={() => editComment(comment.id, editText)}>Simpan</button>
                  <button style={{ ...styles.button, background: "#333" }} onClick={() => setEditingId(null)}>Batal</button>
                </div>
              </div>
            ) : (
              <>
                <div style={styles.commentText}>{comment.text}</div>
                {comment.edited && <div style={{ fontSize: "10px", color: "#666" }}>[Diedit]</div>}
              </>
            )}

            <div style={styles.commentActions}>
              <button style={styles.actionBtn} onClick={() => likeComment(comment.id)}>
                👍 {comment.likes || 0}
              </button>
              <button style={styles.actionBtn} onClick={() => dislikeComment(comment.id)}>
                👎 {comment.dislikes || 0}
              </button>
              {currentUser === comment.user && (
                <>
                  <button style={styles.actionBtn} onClick={() => {
                    setEditingId(comment.id);
                    setEditText(comment.text);
                  }}>✏️ Edit</button>
                  <button style={styles.actionBtn} onClick={() => deleteComment(comment.id)}>🗑️ Hapus</button>
                </>
              )}
            </div>

            {/* Replies Section */}
            {comment.replies && comment.replies.length > 0 && (
              <div style={styles.replySection}>
                {comment.replies.map(reply => (
                  <div key={reply.id} style={{ ...styles.commentCard, marginBottom: "10px" }}>
                    <div style={styles.commentHeader}>
                      <div style={styles.commentUser}>
                        <div style={styles.userAvatar}>{reply.user?.charAt(0) || "?"}</div>
                        <div>
                          <div style={styles.userName}>{reply.user}</div>
                          <div style={styles.commentDate}>{formatDate(reply.date)}</div>
                        </div>
                      </div>
                    </div>
                    <div style={styles.commentText}>{reply.text}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Reply Input */}
            <ReplyInput
              onSubmit={(replyText) => addReply(comment.id, replyText)}
              currentUser={currentUser}
              styles={styles}
            />
          </motion.div>
        ))}

        {comments.length === 0 && (
          <div style={{ textAlign: "center", padding: "40px", color: "#666" }}>
            Belum ada komentar. Jadilah yang pertama berkomentar!
          </div>
        )}
      </div>
    </div>
  );
}

// Reply Input Component
function ReplyInput({ onSubmit, currentUser, styles }) {
  const [replyText, setReplyText] = useState("");
  const [showReply, setShowReply] = useState(false);

  const handleSubmit = () => {
    if (!replyText.trim()) return;
    onSubmit(replyText);
    setReplyText("");
    setShowReply(false);
  };

  return (
    <div style={{ marginTop: "10px" }}>
      {!showReply ? (
        <button style={{ ...styles.actionBtn, fontSize: "12px" }} onClick={() => setShowReply(true)}>
          💬 Balas
        </button>
      ) : (
        <div>
          <textarea
            style={styles.textarea}
            rows="2"
            placeholder={`Balas sebagai ${currentUser}...`}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
          />
          <div style={{ display: "flex", gap: "10px", marginTop: "5px" }}>
            <button style={{ ...styles.button, padding: "6px 16px", fontSize: "12px" }} onClick={handleSubmit}>
              Kirim Balasan
            </button>
            <button style={{ ...styles.button, padding: "6px 16px", fontSize: "12px", background: "#333" }} onClick={() => setShowReply(false)}>
              Batal
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default CommentSection;