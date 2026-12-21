# Vedara Resort website

A static showcase site for the estate. The hero plays a live, real-time 3D film of the estate at dusk, set for a wedding, as soon as the page opens. **Welcome** runs the guided film:

1. The arrival
2. Through the gate
3. Reception and owner's suite
4. The grounds
5. Puja and havan hall
6. The residences
7. The ceremony
8. After dark

The **Architecture** button opens the full architectural model at `model.html`.

Nothing needs building. The site is plain HTML and JavaScript modules, with three.js 0.160 loaded from the jsDelivr CDN.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | The page: hero, film controls, sections, gallery, enquiry form |
| `site.js` | Renderer, golden-hour sky and light, colour grading, the tour's camera script and chapters, hero loop, gallery stills |
| `world.js` | The estate's architecture (the approved model) and the geometry merge that keeps phones fast |
| `decor.js` | Materials and textures, trees, wedding décor, lights, interiors and where every person stands |
| `people.js` | The animated people: walking, talking, dancing, cooking, taking the pheras |
| `model.html` | The architectural model with floor cutaways and services |
| `booking.js` | The Book section: availability calendar, request steps, estimate, WhatsApp/email hand-off, Razorpay checkout (off until configured) |
| `availability.json` | Booked and held dates the calendar reads |
| `BOOKING.md` | The booking and online-payment plan, phases 1 to 3 |
| `PLATFORM.md` | Backend, CDN and film-quality visuals plan |
| `render.yaml` | Render Blueprint for a static site |

## Deploy on Render

1. Push this folder to its own GitHub repository.
2. In Render, choose **New → Blueprint** and pick the repository. `render.yaml` creates a static site that publishes the folder as it is.
3. Or choose **New → Static Site** instead: leave the build command empty and set the publish directory to `.`.

## Replace the placeholders before sharing

- The venue name "Vedara Resort" appears in `index.html` (title, nav, hero, footer) and on the reception logo wall in `decor.js`.
- In `index.html`, under `#visit`, replace the phone number, email, visiting hours and address.
- Check the capacities in the `EVENTS` list in `index.html`. They are rough estimates worked out from floor area.
- Booking: rates, add-ons, contact numbers and the sample dates in `booking.js` and `availability.json` are placeholders. See `BOOKING.md`.
- The enquiry form doesn't send anything yet. Connect it to a form service, or to an endpoint of your own, in the `submit` handler in `index.html`.

## Adjusting the film

- **Camera path:** in `site.js`, each entry in `KEYS` is `[seconds, camera x,y,z, look-at x,y,z]`, in plan feet. `SP` scales the whole film's speed.
- **Chapters:** the titles and the times they start are in `CHAPTERS`.
- **Checking one moment:** open `/?t=60` to freeze the film at 60 seconds.

## Without 3D graphics

`fallback.js` plays the hero and the Welcome tour as a slideshow of `renders/` and `stills/` when WebGL is missing, is lost, or the film files fail to load. Open the page with `?no3d` to preview it. If a gallery camera changes in `site.js` (`SHOTS`), re-save the matching image in `stills/`.
