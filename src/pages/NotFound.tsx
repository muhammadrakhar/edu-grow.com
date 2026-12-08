import { Link } from 'react-router-dom';
import { TunasSays } from '../components/Tunas';

export default function NotFound() {
  return (
    <div className="page page-empty">
      <TunasSays text="Ups, jalan ini buntu! Yuk kembali ke taman utama bersama Kak Zidan." mood="think" size={130} />
      <Link to="/" className="btn btn-leaf btn-big">Kembali ke Beranda</Link>
    </div>
  );
}
