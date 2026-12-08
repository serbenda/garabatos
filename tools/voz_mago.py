#!/usr/bin/env python3
"""La voz del mago que cuenta la historia de Garabatos, generada en tu Mac, sin internet
una vez descargados los modelos y sin pagar nada (MLX-Audio, solo Mac con chip Apple).

Paso 1 (una sola vez, en el Terminal):
    python3 -m venv ~/voz-mago-env
    source ~/voz-mago-env/bin/activate
    pip install -U mlx-audio

Paso 2: tres voces de mago candidatas para elegir la que más te guste
    python3 ~/Downloads/voz_mago.py muestras
    -> ~/Downloads/garabatos-voz/muestras/mago-1.wav, mago-2.wav, mago-3.wav

Paso 3: todas las frases de la película con la voz elegida (por ejemplo la 2)
    python3 ~/Downloads/voz_mago.py frases 2
    -> ~/Downloads/garabatos-voz/es/linea-01.m4a ... y en/linea-01.m4a ...

La primera vez se descargan los modelos (unos pocos GB) y tarda; luego va rápido.
"""
import json
import os
import shutil
import subprocess
import sys

OUT = os.path.expanduser("~/Downloads/garabatos-voz")

# Paso 2: el mago, descrito con palabras (el modelo de diseño de voz entiende mejor el inglés).
DESIGN_MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-VoiceDesign-4bit"  # 4-bit: a third of the download
WIZARD = ("An elderly, wise and kind wizard telling a bedtime story to young children. "
          "Deep, warm, gentle male voice, slightly raspy, slow and calm pace, tender and magical, "
          "with soft pauses. Never scary.")
SAMPLE = "Había una vez un niño que lo llenaba todo de colores. Y esta es su historia, la historia de Garabatia."

# Paso 3: la voz elegida se copia en cada frase, en español y en inglés, con la emoción de cada momento.
CLONE_MODEL = "mlx-community/Qwen3-TTS-12Hz-1.7B-Base-4bit"

