"""Render the original Hero Legend campaign score with FluidSynth and FFmpeg."""

import argparse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import random
import struct
import subprocess
import tempfile
import wave

# General MIDI programs are zero-based. Meter and instrumentation follow the
# chapter's setting. Each pair of phrases is written in scale degrees.
# title, tempo, meter, tonic, scale, lead, pluck, bass, pad, groove, phrases
CHAPTERS = [
 ("桃園同心", 106, 4, 62, "major", 73, 107, 45, 48, "skip", "0124 4321 0235 4210"),
 ("烽火與義氣", 96, 4, 57, "minor", 69, 15, 43, 48, "march", "0420 1231 4023 2100"),
 ("風雨破黃巾", 118, 3, 55, "minor", 79, 105, 42, 51, "storm", "0214 2032 5321 3020"),
 ("群雄討董", 110, 4, 50, "minor", 60, 107, 43, 48, "march", "0042 0134 3542 1200"),
 ("兗州風雲", 102, 4, 57, "minor", 71, 46, 42, 49, "sneak", "3021 4202 5342 1300"),
 ("迎駕與下邳", 88, 4, 58, "minor", 68, 15, 45, 49, "watch", "0143 2432 4253 2110"),
 ("官渡風雲", 124, 4, 52, "minor", 61, 105, 42, 48, "storm", "0120 4453 2345 4210"),
 ("河北爭戰", 104, 4, 55, "minor", 66, 46, 43, 48, "march", "0443 2120 3453 3100"),
 ("北征與歸途", 82, 3, 57, "minor", 72, 107, 42, 49, "ride", "5431 2012 4201 2100"),
 ("荊州與赤壁", 112, 4, 52, "minor", 77, 15, 43, 48, "water", "0234 5354 2431 2400"),
 ("江陵與關中", 108, 3, 55, "minor", 60, 105, 42, 48, "ride", "0123 4032 3454 3210"),
 ("隴右與漢中", 92, 4, 57, "minor", 79, 46, 43, 49, "watch", "0412 3421 5423 1200"),
 ("漢中爭雄", 116, 4, 60, "major", 61, 107, 42, 48, "march", "0245 6534 3242 1320"),
 ("襄樊風雲", 98, 4, 52, "minor", 69, 15, 43, 51, "water", "1342 0321 6532 4300"),
 ("夷陵之戰", 120, 3, 53, "minor", 68, 105, 42, 49, "storm", "0314 3210 5341 2030"),
 ("託孤與南征", 92, 4, 62, "major", 75, 107, 45, 49, "skip", "0132 2513 4532 1240"),
 ("北伐初征", 106, 3, 55, "minor", 60, 15, 43, 48, "ride", "0312 4342 2345 4320"),
 ("五丈原秋風", 76, 4, 57, "minor", 73, 46, 42, 49, "watch", "5421 3210 2453 2100"),
 ("興勢守漢中", 114, 4, 55, "major", 60, 107, 43, 48, "march", "0024 1325 6432 4020"),
 ("姜維北伐", 103, 4, 58, "minor", 77, 105, 42, 48, "skip", "1024 2452 3642 3120"),
 ("劍閣守關", 96, 3, 52, "minor", 61, 46, 43, 49, "watch", "0402 0213 5624 2010"),
 ("成都受降", 74, 4, 55, "minor", 68, 107, 42, 49, "watch", "5320 1201 3421 3100"),
 ("成都餘波", 97, 4, 52, "minor", 71, 15, 43, 51, "sneak", "2104 0321 4352 1320"),
 ("西晉一統", 108, 4, 60, "major", 60, 15, 42, 48, "water", "0245 4654 2356 5420"),
 ("太康之後", 88, 3, 60, "major", 73, 107, 45, 49, "skip", "4231 2023 2352 4120"),
 ("東宮風雲", 94, 3, 57, "minor", 69, 46, 42, 51, "sneak", "4012 3024 6531 2010"),
 ("諸王討趙", 118, 4, 58, "minor", 61, 105, 43, 48, "march", "0043 2214 5324 1200"),
 ("洛陽風雲", 116, 4, 50, "minor", 66, 15, 42, 51, "storm", "0210 4132 5642 3120"),
 ("長安西行", 84, 4, 57, "minor", 79, 107, 43, 49, "ride", "5432 1402 4301 2100"),
]

