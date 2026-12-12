import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding OOU Digital Library database...");

  const adminHash = await bcrypt.hash("Admin@2026!", 12);
  const librarianHash = await bcrypt.hash("Librarian@2026!", 12);
  const studentHash = await bcrypt.hash("Student@2026!", 12);

  // 1. Library Settings
  await prisma.librarySettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      libraryName: "Olabisi Onabanjo University Digital Library",
      libraryEmail: "library@oouagoiwoye.edu.ng",
      libraryPhone: "+234 (0) 803 123 4567",
      libraryAddress: "Main Campus, Ago-Iwoye, Ogun State, Nigeria",
      maxBooksPerStudent: 4,
      borrowDurationDays: 14,
      maxRenewals: 2,
      allowRenewals: true,
      enableOverduePenalties: true,
      penaltyPerDay: 100,
      gracePeriodDays: 1,
      allowRequestsWithOverdue: false,
      lowInventoryThreshold: 2,
    },
  });

  // 2. Users
  const admin = await prisma.user.upsert({
    where: { email: "admin@ooulibrary.edu.ng" },
    update: {},
    create: {
      email: "admin@ooulibrary.edu.ng",
      passwordHash: adminHash,
      role: "ADMIN",
      status: "ACTIVE",
      librarianProfile: {
        create: {
          fullName: "Prof. Olusegun Adeyemi",
          staffId: "OOU-ADM-001",
          department: "University Library Administration",
          phone: "+234 802 111 0001",
        },
      },
    },
  });

  const librarian1 = await prisma.user.upsert({
    where: { email: "librarian@ooulibrary.edu.ng" },
    update: {},
    create: {
      email: "librarian@ooulibrary.edu.ng",
      passwordHash: librarianHash,
      role: "LIBRARIAN",
      status: "ACTIVE",
      librarianProfile: {
        create: {
          fullName: "Dr. Folake Ogunleye",
          staffId: "OOU-LIB-014",
          department: "Circulation & Reference Services",
          phone: "+234 803 222 0014",
        },
      },
    },
  });

  const student1 = await prisma.user.upsert({
    where: { email: "student@ooulibrary.edu.ng" },
    update: {},
    create: {
      email: "student@ooulibrary.edu.ng",
      passwordHash: studentHash,
      role: "STUDENT",
      status: "ACTIVE",
      studentProfile: {
        create: {
          fullName: "Adebayo Oluwaseun",
          matricNumber: "SCI/22/23/0142",
          department: "Computer Science",
          faculty: "Faculty of Science",
          level: "300 Level",
          phone: "+234 810 333 0142",
        },
      },
    },
  });

  const student2 = await prisma.user.upsert({
    where: { email: "chidinma.okafor@ooulibrary.edu.ng" },
    update: {},
    create: {
      email: "chidinma.okafor@ooulibrary.edu.ng",
      passwordHash: studentHash,
      role: "STUDENT",
      status: "ACTIVE",
      studentProfile: {
        create: {
          fullName: "Chidinma Okafor",
          matricNumber: "ENG/21/22/0089",
          department: "Computer Engineering",
          faculty: "Faculty of Engineering",
          level: "400 Level",
          phone: "+234 812 444 0089",
        },
      },
    },
  });

  const student3 = await prisma.user.upsert({
    where: { email: "ibrahim.musa@ooulibrary.edu.ng" },
    update: {},
    create: {
      email: "ibrahim.musa@ooulibrary.edu.ng",
      passwordHash: studentHash,
      role: "STUDENT",
      status: "ACTIVE",
      studentProfile: {
        create: {
          fullName: "Ibrahim Musa",
          matricNumber: "ART/23/24/0215",
          department: "English & Literary Studies",
          faculty: "Faculty of Arts",
          level: "200 Level",
          phone: "+234 809 555 0215",
        },
      },
    },
  });

  // 3. Categories
  const categoryNames = [
    { name: "Literature", slug: "literature", description: "Classic & contemporary world literature, poetry, and literary criticism." },
    { name: "Technology", slug: "technology", description: "Computer science, software engineering, AI, and digital systems." },
    { name: "Engineering", slug: "engineering", description: "Electrical, mechanical, civil, and computer engineering foundations." },
    { name: "Science", slug: "science", description: "Physics, chemistry, biology, and natural sciences." },
    { name: "Mathematics", slug: "mathematics", description: "Pure and applied mathematics, statistics, and formal logic." },
    { name: "Economics", slug: "economics", description: "Macroeconomics, microeconomics, and development studies." },
    { name: "Business", slug: "business", description: "Management, finance, entrepreneurship, and organizational strategy." },
    { name: "History", slug: "history", description: "African history, world civilizations, and archival studies." },
    { name: "Fiction", slug: "fiction", description: "Literary fiction, historical novels, and contemporary narratives." },
    { name: "Non-Fiction", slug: "non-fiction", description: "Essays, biographies, journalism, and cultural analysis." },
    { name: "Arts", slug: "arts", description: "Fine arts, architecture, musicology, and visual culture." },
    { name: "Religion", slug: "religion", description: "Comparative religion, theology, and philosophical traditions." },
  ];

  const categoryMap: Record<string, string> = {};
  for (const cat of categoryNames) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    categoryMap[cat.slug] = created.id;
  }

  // 4. Books & Copies
  const booksData = [
    {
      title: "Things Fall Apart",
      author: "Chinua Achebe",
      isbn: "978-0385474542",
      publisher: "Heinemann Educational Books",
      publicationYear: 1958,
      edition: "50th Anniversary Edition",
      language: "English",
      summary: "A foundational masterpiece of modern African literature chronicling the life of Okonkwo and the clash of cultures in pre-colonial Igboland.",
      description: "Set in the Igbo village of Umuofia, Things Fall Apart follows Okonkwo, a respected warrior and clan leader, whose world unravels with the arrival of European missionaries and colonial administrators. Widely regarded as the archetypal modern African novel in English.",
      coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80",
      shelfLocation: "A-104",
      categorySlug: "literature",
      featured: true,
      borrowCount: 48,
      copies: 5,
    },
    {
      title: "Introduction to Algorithms",
      author: "Thomas H. Cormen, Charles E. Leiserson",
      isbn: "978-0262046305",
      publisher: "MIT Press",
      publicationYear: 2022,
      edition: "4th Edition",
      language: "English",
      summary: "The comprehensive, authoritative textbook on computer algorithms, data structures, and computational complexity.",
      description: "Covering a broad range of algorithms in depth, yet making their design and analysis accessible to all levels of readers, this fourth edition features new chapters on matchings in bipartite graphs, online algorithms, and machine learning.",
      coverImage: "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=600&q=80",
      shelfLocation: "T-201",
      categorySlug: "technology",
      featured: true,
      borrowCount: 62,
      copies: 6,
    },
    {
      title: "Clean Architecture: A Craftsman's Guide",
      author: "Robert C. Martin",
      isbn: "978-0134494166",
      publisher: "Prentice Hall",
      publicationYear: 2017,
      edition: "1st Edition",
      language: "English",
      summary: "Essential principles of software architecture, component design, and building maintainable systems.",
      description: "By applying universal rules of software architecture, you can dramatically improve developer productivity throughout the life of any software system. Robert C. Martin presents direct, no-nonsense solutions to the real challenges of software design.",
      coverImage: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80",
      shelfLocation: "T-208",
      categorySlug: "technology",
      featured: false,
      borrowCount: 39,
      copies: 4,
    },
    {
      title: "Principles of Economics",
      author: "N. Gregory Mankiw",
      isbn: "978-0357038314",
      publisher: "Cengage Learning",
      publicationYear: 2020,
      edition: "9th Edition",
      language: "English",
      summary: "A clear, engaging introduction to microeconomic and macroeconomic theory and policy.",
      description: "Designed to make economics accessible and relevant, Mankiw's Principles of Economics emphasizes real-world applications, policy analysis, and the ten core principles that govern economic decision-making.",
      coverImage: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=600&q=80",
      shelfLocation: "E-112",
      categorySlug: "economics",
      featured: true,
      borrowCount: 34,
      copies: 4,
    },
    {
      title: "Half of a Yellow Sun",
      author: "Chimamanda Ngozi Adichie",
      isbn: "978-1400095209",
      publisher: "Knopf",
      publicationYear: 2006,
      edition: "1st Edition",
      language: "English",
      summary: "A sweeping, deeply humane novel of love, betrayal, and survival during the Nigerian-Biafran War.",
      description: "With effortless grace, Chimamanda Ngozi Adichie recreates a seminal moment in modern African history: Biafra's impassioned struggle to establish an independent republic in Nigeria during the 1960s.",
      coverImage: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=600&q=80",
      shelfLocation: "F-045",
      categorySlug: "fiction",
      featured: true,
      borrowCount: 53,
      copies: 5,
    },
    {
      title: "Engineering Mechanics: Statics & Dynamics",
      author: "Russell C. Hibbeler",
      isbn: "978-0133915426",
      publisher: "Pearson",
      publicationYear: 2015,
      edition: "14th Edition",
      language: "English",
      summary: "A rigorous foundation in rigid-body mechanics, vector analysis, and structural equilibrium.",
      description: "Hibbeler's Engineering Mechanics excels in providing a clear and thorough presentation of the theory and application of engineering mechanics, empowering students to visualize physical problems.",
      coverImage: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80",
      shelfLocation: "EN-304",
      categorySlug: "engineering",
      featured: false,
      borrowCount: 29,
      copies: 4,
    },
    {
      title: "Linear Algebra Done Right",
      author: "Sheldon Axler",
      isbn: "978-3319110790",
      publisher: "Springer",
      publicationYear: 2015,
      edition: "3rd Edition",
      language: "English",
      summary: "A conceptual, determinant-free approach to vector spaces, linear maps, and inner product spaces.",
      description: "This text for a second course in linear algebra is aimed at math majors and graduate students. The novel approach banishes determinants to the end of the book and focuses on the central goal of linear algebra: understanding the structure of linear operators.",
      coverImage: "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80",
      shelfLocation: "M-108",
      categorySlug: "mathematics",
      featured: false,
      borrowCount: 27,
      copies: 3,
    },
    {
      title: "A Brief History of Time",
      author: "Stephen Hawking",
      isbn: "978-0553380163",
      publisher: "Bantam Books",
      publicationYear: 1998,
      edition: "Updated Edition",
      language: "English",
      summary: "A landmark exploration of cosmology, black holes, the Big Bang, and the nature of time itself.",
      description: "Was there a beginning of time? Could time run backwards? Is the universe infinite or does it have boundaries? Stephen Hawking guides readers through the profound questions of modern theoretical physics.",
      coverImage: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=600&q=80",
      shelfLocation: "S-088",
      categorySlug: "science",
      featured: true,
      borrowCount: 41,
      copies: 4,
    },
    {
      title: "The Art of Strategy",
      author: "Avinash K. Dixit, Barry J. Nalebuff",
      isbn: "978-0393337174",
      publisher: "W. W. Norton & Company",
      publicationYear: 2010,
      edition: "Reprint Edition",
      language: "English",
      summary: "A game theorist's guide to success in business, negotiation, and everyday decision-making.",
      description: "Game theory means rigorous strategic thinking. Dixit and Nalebuff show how to outmaneuver rivals, find common ground, and make better decisions in competitive environments.",
      coverImage: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=600&q=80",
      shelfLocation: "B-210",
      categorySlug: "business",
      featured: false,
      borrowCount: 22,
      copies: 3,
    },
    {
      title: "A History of Africa",
      author: "J.D. Fage, William Tordoff",
      isbn: "978-0415252485",
      publisher: "Routledge",
      publicationYear: 2001,
      edition: "4th Edition",
      language: "English",
      summary: "A comprehensive survey of African history from ancient civilizations to the post-colonial era.",
      description: "Covering the entire continent from the earliest times to the present day, this classic volume examines social, economic, and political transformations across Africa.",
      coverImage: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=600&q=80",
      shelfLocation: "H-119",
      categorySlug: "history",
      featured: false,
      borrowCount: 19,
      copies: 3,
    },
  ];

  const createdBooks: { id: string; title: string; copies: { id: string }[] }[] = [];

  for (const b of booksData) {
    const { categorySlug, copies, ...bookFields } = b;
    const existing = await prisma.book.findUnique({ where: { isbn: b.isbn } });
    if (!existing) {
      const book = await prisma.book.create({
        data: {
          ...bookFields,
          categoryId: categoryMap[categorySlug],
          copies: {
            create: Array.from({ length: copies }).map((_, idx) => ({
              accessionNumber: `OOU-${categorySlug.slice(0, 3).toUpperCase()}-${b.isbn.slice(-4)}-${String(idx + 1).padStart(2, "0")}`,
              status: "AVAILABLE",
            })),
          },
        },
        include: { copies: true },
      });
      createdBooks.push({ id: book.id, title: book.title, copies: book.copies });
    }
  }

  // 5. Seed realistic transactions & requests if we just created books
  if (createdBooks.length >= 5) {
    const now = new Date();
    const daysAgo = (d: number) => new Date(now.getTime() - d * 86400000);
    const daysFromNow = (d: number) => new Date(now.getTime() + d * 86400000);

    // Active issued book for student1 (due in 5 days)
    const copy1 = createdBooks[0].copies[0];
    await prisma.bookCopy.update({ where: { id: copy1.id }, data: { status: "ISSUED" } });
    await prisma.borrowTransaction.create({
      data: {
        studentId: student1.id,
        bookId: createdBooks[0].id,
        copyId: copy1.id,
        issuedById: librarian1.id,
        issuedAt: daysAgo(9),
        expectedReturnAt: daysFromNow(5),
        status: "ISSUED",
      },
    });

    // Overdue book for student2 (due 4 days ago)
    const copy2 = createdBooks[1].copies[0];
    await prisma.bookCopy.update({ where: { id: copy2.id }, data: { status: "ISSUED" } });
    await prisma.borrowTransaction.create({
      data: {
        studentId: student2.id,
        bookId: createdBooks[1].id,
        copyId: copy2.id,
        issuedById: librarian1.id,
        issuedAt: daysAgo(18),
        expectedReturnAt: daysAgo(4),
        status: "OVERDUE",
      },
    });

    // Returned book for student1
    const copy3 = createdBooks[2].copies[0];
    await prisma.borrowTransaction.create({
      data: {
        studentId: student1.id,
        bookId: createdBooks[2].id,
        copyId: copy3.id,
        issuedById: librarian1.id,
        returnedToId: librarian1.id,
        issuedAt: daysAgo(30),
        expectedReturnAt: daysAgo(16),
        returnedAt: daysAgo(17),
        status: "RETURNED",
      },
    });

    // Pending borrow request from student1
    await prisma.borrowRequest.create({
      data: {
        studentId: student1.id,
        bookId: createdBooks[4].id,
        status: "PENDING",
        notes: "Needed for my African Literature seminar paper.",
      },
    });

    // Pending borrow request from student3
    await prisma.borrowRequest.create({
      data: {
        studentId: student3.id,
        bookId: createdBooks[3].id,
        status: "PENDING",
        notes: "Course reference for ECO 201.",
      },
    });

    // Notifications
    await prisma.notification.createMany({
      data: [
        {
          userId: student1.id,
          title: "Return Deadline Approaching",
          message: `"${createdBooks[0].title}" is due in 5 days. Please return or request a renewal.`,
          type: "WARNING",
          link: "/student/my-books",
        },
        {
          userId: student1.id,
          title: "Borrowing Request Submitted",
          message: `Your request for "${createdBooks[4].title}" has been received and is awaiting librarian approval.`,
          type: "INFO",
          link: "/student/my-books",
        },
        {
          userId: librarian1.id,
          title: "New Borrowing Request",
          message: `Adebayo Oluwaseun requested "${createdBooks[4].title}".`,
          type: "INFO",
          link: "/librarian/requests",
        },
        {
          userId: librarian1.id,
          title: "Overdue Book Alert",
          message: `Chidinma Okafor has an overdue book: "${createdBooks[1].title}" (4 days overdue).`,
          type: "DANGER",
          link: "/librarian/overdue",
        },
      ],
    });

    // Activity logs
    await prisma.activityLog.createMany({
      data: [
        {
          actorId: student1.id,
          action: "BORROW_REQUEST_CREATED",
          entityType: "BorrowRequest",
          details: `Adebayo Oluwaseun requested "${createdBooks[4].title}"`,
        },
        {
          actorId: librarian1.id,
          action: "BOOK_ISSUED",
          entityType: "BorrowTransaction",
          details: `Dr. Folake Ogunleye issued "${createdBooks[0].title}" to Adebayo Oluwaseun`,
        },
        {
          actorId: librarian1.id,
          action: "BOOK_RETURNED",
          entityType: "BorrowTransaction",
          details: `Adebayo Oluwaseun returned "${createdBooks[2].title}"`,
        },
      ],
    });
  }

  console.log("Seeding completed successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
