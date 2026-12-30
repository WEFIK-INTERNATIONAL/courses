// Uploads finished lessons to YouTube as Unlisted, with captions.
//
//   node youtube/youtube.mjs link                    prints the sign-in link
//   node youtube/youtube.mjs finish "<address>"      paste the address the browser ends on
//   node youtube/youtube.mjs upload <lessonDir>      uploads the video and captions
//
// Keys live in ~/.config/wefik/youtube.json (clientId, clientSecret), never in this repository.
import { createHash, randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const STORE = process.env.WEFIK_YOUTUBE_FILE ?? join(homedir(), '.config/wefik/youtube.json');
const REDIRECT = 'http://127.0.0.1:8765';
const SCOPE = 'https://www.googleapis.com/auth/youtube.force-ssl';
const API = 'https://www.googleapis.com';

const read = () => JSON.parse(readFileSync(STORE, 'utf8'));
const save = (more) => writeFileSync(STORE, JSON.stringify({ ...read(), ...more }), { mode: 0o600 });

async function call(url, options) {
  const res = await fetch(url, options);
  const body = await res.text();
  if (!res.ok) throw new Error(`Google answered ${res.status}: ${body.slice(0, 500)}`);
  return { headers: res.headers, data: body.startsWith('{') ? JSON.parse(body) : body };
}

const token = (fields) => {
  const { clientId, clientSecret } = read();
  return call('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, ...fields }) });
};

function link() {
  const verifier = randomBytes(48).toString('base64url');
  const state = randomBytes(16).toString('base64url');
  save({ verifier, state });
  const query = new URLSearchParams({
    client_id: read().clientId, redirect_uri: REDIRECT, response_type: 'code', scope: SCOPE, access_type: 'offline', prompt: 'consent',
    state, code_challenge_method: 'S256', code_challenge: createHash('sha256').update(verifier).digest('base64url'),
  });
  console.log(`https://accounts.google.com/o/oauth2/v2/auth?${query}`);
}

async function finish(address) {
  const answer = new URL(address).searchParams;
  const { state, verifier } = read();
  if (answer.get('state') !== state) throw new Error('This address is from a different sign-in. Run "link" again.');
  if (!answer.get('code')) throw new Error(`Google refused: ${answer.get('error')}`);
  const { data } = await token({ grant_type: 'authorization_code', code: answer.get('code'), redirect_uri: REDIRECT, code_verifier: verifier });
  save({ refreshToken: data.refresh_token, state: undefined, verifier: undefined });
  const { data: me } = await call(`${API}/youtube/v3/channels?part=snippet&mine=true`, { headers: { authorization: `Bearer ${data.access_token}` } });
  console.log(`Connected to: ${me.items?.map((c) => c.snippet.title).join(', ') || 'an account with no YouTube channel'}`);
}

/** Reasons not to upload yet. Empty means the lesson is ready. */
export function notReady({ timing, hasVideo, hasCaptions }) {
  return [
    ...(hasVideo ? [] : ['The video has not been rendered']),
    ...(hasCaptions ? [] : ['The captions are missing']),
    ...(timing?.temporary?.length ? [`Lines with a temporary voice: ${timing.temporary.join(', ')}`] : []),
  ];
}

async function upload(folder) {
  const dir = resolve(folder);
  const lesson = JSON.parse(readFileSync(join(dir, 'lesson.json'), 'utf8'));
  const base = join(dir, 'build', `wefik-lesson-${lesson.id}`);
  const timingFile = join(dir, 'build/timing.json');
  const problems = notReady({
    timing: existsSync(timingFile) ? JSON.parse(readFileSync(timingFile, 'utf8')) : null,
    hasVideo: existsSync(`${base}.mp4`), hasCaptions: existsSync(`${base}.vtt`),
  });
  if (problems.length) throw new Error(problems.join('\n'));

  const { data: { access_token: access } } = await token({ grant_type: 'refresh_token', refresh_token: read().refreshToken });
  const auth = { authorization: `Bearer ${access}` };
  const video = readFileSync(`${base}.mp4`);
  const start = await call(`${API}/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status&notifySubscribers=false`, {
    method: 'POST',
    headers: { ...auth, 'content-type': 'application/json', 'x-upload-content-type': 'video/mp4', 'x-upload-content-length': String(video.length) },
    body: JSON.stringify({
      snippet: { title: `WEFIK ${lesson.id} ${lesson.title}`, description: lesson.description, categoryId: '27', defaultLanguage: 'en', defaultAudioLanguage: 'en-IN' },
      status: { privacyStatus: 'unlisted', embeddable: true, selfDeclaredMadeForKids: false },
    }),
  });
  const { data: made } = await call(start.headers.get('location'), { method: 'PUT', headers: { ...auth, 'content-type': 'video/mp4' }, body: video });
  console.log(`Uploaded: https://youtu.be/${made.id}`);

  const edge = randomBytes(12).toString('hex');
  const captions = `--${edge}\r\ncontent-type: application/json\r\n\r\n${JSON.stringify({ snippet: { videoId: made.id, language: 'en', name: 'English' } })}\r\n--${edge}\r\ncontent-type: text/vtt\r\n\r\n${readFileSync(`${base}.vtt`, 'utf8')}\r\n--${edge}--`;
  await call(`${API}/upload/youtube/v3/captions?uploadType=multipart&part=snippet`, { method: 'POST', headers: { ...auth, 'content-type': `multipart/related; boundary=${edge}` }, body: captions });
  console.log('Captions added.');

  if (existsSync(`${base}.jpg`)) {
    await call(`${API}/upload/youtube/v3/thumbnails/set?videoId=${made.id}&uploadType=media`, { method: 'POST', headers: { ...auth, 'content-type': 'image/jpeg' }, body: readFileSync(`${base}.jpg`) })
      .then(() => console.log('Thumbnail added.'), (e) => console.log(`Thumbnail not added (YouTube needs a phone-verified channel for this). ${e.message}`));
  }

  const { data: check } = await call(`${API}/youtube/v3/videos?part=status&id=${made.id}`, { headers: auth });
  const { privacyStatus, embeddable } = check.items[0].status;
  if (privacyStatus !== 'unlisted' || !embeddable)
    throw new Error(`YouTube set this video to "${privacyStatus}" (embedding ${embeddable ? 'on' : 'off'}), so it will not play in the LMS. Change it in YouTube Studio, or upload it there by hand.`);
  const file = join(dir, 'lesson.json');
  const text = readFileSync(file, 'utf8').replace(/\n  "youtubeId": "[^"]*",/, '').replace(/^\{/, `{\n  "youtubeId": "${made.id}",`);
  JSON.parse(text);
  writeFileSync(file, text);
  console.log('Checked: Unlisted, and allowed to play in the LMS. The player now uses the YouTube video.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [command, value] = process.argv.slice(2);
  const run = { link, finish, upload }[command];
  if (!run) throw new Error('Use: link, finish or upload');
  await run(value);
}
