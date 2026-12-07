/** Placeholder product screenshot. The problem area is outlined (red), or the fix (green). */
export function Screenshot({
  caption,
  light = false,
  outlineTop,
  outline = 'problem',
}: {
  caption: string;
  light?: boolean;
  outlineTop: number;
  outline?: 'problem' | 'fix';
}) {
  return (
    <figure className={`shot${light ? ' lt' : ''}`}>
      <div className="img" role="img" aria-label={`Placeholder screenshot: ${caption}`}>
        <span className="bar1" />
        <span className="side" />
        <span className="ln hi" style={{ top: 44, width: '40%' }} />
        <span className="ln" style={{ top: 66, width: '58%' }} />
        <span className="ln" style={{ top: 88, width: '30%' }} />
        <span className={outline === 'fix' ? 'ok' : 'hl'} style={{ top: outlineTop }} />
        <span className="ln hi" style={{ top: outlineTop + 10, width: '50%' }} />
        <span className="ln" style={{ top: 160, width: '44%' }} />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
