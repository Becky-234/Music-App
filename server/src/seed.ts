import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from './generated/prisma/client.js';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const demoTracks = [
  {
    title: "Sunset Drive",
    artist: "SoundHelix",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    coverUrl: "https://picsum.photos/seed/song1/400/400",
    duration: 372,
  },
  {
    title: "Neon Nights",
    artist: "SoundHelix",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    coverUrl: "https://picsum.photos/seed/song2/400/400",
    duration: 425,
  },
  {
    title: "Ocean Breeze",
    artist: "SoundHelix",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    coverUrl: "https://picsum.photos/seed/song3/400/400",
    duration: 288,
  },
  {
    title: "City Lights",
    artist: "SoundHelix",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
    coverUrl: "https://picsum.photos/seed/song4/400/400",
    duration: 316,
  },
  {
    title: "Midnight Rain",
    artist: "SoundHelix",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
    coverUrl: "https://picsum.photos/seed/song5/400/400",
    duration: 401,
  }
];

async function main() {
  console.log('Start seeding demo tracks...');
  
  for (const track of demoTracks) {
    const createdTrack = await prisma.track.create({
      data: track,
    });
    console.log(`Created track with id: ${createdTrack.id} - ${createdTrack.title}`);
  }
  
  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });