import { Link } from 'react-router-dom';
import { Mascot } from '@/components/Mascot';
import { Button } from '@/components/ui';

export function NotFound() {
  return (
    <div className="grid place-items-center py-24 text-center">
      <Mascot size={140} mood="wow" />
      <h1 className="mt-6 font-display text-3xl font-bold text-ink">Lost in space</h1>
      <p className="mt-2 text-muted">This page drifted out of orbit.</p>
      <Link to="/" className="mt-6">
        <Button variant="primary">Back to home base</Button>
      </Link>
    </div>
  );
}
