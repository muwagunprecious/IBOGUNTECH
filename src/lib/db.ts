import { DatabaseSync } from "node:sqlite";
import path from "path";
import crypto from "crypto";
import bcrypt from "bcryptjs";

const dbPath = path.join(process.cwd(), "dev.db");

const globalForDb = globalThis as unknown as {
  sqliteDb: DatabaseSync | undefined;
  dbInitialized: boolean | undefined;
};

export const db = globalForDb.sqliteDb ?? new DatabaseSync(dbPath);
if (process.env.NODE_ENV !== "production") {
  globalForDb.sqliteDb = db;
}

export function newId(): string {
  return crypto.randomUUID().replace(/-/g, "").slice(0, 24);
}

export function withTransaction<T>(fn: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}

export function initDatabase() {
  if (globalForDb.dbInitialized) return;

  db.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS User (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      passwordHash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'STUDENT',
      status TEXT NOT NULL DEFAULT 'ACTIVE',
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS StudentProfile (
      id TEXT PRIMARY KEY,
      userId TEXT UNIQUE NOT NULL REFERENCES User(id) ON DELETE CASCADE,
      fullName TEXT NOT NULL,
      matricNumber TEXT UNIQUE NOT NULL,
      department TEXT NOT NULL,
      faculty TEXT NOT NULL,
      level TEXT NOT NULL,
      phone TEXT,
      avatarUrl TEXT,
      notes TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS LibrarianProfile (
      id TEXT PRIMARY KEY,
      userId TEXT UNIQUE NOT NULL REFERENCES User(id) ON DELETE CASCADE,
      fullName TEXT NOT NULL,
      staffId TEXT UNIQUE NOT NULL,
      department TEXT NOT NULL DEFAULT 'University Library',
      phone TEXT,
      avatarUrl TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS Category (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS Book (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      isbn TEXT UNIQUE NOT NULL,
      publisher TEXT NOT NULL,
      publicationYear INTEGER NOT NULL,
      edition TEXT NOT NULL DEFAULT '1st Edition',
      language TEXT NOT NULL DEFAULT 'English',
      summary TEXT NOT NULL,
      description TEXT NOT NULL,
      coverImage TEXT,
      shelfLocation TEXT NOT NULL,
      categoryId TEXT NOT NULL REFERENCES Category(id),
      isArchived INTEGER NOT NULL DEFAULT 0,
      featured INTEGER NOT NULL DEFAULT 0,
      borrowCount INTEGER NOT NULL DEFAULT 0,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS BookCopy (
      id TEXT PRIMARY KEY,
      bookId TEXT NOT NULL REFERENCES Book(id) ON DELETE CASCADE,
      accessionNumber TEXT UNIQUE NOT NULL,
      status TEXT NOT NULL DEFAULT 'AVAILABLE',
      conditionNotes TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS BorrowRequest (
      id TEXT PRIMARY KEY,
      studentId TEXT NOT NULL REFERENCES User(id) ON DELETE CASCADE,
      bookId TEXT NOT NULL REFERENCES Book(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'PENDING',
      notes TEXT,
      rejectionReason TEXT,
      requestedAt TEXT NOT NULL DEFAULT (datetime('now')),
      reviewedAt TEXT,
      reviewedById TEXT REFERENCES User(id)
    );

    CREATE TABLE IF NOT EXISTS BorrowTransaction (
      id TEXT PRIMARY KEY,
      requestId TEXT UNIQUE REFERENCES BorrowRequest(id),
      studentId TEXT NOT NULL REFERENCES User(id) ON DELETE CASCADE,
      bookId TEXT NOT NULL REFERENCES Book(id) ON DELETE CASCADE,
      copyId TEXT NOT NULL REFERENCES BookCopy(id),
      issuedById TEXT NOT NULL REFERENCES User(id),
      returnedToId TEXT REFERENCES User(id),
      issuedAt TEXT NOT NULL DEFAULT (datetime('now')),
      expectedReturnAt TEXT NOT NULL,
      returnedAt TEXT,
      status TEXT NOT NULL DEFAULT 'ISSUED',
      renewalCount INTEGER NOT NULL DEFAULT 0,
      notes TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS RenewalRequest (
      id TEXT PRIMARY KEY,
      transactionId TEXT NOT NULL REFERENCES BorrowTransaction(id) ON DELETE CASCADE,
      studentId TEXT NOT NULL REFERENCES User(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'PENDING',
      requestedDays INTEGER NOT NULL DEFAULT 7,
      reason TEXT,
      reviewedById TEXT REFERENCES User(id),
      reviewedAt TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS Notification (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL REFERENCES User(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'INFO',
      isRead INTEGER NOT NULL DEFAULT 0,
      link TEXT,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ActivityLog (
      id TEXT PRIMARY KEY,
      actorId TEXT REFERENCES User(id) ON DELETE SET NULL,
      action TEXT NOT NULL,
      entityType TEXT NOT NULL,
      entityId TEXT,
      details TEXT NOT NULL,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS LibrarySettings (
      id TEXT PRIMARY KEY,
      libraryName TEXT NOT NULL DEFAULT 'Olabisi Onabanjo University Digital Library',
      libraryEmail TEXT NOT NULL DEFAULT 'library@oouagoiwoye.edu.ng',
      libraryPhone TEXT NOT NULL DEFAULT '+234 (0) 803 123 4567',
      libraryAddress TEXT NOT NULL DEFAULT 'Main Campus, Ago-Iwoye, Ogun State, Nigeria',
      maxBooksPerStudent INTEGER NOT NULL DEFAULT 4,
      borrowDurationDays INTEGER NOT NULL DEFAULT 14,
      maxRenewals INTEGER NOT NULL DEFAULT 2,
      allowRenewals INTEGER NOT NULL DEFAULT 1,
      enableOverduePenalties INTEGER NOT NULL DEFAULT 1,
      penaltyPerDay REAL NOT NULL DEFAULT 100,
      gracePeriodDays INTEGER NOT NULL DEFAULT 1,
      allowRequestsWithOverdue INTEGER NOT NULL DEFAULT 0,
      lowInventoryThreshold INTEGER NOT NULL DEFAULT 2,
      updatedAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS Penalty (
      id TEXT PRIMARY KEY,
      transactionId TEXT NOT NULL REFERENCES BorrowTransaction(id) ON DELETE CASCADE,
      studentId TEXT NOT NULL REFERENCES User(id) ON DELETE CASCADE,
      amount REAL NOT NULL,
      reason TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'UNPAID',
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      paidAt TEXT
    );
  `);

  // Seed if empty
  const userCount = db.prepare("SELECT COUNT(*) as count FROM User").get() as { count: number };
  if (userCount.count === 0) {
    seedDatabase();
  }

  globalForDb.dbInitialized = true;
}

function seedDatabase() {
  const adminHash = bcrypt.hashSync("Admin@2026!", 10);
  const librarianHash = bcrypt.hashSync("Librarian@2026!", 10);
  const studentHash = bcrypt.hashSync("Student@2026!", 10);

  db.prepare(`INSERT OR IGNORE INTO LibrarySettings (id) VALUES ('default')`).run();

  const adminId = newId();
  const libId = newId();
  const stu1Id = newId();
  const stu2Id = newId();
  const stu3Id = newId();

  const insertUser = db.prepare(
    `INSERT INTO User (id, email, passwordHash, role, status) VALUES (?, ?, ?, ?, 'ACTIVE')`
  );
  insertUser.run(adminId, "admin@ooulibrary.edu.ng", adminHash, "ADMIN");
  insertUser.run(libId, "librarian@ooulibrary.edu.ng", librarianHash, "LIBRARIAN");
  insertUser.run(stu1Id, "student@ooulibrary.edu.ng", studentHash, "STUDENT");
  insertUser.run(stu2Id, "chidinma.okafor@ooulibrary.edu.ng", studentHash, "STUDENT");
  insertUser.run(stu3Id, "ibrahim.musa@ooulibrary.edu.ng", studentHash, "STUDENT");

  const insertLib = db.prepare(
    `INSERT INTO LibrarianProfile (id, userId, fullName, staffId, department, phone) VALUES (?, ?, ?, ?, ?, ?)`
  );
  insertLib.run(newId(), adminId, "Prof. Olusegun Adeyemi", "OOU-ADM-001", "University Library Administration", "+234 802 111 0001");
  insertLib.run(newId(), libId, "Dr. Folake Ogunleye", "OOU-LIB-014", "Circulation & Reference Services", "+234 803 222 0014");

  const insertStu = db.prepare(
    `INSERT INTO StudentProfile (id, userId, fullName, matricNumber, department, faculty, level, phone) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  insertStu.run(newId(), stu1Id, "Adebayo Oluwaseun", "SCI/22/23/0142", "Computer Science", "Faculty of Science", "300 Level", "+234 810 333 0142");
  insertStu.run(newId(), stu2Id, "Chidinma Okafor", "ENG/21/22/0089", "Computer Engineering", "Faculty of Engineering", "400 Level", "+234 812 444 0089");
  insertStu.run(newId(), stu3Id, "Ibrahim Musa", "ART/23/24/0215", "English & Literary Studies", "Faculty of Arts", "200 Level", "+234 809 555 0215");

  const cats = [
    ["Literature", "literature", "Classic & contemporary world literature, poetry, and literary criticism."],
    ["Technology", "technology", "Computer science, software engineering, AI, and digital systems."],
    ["Engineering", "engineering", "Electrical, mechanical, civil, and computer engineering foundations."],
    ["Science", "science", "Physics, chemistry, biology, and natural sciences."],
    ["Mathematics", "mathematics", "Pure and applied mathematics, statistics, and formal logic."],
    ["Economics", "economics", "Macroeconomics, microeconomics, and development studies."],
    ["Business", "business", "Management, finance, entrepreneurship, and organizational strategy."],
    ["History", "history", "African history, world civilizations, and archival studies."],
    ["Fiction", "fiction", "Literary fiction, historical novels, and contemporary narratives."],
    ["Non-Fiction", "non-fiction", "Essays, biographies, journalism, and cultural analysis."],
    ["Arts", "arts", "Fine arts, architecture, musicology, and visual culture."],
    ["Religion", "religion", "Comparative religion, theology, and philosophical traditions."],
  ];

  const catMap: Record<string, string> = {};
  const insertCat = db.prepare(`INSERT INTO Category (id, name, slug, description) VALUES (?, ?, ?, ?)`);
  for (const [name, slug, desc] of cats) {
    const cid = newId();
    catMap[slug] = cid;
    insertCat.run(cid, name, slug, desc);
  }

  const books = [
    ["Things Fall Apart", "Chinua Achebe", "978-0385474542", "Heinemann Educational Books", 1958, "50th Anniversary Edition", "A foundational masterpiece of modern African literature chronicling the life of Okonkwo.", "Set in the Igbo village of Umuofia, Things Fall Apart follows Okonkwo, a respected warrior and clan leader, whose world unravels with the arrival of European missionaries.", "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80", "A-104", "literature", 1, 48, 5],
    ["Introduction to Algorithms", "Thomas H. Cormen, Charles E. Leiserson", "978-0262046305", "MIT Press", 2022, "4th Edition", "The comprehensive, authoritative textbook on computer algorithms and data structures.", "Covering a broad range of algorithms in depth, yet making their design and analysis accessible to all levels of readers.", "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=600&q=80", "T-201", "technology", 1, 62, 6],
    ["Clean Architecture", "Robert C. Martin", "978-0134494166", "Prentice Hall", 2017, "1st Edition", "Essential principles of software architecture, component design, and maintainable systems.", "By applying universal rules of software architecture, you can dramatically improve developer productivity.", "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80", "T-208", "technology", 0, 39, 4],
    ["Principles of Economics", "N. Gregory Mankiw", "978-0357038314", "Cengage Learning", 2020, "9th Edition", "A clear, engaging introduction to microeconomic and macroeconomic theory and policy.", "Designed to make economics accessible and relevant, emphasizing real-world applications and policy analysis.", "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=600&q=80", "E-112", "economics", 1, 34, 4],
    ["Half of a Yellow Sun", "Chimamanda Ngozi Adichie", "978-1400095209", "Knopf", 2006, "1st Edition", "A sweeping, deeply humane novel of love, betrayal, and survival during the Nigerian-Biafran War.", "With effortless grace, Chimamanda Ngozi Adichie recreates a seminal moment in modern African history.", "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=600&q=80", "F-045", "fiction", 1, 53, 5],
    ["Engineering Mechanics", "Russell C. Hibbeler", "978-0133915426", "Pearson", 2015, "14th Edition", "A rigorous foundation in rigid-body mechanics, vector analysis, and structural equilibrium.", "Excels in providing a clear and thorough presentation of the theory and application of engineering mechanics.", "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80", "EN-304", "engineering", 0, 29, 4],
    ["Linear Algebra Done Right", "Sheldon Axler", "978-3319110790", "Springer", 2015, "3rd Edition", "A conceptual, determinant-free approach to vector spaces, linear maps, and inner product spaces.", "Aimed at math majors and graduate students, focusing on the central goal of linear algebra.", "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80", "M-108", "mathematics", 0, 27, 3],
    ["A Brief History of Time", "Stephen Hawking", "978-0553380163", "Bantam Books", 1998, "Updated Edition", "A landmark exploration of cosmology, black holes, the Big Bang, and the nature of time.", "Stephen Hawking guides readers through the profound questions of modern theoretical physics.", "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=600&q=80", "S-088", "science", 1, 41, 4],
    ["The Art of Strategy", "Avinash K. Dixit, Barry J. Nalebuff", "978-0393337174", "W. W. Norton", 2010, "Reprint Edition", "A game theorist's guide to success in business, negotiation, and everyday decision-making.", "Dixit and Nalebuff show how to outmaneuver rivals and make better decisions in competitive environments.", "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=600&q=80", "B-210", "business", 0, 22, 3],
    ["A History of Africa", "J.D. Fage, William Tordoff", "978-0415252485", "Routledge", 2001, "4th Edition", "A comprehensive survey of African history from ancient civilizations to the post-colonial era.", "Examines social, economic, and political transformations across Africa.", "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=600&q=80", "H-119", "history", 0, 19, 3],
  ] as const;

  const insertBook = db.prepare(
    `INSERT INTO Book (id, title, author, isbn, publisher, publicationYear, edition, summary, description, coverImage, shelfLocation, categoryId, featured, borrowCount) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const insertCopy = db.prepare(
    `INSERT INTO BookCopy (id, bookId, accessionNumber, status) VALUES (?, ?, ?, 'AVAILABLE')`
  );

  const createdBookIds: { id: string; title: string; firstCopyId: string }[] = [];

  for (const b of books) {
    const [title, author, isbn, publisher, year, edition, summary, desc, cover, shelf, catSlug, featured, borrowCount, copies] = b;
    const bid = newId();
    insertBook.run(bid, title, author, isbn, publisher, year, edition, summary, desc, cover, shelf, catMap[catSlug], featured, borrowCount);
    let firstCopyId = "";
    for (let i = 1; i <= copies; i++) {
      const cid = newId();
      if (i === 1) firstCopyId = cid;
      const acc = `OOU-${catSlug.slice(0, 3).toUpperCase()}-${isbn.slice(-4)}-${String(i).padStart(2, "0")}`;
      insertCopy.run(cid, bid, acc);
    }
    createdBookIds.push({ id: bid, title, firstCopyId });
  }

  // Seed sample transactions
  const now = Date.now();
  const isoOffset = (days: number) => new Date(now + days * 86400000).toISOString();

  db.prepare(`UPDATE BookCopy SET status = 'ISSUED' WHERE id = ?`).run(createdBookIds[0].firstCopyId);
  db.prepare(
    `INSERT INTO BorrowTransaction (id, studentId, bookId, copyId, issuedById, issuedAt, expectedReturnAt, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'ISSUED')`
  ).run(newId(), stu1Id, createdBookIds[0].id, createdBookIds[0].firstCopyId, libId, isoOffset(-9), isoOffset(5));

  db.prepare(`UPDATE BookCopy SET status = 'ISSUED' WHERE id = ?`).run(createdBookIds[1].firstCopyId);
  db.prepare(
    `INSERT INTO BorrowTransaction (id, studentId, bookId, copyId, issuedById, issuedAt, expectedReturnAt, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'OVERDUE')`
  ).run(newId(), stu2Id, createdBookIds[1].id, createdBookIds[1].firstCopyId, libId, isoOffset(-18), isoOffset(-4));

  db.prepare(
    `INSERT INTO BorrowRequest (id, studentId, bookId, status, notes) VALUES (?, ?, ?, 'PENDING', ?)`
  ).run(newId(), stu1Id, createdBookIds[4].id, "Needed for my African Literature seminar paper.");

  db.prepare(
    `INSERT INTO Notification (id, userId, title, message, type, link) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(newId(), stu1Id, "Return Deadline Approaching", `"${createdBookIds[0].title}" is due in 5 days.`, "WARNING", "/student/my-books");

  db.prepare(
    `INSERT INTO Notification (id, userId, title, message, type, link) VALUES (?, ?, ?, ?, ?, ?)`
  ).run(newId(), libId, "New Borrowing Request", `Adebayo Oluwaseun requested "${createdBookIds[4].title}".`, "INFO", "/librarian/requests");

  db.prepare(
    `INSERT INTO ActivityLog (id, actorId, action, entityType, details) VALUES (?, ?, ?, ?, ?)`
  ).run(newId(), libId, "BOOK_ISSUED", "BorrowTransaction", `Issued "${createdBookIds[0].title}" to Adebayo Oluwaseun`);
}
