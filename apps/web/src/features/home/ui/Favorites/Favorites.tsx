import { FavoritesContent } from './FavoritesContent';

interface FavoriteContent {
  label: string;
  heading: string;
  text: string;
  href: string;
  cta: string;
  image: string;
  alt: string;
}

const FAVORITE: FavoriteContent = {
  label: 'Facial favs',
  heading: 'Face mask favourites',
  text: 'Clay, overnight and calming masks from Kiehl’s, Fresh and Philosophy — a home spa night, sorted.',
  href: '/collection?category=skin-care&search=mask',
  cta: 'Shop masks',
  image: '/images/home/favorites.jpg',
  alt: 'Woman applying skincare in front of a bathroom mirror',
};

export function Favorites() {
  return <FavoritesContent {...FAVORITE} />;
}
