const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // Create demo users
    const passwordHash = await bcrypt.hash('password123', 12);

    const alice = await prisma.user.upsert({
        where: { email: 'alice@demo.com' },
        update: {},
        create: {
            email: 'alice@demo.com',
            passwordHash,
            name: 'Alice',
            age: 25,
            gender: 'female',
            bio: 'Adventure seeker, coffee lover, and hopeless romantic ☕',
            location: 'New York, USA',
            interests: ['Travel', 'Coffee', 'Music', 'Photography', 'Yoga'],
            photos: ['https://api.dicebear.com/8.x/notionists/svg?seed=alice&backgroundColor=ff6b9d'],
            profileComplete: true,
        },
    });

    const bob = await prisma.user.upsert({
        where: { email: 'bob@demo.com' },
        update: {},
        create: {
            email: 'bob@demo.com',
            passwordHash,
            name: 'Bob',
            age: 27,
            gender: 'male',
            bio: 'Weekend hiker, home chef, and dog dad 🐕',
            location: 'New York, USA',
            interests: ['Hiking', 'Cooking', 'Fitness', 'Movies', 'Travel'],
            photos: ['https://api.dicebear.com/8.x/notionists/svg?seed=bob&backgroundColor=7c3aed'],
            profileComplete: true,
        },
    });

    // Extra profiles for swiping
    const names = ['Emma', 'Sophia', 'Olivia', 'Isabella', 'Mia', 'Charlotte'];
    for (const name of names) {
        await prisma.user.upsert({
            where: { email: `${name.toLowerCase()}@demo.com` },
            update: {},
            create: {
                email: `${name.toLowerCase()}@demo.com`,
                passwordHash,
                name,
                age: Math.floor(Math.random() * 10) + 22,
                gender: 'female',
                bio: `Hi! I'm ${name} and I love life 💕`,
                location: 'New York, USA',
                interests: ['Travel', 'Music', 'Art'].slice(0, Math.floor(Math.random() * 3) + 1),
                photos: [`https://api.dicebear.com/8.x/notionists/svg?seed=${name}&backgroundColor=ff6b9d`],
                profileComplete: true,
            },
        });
    }

    console.log('✅ Seed complete!');
    console.log('📧 Demo accounts:');
    console.log('   alice@demo.com / password123 (female)');
    console.log('   bob@demo.com / password123 (male)');
}

main()
    .catch((e) => { console.error(e); process.exit(1); })
    .finally(() => prisma.$disconnect());
