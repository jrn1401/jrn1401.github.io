# Eigene Seiten fürs Display

`GET <SUPABASE>/functions/v1/nx-display` mit dem Display-Schlüssel (wie bei `/status`). Antwort mit
Content-Length, Format wie in `supabase/functions/nx-display/device.ts`: `{ version, pages:[{name,bg,stayOn,tiles}], images:[{file,size,url}] }`.
Fläche 412×320, Kacheln `clock | status | text | image`. Die Bild-Adressen sind signiert.

Die Gerätesoftware auf dem Mac ruft bisher `/functions/v1/nx-apps/display` auf und muss auf `nx-display` umgestellt werden.
