import { createFileRoute } from "@tanstack/react-router";
import {
  AudioLines,
  Disc3,
  Heart,
  ListMusic,
  Pause,
  Play,
  Repeat,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";

type Track = {
  id: string;
  title: string;
  artist: string;
  src: string;
  duration: number;
  art: string;
};

const sampleTracks: readonly [Track, Track, Track, Track] = [
  {
    id: "sample-01",
    title: "SoundHelix Song 1",
    artist: "SoundHelix",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    duration: 372,
    art: "one",
  },
  {
    id: "sample-02",
    title: "SoundHelix Song 2",
    artist: "SoundHelix",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    duration: 425,
    art: "two",
  },
  {
    id: "sample-03",
    title: "SoundHelix Song 3",
    artist: "SoundHelix",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    duration: 344,
    art: "three",
  },
  {
    id: "sample-04",
    title: "SoundHelix Song 4",
    artist: "SoundHelix",
    src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    duration: 302,
    art: "four",
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sonora — Music Player" },
      {
        name: "description",
        content: "A focused music player with a live queue and hands-on playback controls.",
      },
      { property: "og:title", content: "Sonora — Music Player" },
      {
        property: "og:description",
        content: "A focused music player with a live queue and hands-on playback controls.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap",
      },
    ],
  }),
  component: MusicPlayer,
});

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const wholeSeconds = Math.floor(seconds);
  return `${Math.floor(wholeSeconds / 60)}:${String(wholeSeconds % 60).padStart(2, "0")}`;
}

function MusicPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [trackIndex, setTrackIndex] = useState(0);
  const currentTrack = sampleTracks[trackIndex] ?? sampleTracks[0];
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(currentTrack.duration);
  const [volume, setVolume] = useState(0.72);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [repeatMode, setRepeatMode] = useState<"off" | "all" | "one">("off");
  const [likedTrackIds, setLikedTrackIds] = useState<string[]>([]);
  const isLiked = likedTrackIds.includes(currentTrack.id);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = volume;
    audio.muted = isMuted;

    if (isPlaying) {
      void audio.play().catch(() => setIsPlaying(false));
    } else {
      audio.pause();
    }
  }, [isMuted, isPlaying, trackIndex, volume]);

  const advanceTrack = () => {
    setCurrentTime(0);
    setTrackIndex((currentIndex) => {
      if (!isShuffle) return (currentIndex + 1) % sampleTracks.length;
      const offset = Math.floor(Math.random() * (sampleTracks.length - 1)) + 1;
      return (currentIndex + offset) % sampleTracks.length;
    });
  };

  const playTrack = (index: number) => {
    const selectedTrack = sampleTracks[index];
    if (!selectedTrack) return;

    if (index === trackIndex) {
      const audio = audioRef.current;
      if (audio) audio.currentTime = 0;
    } else {
      setTrackIndex(index);
      setDuration(selectedTrack.duration);
    }
    setCurrentTime(0);
    setIsPlaying(true);
  };

  const playPrevious = () => {
    if (currentTime > 3) {
      const audio = audioRef.current;
      if (audio) audio.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    setCurrentTime(0);
    setTrackIndex((currentIndex) => (currentIndex - 1 + sampleTracks.length) % sampleTracks.length);
  };

  const handleEnded = () => {
    if (repeatMode === "one") {
      const audio = audioRef.current;
      if (audio) {
        audio.currentTime = 0;
        void audio.play().catch(() => setIsPlaying(false));
      }
      return;
    }

    if (trackIndex === sampleTracks.length - 1 && repeatMode !== "all" && !isShuffle) {
      setCurrentTime(0);
      setIsPlaying(false);
      return;
    }

    advanceTrack();
  };

  const toggleLike = () => {
    setLikedTrackIds((likedIds) =>
      isLiked ? likedIds.filter((id) => id !== currentTrack.id) : [...likedIds, currentTrack.id],
    );
  };

  return (
    <main className="listening-room">
      <header className="studio-header">
        <div className="brand-lockup" aria-label="Sonora music player">
          <span className="brand-mark" aria-hidden="true">
            <Disc3 />
          </span>
          <span className="brand-type">
            <span className="brand-name">sonora</span>
            <span className="brand-caption">LISTENING ROOM</span>
          </span>
        </div>

        <div className="station-status">
          <span className="station-pulse" aria-hidden="true" />
          <span>SESSION 01</span>
          <span className="station-divider">/</span>
          <span>DEMO MIX</span>
        </div>

        <Button
          type="button"
          variant="outline"
          className="queue-jump"
          onClick={() => document.getElementById("playlist-panel")?.scrollIntoView({ behavior: "smooth" })}
        >
          <ListMusic aria-hidden="true" />
          <span>QUEUE</span>
          <span className="queue-count">04</span>
        </Button>
      </header>

      <div className="player-layout">
        <section className="now-playing-panel" aria-labelledby="now-playing-title">
          <div className="section-meta">
            <span className="eyebrow">NOW PLAYING</span>
            <span className="track-position">{`0${trackIndex + 1}`} / 04</span>
          </div>

          <div className={`album-art album-art--${currentTrack.art}${isPlaying ? " album-art--playing" : ""}`}>
            <div className="album-grid" aria-hidden="true" />
            <div className="album-disc" aria-hidden="true">
              <span className="album-disc-label" />
            </div>
            <div className="cover-topline">
              <span>SONORA ARCHIVE</span>
              <span>VOL. 01</span>
            </div>
            <div className="cover-bottomline">
              <span className="cover-side">SIDE A · {`0${trackIndex + 1}`}</span>
              <span className="cover-mark">S / H</span>
            </div>
          </div>

          <div className="art-caption">
            <span>IN ROTATION</span>
            <span>STEREO · 44.1 KHZ</span>
          </div>

          <div className="track-heading">
            <div className="track-copy">
              <p className="eyebrow track-eyebrow">SELECTED TRACK</p>
              <h1 id="now-playing-title">{currentTrack.title}</h1>
              <p className="track-artist">{currentTrack.artist}</p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={`like-button${isLiked ? " like-button--active" : ""}`}
              aria-label={isLiked ? "Remove from liked tracks" : "Add to liked tracks"}
              aria-pressed={isLiked}
              onClick={toggleLike}
            >
              <Heart aria-hidden="true" />
            </Button>
          </div>

          <div className="playback-deck">
            <div className="timeline-row">
              <span className="time-readout">{formatTime(currentTime)}</span>
              <input
                className="player-range progress-range"
                type="range"
                min={0}
                max={Math.max(duration, 1)}
                step={1}
                value={duration > 0 ? Math.min(currentTime, duration) : 0}
                aria-label="Track progress"
                onChange={(event) => {
                  const nextTime = Number(event.currentTarget.value);
                  setCurrentTime(nextTime);
                  if (audioRef.current) audioRef.current.currentTime = nextTime;
                }}
              />
              <span className="time-readout">{formatTime(duration)}</span>
            </div>

            <div className="transport-row">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={`control-button shuffle-button${isShuffle ? " control-button--active" : ""}`}
                aria-label={isShuffle ? "Turn shuffle off" : "Turn shuffle on"}
                aria-pressed={isShuffle}
                onClick={() => setIsShuffle((value) => !value)}
              >
                <Shuffle aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="control-button skip-button"
                aria-label="Previous track"
                onClick={playPrevious}
              >
                <SkipBack aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="default"
                size="icon"
                className="transport-play"
                aria-label={isPlaying ? "Pause" : "Play"}
                onClick={() => setIsPlaying((playing) => !playing)}
              >
                {isPlaying ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="control-button skip-button"
                aria-label="Next track"
                onClick={advanceTrack}
              >
                <SkipForward aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={`control-button repeat-button${repeatMode !== "off" ? " control-button--active" : ""}`}
                aria-label={`Repeat ${repeatMode}`}
                aria-pressed={repeatMode !== "off"}
                onClick={() =>
                  setRepeatMode((mode) => (mode === "off" ? "all" : mode === "all" ? "one" : "off"))
                }
              >
                <Repeat aria-hidden="true" />
                {repeatMode === "one" && <span className="repeat-one-mark">1</span>}
              </Button>
            </div>

            <div className="volume-row">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="volume-toggle"
                aria-label={isMuted ? "Unmute" : "Mute"}
                onClick={() => setIsMuted((muted) => !muted)}
              >
                {isMuted || volume === 0 ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
              </Button>
              <input
                className="player-range volume-range"
                type="range"
                min={0}
                max={100}
                value={isMuted ? 0 : Math.round(volume * 100)}
                aria-label="Volume"
                onChange={(event) => {
                  const nextVolume = Number(event.currentTarget.value) / 100;
                  setVolume(nextVolume);
                  if (nextVolume > 0) setIsMuted(false);
                }}
              />
              <span className="volume-value">{isMuted ? "0" : Math.round(volume * 100)}%</span>
            </div>
          </div>
        </section>

        <aside className="playlist-panel" id="playlist-panel" aria-labelledby="playlist-title">
          <div className="playlist-heading">
            <div>
              <p className="eyebrow">YOUR ROTATION</p>
              <h2 id="playlist-title">Up next<span className="playlist-period">.</span></h2>
            </div>
            <span className="playlist-total">04 TRACKS</span>
          </div>

          <p className="playlist-note">A small set of instrumental demos for the long way home.</p>

          <ol className="track-list">
            {sampleTracks.map((track, index) => {
              const isCurrentTrack = trackIndex === index;
              return (
                <li key={track.id}>
                  <Button
                    type="button"
                    variant="ghost"
                    className={`queue-row${isCurrentTrack ? " queue-row--current" : ""}`}
                    aria-current={isCurrentTrack ? "true" : undefined}
                    onClick={() => playTrack(index)}
                  >
                    <span className="queue-index">
                      {isCurrentTrack && isPlaying ? (
                        <AudioLines aria-label="Now playing" />
                      ) : (
                        `0${index + 1}`
                      )}
                    </span>
                    <span className={`queue-art queue-art--${track.art}`} aria-hidden="true">
                      <Disc3 />
                    </span>
                    <span className="queue-track-copy">
                      <span className="queue-track-title">{track.title}</span>
                      <span className="queue-track-artist">{track.artist}</span>
                    </span>
                    <span className="queue-duration">{formatTime(track.duration)}</span>
                  </Button>
                </li>
              );
            })}
          </ol>

          <div className="playlist-footer">
            <span className="footer-mark"><Disc3 aria-hidden="true" /> SOUNDHELIX SESSIONS</span>
            <span>24 MIN</span>
          </div>
        </aside>
      </div>

      <audio
        key={currentTrack.id}
        ref={audioRef}
        src={currentTrack.src}
        preload="metadata"
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => {
          const loadedDuration = event.currentTarget.duration;
          setDuration(Number.isFinite(loadedDuration) ? loadedDuration : currentTrack.duration);
        }}
        onEnded={handleEnded}
        onError={() => setIsPlaying(false)}
      />
    </main>
  );
}