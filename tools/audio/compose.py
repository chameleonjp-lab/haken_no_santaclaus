"""Render the four original loop scores. Authoring only: Python, NumPy and ffmpeg."""
from pathlib import Path
import subprocess

import numpy as np

RATE = 32000
OUTPUT = Path(__file__).resolve().parents[2] / "public/audio"
# One row per bar. A dot holds the previous note; a dash is a rest.
# Each chord lists bass and three accompaniment tones, in MIDI note numbers.
SCORES = {
    "home": (88, 3, "celesta", "C Am F G Em F Dm G C Am F G Dm G C C", """
76 . 79 77 76 . / 72 . 69 . 72 74 / 77 . 81 . 79 77 / 74 . . 71 74 .
79 . 83 81 79 . / 77 . 72 . 76 77 / 81 . 77 . 74 . / 74 . . 79 . -
76 . 84 83 81 . / 79 . 76 . 72 . / 77 . 81 79 77 . / 83 . 79 . 74 .
77 . 74 . 72 74 / 71 . 74 . 77 . / 76 . 79 . 72 . / 72 . . . - -
"""),
    "workshop": (112, 4, "plucked", "D Bm G A D G Em A Bm G D A Em A D D", """
- 74 78 . 81 - 78 76 / 74 . - 71 74 78 - 74 / 71 74 - 79 . 78 74 - / 73 . 76 73 69 . - -
74 78 - 81 . 83 81 - / 79 74 - 71 74 . 78 - / 76 . 79 - 83 79 76 - / 81 . - 76 73 . - -
83 - 78 74 71 . 74 - / 79 - 74 71 67 . 71 - / 78 . 81 78 74 - 76 78 / 76 . 73 - 69 . - 73
76 79 - 83 81 . 79 76 / 73 76 81 - 79 . 76 - / 78 74 - 69 74 . 78 - / 74 . . - - 69 73 -
"""),
    "flight": (144, 4, "reed", "Em C G D Em Am C B Em G C D Am B Em B", """
76 . 79 83 . 81 79 78 / 76 . 72 76 79 . 81 . / 83 . 86 . 83 81 79 . / 81 78 74 . 78 . 81 -
83 . 79 76 79 . 83 86 / 84 . 81 76 81 83 84 . / 79 84 83 81 79 . 76 . / 78 . 75 . 71 . - 75
76 79 83 . 88 . 86 83 / 86 . 83 79 83 . 86 . / 84 . 79 76 79 81 83 84 / 86 . 81 78 74 . 78 81
84 . 81 76 72 . 76 81 / 83 . 78 75 71 . 75 78 / 79 83 88 . 83 . 79 76 / 78 . 75 . 71 - 75 -
"""),
    "results": (102, 4, "horn", "F Bb C F Dm Gm C C F Bb Gm C Dm C F F", """
77 . . 77 81 . 84 . / 86 . 82 . 77 . . - / 79 . 79 81 84 . 88 . / 89 . . . 84 . - -
81 . 77 . 74 . 77 81 / 82 . 79 . 74 . 77 . / 79 . 84 . 88 86 84 . / 79 . . . - 79 81 83
84 . 81 84 89 . . . / 86 . 82 86 89 . 86 . / 82 . 79 . 77 74 79 . / 84 . 79 . 76 . - 79
81 . 77 . 74 77 81 . / 79 76 79 . 84 . 88 . / 89 . 84 . 81 . 77 . / 77 . . . . - - -
"""),
}
CHORDS = dict(C=(48,60,64,67), Am=(45,60,64,69), F=(41,60,65,69),
              G=(43,59,62,67), Em=(40,59,64,67), Dm=(50,62,65,69),
              D=(50,62,66,69), Bm=(47,62,66,71), A=(45,61,64,69),
              B=(47,59,63,66), Bb=(46,62,65,70), Gm=(43,62,67,70))


