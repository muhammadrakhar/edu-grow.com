import { Icon } from './Icon';
import { Stars } from './Tunas';
import { AvatarArt, StickerSeal } from './ArtBadges';
import type { Profile, RaportEntry } from '../lib/store';

const AREA_LABEL: Record<RaportEntry['area'], string> = {
  shalat: 'Salat Kids',
  tahsin: 'Tahsin',
  calistung: 'Calistung',
  ngaji: 'Ngaji Kids',
};

const normSalat = (s: string) => s.replace(/Shalat/g, 'Salat').replace(/shalat/g, 'salat');

const fmtDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
};

const fmtDur = (sec: number) => (sec < 60 ? `${Math.max(1, sec)} dtk` : `${Math.floor(sec / 60)} mnt ${sec % 60} dtk`);

export function predicate(score: number) {
  if (score >= 88)
    return {
      kid: 'Bintang Bersinar!',
      pro: 'Sangat Berkembang (BSB)',
      note: 'Mengikuti alur dengan mandiri, lancar, dan penuh semangat.',
    };
  if (score >= 70)
    return {
      kid: 'Tunas Tumbuh!',
      pro: 'Berkembang Sesuai Harapan (BSH)',
      note: 'Sudah memahami urutan utama, tinggal dibiasakan setiap hari.',
    };
  return {
    kid: 'Tunas Berani!',
    pro: 'Mulai Berkembang (MB)',
    note: 'Berani mencoba sampai tuntas. Dampingi perlahan sambil bermain.',
  };
}

export function shareRaportWA(entry: RaportEntry, profile: Profile | null) {
  const p = predicate(entry.score);
  const details = entry.details.map((d) => `• ${d.label}: ${d.value}`).join('\n');
  const text = [
    `*Raport Belajar EduGrow*`,
    `Nama: ${profile?.name ?? 'Ananda'} (${profile?.age ?? '4-5'} thn)`,
    `Kegiatan: ${normSalat(entry.title)} (${AREA_LABEL[entry.area]})`,
    `Tanggal: ${fmtDate(entry.date)}`,
    `Capaian: ${p.pro} — Skor ${entry.score}/100 (${'⭐'.repeat(entry.stars)})`,
    details,
    `Catatan: ${p.note}`,
  ].join('\n');
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
}

/** Dual-layer report card: illustrated sticker banner for the child + structured rubric & photo proof for parents/teachers. */
export function RaportCard({
  entry,
  profile,
  highlight = false,
}: {
  entry: RaportEntry;
  profile: Profile | null;
  highlight?: boolean;
}) {
  const p = predicate(entry.score);
  return (
    <article className={`raport-card area-${entry.area} ${highlight ? 'is-highlight' : ''}`}>
      <div className="raport-kid">
        <div className="raport-medal">
          <AvatarArt id={profile?.avatar} size={58} />
        </div>
        <div className="raport-kid-main">
          <span className="raport-pill">{AREA_LABEL[entry.area]}</span>
          <h3>{normSalat(entry.title)}</h3>
          <div className="raport-kid-sub">
            <span className="raport-kid-title">{p.kid}</span>
            <Stars n={entry.stars} size={26} />
          </div>
        </div>
        {entry.badge && <StickerSeal label={normSalat(entry.badge)} area={entry.area} size={38} />}
      </div>

      <div className="raport-pro">
        <div className="raport-pro-head">
          <div>
            <strong>Ringkasan Perkembangan Orang Tua & Guru</strong>
            <small>
              {profile?.name ? `${profile.name} (${profile.age} thn) · ` : ''}
              {fmtDate(entry.date)} · Durasi {fmtDur(entry.durationSec)}
            </small>
          </div>
          <div className="raport-score">
            <b>{entry.score}</b>
            <span>/100</span>
          </div>
        </div>

        <p className="raport-pred">
          <span>Status Capaian:</span> <strong>{p.pro}</strong> — {p.note}
        </p>

        {entry.details.length > 0 && (
          <dl className={`raport-grid cols-${entry.details.length}`}>
            {entry.details.map((d) => (
              <div key={d.label}>
                <dt>{d.label}</dt>
                <dd>{d.value}</dd>
              </div>
            ))}
          </dl>
        )}

        {entry.snapshots && entry.snapshots.length > 0 && (
          <div className="raport-snaps">
            <strong>Dokumentasi Praktek Gerakan ({entry.snapshots.length} potret):</strong>
            <div className="snap-strip">
              {entry.snapshots.map((s, i) => (
                <figure key={i} className="snap-thumb">
                  <img src={s.img} alt={s.label} />
                  <figcaption>
                    <span>{s.label}</span>
                    <b>{s.confidence}%</b>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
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
