import type { Quiz } from "../types/quiz";
import { assetUrl } from "../utils/assets";

export default function SubjectIcon({ quiz }: { quiz: Quiz }) {
  return <img src={assetUrl(quiz.icon)} alt="" />;
}