SCALES = {"major": [0, 2, 4, 7, 9], "minor": [0, 3, 5, 7, 10]}
GROOVES = {
    "skip": ((0, 1.5, 2.25, 3), (0, 2.5)),
    "march": ((0, 1, 2, 3), (0, 2, 3.5)),
    "storm": ((0, .75, 1.5, 2.25, 3), (0, 1.5, 2.5, 3.5)),
    "watch": ((0, 1.5, 2.5), (0, 2)),
    "sneak": ((0, .5, 1.5, 2.5, 3.5), (0, 2.5)),
    "ride": ((0, .75, 1.5, 2.5, 3.25), (0, 1.5, 3)),
    "water": ((0, .75, 1.75, 2.75, 3.5), (0, 1.75, 3)),
}
RATE, TICKS = 44100, 480


def var_length(value):
    parts = [value & 127]
    while value > 127:
        value >>= 7
        parts.insert(0, (value & 127) | 128)
    return bytes(parts)


def make_score(index, arrangement, path):
    _, bpm, meter, tonic, scale_name, lead, pluck, bass, pad, groove, motif = CHAPTERS[index]
    tempo = (bpm + 6 if arrangement == "battle" else
             round(bpm * .85) if arrangement == "story" else round(bpm * .75))
    tick_time = 60_000_000 // tempo
    scale = SCALES[scale_name]
    rng = random.Random((index + 1) * 11)
    bars = 16 if arrangement != "coda" else 12
    total = bars * meter
    events = [(0, b"\xff\x51\x03" + tick_time.to_bytes(3, "big"))]
    voices = [(0, lead, 66), (1, pluck, 43), (2, bass, 62), (3, pad, 76),
              (4, 73 if lead != 73 else 75, 84), (9, 0, 60)]
    for channel, program, pan in voices:
        events.extend([
            (0, bytes([0xb0 + channel, 10, pan])),
            (0, bytes([0xb0 + channel, 91, 40 if channel != 9 else 16])),
            (0, bytes([0xc0 + channel, program])),
        ])

    def pitch(degree):
        octave, degree = divmod(degree, 5)
        return tonic + 12 * octave + scale[degree]

    def note(channel, start, duration, key, weight):
        start_tick = max(1, round(start * TICKS) + rng.randint(-5, 5))
        end_tick = max(start_tick + 1, round((start + duration) * TICKS))
        events.append((start_tick, bytes([0x90 + channel, key, weight + rng.randint(-4, 4)])))
        events.append((end_tick, bytes([0x80 + channel, key, 0])))

    phrases = [list(map(int, phrase)) for phrase in motif.split()]
    plucks, drums = GROOVES[groove]
    for bar in range(bars * 2):
        section = bar % bars
        base = bar * meter
        phrase = phrases[section % 4].copy()
        harmony = [0, 3, 2, 0, 0, 4, 3, 0, 2, 3, 4, 0, 0, 3, 2, 0][section]
        if 4 <= section < 8:
            phrase = phrases[(section + 1) % 4].copy()
            phrase[1] += 1
        elif 8 <= section < 12 and arrangement != "coda":
            phrase = [min(8, degree + 1) for degree in phrase]
        if section == bars - 1:
            phrase = [phrase[0], 2, 1, 0]
        accents = (0, .75, 1.5, 2.25) if meter == 3 else (0, 1, 1.75, 2.75)
        if groove in ("ride", "water"):
            accents = (0, .5, 1.5, 2.25) if meter == 3 else (0, .75, 1.75, 2.5)
        if arrangement == "coda":
            accents = (0, .75, 1.5, 2.15) if meter == 3 else (0, 1, 2, 2.75)
        for position, (at, degree) in enumerate(zip(accents, phrase)):
            if arrangement == "story" and position == 2 and section % 3 == 2:
                continue
            if arrangement == "coda" and position == 1 and section % 2 == 0:
                continue
            duration = min(.82 if position < 3 else 1.1, meter - at - .08)
            note(0, base + at, duration, pitch(degree), 78 if arrangement == "battle" else 70)
        note(2, base, meter * .81, pitch(harmony - 10), 76 if arrangement == "battle" else 60)
        if arrangement != "coda":
            note(3, base + .06, meter - .15, pitch(harmony - 5) + 7, 50)
        if section % 4 == 2:
            note(4, base + .25, 1.25, pitch(phrase[0] - 2), 60)
        rhythm = plucks if arrangement == "battle" else (0, 1.5, 2.5)
        for i, at in enumerate(at for at in rhythm if at < meter - .12):
            degree = harmony - 5 + [0, 2, 3, 5][i % 4]
            note(1, base + at, .27, pitch(degree), (81 if arrangement == "battle" else 61) - i * 3)
        if arrangement == "battle":
            for i, at in enumerate(at for at in drums if at < meter):
                note(9, base + at, .18, 41 if i % 2 == 0 else 45, 92 - i * 6)
            if section % 4 == 3:
                note(9, base + meter - .28, .12, 52, 63)
        elif arrangement == "story" and section % 2 == 1:
            note(9, base + meter - .5, .12, 75, 54)

    data = bytearray()
    previous = 0
    for at, message in sorted(events, key=lambda event: event[0]):
        data += var_length(at - previous) + message
        previous = at
    data += var_length(total * 2 * TICKS - previous) + b"\xff\x2f\x00"
    path.write_bytes(b"MThd" + struct.pack(">IHHH", 6, 0, 1, TICKS)
                     + b"MTrk" + struct.pack(">I", len(data)) + data)
    return round(total * tick_time * RATE / 1_000_000)


