import type { Quiz } from "../types/quiz";
import SubjectIcon from "./SubjectIcon";

type Props = { quiz: Quiz; score: number; onRestart: () => void };

export default function ScoreCard({ quiz, score, onRestart }: Props) {
  return (
    <div className="score-stage">
      <div className="score">
        <h2><SubjectIcon quiz={quiz} /><span>{quiz.title}</span></h2>
        <p className="score-value" id="quiz-score">
          <span className="total">{score}</span>
          <span className="out">Out of {quiz.questions.length}</span>
        </p>
      </div>
      <button type="button" className="restart-btn" onClick={onRestart}>Play Again</button>
    </div>
  );
}
