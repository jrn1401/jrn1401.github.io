# Reaktionsspiel: Warten, bis das Zeichen erscheint, dann so schnell wie möglich A drücken.
from microbit import *
import music
import random

beste = 9999
while True:
    display.scroll("A=LOS", delay=70)
    while not button_a.was_pressed():
        sleep(20)
    display.clear()
    sleep(random.randint(1500, 5000))
    if button_a.was_pressed():
        display.show(Image.NO)  # zu früh gedrückt
        sleep(1000)
        continue
    display.show(Image.TARGET)
    start = running_time()
    while not button_a.was_pressed():
        sleep(1)
    zeit = running_time() - start
    if zeit < beste:
        beste = zeit
        music.play(music.POWER_UP)
    print('NXMB {"prog":"reaktion","ms":%d,"beste":%d}' % (zeit, beste))
    display.scroll(str(zeit), delay=90)