LINES = json.loads(r"""{
  "1": {
    "es": "Había una vez un niño rubio que lo llenaba todo de colores con su hermano pequeño… Sus amigos le llamaban {name}.",
    "en": "Once upon a time there was a fair-haired boy who filled everything with colour with his little brother… His friends called him {name}.",
    "feel": 0.55
  },
  "2": {
    "es": "A Garabato le encantaban los cuentos. Una tarde de tormenta, buscando uno nuevo para leer con su hermano, entró en una librería muy antigua… y encontró un libro sin nombre que brillaba entre los demás.",
    "en": "Scribble loved stories. One stormy afternoon, looking for a new one to read with his brother, he stepped into a very old bookshop… and found a book with no name, glowing among the others.",
    "feel": 0.7
  },
  "3": {
    "es": "Al abrirlo, los dibujos se levantaron de las páginas: era Garabatia, un reino hecho de dibujos.",
    "en": "When he opened it, the drawings rose from the pages: it was Garabatia, a kingdom made of drawings.",
    "feel": 0.7
  },
  "38": {
    "es": "Corrió a llamar a sus amigos: «¡Venid, tenéis que ver esto!» Y todos fueron llegando, hasta la pequeña y su hermanito.",
    "en": "He ran to call his friends: “Come quick, you have to see this!” And one by one they all arrived, even the littlest one and her baby brother.",
    "feel": 0.7
  },
  "39": {
    "es": "Más allá del bosque, el valle de los arcoíris se había quedado sin naranja.",
    "en": "Beyond the forest, the valley of rainbows had lost its orange.",
    "feel": 0.55
  },
  "4": {
    "es": "Pero cuando todos se asomaron, vieron que algo estaba borrando sus colores: el Borrón.",
    "en": "But when they all looked in, they saw that something was erasing its colours: the Blot.",
    "feel": 0.55
  },
  "5": {
    "es": "Del arcoíris que había pintado con su hermano, y que siempre llevaba consigo, nació una lucecita: Chispa.",
    "en": "From the rainbow he had painted with his brother, the one he always carried with him, a little light was born: Chispa.",
    "feel": 0.55
  },
  "6": {
    "es": "De entre las páginas asomó un viejo mago, casi borrado. Le dio una capa de estrellas y un lápiz mágico: «Solo un niño que dibuja puede devolverle los colores.»",
    "en": "From between the pages peeped an old wizard, almost erased. He gave him a starry cape and a magic pencil: “Only a child who draws can bring its colours back.”",
    "feel": 0.55
  },
  "7": {
    "es": "Garabato y sus amigos se dieron la mano y saltaron dentro del libro. Pero el Borrón sopló y los repartió por las páginas.",
    "en": "Scribble and his friends held hands and jumped into the book. But the Blot blew, and scattered them across the pages.",
    "feel": 0.55
  },
  "8": {
    "es": "El Borrón se había llevado el rojo del bosque.",
    "en": "The Blot had taken the forest's red.",
    "feel": 0.55
  },
  "9": {
    "es": "¡El rojo ha vuelto!",
    "en": "The red is back!",
    "feel": 0.55
  },
  "10": {
    "es": "Ella siempre iba delante: la más valiente.",
    "en": "She always led the way: the bravest of all.",
    "feel": 0.55
  },
  "11": {
    "es": "¡El naranja ha vuelto!",
    "en": "The orange is back!",
    "feel": 0.55
  },
  "12": {
    "es": "Con ella, hasta las setas se reían.",
    "en": "With her around, even the mushrooms laughed.",
    "feel": 0.55
  },
  "13": {
    "es": "Allí se fabricaban las estrellas del cielo.",
    "en": "That is where the stars of the sky were made.",
    "feel": 0.55
  },
  "14": {
    "es": "¡El amarillo ha vuelto! Y el viejo mago, al que el Borrón había convertido en piedra, despertó por fin.",
    "en": "The yellow is back! And the old wizard, whom the Blot had turned to stone, finally woke up.",
    "feel": 0.55
  },
  "15": {
    "es": "Ella conocía el nombre de cada estrella.",
    "en": "She knew the name of every star.",
    "feel": 0.55
  },
  "16": {
    "es": "Y entonces… el puente se rompió.",
    "en": "And then… the bridge broke.",
    "feel": 0.55
  },
  "17": {
    "es": "¡Chispa!",
    "en": "Chispa!",
    "feel": 0.55
  },
  "18": {
    "es": "¡El verde ha vuelto! La más pequeña acarició al dragón… y él se puso a ronronear.",
    "en": "The green is back! The littlest one stroked the dragon… and he began to purr.",
    "feel": 0.55
  },
  "19": {
    "es": "La pequeña y su hermanito guiaban al dragón: eran la ternura de todos.",
    "en": "The littlest one and her baby brother guided the dragon: they were everyone’s tenderness.",
    "feel": 0.55
  },
  "20": {
    "es": "Todo estaba oscuro…",
    "en": "Everything was dark…",
    "feel": 0.55
  },
  "21": {
    "es": "…hasta que apareció una luz. ¡El azul ha vuelto!",
    "en": "…until a light appeared. The blue is back!",
    "feel": 0.55
  },
  "22": {
    "es": "Él era la luz: con él, hasta la noche se llenaba de estrellas.",
    "en": "He was the light: with him, even the night filled with stars.",
    "feel": 0.55
  },
  "23": {
    "es": "El Borrón lo quería borrar todo.",
    "en": "The Blot wanted to erase everything.",
    "feel": 0.55
  },
  "24": {
    "es": "Pero su hermano pequeño le tendió la mano, como siempre. ¡El violeta ha vuelto! Nadie se queda solo.",
    "en": "But his little brother held out his hand, as always. The violet is back! No one is ever left alone.",
    "feel": 0.7
  },
  "25": {
    "es": "El Borrón puede quitar los colores… pero nunca podrá borrar a quienes queremos.",
    "en": "The Blot can take away colours… but it can never erase the ones we love.",
    "feel": 0.7
  },
  "26": {
    "es": "Todo quedó en blanco, como una página nueva. Dibuja tú lo primero.",
    "en": "Everything went white, like a new page. You draw the first thing.",
    "feel": 0.45
  },
  "27": {
    "es": "Y Garabatia volvió a nacer.",
    "en": "And Garabatia was born again.",
    "feel": 0.45
  },
  "28": {
    "es": "El viejo mago le dio su pluma de oro: Garabatia tenía un nuevo guardián, {name}.",
    "en": "The old wizard gave him his golden quill: Garabatia had a new guardian, {name}.",
    "feel": 0.45
  },
  "29": {
    "es": "{name} abrazó a su hermano: «Ven a verme cuando quieras.»",
    "en": "{name} hugged his brother: “Come and see me whenever you like.”",
    "feel": 0.45
  },
  "30": {
    "es": "Sus amigos volvieron a casa. {name} se quedó en Garabatia: «Cada vez que abras el libro, estaré aquí.»",
    "en": "His friends went back home. {name} stayed in Garabatia: “Every time you open the book, I will be here.”",
    "feel": 0.45
  },
  "31": {
    "es": "Aquel niño que lo llenaba todo de colores se llamaba Lucas.",
    "en": "That boy who filled everything with colour was called Lucas.",
    "feel": 0.45
  },
  "32": {
    "es": "Cuando veas un arcoíris… es Lucas dibujando para ti desde Garabatia.",
    "en": "When you see a rainbow… it's Lucas drawing for you from Garabatia.",
    "feel": 0.45
  },
  "33": {
    "es": "Y el más pequeño fue el primero en señalar las estrellas.",
    "en": "And the littlest one was the first to point at the stars.",
    "feel": 0.45
  },
  "34": {
    "es": "Esta historia no se acaba nunca: sigue cada vez que alguien dibuja.",
    "en": "This story never ends: it goes on every time someone draws.",
    "feel": 0.45
  },
  "35": {
    "es": "Y siguieron caminando juntos, como siempre.",
    "en": "And they kept walking together, as always.",
    "feel": 0.45
  },
  "37": {
    "es": "En la puerta del castillo le esperaba su hermano pequeño, el de los dinosaurios. Juntos, como siempre.",
    "en": "At the castle gate his little brother was waiting, the one who loved dinosaurs. Together, as always.",
    "feel": 0.55
  }
}""")


