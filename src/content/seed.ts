import type { Category, Recipe } from "@/lib/types";

/**
 * Starter content. The site renders from this while Firestore is empty or
 * refuses reads, and `npm run seed` uploads exactly this to Firestore.
 * Every photo was checked by eye against what the text says it shows.
 */

const photo = (id: string) => `https://images.unsplash.com/photo-${id}`;

export const categories: Category[] = [
  {
    slug: "breakfast",
    name: "Breakfast",
    titleLines: ["Slow", "Mornings"],
    blurb:
      "French toast, crisp-edged eggs and other reasons to take your time. Weekend cooking that still works on a Tuesday.",
    image: photo("1506084868230-bb9d95c24759"),
    imageAlt: "A stack of pancakes topped with blueberries",
    accentImage: photo("1533089860892-a7c6f0a88666"),
    accentAlt: "A breakfast plate with a fried egg on toast",
    plates: [{ src: "/plates/eggs.webp", alt: "A fried egg on a white plate, seen from above" }],
    order: 1,
  },
  {
    slug: "mains",
    name: "Mains",
    titleLines: ["Dinner", "Tonight"],
    blurb:
      "One-pan roasts and fast pastas for the nights you want something proper on the table without a sink full of dishes.",
    image: photo("1467003909585-2f8a72700288"),
    imageAlt: "A plated fillet of salmon with vegetables",
    accentImage: photo("1529692236671-f1f6cf9683ba"),
    accentAlt: "Sliced steak on a board with a fork",
    plates: [{ src: "/plates/pasta.webp", alt: "Pasta with roasted vegetables on a yellow plate" }],
    order: 2,
  },
  {
    slug: "noodles-rice",
    name: "Noodles & Rice",
    titleLines: ["Noodles", "& Rice"],
    blurb:
      "Brothy bowls and hot-wok rice. Mostly pantry staples, ready in the time it takes to set the table.",
    image: photo("1552611052-33e04de081de"),
    imageAlt: "A black bowl of ramen with a halved egg",
    accentImage: photo("1585032226651-759b368d7246"),
    accentAlt: "Stir-fried noodles on a wooden plate with chopsticks",
    plates: [
      { src: "/plates/noodle-soup.webp", alt: "A bowl of noodle soup with beef and greens" },
      { src: "/plates/fried-rice.webp", alt: "A bowl of glazed chicken over fried rice" },
    ],
    order: 3,
  },
  {
    slug: "bakes",
    name: "Bakes & Sweets",
    titleLines: ["Bakes &", "Sweets"],
    blurb:
      "Cookies with crisp edges and cakes that keep for days. Clear weights and timings, so they come out right the first time.",
    image: photo("1565958011703-44f9829ba187"),
    imageAlt: "A slice of layered berry cake topped with raspberries",
    accentImage: photo("1551024601-bec78aea704b"),
    accentAlt: "Doughnuts covered in sprinkles",
    plates: [{ src: "/plates/blueberry-pie.webp", alt: "A cream pie ringed with blueberries" }],
    order: 4,
  },
  {
    slug: "drinks",
    name: "Drinks",
    titleLines: ["Cold", "Sips"],
    blurb:
      "Fruit coolers and iced coffee to make by the jug. Simple to mix and easy to scale up for a crowd.",
    image: photo("1544145945-f90425340c7e"),
    imageAlt: "Three colourful drinks in stemmed glasses",
    accentImage: photo("1556679343-c7306c1976bc"),
    accentAlt: "A glass of iced tea with slices of lime",
    plates: [
      { src: "/plates/iced-tea.webp", alt: "A glass of iced tea, seen from above" },
      { src: "/plates/mint-cooler.webp", alt: "A mint cooler with crushed ice, seen from above" },
    ],
    order: 5,
  },
];

