"""Editable article content ↔ the website's content nodes.

The website renders articles from a list of nodes ({"type": "h2", "text": …}, {"type": "p", …}, tables, checklists …).
Editors should never type JSON, so Frappe stores:
  - News:     one rich-text field (Text Editor HTML)            → html_to_nodes / nodes_to_html
  - Ratgeber: a table of sections (Text, Überschrift, Tabelle …) → sections_to_nodes / nodes_to_sections
Inline markup inside node texts (rendered by the website's <RichText>): [Linktext](/pfad), **fett**, {{f:fact-id}}.
In the editor these are real links and bold text; fact tokens and [PRÜFEN: …] markers stay as typed.

Pure Python (no frappe import), so the conversion can be tested on its own.
"""

import html
import re
from html.parser import HTMLParser

_UMLAUT = str.maketrans({"ä": "ae", "ö": "oe", "ü": "ue", "ß": "ss", "Ä": "ae", "Ö": "oe", "Ü": "ue"})
_LINK = re.compile(r"\[([^\]\n]+)\]\(([^)\s]+)\)")
_BOLD = re.compile(r"\*\*(.+?)\*\*")


def slugify(text: str, max_len: int = 80) -> str:
	"""German-friendly URL part: "Wärmepumpe im Altbau" → "waermepumpe-im-altbau"."""
	s = re.sub(r"[^a-z0-9]+", "-", (text or "").translate(_UMLAUT).lower()).strip("-")
	return s[:max_len].strip("-")


# ───────── inline: markdown-ish text ↔ HTML ─────────
def inline_to_html(text: str) -> str:
	out = html.escape(text or "", quote=False)
	out = _LINK.sub(lambda m: f'<a href="{html.escape(html.unescape(m.group(2)))}">{m.group(1)}</a>', out)
	return _BOLD.sub(r"<strong>\1</strong>", out)


def _tidy(text: str) -> str:
	text = re.sub(r"\s+", " ", text).strip()
	text = re.sub(r"\*\*(\s*)\*\*", r"\1", text)  # empty bold
	text = re.sub(r"\[\s*\]\([^)]*\)", "", text)  # empty link
	return re.sub(r"\s+", " ", text).strip()


class _Parser(HTMLParser):
	"""Collects paragraphs, headings and lists from editor HTML (Quill 1 and 2)."""

	BLOCKS = {"p", "h1", "h2", "h3", "h4", "h5", "h6", "div", "blockquote", "pre"}

	def __init__(self):
		super().__init__(convert_charrefs=True)
		self.nodes: list[dict] = []
		self.buf: list[str] = []
		self.block = "p"
		self.list: dict | None = None
		self.li_kind: str | None = None
		self.hrefs: list[str | None] = []

	def _flush(self):
		text = _tidy("".join(self.buf))
		self.buf = []
		if not text:
			return
		if self.list is not None and self.li_kind is not None:
			self.list["items"].append(text)
			if self.li_kind in ("ordered", "bullet"):
				self.list["type"] = "ol" if self.li_kind == "ordered" else "ul"
			return
		if self.block in ("h1", "h2"):
			self.nodes.append({"type": "h2", "text": text})
		elif self.block in ("h3", "h4", "h5", "h6"):
			self.nodes.append({"type": "h3", "text": text})
		else:
			self.nodes.append({"type": "p", "text": text})

	def handle_starttag(self, tag, attrs):
		a = dict(attrs)
		if tag in ("ul", "ol"):
			self._flush()
			self.list = {"type": tag, "items": []}
		elif tag == "li":
			self._flush()
			self.li_kind = a.get("data-list") or "li"
		elif tag in self.BLOCKS:
			self._flush()
			self.block = tag
		elif tag == "br":
			self.buf.append(" ")
		elif tag in ("strong", "b"):
			self.buf.append("**")
		elif tag == "a":
			href = (a.get("href") or "").strip()
			self.hrefs.append(href or None)
			if href:
				self.buf.append("[")

	def handle_endtag(self, tag):
		if tag == "li":
			self._flush()
			self.li_kind = "li" if self.list is not None else None
		elif tag in ("ul", "ol"):
			self._flush()
			if self.list and self.list["items"]:
				self.nodes.append(self.list)
			self.list, self.li_kind = None, None
		elif tag in self.BLOCKS:
			self._flush()
			self.block = "p"
		elif tag in ("strong", "b"):
			self.buf.append("**")
		elif tag == "a":
			href = self.hrefs.pop() if self.hrefs else None
			if href:
				self.buf.append(f"]({href})")

	def handle_data(self, data):
		self.buf.append(data)

	def close(self):
		super().close()
		self._flush()
		if self.list and self.list["items"]:
			self.nodes.append(self.list)
			self.list = None


