import { text } from "@/text";
import "./Footer.css";

const LICENCE = "https://creativecommons.org/licenses/by/4.0/deed.pt-br";
const REPOSITORY = "https://github.com/DanielSilva33/perceptron";

/** One quiet line under every page: what may be reused, and where the source is. */
export function Footer() {
  const { code, content, repository } = text.footer;
  return (
    <footer className="ds foot">
      <span>{code}</span>
      <a className="link" href={LICENCE} target="_blank" rel="noreferrer">{content}<span className="sr-only"> {text.newTab}</span></a>
      <a className="link" href={REPOSITORY} target="_blank" rel="noreferrer">{repository}<span className="sr-only"> {text.newTab}</span></a>
    </footer>
  );
}