export const recipes: Recipe[] = [
  {
    slug: "garlic-shrimp-spaghetti",
    title: "Garlic Shrimp Spaghetti",
    category: "mains",
    intro:
      "Garlic, chilli, lemon and a pan of sweet shrimp, loosened with pasta water into a glossy sauce. Dinner in the time it takes to boil the spaghetti.",
    image: photo("1563379926898-05f4575a45d8"),
    imageAlt: "Spaghetti with shrimp in a dark pan",
    prepMinutes: 10,
    cookMinutes: 15,
    serves: "2",
    ingredients: [
      "200 g spaghetti",
      "250 g raw shrimp, peeled",
      "3 tbsp olive oil",
      "4 cloves garlic, thinly sliced",
      "½ tsp chilli flakes",
      "150 g cherry tomatoes, halved",
      "1 lemon, zest and juice",
      "A small handful of parsley, chopped",
      "Salt and black pepper",
    ],
    steps: [
      {
        text: "Cook the spaghetti in well-salted boiling water until just short of done. Save a mug of the cooking water before you drain.",
      },
      {
        text: "Meanwhile, warm the oil in a large pan over medium heat. Add the garlic and chilli and cook for 1 minute, until fragrant but not brown.",
        note: "Browned garlic turns bitter. Pull the pan off the heat if it colours too quickly.",
      },
      {
        text: "Add the tomatoes and cook for 3 minutes until they slump. Add the shrimp and cook for 2 minutes a side, until pink.",
      },
      {
        text: "Tip in the spaghetti with a splash of the cooking water. Toss over the heat for 1 minute until the sauce clings.",
        note: "Add more water a spoonful at a time. The sauce should coat the pasta, not pool under it.",
      },
      {
        text: "Off the heat, add the lemon zest, juice and parsley. Season and serve straight from the pan.",
      },
    ],
    publishedAt: "2026-11-10",
  },
  {
    slug: "berry-french-toast",
    title: "Berry French Toast",
    category: "breakfast",
    intro:
      "Thick slices soaked just long enough to turn custardy in the middle, then fried in butter until the edges crisp. The berries do the rest.",
    image: photo("1484723091739-30a097e8f929"),
    imageAlt: "French toast stacked with blueberries and sliced banana",
    prepMinutes: 10,
    cookMinutes: 12,
    serves: "2",
    ingredients: [
      "4 thick slices day-old brioche or white bread",
      "2 large eggs",
      "150 ml whole milk",
      "1 tbsp sugar",
      "1 tsp vanilla extract",
      "½ tsp ground cinnamon",
      "A pinch of salt",
      "2 tbsp butter, for frying",
      "150 g mixed berries",
      "1 banana, sliced",
      "Maple syrup, to serve",
    ],
    steps: [
      {
        text: "Whisk the eggs, milk, sugar, vanilla, cinnamon and salt in a wide, shallow dish.",
        note: "A dish wide enough to lay two slices flat makes the soaking even.",
      },
      {
        text: "Lay the bread in the custard and soak for 30 seconds a side, until heavy but not falling apart.",
        note: "Day-old bread soaks up more without tearing. Fresh bread needs only 15 seconds a side.",
      },
      {
        text: "Melt half the butter in a large pan over medium heat. Fry two slices for 2 to 3 minutes a side until deep golden, then repeat with the rest.",
        note: "If the butter browns too fast, lower the heat. The middle needs time to set.",
      },
      {
        text: "Pile on the berries and banana, pour over maple syrup and eat while hot.",
        image: photo("1502741338009-cac2772e18bc"),
        imageAlt: "Fresh blueberries piled close together",
      },
    ],
    publishedAt: "2026-11-03",
  },
  {
    slug: "soy-egg-ramen",
    title: "Soy Egg Ramen",
    category: "noodles-rice",
    intro:
      "A quick weeknight bowl: store-bought noodles in a ginger and garlic broth, topped with jammy eggs soaked in soy.",
    image: photo("1569718212165-3a8278d5f624"),
    imageAlt: "A bowl of ramen with halved soft-boiled eggs and chopsticks",
    prepMinutes: 15,
    cookMinutes: 20,
    serves: "2",
    ingredients: [
      "2 large eggs",
      "3 tbsp soy sauce",
      "1 tbsp mirin",
      "1 tbsp neutral oil",
      "2 cloves garlic, grated",
      "1 thumb of ginger, grated",
      "800 ml chicken or vegetable stock",
      "1 tbsp white miso",
      "2 portions ramen noodles",
      "2 spring onions, sliced",
      "1 small carrot, shredded",
      "Chilli oil, to serve",
    ],
    steps: [
      {
        text: "Boil the eggs for 6½ minutes, then cool in iced water and peel. Roll them in 2 tablespoons of the soy sauce and the mirin while you make the broth.",
        note: "Six and a half minutes gives a set white and a jammy yolk for large eggs straight from the fridge.",
      },
      {
        text: "Heat the oil in a pot over medium heat. Cook the garlic and ginger for 1 minute, then pour in the stock and simmer for 10 minutes.",
      },
      {
        text: "Take the pot off the heat and whisk in the miso and the remaining soy sauce.",
        note: "Miso loses its flavour if it boils, so it goes in at the end.",
      },
      {
        text: "Cook the noodles in a separate pot according to the packet, then drain and divide between two bowls.",
      },
      {
        text: "Ladle over the hot broth. Halve the eggs and add them with the spring onion, carrot and a little chilli oil.",
        image: photo("1617093727343-374698b1b08d"),
        imageAlt: "A bowl of noodle soup with toppings arranged on the surface",
      },
    ],
    publishedAt: "2026-10-27",
  },
  {
    slug: "brown-butter-cookies",
    title: "Brown Butter Cookies",
    category: "bakes",
    intro:
      "Chocolate chip cookies with crisp edges and soft middles. Browning the butter first adds a toasted, nutty depth. Allow 30 minutes for the dough to chill.",
    image: photo("1558961363-fa8fdf82db35"),
    imageAlt: "Chocolate chip cookies in a paper-lined basket",
    prepMinutes: 20,
    cookMinutes: 12,
    serves: "18 cookies",
    ingredients: [
      "170 g unsalted butter",
      "150 g light brown sugar",
      "80 g white sugar",
      "1 large egg plus 1 yolk",
      "2 tsp vanilla extract",
      "240 g plain flour",
      "½ tsp baking soda",
      "¾ tsp fine salt",
      "200 g dark chocolate, chopped",
      "Flaky salt, to finish",
    ],
    steps: [
      {
        text: "Melt the butter in a pan over medium heat and keep cooking, swirling, for 4 to 5 minutes until it smells nutty and brown flecks form. Pour into a bowl and cool for 10 minutes.",
        note: "Use a light-coloured pan if you have one, so you can see the colour change.",
      },
      {
        text: "Whisk both sugars into the butter, then the egg, yolk and vanilla, until thick and glossy.",
      },
      {
        text: "Fold in the flour, baking soda and salt until no dry streaks remain, then the chocolate. Chill the dough for 30 minutes.",
        note: "Chilling stops the cookies spreading too thin.",
      },
      {
        text: "Heat the oven to 180°C (160°C fan). Roll the dough into 18 balls and space them well apart on lined trays.",
      },
      {
        text: "Bake for 11 to 13 minutes, until the edges are golden and the centres still look soft. Sprinkle with flaky salt and cool on the tray for 10 minutes.",
        image: photo("1499636136210-6f4ee915583e"),
        imageAlt: "Chocolate cookies cooling on baking paper",
      },
    ],
    publishedAt: "2026-10-20",
  },
  {
    slug: "strawberry-lime-cooler",
    title: "Strawberry Lime Cooler",
    category: "drinks",
    intro:
      "Crushed strawberries, lime and mint topped with cold sparkling water. Bright, sharp and not too sweet.",
    image: photo("1497534446932-c925b458314e"),
    imageAlt: "Tall glasses of a red iced drink with strawberries and lime",
    prepMinutes: 10,
    cookMinutes: 0,
    serves: "4",
    ingredients: [
      "300 g ripe strawberries, hulled",
      "2 limes",
      "3 tbsp sugar",
      "A handful of mint leaves",
      "750 ml sparkling water, chilled",
      "Plenty of ice",
    ],
    steps: [
      {
        text: "Roughly chop the strawberries and put them in a jug with the sugar and the juice of 1½ limes. Leave for 5 minutes so the juices run.",
      },
      {
        text: "Crush the strawberries with a fork until pulpy. Add most of the mint and press it a few times to release the oils.",
        note: "Press the mint gently. Tearing it to shreds makes the drink bitter.",
      },
      {
        text: "Fill four glasses with ice and divide the strawberry mixture between them.",
      },
      {
        text: "Top with sparkling water, stir once and finish with a slice of lime and the remaining mint.",
        image: photo("1513558161293-cdaf765ed2fd"),
        imageAlt: "A glass of iced water with fresh mint",
      },
    ],
    publishedAt: "2026-10-13",
  },
  {
    slug: "skillet-roast-chicken",
    title: "Skillet Roast Chicken",
    category: "mains",
    intro:
      "One pan, one bird, and vegetables that roast in the drippings. A hot oven and very dry skin are all it takes to get it crisp.",
    image: photo("1598103442097-8b74394b95c6"),
    imageAlt: "A whole roast chicken in a cast-iron skillet",
    prepMinutes: 15,
    cookMinutes: 60,
    serves: "4",
    ingredients: [
      "1 whole chicken, about 1.6 kg",
      "2 tbsp olive oil",
      "2 tsp fine salt",
      "1 tsp black pepper",
      "1 lemon, halved",
      "1 head of garlic, halved across",
      "4 sprigs of thyme",
      "500 g baby potatoes, halved",
      "2 carrots, cut into chunks",
      "1 onion, cut into wedges",
    ],
    steps: [
      {
        text: "Heat the oven to 220°C (200°C fan). Pat the chicken very dry, rub with half the oil and season all over with the salt and pepper.",
        note: "Dry skin is what crisps. If you have time, leave the salted bird uncovered in the fridge for an hour.",
      },
      {
        text: "Push the lemon, garlic and thyme into the cavity. Toss the potatoes, carrots and onion with the remaining oil and a pinch of salt.",
        image: photo("1507048331197-7d4ac70811cf"),
        imageAlt: "Hands chopping vegetables beside bowls of prepared ingredients",
      },
      {
        text: "Scatter the vegetables in a large ovenproof skillet and set the chicken on top, breast side up.",
      },
      {
        text: "Roast for 55 to 65 minutes, until the juices run clear and the thickest part of the thigh reaches 75°C.",
        note: "Stir the vegetables once, halfway through, so they colour evenly.",
      },
      {
        text: "Rest the chicken for 10 minutes before carving, then spoon the pan juices over everything.",
      },
    ],
    publishedAt: "2026-10-06",
  },
  {
    slug: "golden-fried-rice",
    title: "Golden Fried Rice",
    category: "noodles-rice",
    intro:
      "Cold rice, a very hot pan and eggs tossed through until the grains turn gold. Use whatever vegetables are in the fridge.",
    image: photo("1603133872878-684f208fb84b"),
    imageAlt: "A plate of fried rice with vegetables",
    prepMinutes: 10,
    cookMinutes: 10,
    serves: "2",
    ingredients: [
      "400 g cooked jasmine rice, chilled",
      "2 large eggs, beaten",
      "2 tbsp neutral oil",
      "2 cloves garlic, chopped",
      "1 small carrot, finely diced",
      "80 g frozen peas",
      "2 spring onions, sliced",
      "1½ tbsp soy sauce",
      "1 tsp toasted sesame oil",
      "A pinch of white pepper",
    ],
    steps: [
      {
        text: "Break up the cold rice with your fingers so no clumps remain. Have everything else chopped and within reach.",
        note: "Day-old rice is drier, so it fries instead of steaming. Freshly cooked rice turns sticky.",
        image: photo("1498837167922-ddd27525d352"),
        imageAlt: "Prepared vegetables arranged in separate containers",
      },
      {
        text: "Heat the oil in a wok or large pan over high heat. Cook the garlic and carrot for 1 minute.",
      },
      {
        text: "Add the rice and spread it out. Leave it for 30 seconds, toss, and repeat for 3 minutes until the grains are hot and starting to toast.",
      },
      {
        text: "Push the rice to one side and pour the eggs into the gap. Scramble until just set, then toss them through the rice.",
      },
      {
        text: "Add the peas, soy sauce, sesame oil and white pepper. Toss for 1 more minute, scatter over the spring onions and serve.",
      },
    ],
    publishedAt: "2026-09-29",
  },
  {
    slug: "crispy-egg-toast",
    title: "Crispy Egg Toast",
    category: "breakfast",
    intro:
      "A fried egg with lacy, crackling edges on thick toast. Hot oil and a little patience are the whole trick.",
    image: photo("1525351484163-7529414344d8"),
    imageAlt: "A fried egg on a slice of toast",
    prepMinutes: 5,
    cookMinutes: 8,
    serves: "2",
    ingredients: [
      "2 thick slices of sourdough",
      "2 large eggs",
      "3 tbsp olive oil",
      "1 ripe avocado",
      "½ lemon",
      "A pinch of chilli flakes",
      "Flaky salt and black pepper",
    ],
    steps: [
      {
        text: "Toast the bread until deep golden. Mash the avocado with a squeeze of lemon and a pinch of salt.",
        image: photo("1466637574441-749b8f19452f"),
        imageAlt: "Avocado, eggs, herbs and a knife laid out on a wooden board",
      },
      {
        text: "Heat the oil in a small pan over medium-high heat until it shimmers.",
        note: "The oil is ready when a drop of egg white sizzles at once.",
      },
      {
        text: "Crack in the eggs. Tilt the pan and spoon hot oil over the whites for about 2 minutes, until the edges are brown and crisp and the yolks still wobble.",
        note: "Stand back a little, because the oil will spit.",
      },
      {
        text: "Spread the avocado on the toast, top each slice with an egg and finish with chilli flakes, flaky salt and pepper.",
      },
    ],
    publishedAt: "2026-09-22",
  },
  {
    slug: "fudge-layer-cake",
    title: "Fudge Layer Cake",
    category: "bakes",
    intro:
      "A dark, soft chocolate cake that stays moist for days, sandwiched and covered with a quick fudge frosting. Allow an hour for the layers to cool.",
    image: photo("1578985545062-69928b1d9587"),
    imageAlt: "A chocolate cake covered in piped chocolate frosting",
    prepMinutes: 25,
    cookMinutes: 35,
    serves: "10",
    ingredients: [
      "220 g plain flour",
      "350 g caster sugar",
      "75 g cocoa powder",
      "1½ tsp baking powder",
      "1½ tsp baking soda",
      "1 tsp fine salt",
      "2 large eggs",
      "240 ml buttermilk",
      "120 ml neutral oil",
      "2 tsp vanilla extract",
      "240 ml hot coffee",
      "200 g dark chocolate, chopped",
      "200 ml double cream",
      "50 g butter",
    ],
    steps: [
      {
        text: "Heat the oven to 180°C (160°C fan). Grease two 20 cm round tins and line the bases with baking paper.",
      },
      {
        text: "Whisk the flour, sugar, cocoa, baking powder, baking soda and salt in a large bowl. Add the eggs, buttermilk, oil and vanilla and whisk until smooth.",
      },
      {
        text: "Stir in the hot coffee. The batter will be thin. Divide it between the tins.",
        note: "Hot coffee deepens the chocolate flavour. Hot water works if you would rather skip it.",
      },
      {
        text: "Bake for 30 to 35 minutes, until a skewer comes out clean. Cool in the tins for 10 minutes, then turn out and cool completely.",
      },
      {
        text: "For the frosting, heat the cream until steaming and pour it over the chocolate and butter. Wait 2 minutes, stir until glossy, then leave for about 30 minutes until thick enough to spread.",
      },
      {
        text: "Sandwich the layers with a third of the frosting and spread the rest over the top and sides.",
      },
    ],
    publishedAt: "2026-09-15",
  },
  {
    slug: "iced-brown-sugar-latte",
    title: "Iced Brown Sugar Latte",
    category: "drinks",
    intro:
      "A quick brown sugar syrup shaken with strong coffee until frothy, then poured over ice and milk. Allow 10 minutes for the coffee to cool.",
    image: photo("1461023058943-07fcbe16d735"),
    imageAlt: "A glass of iced coffee",
    prepMinutes: 15,
    cookMinutes: 5,
    serves: "2",
    ingredients: [
      "3 tbsp dark brown sugar",
      "3 tbsp water",
      "¼ tsp ground cinnamon",
      "A pinch of salt",
      "4 shots of espresso, or 120 ml very strong coffee",
      "300 ml cold milk",
      "Plenty of ice",
    ],
    steps: [
      {
        text: "Simmer the sugar, water, cinnamon and salt in a small pan for 2 minutes, stirring, until syrupy. Let it cool slightly.",
      },
      {
        text: "Stir the syrup into the coffee and leave it for 10 minutes, until no longer hot. Pour into a jar with a handful of ice, close the lid and shake hard for 20 seconds until frothy.",
        note: "Let the coffee cool before you seal the jar. Shaking hot liquid in a closed jar builds pressure and can force the lid off.",
      },
      {
        text: "Fill two tall glasses with fresh ice and strain the coffee over.",
      },
      {
        text: "Pour in the milk slowly so it swirls through the coffee.",
        image: photo("1541167760496-1628856ab772"),
        imageAlt: "Milk being poured into a cup of coffee",
      },
    ],
    publishedAt: "2026-09-08",
  },
];
