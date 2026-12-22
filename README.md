# Turkey Travel Planner

Allocate nights across stops in Türkiye and see which days you’ll spend moving between them.

[Open the interactive tool](https://muratbasar.github.io/turkey-travel-planner/) · [Download the project](https://github.com/muratbasar/turkey-travel-planner/archive/refs/heads/main.zip)

## How many days do you actually have?

Enter three nights in İstanbul, two in Göreme and two in Selçuk. The seven nights cover eight calendar days. After setting aside arrival, departure and the two moves, four full days remain in one place.

Enter the stops in travel order. Change a night count or add a base and the later check-ins move automatically. The calculation uses calendar dates, so a browser in another time zone gives the same dates. Travel on the first and final days is left to you.

## Run locally

Extract the archive and open `index.html` in a browser. The tool works from the local files without a build step or a network connection. It keeps inputs in the tab and uses no analytics or external scripts. Use **Print** to save a PDF.

The calculations and interface live in `app.js`. Run `node --test test.cjs` with Node.js 20 or newer to check the logic. No packages are required.

## Planning references

These related pages on **creaostravel.com** are part of the publisher’s travel portfolio.

- [Private Turkey Tours](https://creaostravel.com/) — Look for trips that match the cities on your calendar.
- [Luxury Turkey Tours](https://creaostravel.com/en/guide-tailor-made-tours/) — Explore tailor-made stays and discuss hotel preferences.
- [Turkey Travel Agency](https://creaostravel.com/en/guide-about-us/) — Check the operator’s background before sharing a plan.
