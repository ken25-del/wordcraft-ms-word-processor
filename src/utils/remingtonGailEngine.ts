/**
 * Remington Gail Keyboard Engine & Layout Visualizer Data
 * Provides real-time QWERTY keypress translation to Remington Gail Hindi (Devanagari)
 */

import React from 'react';

export interface KeyMapEntry {
  key: string;
  code?: string;
  normal: string;
  shift: string;
  label: string;
  shiftLabel: string;
}

// Remington Gail keyboard map for QWERTY rows
export const REMINGTON_GAIL_KEYMAP: Record<string, { normal: string; shift: string }> = {
  // Number row
  '`': { normal: '`', shift: '~' },
  '1': { normal: '१', shift: '!' },
  '2': { normal: '२', shift: '@' },
  '3': { normal: '३', shift: '#' },
  '4': { normal: '४', shift: '$' },
  '5': { normal: '५', shift: '%' },
  '6': { normal: '६', shift: '^' },
  '7': { normal: '७', shift: '&' },
  '8': { normal: '८', shift: '*' },
  '9': { normal: '९', shift: '(' },
  '0': { normal: '०', shift: ')' },
  '-': { normal: '-', shift: '_' },
  '=': { normal: 'ृ', shift: '्' },

  // Top row
  'q': { normal: 'ु', shift: 'फ' },
  'w': { normal: 'ू', shift: 'ॉ' },
  'e': { normal: 'म', shift: 'म्' },
  'r': { normal: 'त', shift: 'त्' },
  't': { normal: 'ज', shift: 'ज्' },
  'y': { normal: 'ल', shift: 'ल्' },
  'u': { normal: 'न', shift: 'न्' },
  'i': { normal: 'प', shift: 'प्' },
  'o': { normal: 'व', shift: 'व्' },
  'p': { normal: 'च', shift: 'च्' },
  '[': { normal: 'ख', shift: 'क्ष' },
  ']': { normal: 'द', shift: 'द्व' },
  '\\': { normal: 'ो', shift: 'ौ' },

  // Home row
  'a': { normal: 'ो', shift: 'ौ' },
  's': { normal: 'े', shift: 'ै' },
  'd': { normal: 'क', shift: 'क्' },
  'f': { normal: 'ि', shift: 'थ्' },
  'g': { normal: 'ह', shift: 'भ्' },
  'h': { normal: 'ी', shift: 'भ' },
  'j': { normal: 'र', shift: 'श्र' },
  'k': { normal: 'ा', shift: 'ज्ञ' },
  'l': { normal: 'स', shift: 'स्' },
  ';': { normal: 'य', shift: 'रू' },
  "'": { normal: 'श', shift: 'ष' },

  // Bottom row
  'z': { normal: '्र', shift: 'र्' },
  'x': { normal: 'ग', shift: 'ग्' },
  'c': { normal: 'ब', shift: 'ब्' },
  'v': { normal: 'ट', shift: 'ट्' },
  'b': { normal: 'इ', shift: 'ठ' },
  'n': { normal: 'द', shift: 'छ' },
  'm': { normal: 'उ', shift: 'ड' },
  ',': { normal: 'ए', shift: 'ढ' },
  '.': { normal: 'ण', shift: '।' },
  '/': { normal: 'ध', shift: 'ध्' }
};

/**
 * Maps a keypress event (key, shiftKey) to the corresponding Remington Gail Hindi character
 */
export function getRemingtonGailChar(key: string, isShift: boolean): string | null {
  const lowerKey = key.toLowerCase();
  const mapping = REMINGTON_GAIL_KEYMAP[lowerKey];
  if (!mapping) return null;

  return isShift ? mapping.shift : mapping.normal;
}

/**
 * Intercepts keyboard events and inserts Remington Gail Hindi characters into contenteditable elements
 */
export function handleRemingtonKeyDown(e: React.KeyboardEvent<HTMLDivElement>): void {
  // Ignore modifier keys and shortcuts
  if (e.ctrlKey || e.altKey || e.metaKey || e.key === 'Control' || e.key === 'Shift' || e.key === 'Alt') {
    return;
  }

  const char = getRemingtonGailChar(e.key, e.shiftKey);
  if (char) {
    e.preventDefault();
    document.execCommand('insertText', false, char);
  }
}

/**
 * Returns structured visual key definitions for displaying the Remington Gail layout on screen
 */
export const VISUAL_KEYBOARD_ROWS = [
  // Row 1: Number row
  [
    { key: '`', normal: '`', shift: '~' },
    { key: '1', normal: '१', shift: '!' },
    { key: '2', normal: '२', shift: '@' },
    { key: '3', normal: '३', shift: '#' },
    { key: '4', normal: '४', shift: '$' },
    { key: '5', normal: '५', shift: '%' },
    { key: '6', normal: '६', shift: '^' },
    { key: '7', normal: '७', shift: '&' },
    { key: '8', normal: '८', shift: '*' },
    { key: '9', normal: '९', shift: '(' },
    { key: '0', normal: '०', shift: ')' },
    { key: '-', normal: '-', shift: '_' },
    { key: '=', normal: 'ृ', shift: '्' }
  ],
  // Row 2: QWERTY row
  [
    { key: 'q', normal: 'ु', shift: 'फ' },
    { key: 'w', normal: 'ू', shift: 'ॉ' },
    { key: 'e', normal: 'म', shift: 'म्' },
    { key: 'r', normal: 'त', shift: 'त्' },
    { key: 't', normal: 'ज', shift: 'ज्' },
    { key: 'y', normal: 'ल', shift: 'ल्' },
    { key: 'u', normal: 'न', shift: 'न्' },
    { key: 'i', normal: 'प', shift: 'प्' },
    { key: 'o', normal: 'व', shift: 'व्' },
    { key: 'p', normal: 'च', shift: 'च्' },
    { key: '[', normal: 'ख', shift: 'क्ष' },
    { key: ']', normal: 'द', shift: 'द्व' }
  ],
  // Row 3: ASDF row
  [
    { key: 'a', normal: 'ो', shift: 'ौ' },
    { key: 's', normal: 'े', shift: 'ै' },
    { key: 'd', normal: 'क', shift: 'क्' },
    { key: 'f', normal: 'ि', shift: 'थ्' },
    { key: 'g', normal: 'ह', shift: 'भ्' },
    { key: 'h', normal: 'ी', shift: 'भ' },
    { key: 'j', normal: 'र', shift: 'श्र' },
    { key: 'k', normal: 'ा', shift: 'ज्ञ' },
    { key: 'l', normal: 'स', shift: 'स्' },
    { key: ';', normal: 'य', shift: 'रू' },
    { key: "'", normal: 'श', shift: 'ष' }
  ],
  // Row 4: ZXCV row
  [
    { key: 'z', normal: '्र', shift: 'र्' },
    { key: 'x', normal: 'ग', shift: 'ग्' },
    { key: 'c', normal: 'ब', shift: 'ब्' },
    { key: 'v', normal: 'ट', shift: 'ट्' },
    { key: 'b', normal: 'इ', shift: 'ठ' },
    { key: 'n', normal: 'द', shift: 'छ' },
    { key: 'm', normal: 'उ', shift: 'ड' },
    { key: ',', normal: 'ए', shift: 'ढ' },
    { key: '.', normal: 'ण', shift: '।' },
    { key: '/', normal: 'ध', shift: 'ध्' }
  ]
];
