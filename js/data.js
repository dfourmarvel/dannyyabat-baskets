// Dannyyabat Baskets is a fictional shop (portfolio demo by dfour).
// Everything here is SAMPLE data: names, prices, sizes, delivery areas and fees, hours.
window.DY = {
  name: "Dannyyabat Baskets",
  hire: "https://danieldeladzikunu.vercel.app/#contact",
  hours: [7, 17], // 7am to 5pm
  noticeDays: 1,
  baskets: [
    { id: "breakfast", name: "Breakfast basket", img: "img/breakfast.webp",
      alt: "Croissants, bread rolls, cereal and coffee laid out on a dark table",
      line: "Croissants, bread rolls, sliced loaf, cereal and coffee for the morning.",
      sizes: [{ id: "s", label: "For 1 to 2", price: 480 }, { id: "m", label: "For 4 to 6", price: 920 }] },
    { id: "lunch", name: "Lunch basket", img: "img/lunch.webp",
      alt: "Baguette sandwiches wrapped in paper and tied with string, salad behind",
      line: "Wrapped sandwiches, salad and fresh juice, packed that morning.",
      sizes: [{ id: "s", label: "For 1 to 2", price: 560 }, { id: "m", label: "For 4 to 6", price: 1050 }] },
    { id: "office", name: "Office basket", img: "img/office-basket.webp",
      alt: "A large wicker basket wrapped in clear cellophane with a gold bow",
      line: "One big wrapped basket of treats for a whole team to share.",
      sizes: [{ id: "s", label: "Up to 10 people", price: 1450 }, { id: "m", label: "Up to 20 people", price: 2700 }] },
  ],
  extras: [
    { id: "flowers", name: "Flower bouquet", icon: "flower-tulip", price: 320, img: "img/flowers.webp", note: "Roses and stock" },
    { id: "balloons", name: "Helium balloons", icon: "balloon", price: 190, img: "img/balloons.webp", note: "Set of five" },
    { id: "cake", name: "Celebration cake", icon: "cake", price: 300, note: "Serves 8" },
    { id: "tags", name: "Company name tags", icon: "tag", price: 120, note: "Printed for each item" },
  ],
  occasions: ["Birthday", "Work anniversary", "Thank you", "Welcome to the team", "New baby", "Get well soon", "Just because"],
  zones: [
    { id: "osu", label: "Osu, Ridge, Cantonments", fee: 50 },
    { id: "airport", label: "Airport Residential, Dzorwulu, Roman Ridge", fee: 50 },
    { id: "spintex", label: "Spintex, Baatsona, Teshie", fee: 70 },
    { id: "madina", label: "Madina, Adenta, Legon", fee: 70 },
    { id: "achimota", label: "Achimota, Dome, Kwabenya", fee: 80 },
    { id: "tema", label: "Tema, Community 25", fee: 100 },
    { id: "weija", label: "Weija, Kasoa", fee: 110 },
  ],
  money: (n) => "GH₵ " + n.toLocaleString("en-GB"),
};
DY.basket = (id) => DY.baskets.find((b) => b.id === id);
DY.extra = (id) => DY.extras.find((x) => x.id === id);
DY.zone = (id) => DY.zones.find((z) => z.id === id);
// A basket order = one basket in one size + any extras. Returns null if saved data no longer matches.
DY.price = (s) => {
  const b = s && DY.basket(s.basket), size = b && b.sizes.find((z) => z.id === s.size);
  if (!size) return null;
  const extras = (s.extras || []).map(DY.extra).filter(Boolean);
  return { basket: b, size, extras, total: size.price + extras.reduce((a, x) => a + x.price, 0) };
};
