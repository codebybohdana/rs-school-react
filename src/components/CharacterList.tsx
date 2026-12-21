import type { Character } from '../api/types';
import { CharacterCard } from './CharacterCard';

interface CharacterListProps {
  characters: Character[];
}

export function CharacterList({ characters }: CharacterListProps) {
  if (characters.length === 0) {
    return <p>No characters found.</p>;
  }

  return (
    <ul>
      {characters.map((character) => (
        <li key={character.id}>
          <CharacterCard character={character} />
        </li>
      ))}
    </ul>
  );
}
