# HARLY Café

A responsive café website concept for **HARLY Café**, built with vanilla HTML, CSS, and JavaScript. Visitors can explore the menu, search and filter products, add items to a shopping cart, and send an order through WhatsApp.

## Live Demo

[View HARLY Café](https://mohanad-ali-dev.github.io/Coffee/)

## Features

- Responsive layout for desktop, tablet, and mobile screens
- English interface and product catalog
- Product search and category filters
- Shopping cart with quantity controls and item removal
- Cart drawer and mobile cart bar
- Cart persistence with browser LocalStorage
- Delivery and café pickup options
- WhatsApp order message generation
- Accessible labels and keyboard-friendly cart controls

## Built With

- HTML5
- CSS3
- Vanilla JavaScript
- Font Awesome
- Google Fonts (DM Sans and Playfair Display)

## Project Structure

```text
Coffee/
├── css/
│   ├── responsive.css
│   └── style.css
├── icon/
│   ├── css/
│   └── webfonts/
├── images/
│   ├── hero/
│   └── products/
├── js/
│   ├── cart.js
│   ├── config.js
│   ├── main.js
│   └── products.js
├── index.html
└── README.md
```

## Run Locally

No build tools or package installation are required.

1. Clone the repository:
   ```bash
   git clone https://github.com/mohanad-ali-dev/Coffee.git
   ```
2. Open the project folder:
   ```bash
   cd Coffee
   ```
3. Start a local static server (optional), for example:
   ```bash
   python -m http.server 8000
   ```
4. Visit [http://localhost:8000](http://localhost:8000).

You can also open `index.html` directly in a browser.

## Configuration

Update `js/config.js` to change the WhatsApp business number, currency (currently USD), delivery fee, or opening hours. Prices are formatted as US dollars throughout the menu, cart, and WhatsApp order summary.

Product names, categories, prices, and descriptions are maintained in `js/products.js`.

## Ordering

The checkout flow prepares the order details and opens WhatsApp with a pre-filled message. Orders are confirmed directly with the café; this project does not process online payments.

## License

This project is a portfolio/demo website. Contact the repository owner for permission before reusing its branding or assets.
