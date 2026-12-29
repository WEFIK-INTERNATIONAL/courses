/** Scenes that start with the logo-shaped wipe: all except the opening and the logo intro. */
export const wipedScenes = (lesson) => lesson.scenes.map((s) => s.id).filter((id, i) => i > 0 && id !== 'intro');
