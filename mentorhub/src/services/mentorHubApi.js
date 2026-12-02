import { doc, getDoc, setDoc } from "firebase/firestore";
import { db, hasFirebaseConfig } from "./firebase";
import { createInitialMentors, createInitialRequests } from "./mentorsSeed";
import { readStorage, writeStorage } from "./storageService";

const MENTORS_KEY = "mentors_dataset";
const REQUESTS_KEY = "mentorship_requests";
const ASSIGNMENTS_KEY = "mentorship_assignments";
const USER_DATA_KEY = "user_personalized_data";

function wait(ms = 180) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function deriveMentorStatus(activeMenteesCount, maxCapacity) {
  if (activeMenteesCount >= maxCapacity) {
    return "Full";
  }
  if (activeMenteesCount >= Math.max(1, maxCapacity - 1)) {
    return "Limited";
  }
  return "Available";
}

function getStoredMentors() {
  const existing = readStorage(MENTORS_KEY, null);
  if (Array.isArray(existing) && existing.length >= 100) {
    return existing;
  }
  const seeded = createInitialMentors(110);
  writeStorage(MENTORS_KEY, seeded);
  return seeded;
}

function saveStoredMentors(mentors) {
  writeStorage(MENTORS_KEY, mentors);
  return mentors;
}

function getStoredRequests() {
  const existing = readStorage(REQUESTS_KEY, null);
  if (Array.isArray(existing)) {
    return existing;
  }
  const seeded = createInitialRequests();
  writeStorage(REQUESTS_KEY, seeded);
  return seeded;
}

function saveStoredRequests(requests) {
  writeStorage(REQUESTS_KEY, requests);
  return requests;
}

function getStoredAssignments() {
  const existing = readStorage(ASSIGNMENTS_KEY, null);
  return Array.isArray(existing) ? existing : [];
}

function saveStoredAssignments(assignments) {
  writeStorage(ASSIGNMENTS_KEY, assignments);
  return assignments;
}

export async function fetchMentorsListApi(params = {}) {
  await wait(180);

  const {
    search = "",
    faculty = "ALL",
    role = "ALL",
    format = "ALL",
    language = "ALL",
    status = "ALL",
    availableDay = "ALL",
    sortBy = "rating",
    sortOrder = "desc",
    page = 1,
    limit = 10
  } = params;

  const allMentors = getStoredMentors();
  const normalizedSearch = String(search).trim().toLowerCase();

  const filtered = allMentors.filter((mentor) => {
    if (faculty !== "ALL" && mentor.faculty !== faculty) {
      return false;
    }
    if (role !== "ALL" && mentor.role !== role) {
      return false;
    }
    if (format !== "ALL" && mentor.format !== format) {
      return false;
    }
    if (language !== "ALL" && mentor.language !== language) {
      return false;
    }
    if (status !== "ALL" && mentor.status !== status) {
      return false;
    }
    if (
      availableDay !== "ALL" &&
      !mentor.availableDays.includes(availableDay)
    ) {
      return false;
    }
    if (normalizedSearch) {
      const haystack = [
        mentor.fullName,
        mentor.specialization,
        mentor.faculty,
        mentor.role,
        mentor.bio,
        ...mentor.skills
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(normalizedSearch)) {
        return false;
      }
    }
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const allowedFields = ["rating", "experienceYears", "activeMenteesCount", "fullName"];
    const field = allowedFields.includes(sortBy) ? sortBy : "rating";
    const direction = sortOrder === "asc" ? 1 : -1;

    if (field === "fullName") {
      return a.fullName.localeCompare(b.fullName) * direction;
    }
    return ((a[field] ?? 0) - (b[field] ?? 0)) * direction;
  });

  const safeLimit = Math.max(1, Number(limit) || 10);
  const totalItems = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeLimit));
  const safePage = Math.min(Math.max(1, Number(page) || 1), totalPages);
  const startIndex = (safePage - 1) * safeLimit;
  const items = sorted.slice(startIndex, startIndex + safeLimit);

  return {
    items,
    totalItems,
    totalPages,
    page: safePage,
    limit: safeLimit,
    allSnapshot: allMentors
  };
}

export async function fetchMentorByIdApi(mentorId) {
  await wait(160);
  const mentors = getStoredMentors();
  const found = mentors.find((item) => item.id === mentorId);
  if (!found) {
    throw new Error(`Mentor with ID "${mentorId}" was not found`);
  }
  return { ...found };
}

export async function fetchRequestsApi() {
  await wait(150);
  return {
    requests: getStoredRequests(),
    assignments: getStoredAssignments()
  };
}

export async function createRequestApi(payload, user) {
  await wait(170);
  const title = String(payload.title || "").trim();
  const topic = String(payload.topic || "").trim();

  if (title.length < 3) {
    throw new Error("Request title must be at least 3 characters long");
  }
  if (topic.length < 4) {
    throw new Error("Topic description must be at least 4 characters long");
  }

  const newRequest = {
    id: `req-${Date.now()}`,
    title,
    topic,
    faculty: payload.faculty || "SITE",
    priority: payload.priority || "Medium",
    preferredFormat: payload.preferredFormat || "Online",
    targetDate: payload.targetDate || "2026-12-12",
    status: "Pending",
    assignedMentorId: null,
    assignedMentorName: null,
    ownerUid: user?.uid || "guest",
    ownerEmail: user?.email || "guest@mentorhub.local",
    notes: String(payload.notes || "").trim(),
    createdAt: new Date().toISOString().slice(0, 10)
  };

  const current = getStoredRequests();
  const updated = [newRequest, ...current];
  saveStoredRequests(updated);
  return newRequest;
}

