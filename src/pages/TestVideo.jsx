import { useParams } from "react-router-dom";
import { useState, useEffect } from "react";

function TestVideo() {
  const { id } = useParams();
  const [videoSrc, setVideoSrc] = useState("");

  useEffect(() => {
    const savedMovies = localStorage.getItem("moviesData");
    if (savedMovies && id) {
      const movies = JSON.parse(savedMovies);
      const movie = movies.find(m => m.id == id);
      if (movie) {
        setVideoSrc(movie.video);
        console.log("Video path:", movie.video);
      }
    }
  }, [id]);

  return (
    <div style={{ padding: "20px", color: "white", background: "#0a0a0a", minHeight: "100vh" }}>
      <h1>Test Video Player</h1>
      <p>Video path: {videoSrc}</p>
      <p>Full URL: {window.location.origin}/{videoSrc}</p>
      
      <video
        controls
        autoPlay
        style={{ width: "100%", maxHeight: "500px", background: "#000" }}
      >
        <source src={videoSrc} type="video/mp4" />
      </video>
      
      <p>
        <a href={`${window.location.origin}/${videoSrc}`} target="_blank">
          Buka video langsung
        </a>
      </p>
    </div>
  );
}

export default TestVideo;