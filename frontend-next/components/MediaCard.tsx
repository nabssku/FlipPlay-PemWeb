import Link from 'next/link';
import type { Media } from '@/lib/types';
import { catalogNo } from '@/lib/media';

export function MediaCard({ media, href }: { media: Media; href?: string }) {
  const body = (
    <>
      <div className="rail" aria-hidden="true" />
      {media.thumbnail_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="card-thumb"
          src={media.thumbnail_url}
          alt={`Sampul ${media.title}`}
          loading="lazy"
        />
      ) : (
        <div className="card-thumb-empty" aria-hidden="true">
          {media.type === 'movie' ? 'Tanpa Sampul' : 'Tanpa Gambar'}
        </div>
      )}
      <div className="card-body">
        <div className="card-no">
          <span>{catalogNo(media.id)}</span>
          <span className={`stamp stamp-${media.type}`}>
            {media.type === 'movie' ? 'Film' : 'Lagu'}
          </span>
        </div>
        <h3>{media.title}</h3>
        <p className="card-meta">
          <strong>{media.creator}</strong> · {media.release_year}
          {media.genre ? ` · ${media.genre}` : ''}
        </p>
      </div>
    </>
  );

  if (href) {
    return (
      <Link href={href} className="card">
        {body}
      </Link>
    );
  }
  return <article className="card">{body}</article>;
}
