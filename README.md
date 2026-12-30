# Frontend Mentor - Frontend Quiz App solution

This is my solution to the [Frontend Quiz App challenge on Frontend Mentor](https://www.frontendmentor.io/challenges/frontend-quiz-app-BE7xkzXQnU). The project is a responsive, accessible quiz application for testing frontend development knowledge.

## Screenshot

![Screenshot of the Frontend Quiz App](./screenshot.png)

## Links

- [Live site](https://yehudahason.github.io/quiz-app/)
- [Source code](https://github.com/yehudahason/quiz-app)

## Overview

Users can:

- Choose between HTML, CSS, JavaScript, and Accessibility quizzes.
- Answer 10 questions per subject and receive immediate correct or incorrect feedback.
- Review each answer before continuing to the next question.
- View their progress and final score, then start another quiz.
- Switch between light and dark themes.
- Navigate the application with a keyboard or screen reader.
- Use the application on mobile, tablet, and desktop screens.

## Built with

- React
- TypeScript
- Vite
- React Router
- CSS, Flexbox, responsive media queries, and CSS custom properties
- Locally hosted Rubik variable fonts
- Node.js test runner, Playwright, and axe-core
- GitHub Pages

## Accessibility

Accessibility was considered throughout the quiz flow while preserving the original visual design.

- Native buttons, labeled radio inputs, and semantic landmarks.
- Keyboard navigation with Tab, Enter, Space, and arrow keys.
- Visible focus indicators and focus management when changing questions or viewing results.
- Screen-reader announcements for validation errors and answer feedback.
- An accessible progress indicator and score summary.
- Improved color contrast, reduced-motion support, and forced-colors support.
- User-controlled question advancement without a time limit on reviewing feedback.

## What I learned

- How to model quiz stages and scoring with a typed, pure React reducer.
- How to avoid redundant state, effects, and repeated data fetching.
- How to organize React applications into reusable components, data, styles, and utilities.
- How to use native HTML form controls for accessible custom interfaces.
- How to manage focus and announce dynamic content to assistive technologies.
- How to build responsive layouts that accommodate long answer text without horizontal overflow.
- How to test scoring, keyboard interactions, accessibility, and asset loading.

## Running locally

Use Node.js 24 or newer for the development and test scripts.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite.

### Testing

```bash
npm test
npx playwright install chromium
npm run test:browser
npm run lint
npm run build
```

The project has **9 unit tests and 6 browser tests** covering quiz data, scoring, answer validation, keyboard navigation, responsive layouts, asset loading, and automated WCAG A/AA accessibility checks in both themes. Automated checks complement, but do not replace, manual accessibility testing.

To deploy to GitHub Pages:

```bash
npm run deploy
```

## Author

Coded by **Yehuda Hason**.

- [GitHub](https://github.com/yehudahason)
- [Frontend Mentor](https://www.frontendmentor.io/profile/yehudahason)
