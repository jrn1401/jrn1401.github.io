# Von unterwegs ins Homelab

| Weg | Gut für | Zu beachten |
|---|---|---|
| Tailscale | eigene Geräte, schnell eingerichtet | Vermittlung über den Anbieter |
| NetBird | wie Tailscale, komplett selbst hostbar | mehr Aufwand |
| WireGuard | volle Kontrolle | selbst einrichten |
| Twingate | Zugriff auf einzelne Dienste | fremder Anbieter |
| Cloudflare Tunnel | Webdienste öffentlich machen | Dienst ist dann im Internet, Login davor |
| FRP | eigener Tunnel über einen Server | Server nötig |

Für private Dienste reicht Tailscale. Öffentlich nur, was wirklich öffentlich sein soll.
