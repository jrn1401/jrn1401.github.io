# Reiter statt langer Menüs

Wenige Module in der Navigation, Unterseiten als Reiter. So bleibt Nexus übersichtlich.

```html
<nav class="tabs" aria-label="Bereich">
  <a href="#/skills" aria-current="page">Skills</a>
  <a href="#/tipps">Tipps</a>
</nav>
<style>
.tabs{display:flex;gap:4px;overflow-x:auto;border-bottom:1px solid var(--line)}
.tabs a{display:inline-flex;align-items:center;height:40px;padding:0 12px;white-space:nowrap;color:var(--text-2);text-decoration:none;border-bottom:2px solid transparent;margin-bottom:-1px}
.tabs a[aria-current="page"]{color:var(--text);border-bottom-color:var(--primary)}
</style>
<script>
const mark = () => document.querySelectorAll(".tabs a").forEach((a) =>
  a.getAttribute("href") === location.hash ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
addEventListener("hashchange", mark); mark();
</script>
```
Regel: höchstens sieben Module. Alles Weitere ist ein Reiter.
