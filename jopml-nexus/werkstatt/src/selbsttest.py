# Selbsttest: prüft Knöpfe, Logo, Schütteln, Neigen, Licht und Mikrofon. Meldet jeden Erfolg an Nexus.
from microbit import *
import music

SCHRITTE = [
    ("a", "Drücke A", "A"), ("b", "Drücke B", "B"), ("logo", "Berühre das goldene Logo", "L"),
    ("schuetteln", "Schüttle das Board", "S"), ("neigen", "Kippe es nach links", "<"),
    ("dunkel", "Halte die Hand über die LEDs", "D"), ("laut", "Klatsche", "K"),
]
ok = []
letzte = 0

def melden():
    print('NXMB {"prog":"selbsttest","ok":"%s","von":%d,"grad":%d}' % (",".join(ok), len(SCHRITTE), temperature()))

def geschafft(name):
    if name == "a":
        return button_a.was_pressed()
    if name == "b":
        return button_b.was_pressed()
    if name == "logo":
        return pin_logo.is_touched()
    if name == "schuetteln":
        return accelerometer.was_gesture("shake")
    if name == "neigen":
        return accelerometer.get_x() < -600
    if name == "dunkel":
        return display.read_light_level() < 10
    return microphone.current_event() == SoundEvent.LOUD

for name, text, zeichen in SCHRITTE:
    button_a.was_pressed(); button_b.was_pressed(); accelerometer.was_gesture("shake")
    display.show(zeichen)
    print('NXMB {"prog":"selbsttest","jetzt":"%s"}' % text)
    ende = running_time() + 30000
    while running_time() < ende:
        if geschafft(name):
            ok.append(name)
            music.pitch(880, 80)
            display.show(Image.YES)
            sleep(500)
            break
        if running_time() - letzte > 2000:
            letzte = running_time(); melden()
        sleep(50)
    else:
        display.show(Image.NO)
        sleep(700)

fertig = Image.HAPPY if len(ok) == len(SCHRITTE) else Image.CONFUSED
while True:
    melden()
    display.show(fertig)
    sleep(2000)
