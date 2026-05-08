// ═══════════════════════════════════════════════════════
// SEED DATA — Used by the Admin panel to populate Firestore
// on first use. Contains the original hardcoded content.
// ═══════════════════════════════════════════════════════

export const SEED_EVENTS = [
  {
    title: 'Neon Nights: Synthwave Party',
    date: 'Fri, Oct 25 • 9:00 PM',
    price: 1500,
    status: 'Available',
    description: 'Immerse yourself in live jazz performances paired with our new autumn cocktail collection. A night of smooth rhythms and crafted flavors.',
    image: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=1000&auto=format&fit=crop',
  },
  {
    title: 'Sunday Sunset Acoustic',
    date: 'Sun, Oct 27 • 5:00 PM',
    price: 800,
    status: 'Available',
    description: 'An exclusive rooftop masquerade ball. Features a curated 5-course dark menu, themed cocktails, and live DJ sets until 1 AM.',
    image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?q=80&w=1000&auto=format&fit=crop',
  },
  {
    title: 'Mixology Masterclass',
    date: 'Wed, Oct 30 • 7:00 PM',
    price: 2500,
    status: 'Available',
    description: 'An intimate 7-course tasting journey guided by our executive chef, exploring the intersection of traditional spices and modern techniques.',
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=1000&auto=format&fit=crop',
  },
];

export const SEED_MENU = [
  { name: 'Truffle Mushroom Risotto', category: 'Starters', price: 750, description: 'Wild arborio rice, shaved black truffle, aged parmesan crisp' },
  { name: 'Charred Asparagus', category: 'Starters', price: 600, description: 'Lemon ricotta, toasted hazelnuts, smoked olive oil' },
  { name: 'Spicy Salmon Tartare', category: 'Starters', price: 850, description: 'Avocado puree, crispy wonton, yuzu ponzu' },
  { name: 'Midnight Tandoori Platter', category: 'Mains', price: 1200, description: 'Signature spiced lamb chops, malai broccoli, mint air', isSpecial: true },
  { name: 'Pan Seared Sea Bass', category: 'Mains', price: 1400, description: 'Saffron beurre blanc, crushed fingerling potatoes' },
  { name: 'Smoked Butter Chicken', category: 'Mains', price: 950, description: 'Charcoal smoked tomatoes, fenugreek, artisanal naan' },
  { name: 'Wild Mushroom Tagliatelle', category: 'Mains', price: 850, description: 'Hand-cut pasta, porcini dust, truffle oil' },
  { name: 'Dark Chocolate Delice', category: 'Desserts', price: 600, description: '70% Valrhona chocolate, raspberry gel, gold leaf', isSpecial: true },
  { name: 'Pistachio Tres Leches', category: 'Desserts', price: 550, description: 'Milk soaked sponge, roasted pistachio, saffron milk' },
  { name: 'Culture Signature', category: 'Cocktails', price: 650, description: 'Gin, elderflower, blue pea tea, edible gold leaf' },
  { name: 'Smoked Old Fashioned', category: 'Cocktails', price: 750, description: 'Bourbon, maple, angostura, applewood smoke' },
  { name: 'Spicy Mango Margarita', category: 'Cocktails', price: 600, description: 'Tequila, fresh mango, jalapeño, tajin rim' },
];

export const SEED_GALLERY = [
  { src: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?q=80&w=1974&auto=format&fit=crop', alt: 'Cocktail pouring', category: 'Drinks' },
  { src: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=2070&auto=format&fit=crop', alt: 'Dining area', category: 'Ambiance' },
  { src: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?q=80&w=1974&auto=format&fit=crop', alt: 'Chef plating', category: 'Food' },
  { src: 'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?q=80&w=2070&auto=format&fit=crop', alt: 'DJ event', category: 'Events' },
  { src: 'https://images.unsplash.com/photo-1544148103-0773bf10d330?q=80&w=2070&auto=format&fit=crop', alt: 'Tandoori platter', category: 'Food' },
  { src: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?q=80&w=2069&auto=format&fit=crop', alt: 'Jazz night', category: 'Events' },
  { src: 'https://images.unsplash.com/photo-1574966739987-65e38f657a8a?q=80&w=2069&auto=format&fit=crop', alt: 'Dessert', category: 'Food' },
  { src: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1974&auto=format&fit=crop', alt: 'Rooftop view', category: 'Ambiance' },
  { src: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?q=80&w=2069&auto=format&fit=crop', alt: 'Bar setup', category: 'Drinks' },
];
