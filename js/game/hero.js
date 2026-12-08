// Who the story is about. Lucas loved rainbows and drawing, so everything he draws is a rainbow.
import { img } from '../engine/assets.js';
import { t } from '../engine/i18n.js';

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
// In the arcade any of the friends can be the one who runs: they share the same sheet layout.
let who = 'lucas';
// Who runs: Lucas in the story, or the chosen friend in the arcade.
export function setHero(name) {
  who = img(`${name}-correr-8`) ? name : 'lucas';
}
// Who is running now.
export function heroName() {
  return who;
}
const NEW_POSE = { quieto: 'gestos-1', saltar: 'gestos-6', caer: 'gestos-7', aterrizar: 'gestos-8', caido: 'caido-2' };
// Are the hero's full animation sheets loaded?
export function heroFrames() {
  return Boolean(img(`${who}-correr-8`));
}
// The hero's picture for a pose (quieto, saltar, caer, aterrizar, caido…).
export function heroImg(pose) {
  if (heroFrames()) return img(`${who}-${NEW_POSE[pose] || pose}`) || img(`${who}-gestos-1`);
  if (img('lucas-quieto')) return img(`lucas-${pose}`) || img('lucas-quieto');
  return img(`garabato-${pose}`) || img('garabato-quieto');
}
