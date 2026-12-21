import { Route, Routes } from 'react-router';
import { CharacterDetails } from './components/CharacterDetails';
import { Layout } from './components/Layout';
import { AboutPage } from './pages/AboutPage';
import { CharactersPage } from './pages/CharactersPage';
import { NotFoundPage } from './pages/NotFoundPage';

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        {/* Pathless layout route: adds nothing to the URL, keeps the list on screen for its children. */}
        <Route element={<CharactersPage />}>
          <Route index element={null} />
          <Route path="character/:id" element={<CharacterDetails />} />
        </Route>
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
