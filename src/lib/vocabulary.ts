// AI-assisted: generated with Claude Code (Claude), reviewed by Tiffany He. See README "AI use".
// How Casebook speaks of a case, by medium and kind of mystery (frame 02's side panel).
import type { ChapterLabel, Medium, MysteryType } from '../store/types'

export const MEDIA: { id: Medium; label: string; shelf: string; progress: string }[] = [
  { id: 'book', label: 'A book', shelf: 'Novels', progress: 'Read as far as' },
  { id: 'tv', label: 'Television', shelf: 'Television', progress: 'Watched as far as' },
  { id: 'game', label: 'A game', shelf: 'Video games', progress: 'Played as far as' },
  { id: 'podcast', label: 'A podcast', shelf: 'Podcasts', progress: 'Listened as far as' },
  { id: 'real', label: 'Real life', shelf: 'True cases', progress: 'Followed as far as' },
]

export const MYSTERY_TYPES: { id: MysteryType; label: string; short: string }[] = [
  { id: 'whodunit', label: 'Murder, or whodunit', short: 'Murder' },
  { id: 'disappearance', label: 'Disappearance', short: 'Disappearance' },
  { id: 'heist', label: 'Heist', short: 'Heist' },
  { id: 'locked-room', label: 'Locked room', short: 'Locked room' },
  { id: 'conspiracy', label: 'Conspiracy', short: 'Conspiracy' },
  { id: 'cold-case', label: 'Cold case', short: 'Cold case' },
  { id: 'supernatural', label: 'The supernatural', short: 'The supernatural' },
  { id: 'puzzle-hunt', label: 'Puzzle hunt', short: 'Puzzle hunt' },
  { id: 'other', label: 'Something else…', short: 'Mystery' },
]

export function chapterLabelFor(medium: Medium): ChapterLabel {
  return medium === 'tv' || medium === 'podcast' ? 'Episode' : 'Chapter'
}

export function mediumNoun(medium: Medium): string {
  switch (medium) {
    case 'book':
      return 'a novel'
    case 'tv':
      return 'television'
    case 'game':
      return 'a game'
    case 'podcast':
      return 'a podcast'
    case 'real':
      return 'a true case'
  }
}

export interface Vocabulary {
  crime: string
  nightOf: string
  victim: string
  question: string
}

export function vocabularyFor(type: MysteryType): Vocabulary {
  switch (type) {
    case 'disappearance':
      return {
        crime: 'last seen',
        nightOf: 'The day they vanished',
        victim: 'the missing person',
        question: 'Where are they?',
      }
    case 'heist':
      return {
        crime: 'the theft',
        nightOf: 'The night of the job',
        victim: 'the mark',
        question: 'Who took it?',
      }
    case 'conspiracy':
      return {
        crime: 'the plot',
        nightOf: 'The day it unravelled',
        victim: 'the target',
        question: 'Who is behind it?',
      }
    case 'cold-case':
      return {
        crime: 'the old crime',
        nightOf: 'The night it happened',
        victim: 'the victim',
        question: 'Who did it?',
      }
    case 'supernatural':
      return {
        crime: 'the haunting',
        nightOf: 'The night of the sighting',
        victim: 'the haunted',
        question: 'What is really going on?',
      }
    case 'puzzle-hunt':
      return {
        crime: 'the puzzle',
        nightOf: 'The day of the hunt',
        victim: 'the prize',
        question: 'What is the answer?',
      }
    case 'other':
      return {
        crime: 'the mystery',
        nightOf: 'The day it happened',
        victim: 'the person at the centre',
        question: 'What happened?',
      }
    case 'whodunit':
    case 'locked-room':
      return {
        crime: 'the murder',
        nightOf: 'The Night of the Murder',
        victim: 'the victim',
        question: 'Who did it?',
      }
  }
}

/** Default vocabulary when nothing is chosen (a murder in a book). */
export const DEFAULT_VOCABULARY: Vocabulary = vocabularyFor('whodunit')
