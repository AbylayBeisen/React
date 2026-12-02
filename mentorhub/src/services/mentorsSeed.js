const FIRST_NAMES = [
  "Amina",
  "Dias",
  "Alina",
  "Timur",
  "Madina",
  "Nursultan",
  "Aruzhan",
  "Sanzhar",
  "Kamila",
  "Eldar",
  "Zhanel",
  "Maksat"
];

const LAST_NAMES = [
  "Suleimenova",
  "Kairatov",
  "Nurlanova",
  "Tolegen",
  "Serikbay",
  "Bakhytov",
  "Ospanova",
  "Abenov",
  "Ibraeva",
  "Kenesov",
  "Muratova",
  "Zhumabek"
];

const ROLES = [
  "Head Mentor",
  "Vice-Head Mentor",
  "Senior Mentor",
  "Peer Mentor"
];

const FACULTIES = [
  "SITE",
  "BS",
  "SEPI",
  "SCE",
  "KMA"
];

const SPECIALIZATIONS = [
  "Frontend & React Architecture",
  "Backend & Distributed Systems",
  "Machine Learning & Data Science",
  "Mobile Development (iOS / Flutter)",
  "Product Management & UX",
  "Algorithms & Competitive Programming",
  "DevOps & Cloud Infrastructure",
  "Game Development & Unity"
];

const FORMATS = [
  "Online",
  "Offline",
  "Hybrid"
];

const LANGUAGES = [
  "English",
  "Russian",
  "Kazakh"
];

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday"
];

function computeStatus(activeMenteesCount, maxCapacity) {
  if (activeMenteesCount >= maxCapacity) {
    return "Full";
  }
  if (activeMenteesCount >= Math.max(1, maxCapacity - 1)) {
    return "Limited";
  }
  return "Available";
}

export function createInitialMentors(count = 110) {
  const list = [];

  for (let i = 0; i < count; i += 1) {
    const id = `mnt-${String(i + 1).padStart(3, "0")}`;
    const firstName = FIRST_NAMES[i % FIRST_NAMES.length];
    const lastName = LAST_NAMES[(i * 3 + Math.floor(i / FIRST_NAMES.length)) % LAST_NAMES.length];
    const role = i === 0
      ? "Head Mentor"
      : i === 1
        ? "Vice-Head Mentor"
        : ROLES[2 + (i % 2)];
    const faculty = FACULTIES[i % FACULTIES.length];
    const specialization = SPECIALIZATIONS[(i * 2) % SPECIALIZATIONS.length];
    const format = FORMATS[i % FORMATS.length];
    const language = LANGUAGES[(i + Math.floor(i / 3)) % LANGUAGES.length];
    const course = role === "Head Mentor" || role === "Vice-Head Mentor"
      ? 4
      : 2 + (i % 3);
    const experienceYears = 1 + ((i * 2) % 7);
    const rating = Number((3.8 + ((i * 7) % 13) * 0.1).toFixed(1));
    const maxCapacity = role === "Head Mentor"
      ? 6
      : role === "Vice-Head Mentor"
        ? 5
        : role === "Senior Mentor"
          ? 4
          : 3;
    const activeMenteesCount = i % 5 === 0 ? maxCapacity : i % maxCapacity;
    const hourlySlotLimit = 4 + (i % 7);
    const availableDays = [
      DAYS[i % DAYS.length],
      DAYS[(i + 2) % DAYS.length],
      DAYS[(i + 4) % DAYS.length]
    ];
    const status = computeStatus(activeMenteesCount, maxCapacity);

    list.push({
      id,
      fullName: `${firstName} ${lastName}`,
      role,
      faculty,
      course,
      specialization,
      format,
      language,
      rating,
      experienceYears,
      activeMenteesCount,
      maxCapacity,
      hourlySlotLimit,
      status,
      availableDays,
      cohort: `F202${(i % 4) + 3}`,
      officeLocation: format === "Offline" || format === "Hybrid"
        ? `KBTU Room ${200 + ((i * 11) % 350)}`
        : "Online Zoom / Meet Hub",
      bio: `${firstName} ${lastName} mentors students in ${specialization} (${faculty}, Year ${course}) and supports structured study milestones and code/project reviews.`,
      skills: [
        specialization.split("&")[0].trim(),
        language,
        format,
        `${faculty} Track`
      ]
    });
  }

  return list;
}

export function createInitialRequests() {
  return [
    {
      id: "req-101",
      title: "State management & async flows review",
      topic: "Redux Toolkit slices, thunks, and selector optimization",
      faculty: "SITE",
      priority: "High",
      preferredFormat: "Hybrid",
      targetDate: "2026-12-05",
      status: "Pending",
      assignedMentorId: null,
      assignedMentorName: null,
      ownerUid: "demo-user",
      ownerEmail: "student@kbtu.kz",
      notes: "Need help structuring slices and avoiding stale responses.",
      createdAt: "2026-12-01"
    },
    {
      id: "req-102",
      title: "Senior thesis scope & architecture check",
      topic: "Defining core entities, roles, and milestone roadmap",
      faculty: "SITE",
      priority: "High",
      preferredFormat: "Offline",
      targetDate: "2026-12-06",
      status: "Assigned",
      assignedMentorId: "mnt-001",
      assignedMentorName: "Amina Suleimenova",
      ownerUid: "demo-user",
      ownerEmail: "student@kbtu.kz",
      notes: "Reviewing leadership vs mentee workflows.",
      createdAt: "2026-12-01"
    },
    {
      id: "req-103",
      title: "Pitch deck & presentation structure",
      topic: "Structuring problem statement, metrics, and demo flow",
      faculty: "BS",
      priority: "Medium",
      preferredFormat: "Online",
      targetDate: "2026-12-08",
      status: "Pending",
      assignedMentorId: null,
      assignedMentorName: null,
      ownerUid: "demo-user",
      ownerEmail: "student@kbtu.kz",
      notes: "Preparing 5-minute product walkthrough.",
      createdAt: "2026-12-01"
    },
    {
      id: "req-104",
      title: "Dataset preprocessing & baseline model",
      topic: "Feature cleaning, train/test split, and evaluation metrics",
      faculty: "SEPI",
      priority: "Low",
      preferredFormat: "Online",
      targetDate: "2026-12-10",
      status: "Completed",
      assignedMentorId: "mnt-003",
      assignedMentorName: "Alina Nurlanova",
      ownerUid: "demo-user",
      ownerEmail: "student@kbtu.kz",
      notes: "Baseline pipeline verified.",
      createdAt: "2026-11-29"
    }
  ];
}