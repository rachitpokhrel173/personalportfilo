import { Fragment, type ReactNode } from "react";

/** Wraps each word so GSAP can raise it into view; reads as plain text without JS. */
export function SplitWords({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="split-word">
            <span>{w}</span>
          </span>
          {i < words.length - 1 && " "}
        </Fragment>
      ))}
    </>
  );
}

export function SceneLabel({ index, children }: { index: string; children: ReactNode }) {
  return (
    <p className="eyebrow flex items-center gap-3" data-fade>
      <span className="text-white">{index}</span>
      <span aria-hidden="true" className="h-px w-8 bg-white/30" />
      {children}
    </p>
  );
}

export function SceneTitle({
  id,
  text,
  className = "",
}: {
  id: string;
  text: string;
  className?: string;
}) {
  return (
    <h2 id={id} data-split className={`display-xl mt-6 text-balance ${className}`}>
      <SplitWords text={text} />
    </h2>
  );
}
