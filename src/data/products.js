// Product catalogue. Copy, prices, sizes and the Liquid Wand Blush shade name
// are sample content written for the build — confirm with the brand.

const img = (slug, n) => `products/${slug}-${n}.webp`;

export const FREE_DELIVERY_FROM = 1500;
export const INSTAGRAM = { url: 'https://www.instagram.com/gloryflory.in/', handle: '@gloryflory.in' };

export const CATEGORIES = [
  { id: 'lips', name: 'Lips' },
  { id: 'cheeks', name: 'Cheeks' },
  { id: 'face', name: 'Face' },
];

export const PRODUCTS = [
  {
    slug: 'liquid-wand-blush',
    name: 'Liquid Wand Blush',
    shade: 'Coral Bloom',
    category: 'cheeks',
    price: 849,
    size: '12 ml',
    colour: '#d77054',
    bestseller: true,
    short: 'A weightless liquid blush that melts into skin and builds from a soft flush to full colour.',
    description:
      'A silky, water-light formula in a squeezable tube with a cushioned tip. Dot it on, tap it in with your fingertips, and it settles into a fresh, skin-like flush that stays put through the day. One dot is a whisper; three is a bloom.',
    howTo:
      'Dot two or three points along the cheekbone. Blend upward with your fingertips or a damp sponge, and layer for more colour. Wear it over or under foundation.',
    finish: ['Dewy finish', 'Buildable', 'Blends with fingertips'],
    keyIngredients: ['squalane', 'hyaluronic-acid', 'rosehip-oil'],
    images: [
      { src: img('liquid-wand-blush', 1), alt: 'Liquid Wand Blush tube standing beside its rose-gold box' },
      { src: img('liquid-wand-blush', 2), alt: 'Liquid Wand Blush tube lying open with a dot of coral blush' },
      { src: img('liquid-wand-blush', 3), alt: 'Liquid Wand Blush resting on its box with a swatch of colour' },
      { src: img('liquid-wand-blush', 4), alt: 'Coral Bloom blush swatched as a creamy smear' },
      { src: img('liquid-wand-blush', 5), alt: 'Coral Bloom blush swatched and blended on an arm' },
    ],
  },
  {
    slug: 'lip-oil-balm',
    name: 'Lip Oil Balm',
    shade: 'Mulberry',
    category: 'lips',
    price: 899,
    size: '10 ml',
    colour: '#5f192f',
    short: 'A cushiony oil balm with a sheer wash of deep mulberry and a glassy shine.',
    description:
      'Part balm, part oil: a cushiony formula that glides on with a glass-like shine and a sheer veil of deep berry colour. It leaves lips feeling soft and comfortable, never sticky.',
    howTo:
      'Apply straight from the tube to bare lips, or over a matte lipstick for a glossy finish. Reapply whenever your lips ask for it.',
    finish: ['Glass shine', 'Sheer colour', 'Non-sticky'],
    keyIngredients: ['jojoba-oil', 'shea-butter', 'vitamin-e'],
    images: [
      { src: img('lip-oil-balm', 1), alt: 'Lip Oil Balm tube in deep mulberry, standing' },
      { src: img('lip-oil-balm', 2), alt: 'Lip Oil Balm tube lying beside its cap' },
      { src: img('lip-oil-balm', 3), alt: 'Lip Oil Balm tube with a glossy swatch' },
      { src: img('lip-oil-balm', 4), alt: 'Mulberry lip oil swatched as a glossy stroke' },
      { src: img('lip-oil-balm', 5), alt: 'Mulberry lip oil swatched on a fingertip' },
      { src: img('lip-oil-balm', 6), alt: 'Lips wearing Mulberry Lip Oil Balm' },
    ],
  },
  {
    slug: 'matte-liquid-lipstick-icon',
    name: 'Matte Liquid Lipstick',
    shade: 'Icon',
    category: 'lips',
    price: 749,
    size: '5 ml',
    colour: '#895261',
    short: 'A rosy mauve that sets to a soft velvet matte without drying lips out.',
    description:
      'A weightless liquid that glides on in one stroke and sets to a soft, velvet matte. Icon is a rosy mauve made for every day: comfortable enough to wear from morning to night, rich enough to need only one coat.',
    howTo:
      'Outline your lips with the tip of the applicator, then fill in. Give it a minute to set. For a softer, diffused look, blot the centre with a fingertip.',
    finish: ['Velvet matte', 'One-coat colour', 'Long-wearing'],
    keyIngredients: ['jojoba-oil', 'vitamin-e'],
    images: [
      { src: img('matte-liquid-lipstick-icon', 1), alt: 'Matte Liquid Lipstick in Icon, standing' },
      { src: img('matte-liquid-lipstick-icon', 2), alt: 'Icon lipstick open with its applicator beside it' },
      { src: img('matte-liquid-lipstick-icon', 3), alt: 'Icon lipstick lying at an angle' },
      { src: img('matte-liquid-lipstick-icon', 4), alt: 'Icon mauve lipstick swatched as a smear' },
      { src: img('matte-liquid-lipstick-icon', 5), alt: 'Icon mauve lipstick swatched on an arm' },
      { src: img('matte-liquid-lipstick-icon', 6), alt: 'Lips wearing Icon Matte Liquid Lipstick' },
    ],
  },
  {
    slug: 'matte-liquid-lipstick-bomb',
    name: 'Matte Liquid Lipstick',
    shade: 'Bomb',
    category: 'lips',
    price: 749,
    size: '5 ml',
    colour: '#951f29',
    short: 'A true, blue-based red in a velvet matte that stays exactly where you put it.',
    description:
      'The same weightless, velvet-matte formula as Icon, in a classic red with a cool undertone that brightens every skin tone. It sets in a minute and holds its edge without feeling tight.',
    howTo:
      'Outline your lips with the tip of the applicator, then fill in. Give it a minute to set before pressing your lips together.',
    finish: ['Velvet matte', 'One-coat colour', 'Long-wearing'],
    keyIngredients: ['jojoba-oil', 'vitamin-e'],
    images: [
      { src: img('matte-liquid-lipstick-bomb', 1), alt: 'Matte Liquid Lipstick in Bomb, standing' },
      { src: img('matte-liquid-lipstick-bomb', 2), alt: 'Bomb lipstick open with its applicator beside it' },
      { src: img('matte-liquid-lipstick-bomb', 3), alt: 'Bomb lipstick lying at an angle' },
      { src: img('matte-liquid-lipstick-bomb', 4), alt: 'Bomb red lipstick swatched as a stroke' },
      { src: img('matte-liquid-lipstick-bomb', 5), alt: 'Bomb red lipstick swatched on an arm' },
      { src: img('matte-liquid-lipstick-bomb', 6), alt: 'Lips wearing Bomb Matte Liquid Lipstick' },
    ],
  },
  {
    slug: 'blush-brush-stick-raspberry',
    name: 'Blush Brush Stick',
    shade: 'Raspberry',
    category: 'cheeks',
    price: 999,
    size: '7 g',
    colour: '#cd5569',
    short: 'A creamy blush stick with a brush built into the other end: colour and blend in one.',
    description:
      'A creamy, balmy blush that glides straight onto the cheek, with an angled brush at the other end to blend it out. Raspberry is a bright, cool pink that gives skin an instant lift.',
    howTo:
      'Swipe two short strokes onto the apple of your cheek. Turn the stick around and buff the colour in with the brush in small circles.',
    finish: ['Satin finish', 'Built-in brush', 'Travels well'],
    keyIngredients: ['shea-butter', 'squalane', 'vitamin-e'],
    images: [
      { src: img('blush-brush-stick-raspberry', 1), alt: 'Blush Brush Stick in Raspberry, standing' },
      { src: img('blush-brush-stick-raspberry', 2), alt: 'Raspberry Blush Brush Stick, back view' },
      { src: img('blush-brush-stick-raspberry', 3), alt: 'Raspberry Blush Brush Stick tilted to show the brush' },
      { src: img('blush-brush-stick-raspberry', 4), alt: 'Raspberry blush swatched as a creamy smear' },
      { src: img('blush-brush-stick-raspberry', 5), alt: 'Raspberry blush swatched and blended on an arm' },
    ],
  },
  {
    slug: 'blush-brush-stick-dusty-rose',
    name: 'Blush Brush Stick',
    shade: 'Dusty Rose',
    category: 'cheeks',
    price: 999,
    size: '7 g',
    colour: '#721f32',
    short: 'A deep, muted berry-rose that sheers out to a soft flush with the built-in brush.',
    description:
      'The same creamy stick and built-in brush as Raspberry, in a deeper berry-rose. Swiped on, it looks intense; buffed out, it melts into a natural, just-pinched flush on deeper and lighter skin alike.',
    howTo:
      'Start with one short stroke on each cheek. Buff it out with the brush in small circles and add more only where you want it.',
    finish: ['Satin finish', 'Built-in brush', 'Travels well'],
    keyIngredients: ['shea-butter', 'squalane', 'vitamin-e'],
    images: [
      { src: img('blush-brush-stick-dusty-rose', 1), alt: 'Blush Brush Stick in Dusty Rose, standing' },
      { src: img('blush-brush-stick-dusty-rose', 2), alt: 'Dusty Rose Blush Brush Stick, back view' },
      { src: img('blush-brush-stick-dusty-rose', 3), alt: 'Dusty Rose Blush Brush Stick tilted to show the brush' },
      { src: img('blush-brush-stick-dusty-rose', 4), alt: 'Dusty Rose blush swatched as a creamy smear' },
      { src: img('blush-brush-stick-dusty-rose', 5), alt: 'Dusty Rose blush swatched and blended on an arm' },
    ],
  },
  {
    slug: 'blurring-compact-sun-kissed',
    name: 'Blurring Compact',
    shade: 'Sun Kissed',
    category: 'face',
    price: 1199,
    size: '9 g',
    colour: '#d2a16d',
    short: 'A finely milled pressed powder that softens texture and sets makeup with a warm glow.',
    description:
      'A velvety pressed powder that blurs the look of pores and fine lines and sets makeup without flattening it. Sun Kissed is a warm golden beige that adds a little warmth wherever it lands.',
    howTo:
      'Press lightly over the T-zone with the puff to set, or sweep it all over with a large brush for a soft-focus finish.',
    finish: ['Soft-focus', 'Sets makeup', 'Mirrored compact'],
    keyIngredients: ['kaolin', 'vitamin-e'],
    images: [
      { src: img('blurring-compact-sun-kissed', 1), alt: 'Blurring Compact open, showing Sun Kissed powder' },
      { src: img('blurring-compact-sun-kissed', 2), alt: 'Two Blurring Compacts, one closed and one open' },
      { src: img('blurring-compact-sun-kissed', 3), alt: 'Closed black Blurring Compact with a gold logo' },
      { src: img('blurring-compact-sun-kissed', 4), alt: 'Sun Kissed powder swatched as a pressed sweep' },
      { src: img('blurring-compact-sun-kissed', 5), alt: 'Sun Kissed powder swatched on an arm' },
    ],
  },
];