def tts(args):
    cmd = [sys.executable, "-m", "mlx_audio.tts.generate", *args]
    print("·", " ".join(a if len(a) < 60 else a[:57] + "..." for a in cmd[3:]))
    subprocess.run(cmd, check=True)


def to_m4a(wav, m4a):
    # afconvert viene con macOS: AAC en .m4a, que todos los navegadores reproducen.
    # 24 kHz mono: 48 kbit/s is what AAC allows there (96 k fails), and it is plenty for a voice.
    subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", "48000", wav, m4a], check=True)
    os.remove(wav)


def muestras():
    folder = os.path.join(OUT, "muestras")
    os.makedirs(folder, exist_ok=True)
    for i in (1, 2, 3):
        tts(["--model", DESIGN_MODEL, "--text", SAMPLE, "--instruct", WIZARD, "--lang_code", "Spanish",
             "--temperature", "0.9", "--join_audio", "--output_path", folder, "--file_prefix", f"mago-{i}"])
    print("\nEscucha las tres en", folder, "y elige con: python3 voz_mago.py frases <1|2|3>")
    subprocess.run(["open", folder])


# More wizards to choose from: the same story read by six different kinds of old wizard.
MORE = [
    (4, "A very old, deep-voiced grandfather wizard with a soft Spanish accent, telling a bedtime story by the fire. "
        "Low, slow, velvety and very warm, smiling as he speaks, long gentle pauses."),
    (5, "A cheerful, twinkly old wizard who loves children, with a playful smile in his voice, a little husky, "
        "warm and lively but never loud, like a kind grandpa doing a magic trick."),
    (6, "A gentle old storyteller wizard whispering softly, intimate and calm, as if a child were falling asleep, "
        "deep and tender, slightly breathy, very slow."),
    (7, "A noble, wise old wizard with a rich, resonant baritone voice, like a classic fantasy film narrator, "
        "warm and calm, clear and majestic but kind."),
    (8, "A sweet, fragile, very elderly wizard with a thin, slightly shaky but loving voice, full of wonder, "
        "speaking slowly with tenderness."),
    (9, "A warm middle-aged magician with a smooth, friendly voice, like a children's audiobook narrator, "
        "expressive and gentle, natural pace."),
]


# Epic wizards: the grand voice of a fantasy film, still kind enough for children.
EPIC = [
    (10, "An epic fantasy film narrator: a very deep, powerful, resonant bass voice of an ancient wizard, "
         "slow and majestic, dramatic pauses, full of wonder and gravitas, like the opening of a legendary saga."),
    (11, "The voice of a mighty, ancient wizard king telling a legend: deep, booming yet warm, rich chest voice, "
         "solemn and grand, each word weighty, building emotion like a movie trailer."),
    (12, "An epic cinematic storyteller, deep and gravelly old wizard voice, intense and heroic, "
         "rising with excitement and then softening, like the narrator of a great adventure film."),
    (13, "A legendary archmage narrating an epic tale in a great hall: deep, echoing, commanding and noble, "
         "slow, dramatic and awe-inspiring but gentle at heart."),
    (14, "Deep epic movie-trailer narrator voice, an old wise wizard, powerful and emotional, "
         "grand and sweeping, with strong dramatic emphasis on key words."),
    (15, "An ancient dragon-taming wizard with a huge, warm, thunderous bass voice, epic and heroic, "
         "slow and theatrical, full of magic and mystery."),
]


