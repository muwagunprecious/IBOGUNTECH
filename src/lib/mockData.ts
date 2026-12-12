export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  publisher: string;
  publicationYear: number;
  edition: string;
  language: string;
  summary: string;
  description: string;
  coverImage: string;
  shelfLocation: string;
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  featured: boolean;
  borrowCount: number;
  totalCopies: number;
  availableCopies: number;
}

export const CATEGORIES: Category[] = [
  { id: "cat-1", name: "Literature", slug: "literature" },
  { id: "cat-2", name: "Technology", slug: "technology" },
  { id: "cat-3", name: "Engineering", slug: "engineering" },
  { id: "cat-4", name: "Science", slug: "science" },
  { id: "cat-5", name: "Mathematics", slug: "mathematics" },
  { id: "cat-6", name: "Economics", slug: "economics" },
  { id: "cat-7", name: "Business", slug: "business" },
  { id: "cat-8", name: "History", slug: "history" },
  { id: "cat-9", name: "Fiction", slug: "fiction" },
];

export const BOOKS: Book[] = [
  {
    id: "book-1",
    title: "Things Fall Apart",
    author: "Chinua Achebe",
    isbn: "978-0385474542",
    publisher: "Heinemann Educational Books",
    publicationYear: 1958,
    edition: "50th Anniversary Edition",
    language: "English",
    summary: "A foundational masterpiece of modern African literature chronicling the life of Okonkwo.",
    description:
      "Set in the Igbo village of Umuofia, Things Fall Apart follows Okonkwo, a respected warrior and clan leader, whose world unravels with the arrival of European missionaries and colonial administrators.",
    coverImage: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=600&q=80",
    shelfLocation: "A-104",
    categoryId: "cat-1",
    categoryName: "Literature",
    categorySlug: "literature",
    featured: true,
    borrowCount: 48,
    totalCopies: 5,
    availableCopies: 4,
  },
  {
    id: "book-2",
    title: "Introduction to Algorithms",
    author: "Thomas H. Cormen, Charles E. Leiserson",
    isbn: "978-0262046305",
    publisher: "MIT Press",
    publicationYear: 2022,
    edition: "4th Edition",
    language: "English",
    summary: "The comprehensive, authoritative textbook on computer algorithms and data structures.",
    description:
      "Covering a broad range of algorithms in depth, yet making their design and analysis accessible to all levels of readers.",
    coverImage: "https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=600&q=80",
    shelfLocation: "T-201",
    categoryId: "cat-2",
    categoryName: "Technology",
    categorySlug: "technology",
    featured: true,
    borrowCount: 62,
    totalCopies: 6,
    availableCopies: 5,
  },
  {
    id: "book-3",
    title: "Clean Architecture",
    author: "Robert C. Martin",
    isbn: "978-0134494166",
    publisher: "Prentice Hall",
    publicationYear: 2017,
    edition: "1st Edition",
    language: "English",
    summary: "Essential principles of software architecture, component design, and maintainable systems.",
    description:
      "By applying universal rules of software architecture, you can dramatically improve developer productivity throughout the life of any software system.",
    coverImage: "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80",
    shelfLocation: "T-208",
    categoryId: "cat-2",
    categoryName: "Technology",
    categorySlug: "technology",
    featured: false,
    borrowCount: 39,
    totalCopies: 4,
    availableCopies: 4,
  },
  {
    id: "book-4",
    title: "Principles of Economics",
    author: "N. Gregory Mankiw",
    isbn: "978-0357038314",
    publisher: "Cengage Learning",
    publicationYear: 2020,
    edition: "9th Edition",
    language: "English",
    summary: "A clear, engaging introduction to microeconomic and macroeconomic theory and policy.",
    description:
      "Designed to make economics accessible and relevant, emphasizing real-world applications and policy analysis.",
    coverImage: "https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&w=600&q=80",
    shelfLocation: "E-112",
    categoryId: "cat-6",
    categoryName: "Economics",
    categorySlug: "economics",
    featured: true,
    borrowCount: 34,
    totalCopies: 4,
    availableCopies: 4,
  },
  {
    id: "book-5",
    title: "Half of a Yellow Sun",
    author: "Chimamanda Ngozi Adichie",
    isbn: "978-1400095209",
    publisher: "Knopf",
    publicationYear: 2006,
    edition: "1st Edition",
    language: "English",
    summary: "A sweeping, deeply humane novel of love, betrayal, and survival during the Nigerian-Biafran War.",
    description:
      "With effortless grace, Chimamanda Ngozi Adichie recreates a seminal moment in modern African history.",
    coverImage: "https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&w=600&q=80",
    shelfLocation: "F-045",
    categoryId: "cat-9",
    categoryName: "Fiction",
    categorySlug: "fiction",
    featured: true,
    borrowCount: 53,
    totalCopies: 5,
    availableCopies: 5,
  },
  {
    id: "book-6",
    title: "Engineering Mechanics",
    author: "Russell C. Hibbeler",
    isbn: "978-0133915426",
    publisher: "Pearson",
    publicationYear: 2015,
    edition: "14th Edition",
    language: "English",
    summary: "A rigorous foundation in rigid-body mechanics, vector analysis, and structural equilibrium.",
    description:
      "Excels in providing a clear and thorough presentation of the theory and application of engineering mechanics.",
    coverImage: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=600&q=80",
    shelfLocation: "EN-304",
    categoryId: "cat-3",
    categoryName: "Engineering",
    categorySlug: "engineering",
    featured: false,
    borrowCount: 29,
    totalCopies: 4,
    availableCopies: 4,
  },
  {
    id: "book-7",
    title: "Linear Algebra Done Right",
    author: "Sheldon Axler",
    isbn: "978-3319110790",
    publisher: "Springer",
    publicationYear: 2015,
    edition: "3rd Edition",
    language: "English",
    summary: "A conceptual, determinant-free approach to vector spaces, linear maps, and inner product spaces.",
    description:
      "Aimed at math majors and graduate students, focusing on the central goal of linear algebra.",
    coverImage: "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=600&q=80",
    shelfLocation: "M-108",
    categoryId: "cat-5",
    categoryName: "Mathematics",
    categorySlug: "mathematics",
    featured: false,
    borrowCount: 27,
    totalCopies: 3,
    availableCopies: 3,
  },
  {
    id: "book-8",
    title: "A Brief History of Time",
    author: "Stephen Hawking",
    isbn: "978-0553380163",
    publisher: "Bantam Books",
    publicationYear: 1998,
    edition: "Updated Edition",
    language: "English",
    summary: "A landmark exploration of cosmology, black holes, the Big Bang, and the nature of time.",
    description:
      "Stephen Hawking guides readers through the profound questions of modern theoretical physics.",
    coverImage: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=600&q=80",
    shelfLocation: "S-088",
    categoryId: "cat-4",
    categoryName: "Science",
    categorySlug: "science",
    featured: true,
    borrowCount: 41,
    totalCopies: 4,
    availableCopies: 4,
  },
];
