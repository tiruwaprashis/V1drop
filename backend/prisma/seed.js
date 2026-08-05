import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const SAMPLE_AUDIO = [
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
  'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
];

async function hash(pw) {
  return bcrypt.hash(pw, 12);
}

async function main() {
  console.log('Seeding v1drop database...');

  // Wipe existing data (dev convenience only — never run against production).
  await prisma.pointsLedger.deleteMany();
  await prisma.vote.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.track.deleteMany();
  await prisma.activityReport.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();

  const admin = await prisma.user.create({
    data: {
      name: 'Root Admin',
      email: 'admin@v1drop.io',
      passwordHash: await hash('admin123'),
      role: 'ADMIN',
      avatarColor: '#7357FF',
      verified: true,
    },
  });

  const mira = await prisma.user.create({
    data: {
      name: 'Mira Solace',
      email: 'mira@v1drop.io',
      passwordHash: await hash('artist123'),
      role: 'ARTIST',
      avatarColor: '#FF8A3D',
      verified: true,
      points: 420,
      bio: 'Bedroom-pop producer chasing warm, tape-saturated hooks.',
    },
  });

  const kilo = await prisma.user.create({
    data: {
      name: 'Kilo Static',
      email: 'kilo@v1drop.io',
      passwordHash: await hash('artist123'),
      role: 'ARTIST',
      avatarColor: '#3ED598',
      verified: false,
      points: 95,
      bio: 'Lo-fi drums, analog synths, unfinished thoughts turned into loops.',
    },
  });

  const priya = await prisma.user.create({
    data: {
      name: 'Priya N.',
      email: 'priya@v1drop.io',
      passwordHash: await hash('user1234'),
      role: 'USER',
      avatarColor: '#FF5D5D',
      verified: true,
      points: 260,
      bio: 'Here for the basslines and honest reviews.',
    },
  });

  const devon = await prisma.user.create({
    data: {
      name: 'Devon R.',
      email: 'devon@v1drop.io',
      passwordHash: await hash('user1234'),
      role: 'USER',
      avatarColor: '#8C7CFF',
      verified: true,
      points: 75,
      bio: 'New here, learning to give feedback that actually helps.',
    },
  });

  const trackA = await prisma.track.create({
    data: {
      artistId: mira.id,
      title: 'Amber Hallway',
      description: 'A slow-burn opener built around a warped Rhodes loop and brushed drums.',
      lyrics: 'Walking down an amber hallway\nEvery door sounds like a memory',
      tags: ['bedroom-pop', 'lofi', 'warm'],
      coverColor: '#FF8A3D',
      audioUrl: SAMPLE_AUDIO[0],
      duration: 231,
      plays: 1840,
      status: 'APPROVED',
      boosted: true,
    },
  });

  const trackB = await prisma.track.create({
    data: {
      artistId: mira.id,
      title: 'Static Bloom',
      description: 'Layered vocal harmonies over a broken 6/8 groove.',
      tags: ['dream-pop', 'vocal'],
      coverColor: '#8C7CFF',
      audioUrl: SAMPLE_AUDIO[1],
      duration: 198,
      plays: 960,
      status: 'APPROVED',
    },
  });

  const trackC = await prisma.track.create({
    data: {
      artistId: kilo.id,
      title: 'Basement Tape #4',
      description: 'Raw drum machine sketch, looking for feedback on the low end.',
      tags: ['lofi', 'beat', 'wip'],
      coverColor: '#3ED598',
      audioUrl: SAMPLE_AUDIO[2],
      duration: 142,
      plays: 310,
      status: 'APPROVED',
    },
  });

  await prisma.track.create({
    data: {
      artistId: kilo.id,
      title: 'Rewind Culture',
      description: 'Sample-heavy cut chopped from an old cassette.',
      tags: ['sample', 'experimental'],
      coverColor: '#FF5D5D',
      audioUrl: SAMPLE_AUDIO[3],
      duration: 176,
      plays: 88,
      status: 'PENDING',
    },
  });

  await prisma.vote.createMany({
    data: [
      { trackId: trackA.id, userId: priya.id, type: 'UP' },
      { trackId: trackA.id, userId: devon.id, type: 'UP' },
      { trackId: trackC.id, userId: priya.id, type: 'UP' },
    ],
  });

  await prisma.comment.create({
    data: {
      trackId: trackA.id,
      userId: priya.id,
      text: 'The Rhodes tone here is gorgeous — the wobble in the second verse really sells the "hallway" idea. Only note: the drums could sit a touch lower under the vocal.',
      constructive: true,
    },
  });
  await prisma.comment.create({
    data: { trackId: trackA.id, userId: devon.id, text: 'Love this so much!!', constructive: false },
  });
  await prisma.comment.create({
    data: {
      trackId: trackC.id,
      userId: priya.id,
      text: 'Low end is a little muddy around 80-120hz, might be worth a gentle high-pass on the kick sample.',
      constructive: true,
    },
  });

  await prisma.pointsLedger.createMany({
    data: [
      { userId: priya.id, type: 'EARN', amount: 15, reason: `Constructive review on "${trackA.title}"` },
      { userId: priya.id, type: 'EARN', amount: 15, reason: `Constructive review on "${trackC.title}"` },
      { userId: priya.id, type: 'SPEND', amount: -40, reason: 'Boosted feedback placement' },
      { userId: devon.id, type: 'EARN', amount: 2, reason: 'Left a review' },
    ],
  });

  await prisma.activityReport.createMany({
    data: [
      { type: 'flag', message: '"Rewind Culture" is awaiting its first moderation pass.' },
      { type: 'system', message: 'Weekly point distribution ran successfully.' },
    ],
  });

  console.log('Seed complete. Demo accounts:');
  console.log('  admin@v1drop.io / admin123');
  console.log('  mira@v1drop.io  / artist123');
  console.log('  priya@v1drop.io / user1234');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });