import type { Quiz } from "../types/quiz";
import SubjectIcon from "./SubjectIcon";

type Props = { quizzes: Quiz[]; onSelect: (quiz: Quiz) => void };

export default function SubjectPicker({ quizzes, onSelect }: Props) {
  return (
    <ul className="startquiz" aria-label="Quiz subjects">
      {quizzes.map((quiz) => (
        <li key={quiz.title}>
          <button type="button" className="subject-button" onClick={() => onSelect(quiz)}>
            <SubjectIcon quiz={quiz} />
            {quiz.title}
          </button>
        </li>
      ))}
    </ul>
  );
}
