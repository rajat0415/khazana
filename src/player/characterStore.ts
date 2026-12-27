// Which of the offered characters the player chose at the start screen.
// Both currently share one rigged mesh (see CREDITS.md "known gap") and are
// told apart by an outfit tint until a second distinct body is sourced.
import { create } from 'zustand';
import { saveStore } from '../storage';

export type CharacterId = 'man' | 'woman';

function loadSaved(): CharacterId {
  const saved = saveStore.load().character;
  return saved === 'woman' ? 'woman' : 'man';
}

interface CharacterState {
  character: CharacterId;
  setCharacter: (c: CharacterId) => void;
}

export const useCharacterStore = create<CharacterState>((set) => ({
  character: loadSaved(),
  setCharacter: (character) => {
    saveStore.save({ ...saveStore.load(), character });
    set({ character });
  },
}));
