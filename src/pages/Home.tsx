import { useEffect, useReducer, useRef } from "react";
import Layout from "../Layout";
import Answer from "../components/Answer";
import SubjectPicker from "../components/SubjectPicker";
import ScoreCard from "../components/ScoreCard";
import { quizzes } from "../data/quizzes";
import { initialSession, quizReducer } from "../quiz/session";

export default function Home() {
  const [session, dispatch] = useReducer(quizReducer, initialSession);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const step = session.stage === "question" ? `question-${session.index}` : session.stage;
  const previousStep = useRef(step);

  useEffect(() => {
    if (previousStep.current !== step) {
      headingRef.current?.focus();
      previousStep.current = step;
    }
  }, [step]);

  if (session.stage === "home") {
    return (
      <Layout>
        <div className="sec1">
          <div className="start-con1">
            <h1 tabIndex={-1} ref={headingRef}>
              <span className="a">Welcome to the</span> <br />
              <span className="b">Frontend Quiz!</span>
            </h1>
            <p>Pick a subject to get started.</p>
          </div>
        </div>
        <div className="sec2">
          <SubjectPicker quizzes={quizzes} onSelect={(quiz) => dispatch({ type: "start", quiz })} />
        </div>
      </Layout>
    );
  }

  if (session.stage === "result") {
    return (
      <Layout quiz={session.quiz}>
        <div className="sec1">
          <div className="end-quiz">
            <h1 ref={headingRef} tabIndex={-1} aria-describedby="quiz-score">
              <span className="a">Quiz completed</span>
              <span className="b">You scored...</span>
            </h1>
          </div>
        </div>
        <div className="sec2">
          <ScoreCard quiz={session.quiz} score={session.score} onRestart={() => dispatch({ type: "restart" })} />
        </div>
      </Layout>
    );
  }

  const { quiz, index, selected, submitted, error } = session;
  const question = quiz.questions[index];
  const total = quiz.questions.length;
  const current = index + 1;

  return (
    <Layout quiz={quiz}>
      <div className="sec1">
        <div className="quiz">
          <div className="upper">
            <p className="game" id="question-position">Question {current} of {total}</p>
            <h1 id="question-heading" ref={headingRef} tabIndex={-1} aria-describedby="question-position">
              {question.question}
            </h1>
          </div>
          <div className="bar" role="progressbar" aria-label="Quiz progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={index + Number(submitted)}>
            <div className="progress" style={{ width: `${(index + Number(submitted)) / total * 100}%` }} />
          </div>
        </div>
      </div>
      <div className="sec2">
        <Answer
          key={index}
          question={question}
          selected={selected}
          submitted={submitted}
          error={error}
          isLast={current === total}
          onSelect={(value) => dispatch({ type: "select", index: value })}
          onSubmit={() => dispatch({ type: submitted ? "next" : "submit" })}
        />
      </div>
    </Layout>
  );
}
