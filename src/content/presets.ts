import type { Motion } from '../model/types';
import { uid } from '../model/core';

/* Presets del Motion Studio. Son puntos de partida: al aplicarlos se copian al nodo
   y cada valor queda editable en el inspector y en la línea de tiempo. */

export interface Preset { id: string; name: string; hint: string; make: (o?: Partial<Motion>) => Motion }
const M = (p: Omit<Motion, 'id'>) => (o: Partial<Motion> = {}): Motion => ({ id: uid('m'), ...p, ...o });

export const PRESETS: Preset[] = [
  { id: 'rise', name: 'Subir', hint: 'Entra desde abajo al aparecer', make: M({ name: 'Subir', trigger: 'inView', from: { opacity: 0, y: 40 }, to: { opacity: 1, y: 0 }, duration: 900, delay: 0, ease: 'expo', once: true }) },
  { id: 'fade', name: 'Fundido', hint: 'Aparece con suavidad', make: M({ name: 'Fundido', trigger: 'inView', from: { opacity: 0 }, to: { opacity: 1 }, duration: 800, delay: 0, ease: 'out', once: true }) },
  { id: 'mask', name: 'Máscara', hint: 'Se revela de arriba abajo', make: M({ name: 'Máscara', trigger: 'inView', from: { clip: 100, y: 24 }, to: { clip: 0, y: 0 }, duration: 1100, delay: 0, ease: 'expo', once: true }) },
  { id: 'words', name: 'Palabras', hint: 'Cada palabra sube en cascada', make: M({ name: 'Palabras', trigger: 'inView', split: 'words', stagger: 60, from: { opacity: 0, y: 28, rotate: 3 }, to: { opacity: 1, y: 0, rotate: 0 }, duration: 900, delay: 0, ease: 'expo', once: true }) },
  { id: 'chars', name: 'Letras', hint: 'Letra por letra, como una máquina', make: M({ name: 'Letras', trigger: 'load', split: 'chars', stagger: 28, from: { opacity: 0, y: 60, rotateX: -70 }, to: { opacity: 1, y: 0, rotateX: 0 }, duration: 1000, delay: 150, ease: 'expo' }) },
  { id: 'cascade', name: 'Cascada', hint: 'Los hijos entran uno tras otro', make: M({ name: 'Cascada', trigger: 'inView', split: 'children', stagger: 90, from: { opacity: 0, y: 30 }, to: { opacity: 1, y: 0 }, duration: 800, delay: 0, ease: 'expo', once: true }) },
  { id: 'zoom', name: 'Zoom', hint: 'Crece desde un poco más pequeño', make: M({ name: 'Zoom', trigger: 'inView', from: { opacity: 0, scale: 0.88 }, to: { opacity: 1, scale: 1 }, duration: 1000, delay: 0, ease: 'expo', once: true }) },
  { id: 'blur', name: 'Desenfoque', hint: 'Del desenfoque a la nitidez', make: M({ name: 'Desenfoque', trigger: 'inView', from: { opacity: 0, blur: 16 }, to: { opacity: 1, blur: 0 }, duration: 1000, delay: 0, ease: 'out', once: true }) },
  { id: 'flip', name: 'Giro 3D', hint: 'Gira en perspectiva al entrar', make: M({ name: 'Giro 3D', trigger: 'inView', from: { opacity: 0, rotateX: 50, y: 30 }, to: { opacity: 1, rotateX: 0, y: 0 }, duration: 1100, delay: 0, ease: 'expo', once: true }) },
  { id: 'parallax', name: 'Parallax', hint: 'Se desplaza más lento que el scroll', make: M({ name: 'Parallax', trigger: 'scroll', from: { y: 120 }, to: { y: -120 }, duration: 1000, delay: 0, ease: 'linear', scroll: { start: 0, end: 100, source: 'self' } }) },
  { id: 'scrollzoom', name: 'Zoom con scroll', hint: 'Crece mientras bajas', make: M({ name: 'Zoom con scroll', trigger: 'scroll', from: { scale: 0.8 }, to: { scale: 1.08 }, duration: 1000, delay: 0, ease: 'linear', scroll: { start: 0, end: 70, source: 'self' } }) },
  { id: 'lightwords', name: 'Leer con scroll', hint: 'Las palabras se encienden al bajar', make: M({ name: 'Leer con scroll', trigger: 'scroll', split: 'words', from: { opacity: 0.22 }, to: { opacity: 1 }, duration: 1000, delay: 0, ease: 'linear', scroll: { start: 15, end: 60, source: 'self' } }) },
  { id: 'progress', name: 'Barra de progreso', hint: 'Escala horizontal según el scroll de un elemento', make: M({ name: 'Progreso', trigger: 'scroll', from: { scale: 0 }, to: { scale: 1 }, duration: 1000, delay: 0, ease: 'linear', scroll: { start: 0, end: 100, source: 'parent' } }) },
  { id: 'marquee', name: 'Marquesina', hint: 'Desliza en bucle infinito', make: M({ name: 'Marquesina', trigger: 'loop', from: { x: 0 }, to: { x: '-50%' }, duration: 14000, delay: 0, ease: 'linear', repeat: 0, yoyo: false }) },
  { id: 'float', name: 'Flotar', hint: 'Sube y baja en bucle', make: M({ name: 'Flotar', trigger: 'loop', from: { y: -8 }, to: { y: 8 }, duration: 2600, delay: 0, ease: 'inOut', repeat: 0, yoyo: true }) },
  { id: 'spin', name: 'Girar', hint: 'Rotación continua', make: M({ name: 'Girar', trigger: 'loop', from: { rotate: 0 }, to: { rotate: 360 }, duration: 12000, delay: 0, ease: 'linear', repeat: 0, yoyo: false }) },
  { id: 'hoverlift', name: 'Elevar al pasar', hint: 'Sube un poco con el cursor', make: M({ name: 'Elevar', trigger: 'hover', from: { y: 0, scale: 1 }, to: { y: -6, scale: 1.02 }, duration: 450, delay: 0, ease: 'out' }) },
  { id: 'press', name: 'Pulsar', hint: 'Se hunde al tocar', make: M({ name: 'Pulsar', trigger: 'press', from: { scale: 1 }, to: { scale: 0.95 }, duration: 160, delay: 0, ease: 'out' }) }
];
export const preset = (id: string, o: Partial<Motion> = {}) => PRESETS.find(p => p.id === id)!.make(o);
