export const content = {
    skills: {
        languages: [
            { name: "Python", icon: "python" },
            { name: "JavaScript/TypeScript", icon: "ts,js" },
            { name: "C/C++", icon: "cpp,c" },
            { name: "Java", icon: "java" },
            { name: "Kotlin", icon: "kotlin" },
            { name: "PHP", icon: "php" }
        ],
        frameworks: [
            { name: "Next.js", icon: "nextjs" },
            { name: "React", icon: "react" },
            { name: "Node.js", icon: "nodejs" },
            { name: "Django", icon: "django" },
            { name: "Laravel", icon: "laravel" },
            { name: "Flutter", icon: "flutter" }
        ],
        databases: [
            { name: "PostgreSQL", icon: "postgres" },
            { name: "MongoDB", icon: "mongodb" },
            { name: "MySQL", icon: "mysql" },
            { name: "MS SQL Server", icon: "azure" }
        ],
        tools: [
            { name: "Docker", icon: "docker" },
            { name: "Git", icon: "git" },
            { name: "Cursor", icon: "" },
            { name: "CI/CD", icon: "githubactions" },
            { name: "Postman", icon: "postman" }
        ],
        other: [
            { name: "Vibe Coding", icon: "" },
            { name: "AI SDKs (Claude/OpenAI)", icon: "" },
            { name: "System Design", icon: "" },
            { name: "Prompt Engineering", icon: "" }
        ],
    },
    portfolio: [
        {
            id: "blackstone-crm",
            title: "BlackStone CRM",
            category: "CRM & Sales System",
            brief: "Role-based CRM for sales teams with customer and invoice management, inventory and financial reporting. Built with React, Node.js and MongoDB.",
            seoTitle: "BlackStone CRM: Sales Pipeline",
            description: "Built a robust Customer Relationship Management system tailored for high-volume sales teams. The system centralizes client data, tracks interaction history, and automates follow-ups. Key features include a dynamic dashboard for real-time sales metrics, role-based access control, and integration with third-party email services.",
            role: "Full Stack Developer",
            tech: "React, Node.js, MongoDB, Claude API",
            image: "/assets/img/blackstone/image2.png",
            screenshots: [
                "/assets/img/blackstone/image2.png",
                "/assets/img/blackstone/image3.png",
                "/assets/img/blackstone/image4.png",
                "/assets/img/blackstone/image5.png"
            ],
            tags: ["Web", "Enterprise", "AI"],
            links: {
                github: "https://github.com/ar162387/BlackStone",
            }
        },
        {
            id: "yapp-multimedia",
            title: "Yapp Multimedia",
            category: "Social Platform",
            brief: "Flutter app that combines an image with recorded audio into a shareable video, with on-device FFmpeg processing, playback and a creations library.",
            seoTitle: "Yapp Multimedia Flutter App",
            description: "The Yapp application allows users to create unique media experiences by combining audio, images, and video. Engineered a cross-platform social application using Flutter. Features include real-time messaging, media sharing, and user status updates. Implemented a scalable backend with Firebase Firestore to handle high concurrency and instant data syncing.",
            role: "Lead Developer",
            tech: "Flutter, Firebase, FFmpegKit, Provider",
            image: "/assets/img/yapp/image0.png",
            screenshots: [
                "/assets/img/yapp/image0.png",
                "/assets/img/yapp/image1.png",
                "/assets/img/yapp/image2.png",
                "/assets/img/yapp/image3.png"
            ],
            tags: ["Mobile", "Cross-Platform", "Social"],
            links: {
                github: "https://github.com/ar162387/yapp",
            }
        },
        {
            id: "bms-system",
            title: "Building Management System",
            category: "Management System",
            brief: "Web platform for building managers and residents: amenity bookings, inspections, document expiry reminders and real-time alerts.",
            seoTitle: "Building Management System",
            description: "A Building Management System (BMS) designed to help real estate owners, building managers, committees/boards, and residents run a building smoothly. It brings day‑to‑day tasks into one place: bookings, inspections, announcements, documents, and instant alerts.",
            role: "Full Stack Developer",
            tech: "React, Node.js, Cloudinary, Email Services",
            image: "/assets/img/bms/image0.png",
            screenshots: [
                "/assets/img/bms/image0.png",
                "/assets/img/bms/image1.png",
                "/assets/img/bms/image2.png",
                "/assets/img/bms/image3.png",
                "/assets/img/bms/image4.png",
                "/assets/img/bms/image5.png",
                "/assets/img/bms/image6.png"
            ],
            tags: ["Web", "Real Estate", "Management"],
            links: {
                github: "https://github.com/ar162387/bms",
            }
        },
        {
            id: "tgif-food",
            title: "TGIF Dabba",
            category: "Restaurant CMS & Delivery",
            brief: "Restaurant CMS and customer delivery platform with Stripe payments, daily menu publishing and role-based order management.",
            seoTitle: "TGIF Dabba Restaurant CMS",
            description: "A robust full-stack solution featuring a restaurant CMS and customer-facing delivery platform. Built with React, Node.js, and MongoDB, it facilitates secure payments via Stripe, daily menu scheduling, and real-time order tracking. The system integrates complex inventory management with role-based authentication (JWT), ensuring seamless operations and financial security.",
            role: "Full Stack Developer",
            tech: "React, Node.js, MongoDB, Express, Stripe, Tailwind CSS",
            image: "/assets/img/tgifdabba/image0.png",
            screenshots: [
                "/assets/img/tgifdabba/image0.png",
                "/assets/img/tgifdabba/image1.png",
                "/assets/img/tgifdabba/image2.png",
                "/assets/img/tgifdabba/image3.png"
            ],
            tags: ["Web", "CMS", "Stripe", "Full Stack"],
            links: {
                github: "https://github.com/ar162387/tgifdabba.git",
                live: "http://tgifdabba.co.uk"
            }
        },
        {
            id: "around-you",
            title: "AroundYou",
            category: "Location-Based Ecosystem",
            brief: "React Native app for local commerce: multi-shop carts, PostGIS delivery-zone validation, real-time order and runner tracking.",
            seoTitle: "AroundYou Local Delivery App",
            description: "A sophisticated location-aware mobile application serving both consumers and merchants. Built with a scalable React Native architecture, it features real-time order tracking via Supabase, geospatial delivery zone validation using PostGIS, and a robust state management system with Zustand and React Query. The platform supports multi-shop carts, live runner tracking, and comprehensive merchant dashboards.",
            role: "Mobile Architect & Lead Developer",
            tech: "React Native, Supabase, PostGIS, TypeScript, NativeWind",
            image: "/assets/img/aroundyou/image0.png",
            screenshots: [
                "/assets/img/aroundyou/image0.png",
                "/assets/img/aroundyou/image1.png",
                "/assets/img/aroundyou/image2.png",
                "/assets/img/aroundyou/image3.png",
                "/assets/img/aroundyou/image4.png",
                "/assets/img/aroundyou/image5.png"
            ],
            tags: ["Mobile", "Geospatial", "Real-Time"],
            links: {
                github: "https://github.com/ar162387/AroundYouFYP.git",
            }
        }
    ],
    resume: {
        summary: "Passionate and adaptable freelancer with strong expertise in computer programming, full-stack web development, and mobile application development. Specialized in 'vibe coding'—leveraging AI for high-velocity project delivery.",
        education: [
            {
                degree: "Bachelor of Computer Science",
                institution: "Bahria University",
                desc: "Focus on Advanced Algorithms, AI, and Software Engineering."
            },
            {
                degree: "Matriculation & FSc (CS)",
                institution: "Military College Murree",
                desc: "Distinction in discipline, strategic thinking, and leadership."
            }
        ],
        experience: [
            {
                role: "Freelance & Vibe Coder",
                period: "2023 - Present",
                company: "Superprof & International Clients",
                desc: "Delivering full-stack web and mobile applications for diverse clients. Specializing in AI-assisted 'vibe coding' to accelerate development cycles and ensure high-performance deliverables."
            },
            {
                role: "Web Developer Intern",
                period: "Aug - Sept 2024",
                company: "National Center of Physics (NCP)",
                desc: "Developed a full-stack portal module using Vue.js, Django, and MS SQL Server 2022. Streamlined internal data management processes."
            },
            {
                role: "Web Developer Intern",
                period: "Sept - Oct 2023",
                company: "Tbox Software Solutions",
                desc: "Built dynamic websites using PHP Laravel and WordPress. Developed REST APIs following MVC architecture for scalable web solutions."
            },
            {
                role: "Data Science Intern",
                period: "Aug - Sept 2022",
                company: "NRTC",
                desc: "Conducted data cleaning, visualization, and predictive modeling using regression and neural networks with Python/Sci-kit Learn."
            }
        ]
    },
    contact: {
        address: "Central London, United Kingdom",
        location: "Central London, United Kingdom — working with clients worldwide",
        phone: "03029309083",
        email: "Vibe.coderz83@gmail.com"
    }
};
