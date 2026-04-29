import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

function VideoControls({ videoRef, onSpeedChange, onPiP, onSkip }) {
  const [showControls, setShowControls] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [currentSpeed, setCurrentSpeed] = useState(1);
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [showVolumeSlider, setShowVolumeSlider] = useState(false);
  const controlsRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const updateProgress = () => {
      if (video.duration) {
        setProgress((video.currentTime / video.duration) * 100);
        setCurrentTime(video.currentTime);
        setDuration(video.duration);
      }
    };

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);

    video.addEventListener("timeupdate", updateProgress);
    video.addEventListener("loadedmetadata", updateProgress);
    video.addEventListener("play", handlePlay);
    video.addEventListener("pause", handlePause);

    let hideTimeout;
    const handleMouseMove = () => {
      setShowControls(true);
      clearTimeout(hideTimeout);
      hideTimeout = setTimeout(() => setShowControls(false), 2000);
    };

    const container = video.parentElement;
    if (container) {
      container.addEventListener("mousemove", handleMouseMove);
    }

    return () => {
      video.removeEventListener("timeupdate", updateProgress);
      video.removeEventListener("loadedmetadata", updateProgress);
      video.removeEventListener("play", handlePlay);
      video.removeEventListener("pause", handlePause);
      if (container) {
        container.removeEventListener("mousemove", handleMouseMove);
      }
      clearTimeout(hideTimeout);
    };
  }, [videoRef]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (video.paused) {
      video.play();
    } else {
      video.pause();
    }
  };

  const handleSeek = (e) => {
    const video = videoRef.current;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const width = rect.width;
    const percentage = x / width;
    video.currentTime = percentage * video.duration;
  };

  const formatTime = (seconds) => {
    if (isNaN(seconds)) return "0:00";
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const changeSpeed = (speed) => {
    setCurrentSpeed(speed);
    onSpeedChange(speed);
    setShowSpeedMenu(false);
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
    }
  };

  const handleSkip = (seconds) => {
    if (videoRef.current) {
      videoRef.current.currentTime += seconds;
    }
    if (onSkip) onSkip(seconds);
  };

  const handleFullscreen = () => {
    const video = videoRef.current;
    if (video.requestFullscreen) {
      video.requestFullscreen();
    }
  };

  const controlsStyle = {
    overlay: {
      position: "absolute",
      bottom: "0",
      left: "0",
      right: "0",
      background: "linear-gradient(transparent, rgba(0,0,0,0.8))",
      padding: "20px",
      transition: "opacity 0.3s"
    },
    progressBar: {
      cursor: "pointer",
      marginBottom: "15px"
    },
    progressBg: {
      height: "4px",
      background: "rgba(255,255,255,0.2)",
      borderRadius: "2px",
      position: "relative"
    },
    progressFill: {
      height: "100%",
      background: "#e50914",
      borderRadius: "2px",
      position: "relative"
    },
    handle: {
      width: "12px",
      height: "12px",
      background: "#e50914",
      borderRadius: "50%",
      position: "absolute",
      right: "-6px",
      top: "50%",
      transform: "translateY(-50%)"
    },
    controlsRow: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center"
    },
    controlsLeft: {
      display: "flex",
      gap: "15px",
      alignItems: "center"
    },
    controlsRight: {
      display: "flex",
      gap: "15px",
      alignItems: "center"
    },
    btn: {
      background: "none",
      border: "none",
      color: "white",
      fontSize: "18px",
      cursor: "pointer",
      padding: "8px",
      borderRadius: "4px",
      transition: "all 0.2s"
    },
    timeDisplay: {
      fontSize: "14px",
      color: "white",
      fontFamily: "monospace"
    },
    speedMenu: {
      position: "absolute",
      bottom: "40px",
      background: "rgba(0,0,0,0.9)",
      borderRadius: "8px",
      padding: "8px",
      display: "flex",
      flexDirection: "column",
      gap: "5px"
    },
    speedOption: {
      background: "none",
      border: "none",
      color: "white",
      padding: "6px 12px",
      cursor: "pointer",
      borderRadius: "4px"
    }
  };

  return (
    <AnimatePresence>
      {showControls && (
        <motion.div
          style={controlsStyle.overlay}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
        >
          <div style={controlsStyle.progressBar} onClick={handleSeek}>
            <div style={controlsStyle.progressBg}>
              <div style={{ ...controlsStyle.progressFill, width: `${progress}%` }}>
                <div style={controlsStyle.handle} />
              </div>
            </div>
          </div>

          <div style={controlsStyle.controlsRow}>
            <div style={controlsStyle.controlsLeft}>
              <button style={controlsStyle.btn} onClick={togglePlay}>
                {isPlaying ? "⏸" : "▶"}
              </button>
              <button style={controlsStyle.btn} onClick={() => handleSkip(-10)}>
                ⏪ 10
              </button>
              <button style={controlsStyle.btn} onClick={() => handleSkip(10)}>
                10 ⏩
              </button>
              <span style={controlsStyle.timeDisplay}>
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div style={controlsStyle.controlsRight}>
              <div style={{ position: "relative" }}>
                <button
                  style={controlsStyle.btn}
                  onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                >
                  ⚡ {currentSpeed}x
                </button>
                {showSpeedMenu && (
                  <div style={controlsStyle.speedMenu}>
                    {[0.5, 0.75, 1, 1.25, 1.5, 2].map(speed => (
                      <button
                        key={speed}
                        style={{
                          ...controlsStyle.speedOption,
                          background: currentSpeed === speed ? "#e50914" : "transparent"
                        }}
                        onClick={() => changeSpeed(speed)}
                      >
                        {speed}x
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button style={controlsStyle.btn} onClick={onPiP}>
                📺
              </button>

              <div style={{ position: "relative" }}>
                <button
                  style={controlsStyle.btn}
                  onMouseEnter={() => setShowVolumeSlider(true)}
                  onMouseLeave={() => setShowVolumeSlider(false)}
                >
                  {volume === 0 ? "🔇" : volume < 0.5 ? "🔉" : "🔊"}
                </button>
                {showVolumeSlider && (
                  <div
                    style={{
                      position: "absolute",
                      bottom: "40px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      background: "rgba(0,0,0,0.9)",
                      padding: "10px",
                      borderRadius: "8px"
                    }}
                    onMouseEnter={() => setShowVolumeSlider(true)}
                    onMouseLeave={() => setShowVolumeSlider(false)}
                  >
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={volume}
                      onChange={handleVolumeChange}
                      style={{ width: "100px" }}
                    />
                  </div>
                )}
              </div>

              <button style={controlsStyle.btn} onClick={handleFullscreen}>
                ⛶
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default VideoControls;