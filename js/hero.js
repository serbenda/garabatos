// Who the story is about. Lucas loved rainbows and drawing, so everything he draws is a rainbow.
import { img } from './assets.js';

export const HERO = {
  name: 'Lucas',
  dedication: 'Para Lucas, que lo llenaba todo de arcoíris',
};

// Hero pictures: Lucas's own when they exist, otherwise the apprentice wizard.
export function heroImg(pose) {
  if (img('lucas-quieto')) return img(`lucas-${pose}`) || img('lucas-quieto');
  return img(`garabato-${pose}`) || img('garabato-quieto');
}
