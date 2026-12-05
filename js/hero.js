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
export function heroImg(pose) {
  if (img('lucas-quieto')) return img(`lucas-${pose}`) || img('lucas-quieto');
  return img(`garabato-${pose}`) || img('garabato-quieto');
}
