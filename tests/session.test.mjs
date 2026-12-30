import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { initialSession, quizReducer } from "../src/quiz/session.ts";

const { quizzes } = JSON.parse(readFileSync(new URL("../src/data/quizzes.json", import.meta.url), "utf8"));
const start = (quiz = quizzes[0]) => quizReducer(initialSession, { type: "start", quiz });
const select = (state, index) => quizReducer(state, { type: "select", index });
const submit = (state) => quizReducer(state, { type: "submit" });
const next = (state) => quizReducer(state, { type: "next" });

test("all four subjects have ten valid questions, unique choices and available icons", () => {
  assert.deepEqual(quizzes.map((quiz) => quiz.title), ["HTML", "CSS", "JavaScript", "Accessibility"]);
  for (const quiz of quizzes) {
    assert.equal(quiz.questions.length, 10);
    assert.ok(existsSync(new URL(`../public/${quiz.icon.replace(/^\.\//, "")}`, import.meta.url)));
    for (const question of quiz.questions) {
      assert.ok(question.question);
      assert.equal(question.options.length, 4);
      assert.equal(new Set(question.options).size, 4);
      assert.ok(question.options.includes(question.answer));
    }
  }
});

test("submitting without a selection shows an error and never advances or scores", () => {
  const state = submit(start());
  assert.equal(state.error, true);
  assert.equal(state.score, 0);
  assert.equal(state.submitted, false);
  assert.equal(next(state), state);
  assert.equal(select(state, 0).error, false);
});

test("invalid indexes are ignored and the most recent selection is scored", () => {
  let state = start();
  for (const index of [-1, 4, 1.5, NaN]) assert.equal(select(state, index), state);
  state = select(select(state, 0), 2);
  assert.equal(submit(state).score, 1);
});

test("answers cannot be changed or scored twice after submission", () => {
  const state = submit(select(start(), 2));
  assert.equal(state.score, 1);
  assert.equal(select(state, 0), state);
  assert.equal(submit(state), state);
  const advanced = next(state);
  assert.equal(advanced.index, 1);
  assert.equal(advanced.score, 1);
  assert.equal(advanced.selected, null);
  assert.equal(advanced.submitted, false);
});

for (const quiz of quizzes) {
  test(`${quiz.title}: complete full quiz with all correct, all incorrect and mixed answers`, () => {
    for (const correctCount of [0, 5, quiz.questions.length]) {
      let state = start(quiz);
      for (const [index, question] of quiz.questions.entries()) {
        const correct = question.options.indexOf(question.answer);
        const chosen = index < correctCount ? correct : (correct + 1) % question.options.length;
        state = submit(select(state, chosen));
        assert.equal(state.stage, "question", "even the final answer retains its feedback");
        assert.equal(state.submitted, true);
        state = next(state);
      }
      assert.deepEqual(state, { stage: "result", quiz, score: correctCount });
      assert.equal(quizReducer(state, { type: "restart" }), initialSession);
    }
  });
}

test("empty quizzes cannot start and progress follows quiz length", () => {
  assert.equal(start({ ...quizzes[0], questions: [] }), initialSession);
  const quiz = { ...quizzes[0], questions: quizzes[0].questions.slice(0, 1) };
  const state = submit(select(start(quiz), 2));
  assert.deepEqual(next(state), { stage: "result", quiz, score: 1 });
});
