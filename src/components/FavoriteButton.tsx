type Props = { name: string; active: boolean; onToggle: () => void };

export function FavoriteButton({ name, active, onToggle }: Props) {
  return (
    <button
      type="button"
      className="star"
      aria-pressed={active}
      aria-label={active ? `Remove ${name} from favorites` : `Add ${name} to favorites`}
      title={active ? "Remove from favorites" : "Add to favorites"}
      onClick={onToggle}
    >
      {active ? "★" : "☆"}
    </button>
  );
}