# Variations on number 12 (the one chosen): same gravelly, heroic old wizard, tuned a bit.
BASE12 = ("An epic cinematic storyteller, deep and gravelly old wizard voice, intense and heroic, "
          "rising with excitement and then softening, like the narrator of a great adventure film")
EPIC12 = [
    (16, BASE12 + ". But full of love and tenderness, like a grandfather who adores the children listening, warm smile in every word."),
    (17, BASE12 + ". Softer and more affectionate, gentle and caring, the epic feeling comes from wonder, not from loudness."),
    (18, BASE12 + ". Speaking to a beloved grandchild on his lap: tender, loving and proud, deep and warm, slow."),
    (19, BASE12 + ". Kind-hearted and loving, slightly emotional, as if the story were about someone he loves very much."),
    (20, BASE12 + ". Warm, cozy and affectionate, a gentle hug in the voice, with a soft heroic glow."),
    (21, BASE12 + ". Very gentle and loving, low and soothing, full of tenderness and quiet magic."),
]

EPIC_SAMPLE = ("Hace mucho tiempo, en un reino escondido entre las páginas de un libro, "
               "un niño con un lápiz mágico devolvió los colores al mundo. Esta es su leyenda.")


def mas(group=None, text=SAMPLE):
    group = group or MORE
    folder = os.path.join(OUT, "muestras")
    os.makedirs(folder, exist_ok=True)
    for i, instruct in group:
        if os.path.exists(os.path.join(folder, f"mago-{i}.wav")):
            continue
        tts(["--model", DESIGN_MODEL, "--text", text, "--instruct", instruct, "--lang_code", "Spanish",
             "--temperature", "0.9", "--join_audio", "--output_path", folder, "--file_prefix", f"mago-{i}"])
    print("\nNuevas voces en", folder)


NAMES = {"es": "Garabato", "en": "Scribble"}
LANGS = {"es": "Spanish", "en": "English"}


def frases(choice):
    ref = os.path.join(OUT, "muestras", f"mago-{choice}.wav")
    if not os.path.exists(ref):
        sys.exit(f"No encuentro {ref}. Ejecuta antes: python3 voz_mago.py muestras")
    ref_text = EPIC_SAMPLE if int(choice) >= 10 else SAMPLE
    tmp = os.path.join(OUT, "tmp")
    os.makedirs(tmp, exist_ok=True)
    for lang in ("es", "en"):
        folder = os.path.join(OUT, lang)
        os.makedirs(folder, exist_ok=True)
        for n, line in LINES.items():
            text = line[lang].replace("{name}", NAMES[lang]).replace("|", ". ").strip()
            if not text:
                continue
            name = f"linea-{int(n):02d}"
            target = os.path.join(folder, name + ".m4a")
            if os.path.exists(target):
                continue  # ya hecha: se puede parar y seguir otro día
            done = os.path.join(tmp, name + ".wav")
            if lang == "es" and os.path.exists(done):
                to_m4a(done, target)  # grabada antes de un corte: solo falta convertirla
                continue
            tts(["--model", CLONE_MODEL, "--text", text, "--ref_audio", ref, "--ref_text", ref_text,
                 "--lang_code", LANGS[lang], "--temperature", "0.8",
                 "--join_audio", "--output_path", tmp, "--file_prefix", name])
            to_m4a(os.path.join(tmp, name + ".wav"), target)
    shutil.rmtree(tmp, ignore_errors=True)
    print("\nListo: frases en", OUT, "(es/ y en/). Dile a Claude que ya están.")
    subprocess.run(["open", OUT])


if __name__ == "__main__":
    if len(sys.argv) >= 2 and sys.argv[1] == "muestras":
        muestras()
    elif len(sys.argv) >= 2 and sys.argv[1] == "mas":
        mas()
    elif len(sys.argv) >= 2 and sys.argv[1] == "epicas":
        mas(EPIC, EPIC_SAMPLE)
    elif len(sys.argv) >= 2 and sys.argv[1] == "doce":
        mas(EPIC12, EPIC_SAMPLE)
    elif len(sys.argv) >= 3 and sys.argv[1] == "frases" and sys.argv[2].isdigit():
        frases(sys.argv[2])
    else:
        print(__doc__)
