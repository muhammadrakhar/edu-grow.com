/** Speech recognition (mic answers) + simple voice recorder (Ngaji "Giliranku"). */
const SR: any =
  typeof window !== 'undefined' ? (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition : null;

export const canListen = !!SR;

export function listenOnce(lang = 'id-ID', ms = 7000): Promise<string[]> {
  return new Promise((resolve, reject) => {
    if (!SR) return reject(new Error('unsupported'));
    const rec = new SR();
    rec.lang = lang;
    rec.maxAlternatives = 5;
    rec.interimResults = false;
    let got: string[] = [];
    const timer = setTimeout(() => rec.stop(), ms);
    rec.onresult = (e: any) => {
      got = Array.from(e.results[0] as ArrayLike<any>).map((a: any) => String(a.transcript));
    };
    rec.onerror = (e: any) => (clearTimeout(timer), reject(new Error(e.error || 'error')));
    rec.onend = () => (clearTimeout(timer), resolve(got));
    rec.start();
  });
}

export const canRecord = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';

export async function startRecording(): Promise<() => Promise<string>> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const rec = new MediaRecorder(stream);
  const parts: Blob[] = [];
  rec.ondataavailable = (e) => parts.push(e.data);
  rec.start();
  return () =>
    new Promise((res) => {
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        res(URL.createObjectURL(new Blob(parts, { type: rec.mimeType })));
      };
      rec.stop();
    });
}
