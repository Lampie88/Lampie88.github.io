"""Build the visualizer data for every track in assets/music.

For each audio file this writes <name>.viz next to it: one byte per band per
frame (BANDS bands, FPS frames a second), which the site reads to animate the
background in time with the music.

Run from the project folder after adding or changing a track:
    python tools/make_viz.py
Needs: pip install numpy imageio-ffmpeg
"""
import glob, os, subprocess
import numpy as np
import imageio_ffmpeg

FPS, BANDS, RATE, WIN = 25, 24, 22050, 2048        # keep FPS/BANDS in step with VIZ in main.js
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
edges = np.geomspace(40, 9000, BANDS + 1)
freqs = np.fft.rfftfreq(WIN, 1 / RATE)
window = np.hanning(WIN)

for path in sorted(glob.glob('assets/music/*.*')):
    if path.endswith('.viz'):
        continue
    pcm = subprocess.run([ffmpeg, '-v', 'error', '-i', path, '-ac', '1', '-ar', str(RATE), '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768
    hop = RATE / FPS
    n = int(len(x) / hop)
    x = np.concatenate([x, np.zeros(WIN, np.float32)])
    out = np.zeros((n, BANDS), np.float32)
    for i in range(n):
        s = int(i * hop)
        mag = np.abs(np.fft.rfft(x[s:s + WIN] * window))
        for b in range(BANDS):
            sel = (freqs >= edges[b]) & (freqs < edges[b + 1])
            out[i, b] = mag[sel].mean() if sel.any() else 0
    db = 20 * np.log10(out + 1e-6)
    hi = np.percentile(db, 99.5, axis=0)            # per-band ceiling so treble isn't lost under the bass
    lvl = np.clip((db - (hi - 38)) / 38, 0, 1)
    dest = os.path.splitext(path)[0] + '.viz'
    (lvl * 255).astype(np.uint8).tofile(dest)
    print(f'{dest}: {n} frames, {os.path.getsize(dest) // 1024} KB')
