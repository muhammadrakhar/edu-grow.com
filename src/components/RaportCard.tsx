import { Icon } from './Icon';
import { Stars } from './Tunas';
import type { Profile, RaportEntry } from '../lib/store';

const AREA_LABEL: Record<RaportEntry['area'], string> = {
  shalat: 'Shalat Kids',
  calistung: 'Calistung',
  ngaji: 'Ngaji Kids',
};

const fmtDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return iso;
  }
};

const fmtDur = (sec: number) => (sec < 60 ? `${Math.max(1, sec)} dtk` : `${Math.floor(sec / 60)} mnt ${sec % 60} dtk`);

export function predicate(score: number) {
  if (score >= 88) return { kid: 'Bintang Bersinar!', pro: 'Sangat Berkembang (BSB)', note: 'Mengikuti alur dengan mandiri, lancar, dan penuh semangat.' };
  if (score >= 70) return { kid: 'Tunas Tumbuh!', pro: 'Berkembang Sesuai Harapan (BSH)', note: 'Sudah memahami urutan utama, tinggal dibiasakan setiap hari.' };
  return { kid: 'Tunas Berani!', pro: 'Mulai Berkembang (MB)', note: 'Berani mencoba sampai tuntas. Dampingi perlahan sambil bermain.' };
}

export function shareRaportWA(entry: RaportEntry, profile: Profile | null) {
  const p = predicate(entry.score);
  const details = entry.details.map((d) => `• ${d.label}: ${d.value}`).join('\n');
  const text = [
    `*Raport Belajar EduGrow*`,
    `Nama: ${profile?.name ?? 'Ananda'} (${profile?.age ?? '4-5'} thn)`,
    `Kegiatan: ${entry.title} (${AREA_LABEL[entry.area]})`,
    `Tanggal: ${fmtDate(entry.date)}`,
    `Capaian: ${p.pro} — Skor ${entry.score}/100 (${'⭐'.repeat(entry.stars)})`,
    details,
    `Catatan: ${p.note}`,
  ].join('\n');
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
}

/** Dual-layer report card: playful sticker/badge header for the child + clean structured rubric for parents/teachers. */
export function RaportCard({ entry, profile, highlight = false }: { entry: RaportEntry; profile: Profile | null; highlight?: boolean }) {
  const p = predicate(entry.score);
  return (
    <article className={`raport-card area-${entry.area} ${highlight ? 'is-highlight' : ''}`}>
      <div className="raport-kid">
        <div className="raport-medal" aria-hidden="true">
          <span>{profile?.avatar ?? '🌱'}</span>
        </div>
        <div className="raport-kid-main">
          <span className="raport-pill">{AREA_LABEL[entry.area]}</span>
          <h3>{entry.title}</h3>
          <p className="raport-kid-title">{p.kid}</p>
          <Stars n={entry.stars} size={30} />
        </div>
        {entry.badge && (
          <div className="raport-badge" title="Stiker pencapaian">
            <Icon name="star" size={18} className="star-on" />
            <span>{entry.badge}</span>
          </div>
        )}
      </div>

      <div className="raport-pro">
        <div className="raport-pro-head">
          <div>
            <strong>Ringkasan Orang Tua & Guru</strong>
            <small>{fmtDate(entry.date)} · Durasi {fmtDur(entry.durationSec)}</small>
          </div>
          <div className="raport-score">
            <b>{entry.score}</b>
            <span>/100</span>
          </div>
        </div>
        <p className="raport-pred">
          <span>Status Perkembangan:</span> <strong>{p.pro}</strong> — {p.note}
        </p>
        {entry.details.length > 0 && (
          <dl className="raport-grid">
            {entry.details.map((d) => (
              <div key={d.label}>
                <dt>{d.label}</dt>
                <dd>{d.value}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="raport-actions no-print">
          <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
            <Icon name="print" size={18} /> Cetak / Simpan PDF
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => shareRaportWA(entry, profile)}>
            <Icon name="share" size={18} /> Kirim ke WhatsApp
          </button>
        </div>
      </div>
    </article>
  );
}
