import { 
  Globe, Package, Plane, Truck, ShieldCheck, Clock, Navigation, 
  DollarSign, FileText, Briefcase, HeartHandshake, ShieldAlert 
} from 'lucide-react';

export const BRAND_NAME = "VEER International Express Courier & Cargo";
export const BRAND_TAGLINE = "Fast. Secure. Worldwide Delivery.";
export const BRAND_DESCRIPTION = "Your trusted international courier and cargo partner based in Ahmedabad, delivering trust across the globe with speed and reliability.";

export const CONTACT_INFO = {
  phone: "+91 76007 62570",
  whatsapp: "+91 76007 62570",
  email: "veerinternationalcourier91@gmail.com",
  address: "SHOP NO 28 HAREKRISHNA SOPING CENTER NEAR SHIVAJI CHOWK NAVA NARODA AHMEDABAD",
  hours: "Mon - Sat: 09:00 AM - 08:00 PM, Sunday: Closed",
  socials: {
    facebook: "",
    twitter: "",
    linkedin: "",
    instagram: "https://www.instagram.com/veer_international_courier?igsh=MWprd2gwZ3F0Y3NsaQ=="
  },
  mapEmbedUrl: "https://maps.google.com/maps?q=SHOP%20NO%2028%20HAREKRISHNA%20SHOPPING%20CENTER%20NEAR%20SHIVAJI%20CHOWK%20NAVA%20NARODA%20AHMEDABAD&t=&z=15&ie=UTF8&iwloc=&output=embed"
};

export const NAV_LINKS = [
  { name: "Home", path: "/" },
  { name: "Services", path: "/services" },
  { name: "Tracking", path: "/tracking" },
  { name: "About Us", path: "/about" },
  { name: "Gallery", path: "/gallery" },
  { name: "Contact", path: "/contact" }
];

export const COUNTRIES = [
  { code: "US", name: "United States", zone: "Zone A" },
  { code: "GB", name: "United Kingdom", zone: "Zone B" },
  { code: "AE", name: "United Arab Emirates", zone: "Zone C" },
  { code: "DE", name: "Germany", zone: "Zone B" },
  { code: "CA", name: "Canada", zone: "Zone A" },
  { code: "AU", name: "Australia", zone: "Zone D" },
  { code: "SG", name: "Singapore", zone: "Zone C" },
  { code: "SA", name: "Saudi Arabia", zone: "Zone C" },
  { code: "FR", name: "France", zone: "Zone B" },
  { code: "JP", name: "Japan", zone: "Zone D" },
  { code: "NL", name: "Netherlands", zone: "Zone B" },
  { code: "NZ", name: "New Zealand", zone: "Zone D" }
];

export const SERVICES = [
  {
    id: "international-courier",
    title: "International Courier",
    description: "Reliable and fast door-to-door courier service for documents and parcels worldwide.",
    icon: Globe,
    benefits: [
      "Customs clearance assistance",
      "End-to-end real-time tracking",
      "Express delivery within 3-5 business days",
      "Secure tamper-proof packaging"
    ],
    image: "/images/international-courier.svg"
  },
  {
    id: "document-courier",
    title: "Document Courier",
    description: "Express and highly confidential handling for critical business documents and passports.",
    icon: FileText,
    benefits: [
      "Priority shipping lane",
      "Tamper-evident document pouches",
      "Signature on delivery required",
      "Next-day delivery available in major hubs"
    ],
    image: "/images/document-courier.svg"
  },
  {
    id: "express-delivery",
    title: "Express Delivery",
    description: "Time-definite international deliveries with guaranteed speed and custom-fit routes.",
    icon: Clock,
    benefits: [
      "Money-back delivery guarantee",
      "24/7 dedicated support desk",
      "Priority boarding on international cargo flights",
      "Immediate delivery notifications"
    ],
    image: "/images/express-delivery.svg"
  },
  {
    id: "air-cargo",
    title: "Air Cargo",
    description: "Global air freight services for heavy machinery, fragile parts, and bulk shipments.",
    icon: Plane,
    benefits: [
      "Charter flights and consolidation options",
      "Specialized oversized cargo handling",
      "DDP & DDU custom clearance terms",
      "Airport-to-airport & airport-to-door delivery"
    ],
    image: "/images/air-cargo.svg"
  },
  {
    id: "commercial-cargo",
    title: "Commercial Cargo",
    description: "Tailored supply chain and freight forwarding services for commercial exporters.",
    icon: Briefcase,
    benefits: [
      "Complete import/export documentation setup",
      "Multi-modal transit capabilities",
      "Sea-Air combined shipping solutions",
      "Warehousing and consolidation services"
    ],
    image: "/images/air-cargo.svg"
  },
  {
    id: "door-pickup",
    title: "Door Pickup Service",
    description: "Convenient parcel pickup right from your home or warehouse across Ahmedabad.",
    icon: Truck,
    benefits: [
      "Free scheduled pickup",
      "Weighing and documentation at your doorstep",
      "Instant consignment note generation",
      "Flexible pickup windows"
    ],
    image: "/images/express-delivery.svg"
  },
  {
    id: "parcel-packing",
    title: "Parcel Packing",
    description: "Professional, export-grade packaging solutions ensuring transit durability.",
    icon: ShieldCheck,
    benefits: [
      "Double-walled cardboard boxes",
      "Wooden crating for fragile goods",
      "Vacuum sealing for food items",
      "Strict compliance with airline packaging rules"
    ],
    image: "/images/parcel-packing.svg"
  },
  {
    id: "business-shipping",
    title: "Business Shipping",
    description: "End-to-end logistics solutions customized for corporate entities and manufacturers.",
    icon: HeartHandshake,
    benefits: [
      "Dedicated account managers",
      "Volume-based corporate discounts",
      "Custom API integration for order tracking",
      "Consolidated monthly invoicing"
    ],
    image: "/images/document-courier.svg"
  },
  {
    id: "medicine-delivery",
    title: "Medicine Delivery",
    description: "Safe, speed-focused shipping of life-saving medicines with cold-chain features.",
    icon: ShieldAlert,
    benefits: [
      "FDA documentation assistance",
      "Temperature-controlled packaging options",
      "Express priority custom clearance",
      "Daily dispatch to Europe, USA, and GCC"
    ],
    image: "/images/medicine-delivery.svg"
  },
  {
    id: "student-parcel",
    title: "Student Parcel",
    description: "Specially discounted excess baggage and document courier for university students.",
    icon: Package,
    benefits: [
      "Up to 25% student discount",
      "Books and personal items packaging",
      "University application document courier",
      "Free home pickup"
    ],
    image: "/images/parcel-packing.svg"
  },
  {
    id: "ecommerce-logistics",
    title: "E-commerce Logistics",
    description: "Direct-to-consumer international shipping for local e-commerce brands.",
    icon: Navigation,
    benefits: [
      "Seamless Shopify & WooCommerce plugins",
      "Low weight-break rates",
      "Automated returns processing",
      "Full API visibility for buyers"
    ],
    image: "/images/express-delivery.svg"
  },
  {
    id: "import-export",
    title: "Import Export Logistics",
    description: "B2B import/export facilitation including customs clearance at Ahmedabad Air Cargo.",
    icon: DollarSign,
    benefits: [
      "Customs house agent (CHA) services",
      "Duty computation and advisory",
      "Temporary import/export bonding",
      "Fast clearance for air freights"
    ],
    image: "/images/international-courier.svg"
  }
];

