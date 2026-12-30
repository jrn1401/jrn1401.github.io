# Lärm-Ampel: zeigt die Lautstärke als Balken und sendet sie an Nexus. A = Grenze niedriger, B = höher.
from microbit import *
import music

grenze = 160
while True:
    if button_a.was_pressed():
        grenze = max(40, grenze - 20)
    if button_b.was_pressed():
        grenze = min(240, grenze + 20)
    pegel = microphone.sound_level()
    hoehe = min(5, pegel * 5 // grenze)
    display.show(Image(":".join(("99999" if 5 - y <= hoehe else "00000") for y in range(5))))
    print('NXMB {"prog":"laermampel","pegel":%d,"grenze":%d}' % (pegel, grenze))
    if pegel > grenze:
        music.pitch(440, 150)
    sleep(200)
