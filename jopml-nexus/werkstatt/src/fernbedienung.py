# Fernbedienung für die Werkstatt-Seite: B = nächste Aufgabe, A = zurück, Schütteln = erledigt.
from microbit import *
import music

def senden(taste, bild):
    print('NXMB {"prog":"fernbedienung","key":"%s"}' % taste)
    display.show(bild)
    music.pitch(660, 40)
    sleep(250)

while True:
    display.show(Image.DIAMOND_SMALL)
    if button_b.was_pressed():
        senden("weiter", Image.ARROW_E)
    elif button_a.was_pressed():
        senden("zurueck", Image.ARROW_W)
    elif accelerometer.was_gesture("shake"):
        senden("fertig", Image.YES)
    sleep(60)
