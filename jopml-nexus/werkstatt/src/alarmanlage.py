# Alarmanlage: ein Kabel von Ring 1 zu GND. Wird es herausgezogen, geht der Alarm los. A = wieder scharf.
# Nie ein Kabel an den Ring 3V stecken.
from microbit import *
import music

pin1.set_pull(pin1.PULL_UP)
alarm = False
while True:
    offen = pin1.read_digital() == 1
    if button_a.was_pressed() and not offen:
        alarm = False
    if offen and not alarm:
        alarm = True
        print('NXMB {"prog":"alarmanlage","alarm":1}')
    if alarm:
        display.show(Image.SKULL)
        music.pitch(880, 150)
        music.pitch(440, 150)
    else:
        display.show(Image.YES)
        sleep(200)
