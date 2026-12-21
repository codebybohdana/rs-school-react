import { NavLink, Outlet } from 'react-router';

export function Layout() {
  return (
    <>
      <header className="app-header">
        <h1>Character Catalog</h1>
        <nav className="app-nav">
          <NavLink to="/" end>
            Characters
          </NavLink>
          <NavLink to="/about">About</NavLink>
        </nav>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </>
  );
}
