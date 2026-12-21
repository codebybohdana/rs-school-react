import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <section>
      <h2>404 — Page Not Found</h2>
      <p>The requested page does not exist.</p>
      <Link to="/">Back to characters</Link>
    </section>
  );
}
