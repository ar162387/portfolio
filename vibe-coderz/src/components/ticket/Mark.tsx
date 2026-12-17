import { box, eyes, shell, visor } from "./helmet";
import s from "./Mark.module.css";

// The helmet takes the text colour around it, and --face is the opposite of it.
// So it is black on light backgrounds and white on dark ones.
export function Mark() {
  return (
    <svg className={s.mark} viewBox={box} aria-hidden data-mark>
      <path className={s.shell} d={shell} />
      <path className={s.visor} d={visor} />
      <g className={s.eyes}>
        <g>
          {eyes.map((eye) => (
            <rect key={eye.x} {...eye} />
          ))}
        </g>
      </g>
    </svg>
  );
}
