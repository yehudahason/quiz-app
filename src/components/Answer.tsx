import type { FormEvent } from "react";
import type { Question } from "../types/quiz";
import { assetUrl } from "../utils/assets";
import "../styles/answers.css";

type Props = {
  question: Question;
  selected: number | null;
  submitted: boolean;
  error: boolean;
  isLast: boolean;
  onSelect: (index: number) => void;
  onSubmit: () => void;
};

export default function Answer({ question, selected, submitted, error, isLast, onSelect, onSubmit }: Props) {
  const correct = question.options.indexOf(question.answer);
  const feedback = submitted
    ? selected === correct
      ? "Correct!"
      : `Incorrect. The correct answer is ${question.answer}.`
    : "";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <fieldset
        className="answer-group"
        aria-labelledby="question-heading"
        aria-describedby={error ? "answer-error" : undefined}
        disabled={submitted}
      >
        <legend className="sr-only">Choose one answer</legend>
        {question.options.map((option, index) => {
          const isCorrect = submitted && correct === index;
          const isWrong = submitted && selected === index && correct !== index;

          return (
            <div className="answer-choice" key={index}>
              <input
                className="answer-input sr-only"
                id={`option-${index}`}
                type="radio"
                name="answer"
                value={index}
                checked={selected === index}
                onChange={() => onSelect(index)}
              />
              <label
                htmlFor={`option-${index}`}
                className={`option${isCorrect ? " correct" : ""}${isWrong ? " wrong" : ""}`}
              >
                <span className="badge" aria-hidden="true">{String.fromCharCode(65 + index)}</span>
                <span className="value">
                  <span className="option-text">{option}</span>
                  <span className="answer-icon-slot">
                    {(isCorrect || isWrong) && (
                      <img
                        className="answer-icon"
                        src={assetUrl(`assets/images/icon-${isCorrect ? "correct" : "incorrect"}.svg`)}
                        alt={isCorrect ? "Correct answer" : "Incorrect answer"}
                      />
                    )}
                  </span>
                </span>
              </label>
            </div>
          );
        })}
      </fieldset>
      <p className="sr-only" role="status">{feedback}</p>
      <button className="submit" type="submit">
        {submitted ? (isLast ? "Show Results" : "Next Question") : "Submit Answer"}
      </button>
      <p className="msg" id="answer-error" role="alert">
        {error && (
          <>
            <img src={assetUrl("assets/images/icon-error.svg")} alt="" />
            Please select an answer
          </>
        )}
      </p>
    </form>
  );
}
