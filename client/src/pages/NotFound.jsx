import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="bg-background text-on-background min-h-screen flex flex-col justify-center items-center">
      <div className="text-center">
        <h1 className="text-6xl font-headline font-bold mb-4">404</h1>
        <p className="text-2xl font-body text-on-surface-variant mb-6">This page could not be found.</p>
        <Link to="/" className="inline-block border-b border-primary text-primary font-label text-[10px] tracking-[0.2em] uppercase pb-1 hover:text-primary-dim transition-colors">
          Return to Home
        </Link>
      </div>
    </div>
  );
}
