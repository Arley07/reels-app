import React, { useEffect, useRef, useState } from "react";
import "./ReelsPlayer.css";
import axios from "axios";

export default function ReelsPlayer() {
  const playerRefs = useRef({});
  const iframeRefs = useRef([]);
  const [YTReady, setYTReady] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(null);
  const [videoSources, setVideoSources] = useState([]);
  const [playersReady, setPlayersReady] = useState({});

  // Cargar lista de videos desde API
  useEffect(() => {
    axios
      .get("http://localhost:8000/api/reels")
      .then((response) => {
        const data = response.data
          .filter((v) => v.enabled)
          .slice(0, 5);
        setVideoSources(data);
      })
      .catch((error) => {
        console.error("Error cargando los videos:", error);
      });
  }, []);

  // Cargar API de YouTube
  useEffect(() => {
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.body.appendChild(tag);

    window.onYouTubeIframeAPIReady = () => {
      setYTReady(true);
    };
  }, []);

  // Limpiar players antiguos antes de crear nuevos
  useEffect(() => {
    return () => {
      Object.values(playerRefs.current).forEach((player) => {
        if (player && typeof player.destroy === "function") {
          player.destroy();
        }
      });
      playerRefs.current = {};
      setPlayersReady({});
    };
  }, [videoSources]);

  // Inicializar players solo cuando el div existe
  useEffect(() => {
    if (YTReady && videoSources.length > 0) {
      videoSources.forEach((video, index) => {
        const divId = `yt-player-${video.id}`;
        const div = document.getElementById(divId);
        if (div && !playerRefs.current[video.id]) {
          playerRefs.current[video.id] = new window.YT.Player(
            divId,
            {
              videoId: video.src,
              events: {
                onReady: () => {
                  setPlayersReady((prev) => ({
                    ...prev,
                    [video.id]: true,
                  }));
                  console.log(`Player ${index} listo`);
                },
                onStateChange: (event) => {
                  if (event.data === window.YT.PlayerState.PLAYING) {
                    pauseOthers(video.id);
                    setCurrentIndex(index);
                  }
                },
              },
              playerVars: {
                autoplay: index === 0 ? 1 : 0,
                mute: 0,
              },
            }
          );
        }
      });

      setCurrentIndex(0);

      setTimeout(() => {
        if (window.innerWidth < 768 && iframeRefs.current[0]) {
          iframeRefs.current[0].scrollIntoView({
            behavior: "smooth",
            inline: "center",
            block: "nearest",
          });
        }
      }, 700);
    }
  }, [YTReady, videoSources]);

  // Función para pausar todos menos el actual
  const pauseOthers = (activeId) => {
    Object.entries(playerRefs.current).forEach(([id, player]) => {
      try {
        if (
          id !== String(activeId) &&
          player &&
          typeof player.getPlayerState === "function" &&
          typeof player.pauseVideo === "function" &&
          player.getPlayerState() === window.YT.PlayerState.PLAYING
        ) {
          player.pauseVideo();
        }
      } catch (err) {
        console.warn(`Error pausando player ${id}`, err);
      }
    });
  };

  // Click manual en un video
  const handleClick = (index) => {
    if (index === currentIndex) return;

    const video = videoSources[index];
    const player = playerRefs.current[video.id];
    if (
      player &&
      typeof player.playVideo === "function" &&
      playersReady[video.id]
    ) {
      pauseOthers(video.id);
      player.playVideo();
      setCurrentIndex(index);
    } else {
      console.log(`Player ${index} aún no está listo`);
    }
  };

  return (
    <div className="reels-wrapper">
      <h1 style={{ textAlign: "center" }}>🎥 Reels UFPSO</h1>
      <p className="reels-subtitle">
        Aquí encontrarás clips destacados de nuestras actividades
        institucionales, convocatorias y eventos importantes. ¡Explora y
        mantente al tanto de lo que ocurre en la U!
      </p>

      <div className="reels-container">
        {videoSources.map((video, index) => {
          const isActive = index === currentIndex;

          return (
            <div
              key={video.id}
              className={`reel-item ${isActive ? "active" : ""}`}
              onClick={() => handleClick(index)}
              ref={(el) => (iframeRefs.current[index] = el)}
            >
              <div className="reel-title">{video.title}</div>
              <div className="reel-frame-wrapper">
                <div
                  id={`yt-player-${video.id}`}
                  className="reel-video"
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}