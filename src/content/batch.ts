import type { Recipe } from "@/lib/types";

/**
 * Recipes prepared for Firestore. /admin lists the ones that are not on the
 * site yet and saves them with one click; `publishedAt` is set at that moment.
 * Method text is our own wording; `source` credits where a recipe comes from
 * and `imageCredit` names the photographer and licence.
 */
export type BatchRecipe = Omit<Recipe, "publishedAt">;

export const batch: BatchRecipe[] = [
  {
    slug: "pork-embutido",
    title: "Pork Embutido",
    category: "mains",
    intro:
      "Filipino steamed meatloaf, studded with raisins, carrot and sweet relish and rolled in foil. Allow 2 more hours to chill it, so it slices cleanly.",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Embutido_%28Filipino-style_Pork_Meatloaf%29.jpg/1920px-Embutido_%28Filipino-style_Pork_Meatloaf%29.jpg",
    imageAlt: "A browned roll of embutido on a white plate beside rice",
    imageCredit: {
      name: "Ralff Nestor Nacor, CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Embutido_(Filipino-style_Pork_Meatloaf).jpg",
    },
    source: {
      name: "Panlasang Pinoy",
      url: "https://panlasangpinoy.com/pork-embutido-steamed-filipino-meatloaf/",
    },
    prepMinutes: 20,
    cookMinutes: 60,
    serves: "10",
    ingredients: [
      "1.4 kg ground pork",
      "1 large yellow onion, minced",
      "1 large red bell pepper, minced",
      "1 large carrot, minced",
      "180 to 240 ml sweet pickle relish",
      "60 to 110 g raisins",
      "170 g sharp cheddar, grated",
      "3 eggs",
      "1 tsp salt",
      "¼ tsp ground black pepper",
      "220 g plain dry breadcrumbs",
    ],
    steps: [
      {
        text: "Cut about ten sheets of foil, each roughly 30 by 25 cm, and set up a steamer with 1 to 1.2 litres of water.",
        note: "Do this first. Your hands will be covered in pork once you start mixing.",
      },
      {
        text: "Put everything except the breadcrumbs in a large bowl and mix until the vegetables and cheese are spread evenly. Work in the breadcrumbs until no dry patches are left.",
      },
      {
        text: "Fry a spoonful of the mixture until cooked through and taste it. Add more salt or relish to the bowl if it needs it.",
        note: "Less relish and fewer raisins give a more savoury loaf. Use the larger amounts if you like it sweet.",
      },
      {
        text: "Spoon about 1 cup of the mixture onto each sheet of foil. Shape it into a log, roll the foil around it tightly and twist both ends shut.",
        note: "Loose foil lets water in and makes the roll soggy.",
      },
      {
        text: "Bring the water to a boil, lay the rolls in the steamer and cover. Steam over medium heat for 1 hour, until the middle of the thickest roll reaches 71°C.",
        note: "Check the water halfway through and top it up with hot water if it is low.",
      },
      {
        text: "Leave the rolls until cool enough to handle, then chill them in their foil for 2 hours.",
      },
      {
        text: "Unwrap and cut into slices just over 1 cm thick. Serve cold, or brown the slices in a lightly oiled pan for 2 to 4 minutes on each side, until hot all the way through. Banana ketchup goes well on the side.",
      },
    ],
  },
  {
    slug: "filipino-chicken-macaroni-salad",
    title: "Filipino Chicken Macaroni Salad",
    category: "noodles-rice",
    intro:
      "A creamy, slightly sweet party salad with shredded chicken, pineapple, raisins and cheddar. Make it ahead: it needs at least an hour in the fridge.",
    image:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/Filipino_Chicken_Macaroni_Salad.jpg/1920px-Filipino_Chicken_Macaroni_Salad.jpg",
    imageAlt: "Creamy chicken macaroni salad with a lettuce leaf in a dark bowl",
    imageCredit: {
      name: "Lmpngshngh, CC BY-SA 4.0",
      url: "https://commons.wikimedia.org/wiki/File:Filipino_Chicken_Macaroni_Salad.jpg",
    },
    source: {
      name: "Panlasang Pinoy",
      url: "https://panlasangpinoy.com/filipino-chicken-macaroni-salad-recipe/",
    },
    prepMinutes: 10,
    cookMinutes: 35,
    serves: "8",
    ingredients: [
      "450 g boneless, skinless chicken breast",
      "450 g elbow macaroni",
      "350 ml mayonnaise",
      "1 can (about 565 g) pineapple chunks, drained",
      "170 g cheddar, grated",
      "1 jar (about 185 g) pimientos, drained and chopped",
      "1 cup chopped carrot",
      "1 green bell pepper, chopped",
      "150 g raisins",
      "60 ml sweet pickle relish",
      "½ tsp garlic powder",
      "3 tsp salt, divided",
      "¼ tsp ground black pepper",
    ],
    steps: [
      {
        text: "Bring 1 litre of water to a boil with 1 tsp of the salt. Add the chicken, cover and cook over medium heat for about 22 minutes, until the thickest part reaches 74°C. Let it cool, then shred it.",
      },
      {
        text: "Boil the macaroni in 3 litres of water with another 1 tsp of salt for about 9 minutes, stirring now and then, until just tender. Drain well and leave to cool.",
        note: "Cool the pasta before mixing. Hot macaroni turns the mayonnaise oily.",
      },
      {
        text: "Toss the macaroni and chicken in your largest bowl. Add the pineapple, pimientos, carrot, bell pepper, raisins, relish and cheddar and toss again.",
        note: "Drain the pineapple and pimientos well, or the dressing will go thin.",
      },
      {
        text: "Fold in the mayonnaise and garlic powder until everything is coated. Season with the pepper and as much of the last teaspoon of salt as it needs.",
      },
      {
        text: "Cover and chill for at least 1 hour, or 3 if you have time. Serve cold.",
        note: "It keeps for up to 3 days in the fridge. Do not freeze it.",
      },
    ],
  },
];
