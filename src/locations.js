// Every building/entertainment spot in the city is defined here.
// x, z: center position on the ground. width/depth: footprint size. height: building height.
// door: which side the entrance faces ('north' -z, 'south' +z, 'east' +x, 'west' -x).
// url: where the player is sent when they press E at the entrance.
//   Change these to your real shop/booking/info pages.
export const LOCATIONS = [
  {
    id: 'arcade',
    name: 'Pixel Arcade',
    kind: 'entertainment',
    x: -30, z: -30, width: 12, depth: 10, height: 8,
    color: 0xef476f,
    door: 'south',
    url: 'https://example.com/arcade',
  },
  {
    id: 'cinema',
    name: 'Starlight Cinema',
    kind: 'entertainment',
    x: 0, z: -34, width: 18, depth: 12, height: 10,
    color: 0x8338ec,
    door: 'south',
    url: 'https://example.com/cinema',
  },
  {
    id: 'cafe',
    name: 'Corner Cafe',
    kind: 'shop',
    x: 34, z: -30, width: 10, depth: 10, height: 7,
    color: 0xb08968,
    door: 'south',
    url: 'https://example.com/cafe',
  },
  {
    id: 'bookstore',
    name: 'Chapter One Books',
    kind: 'shop',
    x: -34, z: 0, width: 10, depth: 10, height: 7,
    color: 0x2a9d8f,
    door: 'east',
    url: 'https://example.com/bookstore',
  },
  {
    id: 'bank',
    name: 'City Trust Bank',
    kind: 'shop',
    x: -34, z: 32, width: 12, depth: 10, height: 9,
    color: 0x264653,
    door: 'east',
    url: 'https://example.com/bank',
  },
  {
    id: 'mall',
    name: 'Grand Plaza Mall',
    kind: 'shop',
    x: 0, z: 0, width: 22, depth: 16, height: 12,
    color: 0xffb703,
    door: 'south',
    url: 'https://example.com/mall',
  },
  {
    id: 'toyshop',
    name: 'Toy Box',
    kind: 'shop',
    x: 34, z: 0, width: 10, depth: 10, height: 7,
    color: 0xff6f59,
    door: 'west',
    url: 'https://example.com/toyshop',
  },
  {
    id: 'gym',
    name: 'Iron Works Gym',
    kind: 'entertainment',
    x: 34, z: 32, width: 12, depth: 10, height: 8,
    color: 0x3a86ff,
    door: 'west',
    url: 'https://example.com/gym',
  },
  {
    id: 'hotel',
    name: 'Skyline Hotel',
    kind: 'shop',
    x: 0, z: 34, width: 16, depth: 12, height: 20,
    color: 0x6d6875,
    door: 'north',
    url: 'https://example.com/hotel',
  },
  {
    id: 'stadium',
    name: 'City Stadium',
    kind: 'entertainment',
    x: -34, z: -34, width: 16, depth: 16, height: 9,
    color: 0x06d6a0,
    door: 'east',
    url: 'https://example.com/stadium',
  },
  {
    id: 'bakery',
    name: 'Sweet Crumb Bakery',
    kind: 'shop',
    x: 34, z: -34, width: 10, depth: 10, height: 7,
    color: 0xffd166,
    door: 'west',
    url: 'https://example.com/bakery',
  },
];

// How close (meters) the player must be to a door to interact with it.
export const INTERACT_RADIUS = 4.5;
