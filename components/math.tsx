import katex from "katex";

export function MathFormula({ tex }: { tex: string }) {
  return (
    <span
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(tex, {
          output: "mathml",
          throwOnError: true,
          trust: false,
        }),
      }}
    />
  );
}
