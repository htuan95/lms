import { useParams } from 'react-router-dom'
import { useGame } from '@/core/data/repositories/gameRepo'
import { useQuestionsByIds } from '@/core/data/repositories/questionRepo'
import { GameShell } from './components/GameShell'
import { QuizGame } from './engines/QuizGame'
import { FillBlankGame } from './engines/FillBlankGame'
import { FlipCardGame } from './engines/FlipCardGame'
import { DragDropGame } from './engines/DragDropGame'
import { MatchingGame } from './engines/MatchingGame'
import { WhackGame } from './engines/WhackGame'

const engines: Record<string, typeof QuizGame> = {
  quiz: QuizGame,
  fill: FillBlankGame,
  flip: FlipCardGame,
  drag: DragDropGame,
  match: MatchingGame,
  whack: WhackGame,
}

export function PlayGamePage() {
  const { id } = useParams<{ id: string }>()
  const { data: game, isLoading: loadingGame } = useGame(id!)
  const { data: questions, isLoading: loadingQ } = useQuestionsByIds(
    game?.questionIds ?? [],
  )

  if (loadingGame || loadingQ)
    return <div className="text-gray-400 text-sm">Loading...</div>
  if (!game) return <div className="text-gray-400 text-sm">Game not found.</div>
  if (!questions || questions.length === 0)
    return <div className="text-gray-400 text-sm">No questions in this game.</div>

  const Engine = engines[game.type]
  if (!Engine)
    return <div className="text-gray-400 text-sm">Unknown game type: {game.type}</div>

  return (
    <GameShell game={game} questions={questions}>
      {(props) => <Engine {...props} />}
    </GameShell>
  )
}
