import { useEffect, useRef } from 'react';
import { useVideoPlayer } from '@/lib/video';
import { AnimatePresence, motion } from 'framer-motion';

import Scene1 from './video_scenes/Scene1';
import Scene2 from './video_scenes/Scene2';
import Scene3 from './video_scenes/Scene3';
import Scene4 from './video_scenes/Scene4';
import Scene5 from './video_scenes/Scene5';
import Scene6 from './video_scenes/Scene6';
import Scene7 from './video_scenes/Scene7';
import Scene8 from './video_scenes/Scene8';

export const SCENE_DURATIONS: Record<string, number> = {
  scene1: 8000,
  scene2: 10000,
  scene3: 12000,
  scene4: 15000,
  scene5: 15000,
  scene6: 15000,
  scene7: 10000,
  scene8: 5000,
};

const SCENE_COMPONENTS: Record<string, React.ComponentType> = {
  scene1: Scene1,
  scene2: Scene2,
  scene3: Scene3,
  scene4: Scene4,
  scene5: Scene5,
  scene6: Scene6,
  scene7: Scene7,
  scene8: Scene8,
};

const SCENE_KEYS = Object.keys(SCENE_DURATIONS);

const SCENE_START_SEC: Record<string, number> = (() => {
  const out: Record<string, number> = {};
  let cumulativeMs = 0;
  for (const [key, ms] of Object.entries(SCENE_DURATIONS)) {
    out[key] = cumulativeMs / 1000;
    cumulativeMs += ms;
  }
  return out;
})();

const AUDIO_SEEK_EPSILON_SEC = 0.18;

const getBgImage = (sceneIndex: number) => {
  if (sceneIndex === 3) return 'bg-graph.jpg';
  if (sceneIndex === 5) return 'bg-you.jpg';
  if (sceneIndex === 0 || sceneIndex === 1 || sceneIndex === 7) return 'bg-intro.jpg';
  return 'bg-ai.jpg';
};

export default function VideoTemplate({
  durations = SCENE_DURATIONS,
  loop = true,
  muted = false,
  onSceneChange,
}: {
  durations?: Record<string, number>;
  loop?: boolean;
  muted?: boolean;
  onSceneChange?: (sceneKey: string) => void;
} = {}) {
  const { currentSceneKey } = useVideoPlayer({ durations, loop });
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const baseSceneKey = currentSceneKey.replace(/_r[12]$/, '');
  const sceneIndex = SCENE_KEYS.indexOf(baseSceneKey);
  const SceneComponent = SCENE_COMPONENTS[baseSceneKey];
  const bgImage = getBgImage(sceneIndex);

  useEffect(() => {
    onSceneChange?.(currentSceneKey);
  }, [currentSceneKey, onSceneChange]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.45;
    const targetTime = SCENE_START_SEC[baseSceneKey] ?? 0;
    if (Math.abs(audio.currentTime - targetTime) > AUDIO_SEEK_EPSILON_SEC) {
      audio.currentTime = targetTime;
    }
    audio.play().catch(() => {});
  }, [currentSceneKey, baseSceneKey, muted]);

  return (
    <>
      <div
        className="w-full h-screen overflow-hidden relative"
        style={{ backgroundColor: 'var(--color-bg-base)' }}
      >
        {/* Persistent Background Layer */}
        <AnimatePresence mode="sync">
          <motion.div
            key={bgImage}
            className="absolute inset-0 z-0 bg-cover bg-center"
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 0.4, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2, ease: 'easeInOut' }}
            style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/${bgImage})` }}
          />
        </AnimatePresence>

        {/* Noise Texture Overlay */}
        <div
          className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage:
              'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.65\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")',
          }}
        />

        {/* Global Glowing Accent — top right */}
        <motion.div
          className="absolute top-[-20%] right-[-10%] w-[50vw] h-[50vw] rounded-full blur-[120px] pointer-events-none mix-blend-screen"
          animate={{
            background:
              sceneIndex === 3
                ? 'radial-gradient(circle, rgba(139,92,246,0.15) 0%, rgba(0,0,0,0) 70%)'
                : sceneIndex === 5
                  ? 'radial-gradient(circle, rgba(167,139,250,0.15) 0%, rgba(0,0,0,0) 70%)'
                  : 'radial-gradient(circle, rgba(124,58,237,0.1) 0%, rgba(0,0,0,0) 70%)',
            x: sceneIndex % 2 === 0 ? '0%' : '-50%',
            y: sceneIndex % 3 === 0 ? '0%' : '20%',
          }}
          transition={{ duration: 6, ease: 'easeInOut' }}
        />

        {/* Global Glowing Accent — bottom left */}
        <motion.div
          className="absolute bottom-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full blur-[140px] pointer-events-none mix-blend-screen"
          animate={{
            background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, rgba(0,0,0,0) 70%)',
            x: sceneIndex % 2 !== 0 ? '0%' : '30%',
            y: sceneIndex % 3 !== 0 ? '0%' : '-20%',
          }}
          transition={{ duration: 8, ease: 'easeInOut' }}
        />

        {/* Content Layer */}
        <div className="absolute inset-0 z-10">
          <AnimatePresence mode="sync">
            {SceneComponent && <SceneComponent key={currentSceneKey} />}
          </AnimatePresence>
        </div>
      </div>

      <audio
        ref={audioRef}
        src={`${import.meta.env.BASE_URL}audio/bg_music.mp3`}
        preload="auto"
        autoPlay
        muted={muted}
      />
    </>
  );
}