def render(index, arrangement, soundfont, output):
    with tempfile.TemporaryDirectory() as directory:
        work = Path(directory)
        midi, rendered, loop = (work / name for name in ("score.mid", "score.wav", "loop.wav"))
        frames = make_score(index, arrangement, midi)
        subprocess.run(["fluidsynth", "-ni", "-g", "1", "-r", str(RATE), "-F",
                        str(rendered), str(soundfont), str(midi)], check=True, stdout=subprocess.DEVNULL)
        with wave.open(str(rendered), "rb") as source, wave.open(str(loop), "wb") as target:
            source.setpos(frames)
            target.setparams(source.getparams())
            samples = source.readframes(frames)
            target.writeframes(samples)
        file = output / f"{index + 1:02d}-{arrangement}.m4a"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(loop),
                        "-af", "loudnorm=I=-20:TP=-2:LRA=8", "-ar", str(RATE),
                        "-c:a", "aac", "-b:a", "72k", "-movflags", "+faststart", str(file)],
                       check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("soundfont", type=Path)
    parser.add_argument("--output", type=Path, default=Path("hero/assets/audio/chapters"))
    parser.add_argument("--chapter", type=int, choices=range(1, len(CHAPTERS) + 1))
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    chapters = [args.chapter - 1] if args.chapter else range(len(CHAPTERS))
    jobs = [(index, arrangement) for index in chapters for arrangement in ("story", "battle", "coda")]
    with ThreadPoolExecutor(max_workers=4) as executor:
        for future in [executor.submit(render, index, arrangement, args.soundfont, args.output)
                       for index, arrangement in jobs]:
            future.result()


if __name__ == "__main__":
    main()
