import { Link } from 'react-router';
import type { Character } from '../api/types';

interface CharacterCardProps {
  character: Character;
  href: string;
}

export function CharacterCard({ character, href }: CharacterCardProps) {
  return (
    <article className="character-card">
      <Link className="character-card__link" to={href}>
        <img src={character.image} alt={character.name} />
        <h3>{character.name}</h3>
      </Link>
      <p className="status" data-status={character.status}>
        Status: {character.status}
      </p>
      <p>Species: {character.species}</p>
    </article>
  );
}