def html_to_nodes(value: str | None) -> list[dict]:
	"""Editor HTML → nodes of type h2 (without id), h3, p, ul, ol."""
	if not value or not value.strip():
		return []
	p = _Parser()
	p.feed(value)
	p.close()
	return p.nodes


def html_to_text(value: str | None) -> str:
	"""Editor HTML → one line of inline text (for short boxes)."""
	parts = []
	for n in html_to_nodes(value):
		parts.extend(n["items"] if "items" in n else [n["text"]])
	return " ".join(parts)


def nodes_to_html(nodes: list[dict]) -> str:
	out = []
	for n in nodes:
		t = n.get("type")
		if t in ("h2", "h3", "p"):
			out.append(f"<{t}>{inline_to_html(n.get('text', ''))}</{t}>")
		elif t in ("ul", "ol"):
			out.append(f"<{t}>" + "".join(f"<li>{inline_to_html(i)}</li>" for i in n.get("items", [])) + f"</{t}>")
	return "".join(out)


# ───────── News: one rich-text field ─────────
def news_nodes(value: str | None) -> list[dict]:
	"""News articles know h2, h3, p and ul only."""
	out = []
	for n in html_to_nodes(value):
		if n["type"] == "ol":
			n = {"type": "ul", "items": n["items"]}
		out.append(n)
	return out


# ───────── Ratgeber: table of sections ─────────
CALLOUTS = {"Hinweis": "info", "Tipp": "tip", "Achtung": "warn"}
SECTION_TYPES = ["Text", "Überschrift", "Checkliste", "Schritte", "Tabelle", "Hinweis", "Tipp", "Achtung", "Aus der Praxis", "Förderprogramme", "Links", "Grafik"]


def _lines(value: str | None) -> list[str]:
	return [x.strip() for x in (value or "").splitlines() if x.strip()]


def _cells(line: str) -> list[str]:
	return [c.strip() for c in line.split("|")]


def _get(row, key):
	return (row.get(key) if isinstance(row, dict) else getattr(row, key, None)) or ""


