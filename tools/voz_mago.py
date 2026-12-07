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
CLONE_MODEL = "mlx-community/chatterbox-fp16"

LINES = json.loads(r"""{
  "1": {
    "es": "Había una vez un niño rubio que lo llenaba todo de colores con su hermano pequeño… Sus amigos le llamaban {name}.",
    "en": "Once upon a time there was a fair-haired boy who filled everything with colour with his little brother… His friends called him {name}.",
    "feel": 0.55
  },
  "2": {
    "es": "Una noche de tormenta, encontró un libro sin nombre.",
    "en": "One stormy night, he found a book with no name.",
    "feel": 0.7
  },
  "3": {
    "es": "Y el libro… se abrió.",
    "en": "And the book… opened.",
    "feel": 0.7
  },
  "4": {
    "es": "Pero algo estaba borrando sus colores.",
    "en": "But something was erasing its colours.",
    "feel": 0.55
  },
  "5": {
    "es": "De su arcoíris nació una lucecita: Chispa.",
    "en": "From his rainbow, a little light was born: Chispa.",
    "feel": 0.55
  },
  "6": {
    "es": "Un viejo mago, casi borrado, le dio una capa de estrellas y un lápiz mágico: «Solo un niño que dibuja puede devolverle los colores.»",
    "en": "An old wizard, almost erased, gave him a starry cape and a magic pencil: “Only a child who draws can bring its colours back.”",
    "feel": 0.55
  },
  "7": {
    "es": "Y Garabato saltó dentro del libro, a Garabatia, con todos sus amigos. Pero el Borrón sopló y los repartió por las páginas.",
    "en": "And Scribble jumped into the book, into Garabatia, with all his friends. But the Blot blew, and scattered them across the pages.",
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
    "es": "¡El amarillo ha vuelto! Y el viejo mago despertó de su piedra.",
    "en": "The yellow is back! And the old wizard woke from his stone.",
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
    "es": "Pero su hermano pequeño llegó corriendo y le dio la mano, como siempre. ¡El violeta ha vuelto! Nadie se queda solo.",
    "en": "But his little brother came running and took his hand, as always. The violet is back! No one is ever left alone.",
    "feel": 0.7
  },
  "25": {
    "es": "El Borrón puede quitar los colores… pero nunca podrá borrar lo que queremos.",
    "en": "The Blot can take away colours… but it can never erase what we love.",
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
    subprocess.run(["afconvert", "-f", "m4af", "-d", "aac", "-b", "96000", wav, m4a], check=True)
    os.remove(wav)


def muestras():
    folder = os.path.join(OUT, "muestras")
    os.makedirs(folder, exist_ok=True)
    for i in (1, 2, 3):
        tts(["--model", DESIGN_MODEL, "--text", SAMPLE, "--instruct", WIZARD, "--lang_code", "Spanish",
             "--temperature", "0.9", "--join_audio", "--output_path", folder, "--file_prefix", f"mago-{i}"])
    print("\nEscucha las tres en", folder, "y elige con: python3 voz_mago.py frases <1|2|3>")
    subprocess.run(["open", folder])


def frases(choice):
    ref = os.path.join(OUT, "muestras", f"mago-{choice}.wav")
    if not os.path.exists(ref):
        sys.exit(f"No encuentro {ref}. Ejecuta antes: python3 voz_mago.py muestras")
    tmp = os.path.join(OUT, "tmp")
    os.makedirs(tmp, exist_ok=True)
    for lang in ("es", "en"):
        folder = os.path.join(OUT, lang)
        os.makedirs(folder, exist_ok=True)
        for n, line in LINES.items():
            name = f"linea-{int(n):02d}"
            target = os.path.join(folder, name + ".m4a")
            if os.path.exists(target):
                continue  # ya hecha: se puede parar y seguir otro día
            tts(["--model", CLONE_MODEL, "--text", line[lang], "--ref_audio", ref, "--lang_code", lang,
                 "--exaggeration", str(line["feel"]), "--temperature", "0.7",
                 "--join_audio", "--output_path", tmp, "--file_prefix", name])
            to_m4a(os.path.join(tmp, name + ".wav"), target)
    shutil.rmtree(tmp, ignore_errors=True)
    print("\nListo: frases en", OUT, "(es/ y en/). Dile a Claude que ya están.")
    subprocess.run(["open", OUT])


if __name__ == "__main__":
    if len(sys.argv) >= 2 and sys.argv[1] == "muestras":
        muestras()
    elif len(sys.argv) >= 3 and sys.argv[1] == "frases" and sys.argv[2] in ("1", "2", "3"):
        frases(sys.argv[2])
    else:
        print(__doc__)
