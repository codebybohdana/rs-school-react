import { NavLink, Outlet } from 'react-router';

export function Layout() {
  return (
    <>
      <header>
        <h1>Character Catalog</h1>
        <nav>
          <NavLink to="/" end>
            Characters
          </NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
