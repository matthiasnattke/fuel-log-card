<p align="center">
  <img src="https://raw.githubusercontent.com/matthiasnattke/fuel-log-card/main/images/icon.png" alt="" width="96" height="96">
</p>

# Fuel Log Card

<p align="center">
  <a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=matthiasnattke&repository=fuel-log-card&category=plugin"><img src="https://img.shields.io/badge/Home%20Assistant-Marketplace-41BDF5?style=for-the-badge&logo=homeassistant&logoColor=white" alt="Home Assistant Marketplace"></a>
  <a href="https://github.com/matthiasnattke/fuel-log-card/releases/latest"><img src="https://img.shields.io/github/v/release/matthiasnattke/fuel-log-card?style=for-the-badge&label=Release" alt="Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/matthiasnattke/fuel-log-card?style=for-the-badge" alt="License"></a>
  <a href="https://buymeacoffee.com/couch"><img src="https://img.shields.io/badge/Buy%20me%20a-coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>
</p>

A **fuel log for one or more cars**, right on your dashboard: enter a fill-up in a few seconds and see consumption, cost and distance. Everything stays in Home Assistant, in a local calendar.

![Preview](images/preview.png)

- **Quick entry:** amount, price per litre or total price (the other one is calculated), odometer and whether the tank is full.
- **Consumption** from one full tank to the next, partial fill-ups are counted in. As a chart with the average.
- **Last 12 months:** consumption, cost per distance, distance driven and money spent.
- **Several cars** in one card, each with its own log.
- **Your units:** litres or gallons, kilometres or miles, taken from Home Assistant. With gallons and miles the card shows mpg.
- **No extra integration, no cloud:** every entry is a readable event in a local calendar, so it is part of your backups.
- Texts in **all languages of Home Assistant**, following the user's language.

## Installation

### 1. Home Assistant Marketplace (recommended)

1. Click the button below, or open **Settings > Marketplace** and search for **Fuel Log Card**.
2. Click **Download** and confirm.
3. Reload the browser (in the app: pull down to refresh).
4. Edit a dashboard → **Add card** → search for **Fuel Log Card**. It starts with an example config.

<a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=matthiasnattke&repository=fuel-log-card&category=plugin"><img src="https://my.home-assistant.io/badges/marketplace_repository.svg" alt="Open your Home Assistant instance and open this repository in the Marketplace."></a>

> [!TIP]
> Updates then appear under **Settings > Updates**, next to the Home Assistant updates.

If the search does not find the card yet, add it once as a custom repository: ⋮ → *Custom repositories* → `https://github.com/matthiasnattke/fuel-log-card`, type *Dashboard*.

### 2. Manual installation

1. Download [`fuel-log-card.js`](https://github.com/matthiasnattke/fuel-log-card/raw/main/fuel-log-card.js) and, for languages other than English and German, [`fuel-log-card-lang.js`](https://github.com/matthiasnattke/fuel-log-card/raw/main/fuel-log-card-lang.js).
2. Copy both to the same folder, `<config>/www/`. Only the first one is added as a resource.
3. **Settings > Dashboards** → ⋮ → **Resources** → add `/local/fuel-log-card.js` as *JavaScript module*.
4. Reload the browser.

## Set up the calendar

1. **Settings > Devices & services > Add integration** and choose [Local calendar](https://www.home-assistant.io/integrations/local_calendar/).
2. Name it, for example, *Fuel log*.
3. Add the card and pick this calendar.

## Options

All options can be set in the **visual editor**. From Home Assistant 2026.6 on, the card is also **suggested** when you add a card *by entity* and pick a local calendar with “fuel” or “tank” in its name.

| Option | Description |
|---|---|
| `calendar` | Local calendar for the entries (required) |
| `cars` | Names of the cars, separated by commas or as a list |
| `title` | Card title (`''` hides it) |
| `currency` | Currency code such as `EUR`, `USD` or `PLN`. Without it, the currency set in Home Assistant |
| `compact` | `true` hides the chart and shows fewer entries |

```yaml
type: custom:fuel-log-card
calendar: calendar.fuel_log
cars: Golf, Fabia
```

If you rename a car in the card, its earlier entries stay under the old name.

## How entries are saved

Each fill-up is an all-day event. The title is for people, the last line of the description holds the values:

```
fuel-log: {"car":"Golf","fuel":41.2,"unit":"L","odo":156913,"dist":"km","total":64.27,"full":true}
```

You can create such events yourself, for example with an automation that uses `calendar.create_event`.

## Deutsch

Ein Tankbuch für ein oder mehrere Autos: Menge, Preis und Kilometerstand eintragen, die Karte zeigt Verbrauch, Kosten und Strecke der letzten zwölf Monate. Gespeichert wird in einem lokalen Kalender in Home Assistant, ohne Cloud. Zuerst unter *Einstellungen > Geräte & Dienste* einen „Lokalen Kalender“ anlegen, dann die Karte hinzufügen und den Kalender auswählen.

## Accessibility and languages

- Everything that can be tapped also works with the keyboard (Tab, Enter, Space) and shows a visible focus.
- Drawings and fields have names for screen readers.
- Animations stop when the system asks for reduced motion.
- Text contrast is checked in the light and dark default theme (WCAG AA).
- The chart has a text for screen readers with all values.
- Texts are available in all 65 languages and variants Home Assistant offers. English and German are maintained by the author; the others were translated by an AI (Claude) and still need a native speaker's eye. **Something sounds odd? [Improving a translation](TRANSLATING.md) takes two minutes and no programming.**

![The card in Polish, Japanese, Hebrew and Greek](images/languages.png)

## ☕ Support this project

I build these cards in my free time. If one of them makes your dashboard nicer, you are welcome to buy me a coffee – completely voluntary, and thank you!

<a href="https://buymeacoffee.com/couch"><img src="https://img.shields.io/badge/Buy%20me%20a%20coffee-FFDD00?style=for-the-badge&logo=buymeacoffee&logoColor=black" alt="Buy me a coffee"></a>

## License

MIT – see [LICENSE](LICENSE).
