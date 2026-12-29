# lens-cup

Four phone landing pages for a coffee cup shaped like a camera lens.

- `barrel.html`, `pour.html`, `film.html`, `gift.html`: the four designs
- `index.html`: all four with tabs, to compare them
- `shop.js`: prices, delivery and the order form, shared by all four. Edit the `SHOP` block at the top
- `sheet/orders-script.gs`: Google Apps Script that writes each order into a Google Sheet

To connect orders, deploy the script as a web app and put its `/exec` link in `endpoint` in `shop.js`.
Set `sample` to `true` to show a "sample price" note under the form.
