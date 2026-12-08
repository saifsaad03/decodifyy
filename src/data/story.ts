import type { SfxKey } from '@/core/sfx';

export type StoryId =
  | 'opening'
  | 'after-1-1'
  | 'after-1-2'
  | 'after-1-3'
  | 'after-1-4'
  | 'after-1-5'
  | 'after-1-6'
  | 'after-1-7'
  | 'after-1-8'
  | 'after-1-9';

export interface StoryDialogue {
  atMs: number;
  speaker: string;
  text: string;
  color: string;
}

export interface StorySfxCue {
  atMs: number;
  sfx: SfxKey;
}

export interface StoryChapter {
  id: StoryId;
  title: string;
  subtitle: string;
  durationMs: number;
  skyColor: number;
  groundColor: number;
  accentColor: number;
  dialogue: StoryDialogue[];
  sfxCues: StorySfxCue[];
}

export const STORY_FOR_LEVEL: Record<string, StoryId> = {
  '1-1': 'after-1-1',
  '1-2': 'after-1-2',
  '1-3': 'after-1-3',
  '1-4': 'after-1-4',
  '1-5': 'after-1-5',
  '1-6': 'after-1-6',
  '1-7': 'after-1-7',
  '1-8': 'after-1-8',
  '1-9': 'after-1-9',
};