export async function updateRequestApi(requestId, updates) {
  await wait(160);
  const current = getStoredRequests();
  const index = current.findIndex((item) => item.id === requestId);
  if (index === -1) {
    throw new Error(`Request "${requestId}" was not found`);
  }

  const nextItem = {
    ...current[index],
    ...updates
  };

  if (String(nextItem.title || "").trim().length < 3) {
    throw new Error("Request title must be at least 3 characters long");
  }

  const updated = [...current];
  updated[index] = nextItem;
  saveStoredRequests(updated);
  return nextItem;
}

export async function deleteRequestApi(requestId) {
  await wait(150);
  const current = getStoredRequests();
  const target = current.find((item) => item.id === requestId);
  if (!target) {
    throw new Error(`Request "${requestId}" was not found`);
  }

  const filtered = current.filter((item) => item.id !== requestId);
  saveStoredRequests(filtered);
  return requestId;
}

export async function assignMentorToRequestApi({ requestId, mentorId, sessionDate }) {
  await wait(200);

  const requests = getStoredRequests();
  const mentors = getStoredMentors();
  const assignments = getStoredAssignments();

  const reqIndex = requests.findIndex((r) => r.id === requestId);
  if (reqIndex === -1) {
    throw new Error("Selected mentorship request does not exist");
  }

  const mentorIndex = mentors.findIndex((m) => m.id === mentorId);
  if (mentorIndex === -1) {
    throw new Error("Selected mentor does not exist");
  }

  const targetRequest = requests[reqIndex];
  const targetMentor = mentors[mentorIndex];

  if (targetMentor.activeMenteesCount >= targetMentor.maxCapacity) {
    throw new Error(`${targetMentor.fullName} has already reached maximum mentee capacity`);
  }

  const nextActiveCount = targetMentor.activeMenteesCount + 1;
  const updatedMentor = {
    ...targetMentor,
    activeMenteesCount: nextActiveCount,
    status: deriveMentorStatus(nextActiveCount, targetMentor.maxCapacity)
  };

  const updatedRequest = {
    ...targetRequest,
    status: "Assigned",
    targetDate: sessionDate || targetRequest.targetDate,
    assignedMentorId: updatedMentor.id,
    assignedMentorName: updatedMentor.fullName
  };

  const assignmentRecord = {
    id: `asg-${Date.now()}`,
    requestId: updatedRequest.id,
    requestTitle: updatedRequest.title,
    mentorId: updatedMentor.id,
    mentorName: updatedMentor.fullName,
    faculty: updatedRequest.faculty,
    sessionDate: updatedRequest.targetDate,
    assignedAt: new Date().toISOString()
  };

  const nextMentors = [...mentors];
  nextMentors[mentorIndex] = updatedMentor;

  const nextRequests = [...requests];
  nextRequests[reqIndex] = updatedRequest;

  const nextAssignments = [assignmentRecord, ...assignments];

  saveStoredMentors(nextMentors);
  saveStoredRequests(nextRequests);
  saveStoredAssignments(nextAssignments);

  return {
    request: updatedRequest,
    mentor: updatedMentor,
    allMentors: nextMentors,
    assignment: assignmentRecord
  };
}

export async function loadUserPersonalizedDataApi(userId) {
  await wait(120);
  const fallback = {
    favoriteMentorIds: [],
    role: "Mentor / Mentee"
  };

  if (!userId) {
    return readStorage(`${USER_DATA_KEY}_guest`, fallback);
  }

  if (hasFirebaseConfig && db) {
    try {
      const ref = doc(db, "users", userId);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data();
        const normalized = {
          favoriteMentorIds: Array.isArray(data.favoriteMentorIds) ? data.favoriteMentorIds : [],
          role: data.role || "Mentor / Mentee"
        };
        writeStorage(`${USER_DATA_KEY}_${userId}`, normalized);
        return normalized;
      }
    } catch {
    }
  }

  return readStorage(`${USER_DATA_KEY}_${userId}`, fallback);
}

export async function saveUserPersonalizedDataApi(userId, payload) {
  await wait(120);
  const normalized = {
    favoriteMentorIds: Array.isArray(payload.favoriteMentorIds) ? payload.favoriteMentorIds : [],
    role: payload.role || "Mentor / Mentee"
  };

  const storageKey = userId ? `${USER_DATA_KEY}_${userId}` : `${USER_DATA_KEY}_guest`;
  writeStorage(storageKey, normalized);

  if (userId && hasFirebaseConfig && db) {
    try {
      const ref = doc(db, "users", userId);
      await setDoc(ref, normalized, { merge: true });
    } catch {
    }
  }

  return normalized;
}