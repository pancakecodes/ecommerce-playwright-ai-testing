export const categories = ['Electrónica', 'Hogar', 'Libros', 'Deportes'] as const;
export type Category = (typeof categories)[number];

export interface Product {
  id: string;
  name: string;
  category: Category;
  priceCents: number;
  rating: number;
  stock: number;
  description: string;
}

export const products: Product[] = [
  { id: 'audifonos-inalambricos', name: 'Audífonos inalámbricos', category: 'Electrónica', priceCents: 5999, rating: 4.5, stock: 12, description: 'Audífonos con cancelación de ruido y 30 horas de batería.' },
  { id: 'audifonos-deportivos', name: 'Audífonos deportivos', category: 'Electrónica', priceCents: 2999, rating: 3.8, stock: 20, description: 'Audífonos resistentes al sudor con gancho para la oreja.' },
  { id: 'teclado-mecanico', name: 'Teclado mecánico', category: 'Electrónica', priceCents: 8950, rating: 4.7, stock: 5, description: 'Teclado compacto con interruptores silenciosos.' },
  { id: 'camara-web', name: 'Cámara web HD', category: 'Electrónica', priceCents: 4500, rating: 4.1, stock: 0, description: 'Cámara de 1080p con micrófono integrado.' },
  { id: 'cafetera', name: 'Cafetera de goteo', category: 'Hogar', priceCents: 3999, rating: 4.3, stock: 8, description: 'Cafetera para 12 tazas con apagado automático.' },
  { id: 'lampara-escritorio', name: 'Lámpara de escritorio', category: 'Hogar', priceCents: 2450, rating: 4.0, stock: 15, description: 'Lámpara LED con tres niveles de brillo.' },
  { id: 'juego-sabanas', name: 'Juego de sábanas', category: 'Hogar', priceCents: 3500, rating: 3.6, stock: 10, description: 'Sábanas de algodón para cama matrimonial.' },
  { id: 'libro-pruebas', name: 'Guía práctica de pruebas de software', category: 'Libros', priceCents: 2800, rating: 4.8, stock: 7, description: 'Técnicas para diseñar y automatizar pruebas.' },
  { id: 'libro-typescript', name: 'TypeScript paso a paso', category: 'Libros', priceCents: 3200, rating: 4.4, stock: 9, description: 'Aprende TypeScript con ejercicios guiados.' },
  { id: 'tapete-yoga', name: 'Tapete de yoga', category: 'Deportes', priceCents: 1999, rating: 4.2, stock: 25, description: 'Tapete antideslizante de 6 mm.' },
  { id: 'mancuernas', name: 'Par de mancuernas', category: 'Deportes', priceCents: 4200, rating: 4.6, stock: 3, description: 'Dos mancuernas de 5 kg con agarre de goma.' },
  { id: 'botella-termica', name: 'Botella térmica', category: 'Deportes', priceCents: 1800, rating: 3.9, stock: 30, description: 'Botella de acero que conserva la temperatura 12 horas.' },
];

export function findProduct(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}

/** Ignores case and accents, so "audifonos" matches "Audífonos". */
function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

export interface SearchFilters {
  query: string;
  category: string;
  maxPriceCents: number | undefined;
  minRating: number | undefined;
  sort: string;
}

export function searchProducts({ query, category, maxPriceCents, minRating, sort }: SearchFilters): Product[] {
  const words = normalize(query).split(/\s+/);
  const found = products.filter((product) => {
    const text = normalize(`${product.name} ${product.description}`);
    return (
      words.every((word) => text.includes(word)) &&
      (!category || product.category === category) &&
      (maxPriceCents === undefined || product.priceCents <= maxPriceCents) &&
      (minRating === undefined || product.rating >= minRating)
    );
  });
  if (sort === 'precio-asc') found.sort((a, b) => a.priceCents - b.priceCents);
  if (sort === 'precio-desc') found.sort((a, b) => b.priceCents - a.priceCents);
  if (sort === 'calificacion') found.sort((a, b) => b.rating - a.rating);
  return found;
}
