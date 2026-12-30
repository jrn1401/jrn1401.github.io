# Kabel-Klavier: die großen Ringe 0, 1 und 2 sind Tasten. Ein Kabel darin verlängert die Taste.
from microbit import *
import music

for p in (pin0, pin1, pin2):
    p.set_touch_mode(p.CAPACITIVE)

toene = ((pin0, 262, "C"), (pin1, 330, "E"), (pin2, 392, "G"))
while True:
    display.show(Image.MUSIC_QUAVER)
    for pin, hz, name in toene:
        if pin.is_touched():
            display.show(name)
            print('NXMB {"prog":"kabelklavier","ton":"%s"}' % name)
            while pin.is_touched():
                music.pitch(hz, 100)
    sleep(30)
