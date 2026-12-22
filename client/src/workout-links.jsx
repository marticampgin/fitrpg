import { BookHeart, ChartNoAxesCombined, ChevronRight, Plus, Timer } from 'lucide-react'
import { useApp } from './ui'
import { calendarWindow } from './report.js'

// Keep the two entry points in the same order, including during a live session.
export function WorkoutActions() {
  const { open, session, page } = useApp()
  return (
    <div className="workoutActions" role="group" aria-label="Workouts">
      <button className="juice" onClick={() => open('log')}>
        <Plus /> Log workout
      </button>
      <button
        className="juice liveAction"
        aria-label={
          session ? (page === 'Camp' ? 'Resume workout' : 'Resume live workout') : 'Train now'
        }
        aria-describedby="liveHint"
        onClick={() => open('live')}
      >
        <Timer /> {session ? (session.review ? 'Review' : 'Resume') : 'Train now'}
      </button>
      <span hidden id="liveHint">
        {session ? 'Continue your workout' : 'Start a live timer from a routine or exercise'}
      </span>
    </div>
  )
}

export function TrainingLinks({ period = 0, offset = 0 }) {
  const { open } = useApp()
  return (
    <div className="trainingLinks" role="group" aria-label="Training insights">
      <button aria-label="Training journal" onClick={() => open('journal', { period, offset })}>
        <BookHeart />
        <strong>Training journal</strong>
        <small>Trends & memories</small>
        <ChevronRight />
      </button>
      <button
        className="reportLink"
        aria-label="Training report"
        onClick={() => open('report', { period: calendarWindow(period), offset })}
      >
        <ChartNoAxesCombined />
        <strong>Training report</strong>
        <small>Bests & comparisons</small>
        <ChevronRight />
      </button>
    </div>
  )
}
