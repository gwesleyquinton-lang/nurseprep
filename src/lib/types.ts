export type Profile = {
  id: string
  name: string | null
  created_at: string
}

export type Class = {
  id: string
  user_id: string
  name: string
  code: string | null
  semester: string | null
  instructor: string | null
  color: string
  description: string | null
  created_at: string
  // joined
  units?: Unit[]
}

export type Unit = {
  id: string
  class_id: string
  name: string
  position: number
  created_at: string
  // joined
  flashcards?: Flashcard[]
  questions?: Question[]
}

export type Flashcard = {
  id: string
  unit_id: string
  user_id: string
  front: string
  back: string
  status: 'new' | 'learning' | 'mastered'
  due_date: string
  created_at: string
}

export type Question = {
  id: string
  unit_id: string
  question: string
  choices: string[]
  correct: number
  rationale: string | null
  topic: string | null
  difficulty: 'easy' | 'medium' | 'hard'
  created_at: string
}

export type AppView =
  | 'home'
  | 'workspace'
  | 'flashcards'
  | 'nclex'
  | 'progress'
  | 'settings'
  | 'quickReview'

export type WorkspaceModule =
  | 'learn'
  | 'review'
  | 'quiz'
  | 'test'
  | 'scenarios'
  | 'flashcards'
  | 'progress'
  | 'content'
  | null
