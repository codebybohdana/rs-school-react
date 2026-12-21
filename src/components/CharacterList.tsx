import type { Character } from '../api/types';
import { CharacterCard } from './CharacterCard';

interface CharacterListProps {
  characters: Character[];
  getDetailsLink: (id: number) => string;
}

export function CharacterList({ characters, getDetailsLink }: CharacterListProps) {
  if (characters.length === 0) {
    return <p className="notice">No characters found.</p>;
  }

  return (
    <ul className="character-grid">
      {characters.map((character) => (
        <li key={character.id}>
          <CharacterCard character={character} href={getDetailsLink(character.id)} />
        </li>
      ))}
    </ul>
  );
}
