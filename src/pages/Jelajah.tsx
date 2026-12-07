import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { usePlatforms } from '../lib/store';
import { speak } from '../lib/voice';

const safeUrl = (u: string) => {
  try {
    const url = new URL(u);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
};

/**
 * Bridge to client-prepared external platforms. The page keeps a fixed "Kembali ke
 * EduGrow" bar on top. Sites that refuse to be embedded can be opened in a new tab,
 * and this tab stays here as the way back.
 */
export default function Jelajah() {
  const { id } = useParams();
  const [q] = useSearchParams();
  const platforms = usePlatforms();
  const from = q.get('from')?.startsWith('/') ? q.get('from')! : '/modul';
  const p = platforms.find((x) => x.id === id);
  const url = safeUrl(id === 'link' ? q.get('u') ?? '' : p?.url ?? '');
  const title = id === 'link' ? q.get('t') || 'Bahan ajar' : p?.name ?? 'Platform';
  const [loaded, setLoaded] = useState(false);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    speak(`Kita sedang berkunjung ke ${title}. Tekan tombol kembali kalau sudah selesai.`);
    const t = setTimeout(() => setSlow(true), 6000);
    return () => clearTimeout(t);
  }, [title]);

  return (
    <div className="bridge">
      <header className="bridge-bar">
        <Link to={from} className="btn btn-back">
          <Icon name="back" /> Kembali ke EduGrow
        </Link>
        <span className="bridge-title">{title}</span>
        {url && (
          <a className="btn btn-ghost" href={url} target="_blank" rel="noopener noreferrer">
            <Icon name="out" /> <span className="hide-sm">Buka di tab baru</span>
          </a>
        )}
      </header>
      {url ? (
        <div className="bridge-body">
          {!loaded && (
            <div className="bridge-wait">
              <p>Sedang membuka {title}…</p>
              {slow && (
                <p>
                  Belum muncul? Beberapa situs tidak bisa dibuka di dalam EduGrow.{' '}
                  <a href={url} target="_blank" rel="noopener noreferrer">Buka di tab baru</a>, lalu kembali ke tab ini.
                </p>
              )}
            </div>
          )}
          <iframe title={title} src={url} onLoad={() => setLoaded(true)} allow="microphone; camera; autoplay; fullscreen" referrerPolicy="no-referrer-when-downgrade" />
        </div>
      ) : (
        <div className="bridge-wait">
          <p>Alamat platform ini belum diatur. Minta admin mengisinya di Portal Admin → Platform.</p>
        </div>
      )}
    </div>
  );
}
