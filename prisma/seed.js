const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  // 1. Seed Admin User
  const email = 'admin@veer.com';
  const password = 'password123';

  const existingAdmin = await prisma.admin.findUnique({
    where: { username: email }
  });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(password, 10);
    await prisma.admin.create({
      data: {
        username: email,
        password: hashedPassword,
      },
    });
    console.log(`Admin user created: ${email} / ${password}`);
  } else {
    console.log('Admin user already exists.');
  }

  // 2. Seed Services
  const services = [
    {
      slug: "international-courier",
      title: "International Courier",
      shortDescription: "Reliable and fast door-to-door courier service for documents and parcels worldwide.",
      description: "Reliable and fast door-to-door courier service for documents and parcels worldwide.",
      image: "/images/international-courier.svg"
    },
    {
      slug: "document-courier",
      title: "Document Courier",
      shortDescription: "Express and highly confidential handling for critical business documents and passports.",
      description: "Express and highly confidential handling for critical business documents and passports.",
      image: "/images/document-courier.svg"
    },
    {
      slug: "express-delivery",
      title: "Express Delivery",
      shortDescription: "Time-definite international deliveries with guaranteed speed and custom-fit routes.",
      description: "Time-definite international deliveries with guaranteed speed and custom-fit routes.",
      image: "/images/express-delivery.svg"
    },
    {
      slug: "air-cargo",
      title: "Air Cargo",
      shortDescription: "Global air freight services for heavy machinery, fragile parts, and bulk shipments.",
      description: "Global air freight services for heavy machinery, fragile parts, and bulk shipments.",
      image: "/images/air-cargo.svg"
    },
    {
      slug: "commercial-cargo",
      title: "Commercial Cargo",
      shortDescription: "Tailored supply chain and freight forwarding services for commercial exporters.",
      description: "Tailored supply chain and freight forwarding services for commercial exporters.",
      image: "/images/air-cargo.svg"
    },
    {
      slug: "door-pickup",
      title: "Door Pickup Service",
      shortDescription: "Convenient parcel pickup right from your home or warehouse across Ahmedabad.",
      description: "Convenient parcel pickup right from your home or warehouse across Ahmedabad.",
      image: "/images/express-delivery.svg"
    },
    {
      slug: "parcel-packing",
      title: "Parcel Packing",
      shortDescription: "Professional, export-grade packaging solutions ensuring transit durability.",
      description: "Professional, export-grade packaging solutions ensuring transit durability.",
      image: "/images/parcel-packing.svg"
    },
    {
      slug: "business-shipping",
      title: "Business Shipping",
      shortDescription: "End-to-end logistics solutions customized for corporate entities and manufacturers.",
      description: "End-to-end logistics solutions customized for corporate entities and manufacturers.",
      image: "/images/document-courier.svg"
    },
    {
      slug: "medicine-delivery",
      title: "Medicine Delivery",
      shortDescription: "Safe, speed-focused shipping of life-saving medicines with cold-chain features.",
      description: "Safe, speed-focused shipping of life-saving medicines with cold-chain features.",
      image: "/images/medicine-delivery.svg"
    },
    {
      slug: "student-parcel",
      title: "Student Parcel",
      shortDescription: "Specially discounted excess baggage and document courier for university students.",
      description: "Specially discounted excess baggage and document courier for university students.",
      image: "/images/parcel-packing.svg"
    },
    {
      slug: "ecommerce-logistics",
      title: "E-commerce Logistics",
      shortDescription: "Direct-to-consumer international shipping for local e-commerce brands.",
      description: "Direct-to-consumer international shipping for local e-commerce brands.",
      image: "/images/express-delivery.svg"
    },
    {
      slug: "import-export",
      title: "Import Export Logistics",
      shortDescription: "B2B import/export facilitation including customs clearance at Ahmedabad Air Cargo.",
      description: "B2B import/export facilitation including customs clearance at Ahmedabad Air Cargo.",
      image: "/images/international-courier.svg"
    }
  ];

  console.log('Seeding services...');
  for (const s of services) {
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: {},
      create: s
    });
  }
  console.log('Services seeded successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
