import type { Quiz } from "../types/quiz";

type QuestionState = {
  stage: "question";
  quiz: Quiz;
  index: number;
  score: number;
  selected: number | null;
  submitted: boolean;
  error: boolean;
};

export type QuizSession =
  | { stage: "home" }
  | QuestionState
  | { stage: "result"; quiz: Quiz; score: number };

export type QuizAction =
  | { type: "start"; quiz: Quiz }
  | { type: "select"; index: number }
  | { type: "submit" }
  | { type: "next" }
  | { type: "restart" };

export const initialSession: QuizSession = { stage: "home" };

function newQuestion(quiz: Quiz, index = 0, score = 0): QuestionState {
  return { stage: "question", quiz, index, score, selected: null, submitted: false, error: false };
}

export function quizReducer(state: QuizSession, action: QuizAction): QuizSession {
  if (action.type === "restart") return initialSession;
  if (action.type === "start") {
    return state.stage === "home" && action.quiz.questions.length
      ? newQuestion(action.quiz)
      : state;
  }

  if (state.stage !== "question") return state;
  const question = state.quiz.questions[state.index];

  switch (action.type) {
    case "select":
      if (state.submitted || !Number.isInteger(action.index) ||
          action.index < 0 || action.index >= question.options.length) return state;
      return { ...state, selected: action.index, error: false };

    case "submit":
      if (state.submitted) return state;
      if (state.selected === null) return { ...state, error: true };
      return {
        ...state,
        submitted: true,
        error: false,
        score: state.score + Number(question.options[state.selected] === question.answer),
      };

    case "next":
      if (!state.submitted) return state;
      return state.index + 1 === state.quiz.questions.length
        ? { stage: "result", quiz: state.quiz, score: state.score }
        : newQuestion(state.quiz, state.index + 1, state.score);
  }
}
