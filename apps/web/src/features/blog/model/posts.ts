export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  image: string;
  alt: string;
  body: string[];
}

const WORDS_PER_MINUTE = 200;

export function readingMinutes(body: string[]): number {
  const words = body.join(' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export function getPost(slug: string): BlogPost | undefined {
  return POSTS.find((post) => post.slug === slug);
}

// Next posts by date (POSTS is newest-first), wrapping around at the end.
export function getMoreStories(slug: string, count = 2): BlogPost[] {
  const index = POSTS.findIndex((post) => post.slug === slug);
  if (index === -1) return POSTS.slice(0, count);
  return Array.from({ length: count }, (_, i) => POSTS[(index + 1 + i) % POSTS.length]);
}

export const POSTS: BlogPost[] = [
  {
    slug: 'fall-ing-for-you',
    title: "Fall-ing for you — beauty trends we're obsessing over",
    date: '2021-09-29',
    excerpt:
      'From bronzers that enhance your tan to ones that help you contour like a pro, check out our pick of the crème de la crème to add a warm glow to the season.',
    image: '/images/blog/1.jpg',
    alt: 'Woman sitting in warm autumn light',
    body: [
      'The light changes first. Somewhere in late September the afternoons go golden, the air turns crisp and suddenly the summer bronzer that looked effortless in July reads a little too orange. Autumn asks for warmth, not heat — and this season the trends agree.',
      'Cream formulas are back on top. Stick bronzers and blushes that melt into skin give that lit-from-within finish without the chalky edge of a powder, and they layer beautifully over a dewy base. Apply with fingers, blend upwards towards the temple, and stop before the cheekbone becomes a stripe.',
      'On the eyes, the palette has shifted to terracotta, rust and a soft olive — shades that flatter every eye colour and look just as good smudged along the lower lash line as they do blended across the lid. Pair with a brown mascara for a softer version of the classic smoky eye.',
      'Lips are low-effort and high-pigment: a berry balm you can apply without a mirror, or a true red for the evenings that are starting earlier. Whichever you pick, keep the rest of the face warm and quiet and let one feature do the talking.',
    ],
  },
  {
    slug: 'routine-rebel',
    title: 'Routine rebel — beauty tips for a lazy skincare day',
    date: '2021-06-21',
    excerpt:
      'Not every day needs a ten-step ritual. Here is how to keep skin happy when all you can manage is cleanse, moisturise and go.',
    image: '/images/blog/2.jpg',
    alt: 'Woman relaxing with a towel on her head',
    body: [
      'There is a version of skincare that lives on shelves and in routines photographed for social media: ten steps, three serums, a mist between each layer. And then there is the version most of us actually live on a Tuesday night. The good news is that skin does not keep score.',
      'The non-negotiables are shorter than you think. A gentle cleanse to remove the day, a moisturiser that suits your skin type, and sunscreen in the morning. Everything beyond that is an upgrade, not a requirement — and skipping an upgrade for a week will not undo months of consistency.',
      'If you want a single extra step that earns its place, make it a treatment you can apply with your eyes half closed: an overnight mask once or twice a week, or a leave-on exfoliant on the nights you remember. One product, one job, done.',
      'Lazy days are also a good moment to notice what your skin is telling you. Tight after cleansing? Your cleanser is too strong. Shiny by lunchtime? Your moisturiser is too rich for summer. The minimal routine is where the signal is clearest.',
    ],
  },
  {
    slug: 'facial-rollers-explained',
    title: 'Facial rollers explained — do they actually work?',
    date: '2021-05-19',
    excerpt:
      'Jade, rose quartz, steel. We asked a dermatologist what rolling really does for your face, and which one is worth the space on your shelf.',
    image: '/images/blog/3.jpg',
    alt: 'Woman holding a facial roller',
    body: [
      'Few beauty tools have travelled as far as the facial roller: from centuries-old Chinese practice to the top of every bathroom cabinet in a single decade. The claims range from sensible to spectacular, so we asked a dermatologist to separate the two.',
      'What rolling genuinely does is mechanical. Light, outward strokes encourage lymphatic drainage, which is why a few minutes of rolling can visibly reduce morning puffiness around the eyes and jaw. Keeping the roller in the fridge amplifies the effect — cold constricts, and the de-puffing is real, if temporary.',
      'What it does not do is sculpt. No stone, however pretty, will change the shape of your face or lift a cheekbone permanently. Treat the roller as a ritual that feels good and helps your serum spread evenly, not as a replacement for the ingredients in that serum.',
      'As for which to buy: jade and rose quartz perform identically, so choose on looks. Stainless steel holds the cold longest and is easiest to keep clean. Whichever you pick, roll gently, always on a slip of oil or serum, and never over active breakouts.',
    ],
  },
  {
    slug: 'summer-brights',
    title: 'Summer brights — bold colour is back',
    date: '2021-03-08',
    excerpt:
      'Neon liners, coral lips and a blush you can see from across the room. Our make-up team picks the shades to try before the season is over.',
    image: '/images/blog/4.jpg',
    alt: 'Colourful make-up palette',
    body: [
      'After a year of barely-there everything, colour is back and it is not whispering. The strongest looks on the runways and in our own studio this season share one idea: pick a single bold shade and commit to it fully.',
      'Graphic liner is the easiest entry point. A fine line of electric blue or acid green along the upper lash, flicked out at the corner, needs no other eye make-up at all. Keep the rest of the face bare and skin-like so the line reads as deliberate rather than busy.',
      'If eyes feel like too much, take the colour to the lips. Coral, tangerine and a hot pink that borders on red all suit a sun-touched complexion, and a lip can be removed in seconds if you change your mind halfway through the evening.',
      'Blush has finally dropped the apology. Apply it high and generous — across the cheekbone and lightly over the bridge of the nose — in a shade a notch brighter than you think you can carry. Step back from the mirror; it will look right from a metre away.',
      'One rule holds all of this together: bold colour wants simple skin. Skip heavy coverage, use a light base or none at all, and let the brightness be the only thing that is working hard.',
    ],
  },
  {
    slug: 'scents-of-the-season',
    title: 'Scents of the season — fragrance layering 101',
    date: '2021-02-02',
    excerpt:
      'One fragrance is good, two is a signature. A simple guide to layering notes so your scent lasts from the morning commute to the last drink.',
    image: '/images/blog/5.jpg',
    alt: 'Perfume bottles on a table',
    body: [
      'Layering fragrance sounds like something reserved for perfumers, but the principle is simple: build a base that lasts, then add the note you actually want people to notice. Done well, the result is a scent nobody else is wearing.',
      'Start with skin. A scented body oil or lotion in a quiet note — vanilla, sandalwood, clean musk — applied straight after the shower gives a fragrance something to hold on to. Perfume on bare, dry skin evaporates fast; perfume on moisturised skin can last the whole day.',
      'Then choose your lead. Lighter, brighter notes go on top: citrus, neroli, green tea. Spray onto the pulse points — wrists, neck, behind the knees if the weather allows — and do not rub, which crushes the top notes before they have a chance to open.',
      'The classic pairings are hard to get wrong. Rose over oud for the evening, bergamot over white musk for the office, a soft amber under almost anything in winter. Try one combination for a week before judging; a layered scent changes as the day goes on, and the afternoon version is often the best one.',
    ],
  },
];
