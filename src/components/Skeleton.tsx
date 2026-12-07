/** Skeleton line. Purely visual: wrap groups in aria-hidden and announce loading separately. */
export function Skel({ w, h, mt }: { w: number | string; h?: number; mt?: number }) {
  return <span className="skel" style={{ width: w, height: h, marginTop: mt }} />;
}

/** One loading row of the prioritised table. */
export function SkeletonRow() {
  return (
    <tr className="fade-in">
      <td><Skel w={28} /></td>
      <td><Skel w={280} /><Skel w={90} h={10} mt={8} /></td>
      <td><Skel w={56} /></td>
      <td><Skel w={28} /></td>
      <td><Skel w={110} /><Skel w={80} h={10} mt={8} /></td>
      <td><Skel w={80} /></td>
      <td><Skel w={110} /></td>
      <td><Skel w={70} /></td>
      <td><Skel w={50} /></td>
    </tr>
  );
}

/** Dimmed evidence rows behind the error banner. */
export function SkeletonEvidence({ widths }: { widths: Array<[string, string]> }) {
  return (
    <div className="col" aria-hidden="true" style={{ opacity: 0.7 }}>
      {widths.map(([a, b], i) => (
        <div className="ev" key={i}>
          <span className="ico" style={{ background: 'var(--skeleton)' }} />
          <div className="col g8 f1">
            <Skel w={a} />
            <Skel w={b} h={10} />
          </div>
        </div>
      ))}
    </div>
  );
}
