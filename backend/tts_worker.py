import asyncio
import sys
import edge_tts

if len(sys.argv) < 6:
    sys.exit(1)

txt_file, voice, rate, pitch, out_mp3 = sys.argv[1:6]
text = open(txt_file, "r", encoding="utf-8").read().strip()
asyncio.run(edge_tts.Communicate(text, voice, rate=rate, pitch=pitch).save(out_mp3))
