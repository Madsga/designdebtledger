export function RankBadge({ rank, small = false }: { rank: number | null; small?: boolean }) {
  if (rank === null) {
    return (
      <span className={`rank${small ? ' sm' : ''}`}>
        <span aria-hidden="true">—</span>
        <span className="sr">Not ranked</span>
      </span>
    );
  }
  return (
    <span className={`rank${small ? ' sm' : ''}`}>
      <span className="sr">Rank </span>
      {rank}
    </span>
  );
}

