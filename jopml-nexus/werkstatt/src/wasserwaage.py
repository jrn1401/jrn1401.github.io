# Wasserwaage: der Punkt zeigt, wohin das Board kippt. Gut zum Ausrichten beim Bauen.
from microbit import *

while True:
    x = max(-2, min(2, accelerometer.get_x() // 100))
    y = max(-2, min(2, accelerometer.get_y() // 100))
    display.clear()
    display.set_pixel(2 + x, 2 + y, 9)
    if x == 0 and y == 0:
        display.show(Image.YES)
    print('NXMB {"prog":"wasserwaage","x":%d,"y":%d}' % (accelerometer.get_x(), accelerometer.get_y()))
    sleep(200)