def sections_to_nodes(rows) -> list[dict]:
	"""Rows of "Axtner Article Section" → website nodes. Unknown or empty rows are skipped."""
	nodes: list[dict] = []
	for r in rows or []:
		kind, heading = _get(r, "section_type"), _get(r, "heading").strip()
		items, text = _lines(_get(r, "items")), _get(r, "text")
		if kind == "Text":
			for n in html_to_nodes(text):
				if n["type"] == "h2":
					n["id"] = slugify(n["text"]) or "abschnitt"
				nodes.append(n)
		elif kind == "Überschrift" and heading:
			nodes.append({"type": "h2", "text": heading, "id": slugify(_get(r, "anchor")) or slugify(heading) or "abschnitt"})
		elif kind == "Checkliste" and items:
			nodes.append({"type": "checklist", **({"title": heading} if heading else {}), "items": items})
		elif kind == "Schritte" and items:
			steps = []
			for line in items:
				c = _cells(line) + ["", ""]
				steps.append({"title": c[0], "text": c[1], **({"duration": c[2]} if c[2] else {})})
			nodes.append({"type": "steps", "items": steps})
		elif kind == "Tabelle":
			table = [_cells(x) for x in _lines(_get(r, "table_data"))]
			if len(table) >= 2:
				node = {"type": "table", "caption": heading, "head": table[0], "rows": table[1:]}
				if _get(r, "note").strip():
					node["note"] = _get(r, "note").strip()
				nodes.append(node)
		elif kind in CALLOUTS:
			body = html_to_text(text)
			if body:
				nodes.append({"type": "callout", "variant": CALLOUTS[kind], "title": heading, "text": body})
		elif kind == "Aus der Praxis":
			nodes.append({"type": "praxis", **({"title": heading} if heading else {}), "text": html_to_text(text) or None})
		elif kind == "Förderprogramme" and items:
			nodes.append({"type": "programs", "ids": items})
		elif kind == "Links" and items:
			links = []
			for line in items:
				c = _cells(line) + ["", ""]
				if c[0] and c[1]:
					links.append({"label": c[0], "href": c[1], **({"text": c[2]} if c[2] else {})})
			if links:
				nodes.append({"type": "links", **({"title": heading} if heading else {}), "items": links})
		elif kind == "Grafik" and items:
			nodes.append({"type": "diagram", "name": items[0], "caption": heading})

	seen: dict[str, int] = {}
	for n in nodes:  # chapter anchors must be unique
		if n["type"] == "h2":
			base = n["id"]
			seen[base] = seen.get(base, 0) + 1
			if seen[base] > 1:
				n["id"] = f"{base}-{seen[base]}"
	return nodes


def nodes_to_sections(nodes: list[dict]) -> list[dict]:
	"""Website nodes (from the import) → editable sections. Paragraphs, lists and h3 are grouped into one Text section."""
	rows: list[dict] = []
	text: list[dict] = []

	def flush():
		if text:
			rows.append({"section_type": "Text", "text": nodes_to_html(text)})
			text.clear()

	variant_label = {v: k for k, v in CALLOUTS.items()}
	for n in nodes or []:
		t = n.get("type")
		if t in ("p", "ul", "ol", "h3"):
			text.append(n)
			continue
		flush()
		if t == "h2":
			anchor = n.get("id") or ""
			rows.append({"section_type": "Überschrift", "heading": n["text"], "anchor": "" if anchor == slugify(n["text"]) else anchor})
		elif t == "checklist":
			rows.append({"section_type": "Checkliste", "heading": n.get("title") or "", "items": "\n".join(n["items"])})
		elif t == "steps":
			rows.append({"section_type": "Schritte", "items": "\n".join(" | ".join([s["title"], s["text"]] + ([s["duration"]] if s.get("duration") else [])) for s in n["items"])})
		elif t == "table":
			rows.append({"section_type": "Tabelle", "heading": n.get("caption") or "", "table_data": "\n".join(" | ".join(r) for r in [n["head"], *n["rows"]]), "note": n.get("note") or ""})
		elif t == "callout":
			rows.append({"section_type": variant_label.get(n.get("variant"), "Hinweis"), "heading": n.get("title") or "", "text": f"<p>{inline_to_html(n['text'])}</p>"})
		elif t == "praxis":
			rows.append({"section_type": "Aus der Praxis", "heading": n.get("title") or "", "text": f"<p>{inline_to_html(n['text'])}</p>" if n.get("text") else ""})
		elif t == "programs":
			rows.append({"section_type": "Förderprogramme", "items": "\n".join(n["ids"])})
		elif t == "links":
			rows.append({"section_type": "Links", "heading": n.get("title") or "", "items": "\n".join(" | ".join([i["label"], i["href"]] + ([i["text"]] if i.get("text") else [])) for i in n["items"])})
		elif t == "diagram":
			rows.append({"section_type": "Grafik", "heading": n.get("caption") or "", "items": n["name"]})
	flush()
	return rows
