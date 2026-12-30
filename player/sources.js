// Two kinds of video behind one simple interface: position(), duration(), playing(), play(), pause(), seek(), volume(), destroy().

export async function openFile(box, src) {
  const video = Object.assign(document.createElement('video'), { src, playsInline: true, preload: 'metadata', disablePictureInPicture: true });
  box.append(video);
  await new Promise((ok, fail) => {
    video.onloadedmetadata = ok;
    video.onerror = () => fail(new Error('This video could not be opened.'));
  });
  return {
    position: () => video.currentTime,
    duration: () => video.duration,
    playing: () => !video.paused && !video.ended && video.readyState > 2,
    ended: () => video.ended,
    play: () => video.play(),
    pause: () => video.pause(),
    seek: (t) => { video.currentTime = t; },
    volume: (v) => { video.volume = v; },
    steady: () => { if (video.playbackRate !== 1) video.playbackRate = 1; },
    destroy: () => { video.removeAttribute('src'); video.load(); video.remove(); },
  };
}

let api;
const loadApi = () => (api ??= new Promise((ok, fail) => {
  if (window.YT?.Player) return ok(window.YT);
  const before = window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady = () => { before?.(); ok(window.YT); };
  const script = Object.assign(document.createElement('script'), { src: 'https://www.youtube.com/iframe_api', async: true });
  script.onerror = () => { api = undefined; fail(new Error('YouTube could not be reached. Check your connection and try again.')); };
  document.head.append(script);
}));

const REASONS = { 100: 'This video was removed or is private.', 101: 'YouTube does not allow this video to play here.', 150: 'YouTube does not allow this video to play here.' };

export async function openYouTube(box, videoId) {
  const YT = await loadApi();
  const spot = document.createElement('div');
  box.append(spot);
  const player = await new Promise((ok, fail) => {
    const p = new YT.Player(spot, {
      videoId, host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%',
      playerVars: { controls: 0, disablekb: 1, fs: 0, rel: 0, playsinline: 1, iv_load_policy: 3, cc_load_policy: 0 },
      events: { onReady: () => ok(p), onError: (e) => fail(new Error(REASONS[e.data] ?? 'YouTube could not play this video.')) },
    });
  });
  return {
    position: () => player.getCurrentTime() || 0,
    duration: () => player.getDuration() || 0,
    playing: () => player.getPlayerState() === 1,
    ended: () => player.getPlayerState() === 0,
    play: () => player.playVideo(),
    pause: () => player.pauseVideo(),
    seek: (t) => player.seekTo(t, true),
    volume: (v) => { player.unMute(); player.setVolume(v * 100); },
    steady: () => { if (player.getPlaybackRate() !== 1) player.setPlaybackRate(1); },
    destroy: () => player.destroy(),
  };
}
