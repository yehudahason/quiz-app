import { useEffect, useState, type ReactNode } from "react";
import Footer from "./components/Footer";
import SubjectIcon from "./components/SubjectIcon";
import ThemeToggle from "./components/ThemeToggle";
import type { Quiz } from "./types/quiz";

type Props = { quiz?: Quiz; children: ReactNode };

export default function Layout({ quiz, children }: Props) {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    document.body.classList.toggle("dark", isDark);
    document.body.classList.toggle("light", !isDark);
  }, [isDark]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <header className="head">
        <div className="access-icon">
          {quiz && (
            <>
              <div className="img-con"><SubjectIcon quiz={quiz} /></div>
              <span className="access-title">{quiz.title}</span>
            </>
          )}
        </div>
        <ThemeToggle isDark={isDark} onToggle={() => setIsDark((value) => !value)} />
      </header>
      <main className="quiz-con" id="main-content" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