export const WHY_CHOOSE_US = [
  {
    title: "International Courier",
    description: "Seamless global shipping network covering over 220+ countries and territories.",
    icon: Globe
  },
  {
    title: "Door Pickup",
    description: "Hassle-free collection from your home, office or warehouse in Ahmedabad.",
    icon: Truck
  },
  {
    title: "Air Cargo",
    description: "Swift air freight services with priority airline cargo space bookings.",
    icon: Plane
  },
  {
    title: "Express Delivery",
    description: "Time-sensitive packages reach their global destinations via the fastest routes.",
    icon: Clock
  },
  {
    title: "Business Shipping",
    description: "Bespoke corporate logistics contracts with discounted freight rates.",
    icon: HeartHandshake
  },
  {
    title: "Secure Packaging",
    description: "Double-walled boxes, bubble wrap and professional crating for absolute safety.",
    icon: ShieldCheck
  },
  {
    title: "Live Tracking",
    description: "End-to-end updates from Ahmedabad dispatch directly to customer delivery.",
    icon: Navigation
  },
  {
    title: "Affordable Pricing",
    description: "Competitive international rates with transparent pricing and no hidden costs.",
    icon: DollarSign
  },
  {
    title: "Transit Insurance",
    description: "Optional financial safety cover to secure high-value shipments against loss.",
    icon: ShieldAlert
  },
  {
    title: "Fast Support",
    description: "Dedicated account support team available via phone, email, and WhatsApp.",
    icon: Clock
  }
];

export const SHIPPING_PROCESS = [
  { title: "Booking", description: "Submit details online or call us" },
  { title: "Pickup", description: "Free parcel collection from your doorstep" },
  { title: "Packaging", description: "Export-grade safety layering & weighing" },
  { title: "Warehouse", description: "Sorting and custom document preparation" },
  { title: "Flight Dispatch", description: "Express flight departure from Ahmedabad" },
  { title: "Destination Country", description: "Port of entry landing and verification" },
  { title: "Customs Clearance", description: "Import duties processing and approval" },
  { title: "Out for Delivery", description: "Handed over to the local last-mile courier" },
  { title: "Delivered", description: "Safe delivery and digital signature capture" }
];

export const TESTIMONIALS = [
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

export const FAQS = [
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

export const STATS = [
  { value: "220+", label: "Countries Served" },
  { value: "1.2M+", label: "Parcels Delivered" },
  { value: "99.8%", label: "Success Rate" },
  { value: "15k+", label: "Happy Customers" },
  { value: "10+", label: "Years Experience" },
  { value: "24/7", label: "Support Availability" }
];

export const BLOGS = [
  {
    title: "Navigating New Custom Clearance Regulations for E-commerce in 2026",
    summary: "Understand the updated duty thresholds, digital filings, and compliance strategies for seamless international shipments.",
    date: "June 25, 2026",
    readTime: "5 min read",
    image: "/images/document-courier.svg"
  },
  {
    title: "How to Securely Package Fragile Commercial Goods for Air Freight",
    summary: "A comprehensive guide on bubble wrapping, double-walled boxes, and customized wooden crating standard practices.",
    date: "June 18, 2026",
    readTime: "4 min read",
    image: "/images/parcel-packing.svg"
  },
  {
    title: "Air Cargo vs Ocean Freight: Selecting the Ideal Mode for Your Business",
    summary: "Analyze the cost, speed, capacity, and environmental aspects to determine the best logistical choice for your supply chain.",
    date: "June 10, 2026",
    readTime: "6 min read",
    image: "/images/air-cargo.svg"
  }
];
