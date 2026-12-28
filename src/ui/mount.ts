// Baut die Oberfläche aus HTML-Stücken auf und lässt stehen, was sich nicht geändert hat.
// So muss der Browser nicht bei jeder Meldung alle Fenster neu anlegen, Bilder neu laden und alles neu anordnen.

const shown = new WeakMap<Element, string>(); // zuletzt eingesetztes HTML je Element

/**
 * Ersetzt nur die Kindelemente, die sich geändert haben. So bleiben Knöpfe, deren Inhalt gleich ist,
 * dasselbe Element: Hover, Fokus und Tooltips flackern nicht mehr, wenn sich jeden Spieltag das Datum ändert.
 */
function patchNodes(el: Element, next: ChildNode[]): void {
  const cur = [...el.childNodes];
  if (next.length !== cur.length) { el.replaceChildren(...next); return; }
  for (let i = 0; i < next.length; i++) {
    const a = cur[i], b = next[i];
    if (a.isEqualNode(b)) continue;
    // Gleicher Behälter (z. B. Knopfzeile): eine Ebene tiefer weitermachen
    if (a instanceof Element && b instanceof Element && sameBox(a, b) && a.childNodes.length === b.childNodes.length) { shown.delete(a); patchNodes(a, [...b.childNodes]); }
    else el.replaceChild(b, a);
  }
}
/** Merkt sich, was in Suchfeldern steht und wo der Cursor ist, und trägt es in das neue Feld ein: Wer gerade tippt, soll weitertippen können. */
function keepTyping(el: Element): (() => void) | null {
  const old = [...el.querySelectorAll<HTMLInputElement>('input[type=search]')].filter((x) => x.value);
  if (!old.length) return null;
  const was = old.map((x) => ({ x, v: x.value, on: document.activeElement === x, at: x.selectionStart }));
  return () => {
    if (was.every(({ x }) => x.isConnected)) return;
    const fresh = [...el.querySelectorAll<HTMLInputElement>('input[type=search]')];
    for (const { x, v, on, at } of was) {
      const y = fresh.find((n) => n.placeholder === x.placeholder); if (!y || x.isConnected) continue;
      y.value = v; if (on) { y.focus({ preventScroll: true }); y.setSelectionRange(at, at); }
    }
  };
}
const sameBox = (a: Element, b: Element) => a.tagName === b.tagName && a.attributes.length === b.attributes.length && [...b.attributes].every((x) => a.getAttribute(x.name) === x.value);
/** Baut HTML auf. Was in `old` aufgeklappt ist, bleibt aufgeklappt. */
function parse(html: string, old: Element): DocumentFragment {
  const tpl = document.createElement('template'); tpl.innerHTML = html;
  if (html.includes('<details')) {
    const open = new Set([...old.querySelectorAll('details[open]>summary')].map((x) => x.textContent));
    if (open.size) for (const x of tpl.content.querySelectorAll('details>summary')) if (open.has(x.textContent)) x.parentElement!.setAttribute('open', '');
  }
  return tpl.content;
}

/** Setzt den Inhalt eines Elements. false: Es stand schon genau so da. */
export function patch(el: Element, html: string): boolean {
  if (shown.get(el) === html) return false;
  const back = keepTyping(el);
  patchNodes(el, [...parse(html, el).childNodes]);
  back?.();
  shown.set(el, html);
  return true;
}

let parts = new Map<string, ChildNode[]>(); // HTML-Stück → seine Elemente
/** Setzt die Oberfläche aus Stücken zusammen; gleiche Stücke behalten ihre Elemente, ähnliche werden angepasst. */
export function mount(root: Element, list: readonly string[]): void {
  const back = keepTyping(root);
  const next = new Map<string, ChildNode[]>(), rest = new Set([...parts.values()].filter((n) => n.every((x) => x.parentNode === root))), all: ChildNode[] = [];
  const take = list.map((html) => { const old = parts.get(html); if (!old || !rest.has(old) || !clean.has(old)) return undefined; rest.delete(old); return old; });
  list.forEach((html, i) => {
    let nodes = take[i];
    if (!nodes) {
      nodes = [...parse(html, root).childNodes];
      const one = nodes.length === 1 && nodes[0] instanceof Element ? nodes[0] : null;
      if (one) for (const old of rest) {
        const a = old[0];
        if (old.length !== 1 || !(a instanceof Element) || !sameBox(a, one)) continue;
        rest.delete(old);
        shown.delete(a);
        patchNodes(a, [...one.childNodes]);
        nodes = [a];
        break;
      }
    }
    next.set(html, nodes);
    clean.add(nodes);
    all.push(...nodes);
  });
  parts = next;
  const keep = new Set<ChildNode>(all);
  for (const n of [...root.childNodes]) if (!keep.has(n)) n.remove();
  // Nur verschieben, was nicht schon an seinem Platz steht: Umhängen würde Animationen und Rollstand zurücksetzen
  let at = root.firstChild;
  for (const n of all) { if (n === at) at = at.nextSibling; else root.insertBefore(n, at); }
  back?.();
}
const clean = new WeakSet<ChildNode[]>();
/** Der Inhalt eines Stücks wurde zwischendurch geändert: beim nächsten Aufbau vergleichen statt übernehmen. */
export function touched(root: Element, el: Element): void {
  let top: Element = el;
  while (top.parentElement && top.parentElement !== root) top = top.parentElement;
  for (const n of parts.values()) if (n.includes(top)) clean.delete(n);
}