export const STORY_CHAPTERS: Record<StoryId, StoryChapter> = {
  opening: {
    id: 'opening',
    title: 'DECODE: THE LAST JOURNEY',
    subtitle: 'PROLOGUE — THE AMBUSH',
    durationMs: 16000,
    skyColor: 0x0b0f26,
    groundColor: 0x172038,
    accentColor: 0xff3df0,
    dialogue: [
      { atMs: 600, speaker: 'GIRLFRIEND', text: 'Hey! Are you even listening to me?', color: '#ff8ba5' },
      { atMs: 3200, speaker: 'MASKED ENEMY', text: 'Take her! Move!', color: '#ff2a6d' },
      { atMs: 5600, speaker: 'PROTAGONIST', text: 'Hey! Wait...!', color: '#3be8ff' },
      { atMs: 7600, speaker: 'MASKED ENEMY', text: "You'll never find her!", color: '#ff2a6d' },
      { atMs: 10800, speaker: 'PROTAGONIST', text: 'Ugh... Where did they take her? Wait—a clue!', color: '#3be8ff' },
      { atMs: 13400, speaker: 'NARRATOR', text: 'DECODE: THE LAST JOURNEY', color: '#ffe96b' },
    ],
    sfxCues: [
      { atMs: 3000, sfx: 'alarm' },
      { atMs: 4600, sfx: 'impact' },
      { atMs: 11200, sfx: 'discovery' },
    ],
  },
  'after-1-1': {
    id: 'after-1-1',
    title: 'CHAPTER 1: THE RIVER ESCAPE',
    subtitle: 'CROSSING THE NEON WATERS',
    durationMs: 7500,
    skyColor: 0x0a192f,
    groundColor: 0x162b4d,
    accentColor: 0x3be8ff,
    dialogue: [
      { atMs: 600, speaker: 'PROTAGONIST', text: 'The bridge is out... A wooden boat! That will work.', color: '#3be8ff' },
      { atMs: 3800, speaker: 'PROTAGONIST', text: 'Hold on... I am coming for you!', color: '#7ef2d0' },
    ],
    sfxCues: [
      { atMs: 800, sfx: 'water' },
      { atMs: 2800, sfx: 'water' },
      { atMs: 5200, sfx: 'water' },
    ],
  },
  'after-1-2': {
    id: 'after-1-2',
    title: 'CHAPTER 2: THE HORSE JOURNEY',
    subtitle: 'GALLOPING PAST THE OUTSKIRTS',
    durationMs: 7500,
    skyColor: 0x2b1d42,
    groundColor: 0x1f2d3d,
    accentColor: 0xffe96b,
    dialogue: [
      { atMs: 600, speaker: 'PROTAGONIST', text: 'A cyber-horse? Faster than walking!', color: '#3be8ff' },
      { atMs: 3600, speaker: 'PROTAGONIST', text: 'Go, go, go! Their trail leads north!', color: '#ffe96b' },
    ],
    sfxCues: [
      { atMs: 900, sfx: 'horse' },
      { atMs: 3200, sfx: 'horse' },
      { atMs: 5400, sfx: 'horse' },
    ],
  },
  'after-1-3': {
    id: 'after-1-3',
    title: 'CHAPTER 3: THE MYSTERIOUS LETTER',
    subtitle: 'A MAP INSIDE THE ENVELOPE',
    durationMs: 7500,
    skyColor: 0x0e1326,
    groundColor: 0x1c2541,
    accentColor: 0xffe96b,
    dialogue: [
      { atMs: 600, speaker: 'PROTAGONIST', text: 'An old letter dropped by the kidnappers...', color: '#3be8ff' },
      { atMs: 3600, speaker: 'PROTAGONIST', text: 'A map! The red marker points to the Forgotten Forest!', color: '#ffe96b' },
    ],
    sfxCues: [
      { atMs: 700, sfx: 'paper' },
      { atMs: 2400, sfx: 'paper' },
      { atMs: 4000, sfx: 'discovery' },
    ],
  },
  'after-1-4': {
    id: 'after-1-4',
    title: 'CHAPTER 4: THE FORGOTTEN FOREST',
    subtitle: 'FOOTPRINTS IN THE FOG',
    durationMs: 7500,
    skyColor: 0x09161a,
    groundColor: 0x122620,
    accentColor: 0x7ef2d0,
    dialogue: [
      { atMs: 700, speaker: 'PROTAGONIST', text: "Wait... that's her ribbon! I'm on the right trail.", color: '#ff8ba5' },
      { atMs: 4200, speaker: 'PROTAGONIST', text: 'Someone is watching from the trees...!', color: '#3be8ff' },
    ],
    sfxCues: [
      { atMs: 600, sfx: 'forest' },
      { atMs: 2600, sfx: 'discovery' },
      { atMs: 4800, sfx: 'snake' },
    ],
  },
  'after-1-5': {
    id: 'after-1-5',
    title: 'CHAPTER 5: THE ABANDONED STATION',
    subtitle: 'THE MIDNIGHT TRANSPORT',
    durationMs: 8000,
    skyColor: 0x111528,
    groundColor: 0x1e2438,
    accentColor: 0xff9f1c,
    dialogue: [
      { atMs: 600, speaker: 'MASKED ENEMY', text: 'Load the transport! Next stop: Stormy Mountain.', color: '#ff2a6d' },
      { atMs: 4200, speaker: 'PROTAGONIST', text: 'An old train ticket... I have to catch up!', color: '#3be8ff' },
    ],
    sfxCues: [
      { atMs: 1200, sfx: 'train' },
      { atMs: 4800, sfx: 'train' },
    ],
  },
  'after-1-6': {
    id: 'after-1-6',
    title: 'CHAPTER 6: THE STORMY MOUNTAIN',
    subtitle: 'HEADLIGHTS IN THE THUNDER',
    durationMs: 8000,
    skyColor: 0x080c1c,
    groundColor: 0x1a2238,
    accentColor: 0x3be8ff,
    dialogue: [
      { atMs: 700, speaker: 'PROTAGONIST', text: 'This storm is brutal... Wait, enemy headlights ahead!', color: '#3be8ff' },
      { atMs: 4400, speaker: 'PROTAGONIST', text: "I'm entering their territory. Almost there!", color: '#ffe96b' },
    ],
    sfxCues: [
      { atMs: 900, sfx: 'thunder' },
      { atMs: 4500, sfx: 'thunder' },
    ],
  },
  'after-1-7': {
    id: 'after-1-7',
    title: 'CHAPTER 7: THE SECRET FACILITY',
    subtitle: 'BEHIND ENEMY LINES',
    durationMs: 8500,
    skyColor: 0x0b1021,
    groundColor: 0x161d33,
    accentColor: 0xff2a6d,
    dialogue: [
      { atMs: 600, speaker: 'ENEMY 1', text: 'Is everything ready?', color: '#ff2a6d' },
      { atMs: 2600, speaker: 'ENEMY 2', text: 'Yes. The prisoner is secured in the Fortress.', color: '#ff8ba5' },
      { atMs: 5200, speaker: 'PROTAGONIST', text: "So that's where she is... Hang on!", color: '#3be8ff' },
    ],
    sfxCues: [
      { atMs: 800, sfx: 'laser' },
      { atMs: 3600, sfx: 'alarm' },
      { atMs: 5600, sfx: 'discovery' },
    ],
  },
  'after-1-8': {
    id: 'after-1-8',
    title: 'CHAPTER 8: THE ENEMY FORTRESS',
    subtitle: 'THE FINAL GATE',
    durationMs: 8500,
    skyColor: 0x14081c,
    groundColor: 0x241333,
    accentColor: 0xff3df0,
    dialogue: [
      { atMs: 600, speaker: 'PROTAGONIST', text: "I'm finally close.", color: '#3be8ff' },
      { atMs: 2800, speaker: 'MASKED ENEMY', text: 'Nobody gets out of here!', color: '#ff2a6d' },
      { atMs: 5200, speaker: 'PROTAGONIST', text: "Let's finish this.", color: '#ffe96b' },
    ],
    sfxCues: [
      { atMs: 800, sfx: 'alarm' },
      { atMs: 2400, sfx: 'door' },
      { atMs: 5400, sfx: 'rush' },
    ],
  },
  'after-1-9': {
    id: 'after-1-9',
    title: 'EPILOGUE: THE FINAL RESCUE',
    subtitle: 'THE REUNION',
    durationMs: 15500,
    skyColor: 0x120e2b,
    groundColor: 0x1f1b42,
    accentColor: 0x7ef2d0,
    dialogue: [
      { atMs: 800, speaker: 'PROTAGONIST', text: 'The vault door is open!', color: '#3be8ff' },
      { atMs: 3200, speaker: 'GIRLFRIEND', text: 'You actually came for me!!', color: '#ff8ba5' },
      { atMs: 5800, speaker: 'PROTAGONIST', text: 'I told you I would find you.', color: '#7ef2d0' },
      { atMs: 8800, speaker: 'NARRATOR', text: 'YOU FOUND HER!', color: '#ffe96b' },
      { atMs: 11800, speaker: 'NARRATOR', text: 'THE END — THANK YOU FOR PLAYING DECODIFY', color: '#7ef2d0' },
    ],
    sfxCues: [
      { atMs: 700, sfx: 'door' },
      { atMs: 3200, sfx: 'reunion' },
      { atMs: 8800, sfx: 'win' },
    ],
  },
};
