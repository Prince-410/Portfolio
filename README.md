# Prince Lakhani's portfolio

The source of [princelakhani.in](https://princelakhani.in). It is plain HTML, CSS and JavaScript, with no framework and no build step. The page loads nothing from other sites.

## Run it

```bash
git clone https://github.com/Prince-410/Portfolio.git
cd Portfolio
npx serve .
```

Open the address it prints.

## Update it

**Add a semester.** Open `script.js` and add one block to the end of `SEMESTERS`:

```js
[
  ["Course name", 4, "A+"],   // course, credits, grade
],
```

SGPA, CGPA, the chart and the tables are worked out from that list. Visitors without JavaScript see the CGPA written in `index.html`, so change it there too (search for `id="cgpa"`).

**Replace the résumé.** Save the new PDF over `Prince-Lakhani-Resume.pdf`. The menu links to that name.

**Change a colour.** Every colour is at the top of `style.css`, once for the light theme and once for the dark. The dark values are repeated just below for visitors without JavaScript, so change both copies.

## Projects on the page

| Project | What it shows | Links |
| :--- | :--- | :--- |
| Western India peak-demand forecast | Missed by 2.8% on average over 270 replayed evenings. Repeating the same day last week misses by 6.2%. | [Live page](https://prince-410.github.io/western-india-peak-forecast/), [code](https://github.com/Prince-410/western-india-peak-forecast) |
| Fair pronunciation scorer | 0.806 correlation with expert marks on 2,500 public test clips. GOPT, the published baseline, reports 0.742. | [Live preview](https://fair-pronunciation-scorer.vercel.app/), private code |
| livepipe | Live object detection in 88 ms at the 95th percentile, for one 30 fps stream on a laptop CPU. | [Code](https://github.com/Prince-410/live-ML-pipeline) |
| Collab | A shared Markdown editor that works offline, with a merge algorithm written from scratch. | [Code](https://github.com/Prince-410/collaborative-real-time-editor) |

The page also describes CampusOps, CodeGuardian, Relay CRM, Hisaab and TravelGo, whose code is private, and links to earlier work: [FoodieDash](https://github.com/Prince-410/FoodieDash), [FoodHub Ahmedabad](https://github.com/Prince-410/Restaurant), [ChatHub](https://github.com/Prince-410/Chat-Application) and [essay scoring](https://github.com/Prince-410/Automated-Essay-Scoring).

## Files

```
index.html         The page
style.css          Colours, type and layout, in light and dark
script.js          Theme switch, charts, results and the contact form
Prince-Lakhani-Resume.pdf
assets/fonts/      Anek Latin and its licence
assets/projects/   Project screenshots
assets/og.png      Preview image for shared links
assets/favicon.svg Browser tab icon
vercel.json        Font caching and security headers
```

## Publish it

Push to `main` and Vercel should publish it. If the site hasn’t changed after a minute, publish from this folder with `vercel deploy --prod`.

## Credits

The typeface is [Anek Latin](https://github.com/EkType/Anek) by Ek Type, under the SIL Open Font License. The GitHub and LinkedIn icons are from [Lucide](https://lucide.dev), under the ISC License.
