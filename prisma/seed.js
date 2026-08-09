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

  // 3. Seed FAQs
  const faqs = [
    {
      question: "Which countries do you ship to?",
      answer: "VEER International Courier delivers documents, parcels, commercial cargo, and e-commerce shipments to 220+ countries and territories across North America, Europe, Asia, Australia, the Middle East, and Africa."
    },
    {
      question: "How long does international delivery take?",
      answer: "Delivery time depends on the destination and shipping method.\n\n• Express Delivery: 3–5 Business Days\n• Priority Air Cargo: 2–4 Business Days\n• Standard International Courier: 5–10 Business Days\n• Commercial Cargo: Based on shipment type and destination"
    },
    {
      question: "Do you provide free door pickup?",
      answer: "Yes. We offer free doorstep pickup across Ahmedabad for eligible shipments. Our executive collects your parcel, verifies the documentation, and prepares it for international dispatch."
    },
    {
      question: "Can I track my shipment online?",
      answer: "Absolutely.\n\nEvery shipment receives a unique tracking ID that allows you to monitor your parcel in real time from pickup until final delivery."
    },
    {
      question: "Do you help with customs clearance?",
      answer: "Yes.\n\nOur experienced team assists with:\n• Customs Documentation\n• Import & Export Clearance\n• Commercial Invoices\n• Duty Guidance\n• Shipping Declarations\n\nThis ensures faster and hassle-free international shipping."
    },
    {
      question: "What items can I send internationally?",
      answer: "You can ship:\n• Documents\n• Personal Parcels\n• Gifts\n• Student Baggage\n• Medicines (subject to regulations)\n• Commercial Shipments\n• E-commerce Orders\n• Industrial Samples\n\nCertain restricted or prohibited items cannot be shipped."
    },
    {
      question: "Do you provide packaging services?",
      answer: "Yes.\n\nWe offer professional export-grade packaging including:\n• Bubble Wrapping\n• Double-Wall Cartons\n• Wooden Crating\n• Waterproof Packing\n• Fragile Item Protection\n\nto ensure maximum safety during transit."
    },
    {
      question: "Are my shipments insured?",
      answer: "Yes.\n\nOptional Transit Insurance is available for valuable shipments to provide financial protection against loss or damage during transportation."
    },
    {
      question: "What documents are required for international shipping?",
      answer: "Depending on the shipment, you may need:\n• Government-issued ID\n• Invoice (for commercial shipments)\n• Packing List\n• Passport Copy (if applicable)\n• Prescription (for medicines)\n• Customs Declaration\n\nOur team will guide you through the complete documentation process."
    },
    {
      question: "How can I get a shipping quote?",
      answer: "Simply contact us via:\n• Phone\n• WhatsApp\n• Email\n• Online Inquiry Form\n\nWe'll provide a transparent quotation based on destination, weight, dimensions, and delivery speed."
    },
    {
      question: "Do you provide business shipping solutions?",
      answer: "Yes.\n\nWe offer customized logistics solutions for businesses, including:\n• Bulk Shipping\n• Corporate Contracts\n• E-commerce Fulfillment\n• API Integration\n• Volume Discounts\n• Monthly Billing"
    },
    {
      question: "Why choose VEER International Courier?",
      answer: "VEER International Courier offers:\n🌍 Shipping to 220+ Countries\n🚚 Free Door Pickup\n✈️ Fast Air Cargo\n📦 Secure Packaging\n📍 Real-Time Tracking\n🛃 Customs Clearance Assistance\n💬 24/7 Customer Support\n💰 Competitive Pricing\n⭐ Reliable & On-Time Delivery"
    },
    {
      question: "Do you provide international courier service from Ahmedabad?",
      answer: "Yes. VEER International Courier is based in Ahmedabad and provides international courier, cargo, document delivery, student parcel services, medicine delivery, e-commerce shipping, and commercial logistics solutions to over 220 countries worldwide."
    }
  ];

  console.log('Seeding FAQs...');
  await prisma.fAQ.deleteMany({});
  await prisma.fAQ.createMany({
    data: faqs
  });
  console.log('FAQs seeded successfully.');

  // 4. Seed Testimonials
  const testimonials = [
    {
      name: "Rajesh Patel",
      role: "Business Owner • Ahmedabad",
      quote: "We've been using VEER International Courier for our commercial shipments to the UAE and UK. Their pickup is always on time, customs documentation is handled professionally, and tracking updates keep us informed throughout the journey. The service has been reliable for our growing business.",
      rating: 5,
      image: "/images/user-avatar.svg"
    },
    {
      name: "Priya Shah",
      role: "Parent • Ahmedabad",
      quote: "I regularly send food items, clothes, and personal parcels to my daughter studying in Canada. The packaging is excellent, delivery is quick, and every shipment arrives safely. The team also explains customs requirements very clearly.",
      rating: 5,
      image: "/images/user-avatar.svg"
    },
    {
      name: "Amit Mehta",
      role: "E-commerce Seller",
      quote: "VEER has helped us deliver international orders to customers in Australia, the USA, and Europe without any issues. Their shipping rates are competitive, and the tracking system gives both us and our customers complete visibility.",
      rating: 5,
      image: "/images/user-avatar.svg"
    },
    {
      name: "Nirali Desai",
      role: "University Student",
      quote: "I needed to send important university documents and additional luggage to the UK. The home pickup was convenient, the documents reached before my deadline, and the entire process was smooth from booking to delivery.",
      rating: 5,
      image: "/images/user-avatar.svg"
    },
    {
      name: "Kunal Trivedi",
      role: "Exporter",
      quote: "The customs clearance support provided by VEER saved us a lot of time. Their team guided us through all the required paperwork, and our shipment reached Germany exactly as scheduled.",
      rating: 5,
      image: "/images/user-avatar.svg"
    },
    {
      name: "Harsh Vyas",
      role: "Pharmaceutical Distributor",
      quote: "We shipped temperature-sensitive medical products overseas, and VEER handled everything professionally. Their communication, packaging standards, and commitment to timely delivery exceeded our expectations.",
      rating: 5,
      image: "/images/user-avatar.svg"
    },
    {
      name: "Mehul Joshi",
      role: "Manufacturer",
      quote: "Our factory regularly ships industrial samples to clients across Europe. VEER offers dependable logistics, secure packaging, and responsive customer support whenever we need shipment updates.",
      rating: 5,
      image: "/images/user-avatar.svg"
    },
    {
      name: "Sneha Kapoor",
      role: "Working Professional",
      quote: "I was looking for a trustworthy international courier service from Ahmedabad for sending documents to the USA. VEER made the process simple, affordable, and completely transparent. I would definitely use their service again.",
      rating: 5,
      image: "/images/user-avatar.svg"
    }
  ];

  console.log('Seeding testimonials...');
  await prisma.testimonial.deleteMany({});
  await prisma.testimonial.createMany({
    data: testimonials
  });
  console.log('Testimonials seeded successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
