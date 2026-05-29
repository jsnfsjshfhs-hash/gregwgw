import { Product } from './types';

export const PRODUCTS: Product[] = [
  {
    id: 'm4-a1-carbine',
    name: 'M4A1 Carbine Spec-Ops',
    description: 'Electric burst-firing gel blaster with full rail system and high-capacity magazine. 250 FPS performance.',
    price: 3500,
    imageUrl: 'https://picsum.photos/seed/m4tactical/800/600',
    category: 'Rifle'
  },
  {
    id: 'g17-tactical',
    name: 'G17 Tactical Phantom',
    description: 'Semi-auto electric sidearm with blowback action. Compact, reliable, and stealthy.',
    price: 1850,
    imageUrl: 'https://picsum.photos/seed/glocktactical/800/600',
    category: 'Pistol'
  },
  {
    id: 'ak-47-classic',
    name: 'AK-47 Steel Edition',
    description: 'Rugged design with a high torque motor. Perfect for long endurance operations.',
    price: 4200,
    imageUrl: 'https://picsum.photos/seed/aktactical/800/600',
    category: 'Rifle'
  }
];
