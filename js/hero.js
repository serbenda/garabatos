// Who the story is about. Lucas loved rainbows and drawing, so everything he draws is a rainbow.
import { img } from './assets.js';
import { t } from './i18n.js';

const NAME = 'Lucas';

export const HERO = {
  name: NAME,
  // In the game the character is Garabato (Scribble); Lucas is named only at the end.
  get character() { return t('character'); },
  get dedication() { return t('dedication', { name: NAME }); },
};

// The opening story, one short line under each picture (assets historia-1, historia-2…).
export function storyLines() {
  return t('story', { name: t('character') });
}

// Hero pictures: Lucas's own when they exist, otherwise the apprentice wizard.
// The new sheets (lucas-correr-1..8, lucas-gestos-1..8, lucas-caido-1..6) win when present.
const NEW_POSE = { quieto: 'lucas-gestos-1', saltar: 'lucas-gestos-6', caer: 'lucas-gestos-7', aterrizar: 'lucas-gestos-8', caido: 'lucas-caido-2' };
export function heroFrames() {
  return Boolean(img('lucas-correr-8'));
}
export function heroImg(pose) {
  if (heroFrames()) return img(NEW_POSE[pose] || `lucas-${pose}`) || img('lucas-gestos-1');
  if (img('lucas-quieto')) return img(`lucas-${pose}`) || img('lucas-quieto');
  return img(`garabato-${pose}`) || img('garabato-quieto');
}
