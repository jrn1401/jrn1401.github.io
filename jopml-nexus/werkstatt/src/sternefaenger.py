# Sternefänger: durch Kippen den Fänger unten bewegen. Jeder Stern zählt, drei daneben und es ist aus.
from microbit import *
import music
import random

beste = 0
while True:
    display.scroll("A=LOS", delay=70)
    while not button_a.was_pressed():
        sleep(20)
    punkte, leben, x, sx, sy = 0, 3, 2, random.randint(0, 4), 0
    takt, naechster = 600, running_time() + 600
    while leben > 0:
        x = max(0, min(4, 2 + accelerometer.get_x() // 200))
        if running_time() >= naechster:
            naechster = running_time() + takt
            sy += 1
            if sy == 4:
                if sx == x:
                    punkte += 1
                    takt = max(180, takt - 25)
                    music.pitch(900, 50)
                else:
                    leben -= 1
                    music.pitch(200, 200)
                sx, sy = random.randint(0, 4), 0
        display.clear()
        display.set_pixel(sx, sy, 6)
        display.set_pixel(x, 4, 9)
        sleep(40)
    beste = max(beste, punkte)
    print('NXMB {"prog":"sternefaenger","punkte":%d,"beste":%d}' % (punkte, beste))
    display.scroll(str(punkte), delay=90)
