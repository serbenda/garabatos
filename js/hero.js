// Who the story is about. Lucas loved rainbows and drawing, so everything he draws is a rainbow.
import { img } from './assets.js';

export const HERO = {
  name: 'Lucas',
  dedication: 'Para Lucas, que lo llenaba todo de arcoíris',
};

// The opening story, one short line under each picture (assets historia-1, historia-2…).
export const STORY = [
  'Lucas lo llenaba todo de colores.',
  'Y lo que más le gustaba era dibujar con sus amigos.',
  'Pero un día, una mancha gris empezó a borrar los colores del cuento.',
  'Así que Lucas cogió su lápiz mágico… y entró en el libro.',
];

// Hero pictures: Lucas's own when they exist, otherwise the apprentice wizard.
export function heroImg(pose) {
  if (img('lucas-quieto')) return img(`lucas-${pose}`) || img('lucas-quieto');
  return img(`garabato-${pose}`) || img('garabato-quieto');
}
