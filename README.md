# DOOMSDAY / Intelligence Archive

An independent, evidence-led research archive for **Avengers: Doomsday**.

The project is deliberately an investigative publication rather than a fan wiki or general Marvel news site. It prioritises high-value material, source traceability, clear uncertainty labels and analysis that tests competing explanations.

## Current state

The first implementation is a lightweight static site:
- Responsive editorial homepage and visual identity.
- Searchable signal board.
- Filters for official, reported and unverified material.
- Source links and editorial notes on every seeded record.
- Three initial investigation dossiers.
- No build system, framework runtime or backend required.

## Run locally

Open `index.html` in a browser, or serve the repository root with any static HTTP server.

## Content rules

- **Official** means the source is Marvel, Disney or another primary source.
- **Reported** means a publication attributes the information to reporting or a named source.
- **Unverified** means the claim has not been confirmed by a primary source or sufficiently corroborated reporting.
- A report about a rumour is not confirmation of the rumour.
- Repeated copies of one original claim do not count as independent corroboration.
- Preserve contradictions and update status transparently.
- Keep theories separate from factual claims.

## Project structure

```
index.html
styles.css
data.js
app.js
README.md
```

The signal records currently live in `data.js`. Each record includes an identifier, date, classification, summary, source URL and editorial note.

## Disclaimer

Independent fan research. Not affiliated with Marvel Studios, Disney or any rights holder. All trademarks and copyrighted material belong to their respective owners.