export const INGREDIENTS = [
  {
    id: 'squalane',
    name: 'Squalane',
    from: 'From olives',
    what: 'A light, plant-derived oil that keeps our cheek formulas silky and leaves skin feeling soft rather than greasy.',
  },
  {
    id: 'jojoba-oil',
    name: 'Jojoba seed oil',
    from: 'From jojoba seeds',
    what: 'Close to the oils skin makes on its own. It gives our lip formulas their glide and keeps the mattes comfortable.',
  },
  {
    id: 'shea-butter',
    name: 'Shea butter',
    from: 'From shea nuts',
    what: 'Rich and cushioning. It is the reason the balm feels like a balm and the blush sticks melt on contact.',
  },
  {
    id: 'rosehip-oil',
    name: 'Rosehip oil',
    from: 'From rosehip seeds',
    what: 'A fine seed oil that keeps the liquid blush feeling fresh on the skin and helps it blend without dragging.',
  },
  {
    id: 'hyaluronic-acid',
    name: 'Hyaluronic acid',
    from: 'Made by fermentation',
    what: 'Holds on to water, so cheeks look fresh and the blush never settles into a dry patch.',
  },
  {
    id: 'kaolin',
    name: 'Kaolin clay',
    from: 'A soft white clay',
    what: 'Absorbs shine and scatters light, which is what gives the compact its soft-focus blur.',
  },
  {
    id: 'vitamin-e',
    name: 'Vitamin E',
    from: 'Tocopherol',
    what: 'An antioxidant that protects the oils in every formula, so each shade stays fresh to the last swipe.',
  },
];

export const bySlug = (slug) => PRODUCTS.find((p) => p.slug === slug);
export const ingredientById = (id) => INGREDIENTS.find((i) => i.id === id);
export const productsWithIngredient = (id) => PRODUCTS.filter((p) => p.keyIngredients.includes(id));
export const fullName = (p) => `${p.name} in ${p.shade}`;
export const formatPrice = (n) => '₹' + n.toLocaleString('en-IN');