def voice(pitch, seconds, instrument):
    t = np.arange(max(1, int(seconds * RATE))) / RATE
    phase = 2 * np.pi * (440 * 2 ** ((pitch - 69) / 12)) * t
    if instrument in ("celesta", "plucked", "chime"):
        decay = {"celesta": 2.6, "plucked": 7.5, "chime": 4.0}[instrument]
        ring = 2.73 if instrument != "plucked" else 2.0
        wave = (np.sin(phase) + .38*np.sin(ring*phase)*np.exp(-5*t)
                + .16*np.sin(4*phase)*np.exp(-8*t)) * np.exp(-decay*t)
        attack = .005
    elif instrument == "jingle":
        wave = sum(np.sin(k*phase) for k in (1, 1.49, 2.17, 3.05)) * np.exp(-32*t) / 3
        attack = .002
    else:
        vibrato = .03 * np.sin(2*np.pi*4.8*t)
        harmonics = {"reed": (1,.17,.29), "horn": (.85,.42,.17),
                     "strings": (.8,.27,.16), "bass": (1,.28,.07)}[instrument]
        wave = sum(v*np.sin((i+1)*phase + vibrato) for i,v in enumerate(harmonics))
        if instrument == "strings":
            wave = .7 * wave + .3 * np.sin(1.0018*phase)
        attack = .09 if instrument == "strings" else .035
    return wave * np.minimum(1,t/attack) * np.minimum(1,(seconds-t)/min(.105,seconds/3))


def render(name, bpm, beats, lead, harmony, score):
    beat = 60 / bpm
    chords = [CHORDS[c] for c in harmony.split()]
    bars = [bar.split() for line in score.strip().splitlines() for bar in line.split("/")]
    assert len(chords) == len(bars)
    length = round(len(bars)*beats*beat*RATE)
    mix = np.zeros((length,2))

    def note(start, pitch, duration, instrument, level, pan=0):
        signal = voice(pitch,duration*beat,instrument) * level
        frame = round(start*beat*RATE) % length
        stereo = signal[:,None] * np.sqrt([(1-pan)/2,(1+pan)/2])
        # Wrap ringing notes over the loop seam.
        count = min(len(signal),length-frame)
        mix[frame:frame+count] += stereo[:count]
        mix[:len(signal)-count] += stereo[count:]

    for bar, (chord, phrase) in enumerate(zip(chords,bars)):
        assert len(phrase) == beats*2
        start = bar*beats
        for i, symbol in enumerate(phrase):
            if symbol in (".","-"):
                continue
            span = 1
            while i+span < len(phrase) and phrase[i+span] == ".":
                span += 1
            duration = span*.5 * (.81 if lead=="plucked" else .95)
            note(start+i/2,int(symbol),duration,lead,.48,-.12)
            if i == 0 or (name=="results" and i==4):
                note(start+i/2,int(symbol)+12,1.45,"chime",.095,.47)
        bass, *upper = chord
        for b in range(beats):
            if b==0 or (beats==4 and b==2):
                note(start+b,bass if b==0 else bass+7,.83,"bass",.37,-.06)
            if name=="home" and b:
                for pitch in upper:
                    note(start+b,pitch,.80,"plucked",.12,.25)
            if name in ("workshop","flight"):
                for half in (0,.5):
                    note(start+b+half,upper[(b+int(2*half)+bar)%3],.46,
                         "plucked",.14 if half else .095,.32)
            if name=="flight" or (name=="workshop" and b%2):
                note(start+b+.5,99+(b%2)*3,.23,"jingle",.055,.52)
        if name!="workshop":
            for pitch in upper:
                note(start,pitch,beats*.96,"strings",.078 if name!="results" else .13,.12)
    dry=mix.copy()
    for delay,gain in [(.054,.12),(.123,.075),(.206,.035)]:
        mix += gain*np.roll(dry[:,::-1], round(delay*RATE), axis=0)
    rms=np.sqrt(np.mean(mix**2))
    mix *= min(.86/np.max(abs(mix)),.145/rms)
    subprocess.run(["ffmpeg","-loglevel","error","-y","-f","f32le","-ar",str(RATE),"-ac","2",
                    "-i","-","-codec:a","libmp3lame","-q:a","5",str(OUTPUT/(name+".mp3"))],
                   input=mix.astype("<f4").tobytes(),check=True)


if __name__ == "__main__":
    OUTPUT.mkdir(exist_ok=True, parents=True)
    for name, score in SCORES.items():
        render(name,*score)
