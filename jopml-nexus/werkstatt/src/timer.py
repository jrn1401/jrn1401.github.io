# Basteltimer: A = +1 Minute, B = Start/Stopp. Am Ende piept und blinkt es.
from microbit import *
import music

minuten = 5
while True:
    if button_a.was_pressed():
        minuten = minuten % 30 + 1
    display.show(str(minuten) if minuten < 10 else str(minuten), wait=True, loop=False, delay=350)
    if not button_b.was_pressed():
        sleep(100)
        continue
    start = running_time()
    dauer = minuten * 60000
    abbruch = False
    while running_time() - start < dauer and not abbruch:
        rest = 25 - (running_time() - start) * 25 // dauer
        display.show(Image(":".join("".join("7" if y * 5 + x < rest else "0" for x in range(5)) for y in range(5))))
        abbruch = button_b.was_pressed()
        sleep(200)
    if not abbruch:
        print('NXMB {"prog":"timer","fertig":%d}' % minuten)
        while not (button_a.was_pressed() or button_b.was_pressed()):
            display.show(Image.HAPPY)
            music.play(music.BA_DING)
            display.clear()
            sleep(300)
