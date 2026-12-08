import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  runTransaction,
  setDoc,
  updateDoc,
  writeBatch
} from "firebase/firestore";
import { db } from "./firebase";
import { createInitialMentors, createInitialRequests } from "./mentorsSeed";

const MENTORS_COLLECTION = "mentors";
const REQUESTS_COLLECTION = "requests";
const ASSIGNMENTS_COLLECTION = "assignments";
const USERS_COLLECTION = "users";

function deriveMentorStatus(activeMenteesCount, maxCapacity) {
  if (activeMenteesCount >= maxCapacity) {
    return "Full";
  }
  if (activeMenteesCount >= Math.max(1, maxCapacity - 1)) {
    return "Limited";
  }
  return "Available";
}

async function getOrSeedMentors() {
  const colRef = collection(db, MENTORS_COLLECTION);
  const snapshot = await getDocs(colRef);

  if (!snapshot.empty) {
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  const seeded = createInitialMentors(110);
  const batch = writeBatch(db);
  for (const mentor of seeded) {
    batch.set(doc(db, MENTORS_COLLECTION, mentor.id), mentor);
  }
  await batch.commit();
  return seeded;
}

async function getOrSeedRequests() {
  const colRef = collection(db, REQUESTS_COLLECTION);
  const snapshot = await getDocs(colRef);

  if (!snapshot.empty) {
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  const seeded = createInitialRequests();
  const batch = writeBatch(db);
  for (const req of seeded) {
    batch.set(doc(db, REQUESTS_COLLECTION, req.id), req);
  }
  await batch.commit();
  return seeded;
}

async function getAssignmentsList() {
  const colRef = collection(db, ASSIGNMENTS_COLLECTION);
  const snapshot = await getDocs(colRef);
  const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  return list.sort((a, b) => String(b.assignedAt || "").localeCompare(String(a.assignedAt || "")));
}

export async function fetchMentorsListApi(params = {}) {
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

  const allMentors = await getOrSeedMentors();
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
      !(Array.isArray(mentor.availableDays) && mentor.availableDays.includes(availableDay))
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
        ...(mentor.skills || [])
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
      return String(a.fullName || "").localeCompare(String(b.fullName || "")) * direction;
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
  const ref = doc(db, MENTORS_COLLECTION, mentorId);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    throw new Error(`Mentor with ID "${mentorId}" was not found`);
  }
  return { id: snap.id, ...snap.data() };
}

export async function fetchRequestsApi() {
  const [requests, assignments] = await Promise.all([
    getOrSeedRequests(),
    getAssignmentsList()
  ]);

  return {
    requests,
    assignments
  };
}

export async function createRequestApi(payload, user) {
  const title = String(payload.title || "").trim();
  const topic = String(payload.topic || "").trim();

  if (title.length < 3) {
    throw new Error("Request title must be at least 3 characters long");
  }
  if (topic.length < 4) {
    throw new Error("Topic description must be at least 4 characters long");
  }

  const id = `req-${Date.now()}`;
  const newRequest = {
    id,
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

  await setDoc(doc(db, REQUESTS_COLLECTION, id), newRequest);
  return newRequest;
}

export async function updateRequestApi(requestId, updates) {
  const ref = doc(db, REQUESTS_COLLECTION, requestId);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    throw new Error(`Request "${requestId}" was not found`);
  }

  const nextItem = {
    id: snap.id,
    ...snap.data(),
    ...updates
  };

  if (String(nextItem.title || "").trim().length < 3) {
    throw new Error("Request title must be at least 3 characters long");
  }

  const { id: _ignored, ...payloadToSave } = nextItem;
  await updateDoc(ref, payloadToSave);
  return nextItem;
}

export async function deleteRequestApi(requestId) {
  const ref = doc(db, REQUESTS_COLLECTION, requestId);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    throw new Error(`Request "${requestId}" was not found`);
  }

  await deleteDoc(ref);
  return requestId;
}

export async function assignMentorToRequestApi({ requestId, mentorId, sessionDate }) {
  const reqRef = doc(db, REQUESTS_COLLECTION, requestId);
  const mentorRef = doc(db, MENTORS_COLLECTION, mentorId);
  const assignmentId = `asg-${Date.now()}`;
  const asgRef = doc(db, ASSIGNMENTS_COLLECTION, assignmentId);

  const { updatedRequest, updatedMentor, assignmentRecord } = await runTransaction(
    db,
    async (transaction) => {
      const [reqSnap, mentorSnap] = await Promise.all([
        transaction.get(reqRef),
        transaction.get(mentorRef)
      ]);

      if (!reqSnap.exists()) {
        throw new Error("Selected mentorship request does not exist");
      }
      if (!mentorSnap.exists()) {
        throw new Error("Selected mentor does not exist");
      }

      const targetRequest = { id: reqSnap.id, ...reqSnap.data() };
      const targetMentor = { id: mentorSnap.id, ...mentorSnap.data() };

      const currentCount = targetMentor.activeMenteesCount || 0;
      const maxCap = targetMentor.maxCapacity || 1;

      if (currentCount >= maxCap) {
        throw new Error(`${targetMentor.fullName} has already reached maximum mentee capacity`);
      }

      const nextActiveCount = currentCount + 1;
      const nextMentor = {
        ...targetMentor,
        activeMenteesCount: nextActiveCount,
        status: deriveMentorStatus(nextActiveCount, maxCap)
      };

      const nextRequest = {
        ...targetRequest,
        status: "Assigned",
        targetDate: sessionDate || targetRequest.targetDate,
        assignedMentorId: nextMentor.id,
        assignedMentorName: nextMentor.fullName
      };

      const nextAssignment = {
        id: assignmentId,
        requestId: nextRequest.id,
        requestTitle: nextRequest.title,
        mentorId: nextMentor.id,
        mentorName: nextMentor.fullName,
        faculty: nextRequest.faculty,
        sessionDate: nextRequest.targetDate,
        assignedAt: new Date().toISOString()
      };

      const { id: _rId, ...reqData } = nextRequest;
      const { id: _mId, ...mentorData } = nextMentor;

      transaction.update(reqRef, reqData);
      transaction.update(mentorRef, mentorData);
      transaction.set(asgRef, nextAssignment);

      return {
        updatedRequest: nextRequest,
        updatedMentor: nextMentor,
        assignmentRecord: nextAssignment
      };
    }
  );

  const allMentors = await getOrSeedMentors();

  return {
    request: updatedRequest,
    mentor: updatedMentor,
    allMentors,
    assignment: assignmentRecord
  };
}

export async function loadUserPersonalizedDataApi(userId) {
  const fallback = {
    favoriteMentorIds: [],
    role: "Mentor / Mentee"
  };

  if (!userId) {
    return fallback;
  }

  const ref = doc(db, USERS_COLLECTION, userId);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    return fallback;
  }

  const data = snap.data();
  return {
    favoriteMentorIds: Array.isArray(data.favoriteMentorIds) ? data.favoriteMentorIds : [],
    role: data.role || "Mentor / Mentee"
  };
}

export async function saveUserPersonalizedDataApi(userId, payload) {
  const normalized = {
    favoriteMentorIds: Array.isArray(payload.favoriteMentorIds) ? payload.favoriteMentorIds : [],
    role: payload.role || "Mentor / Mentee"
  };

  if (!userId) {
    return normalized;
  }

  const ref = doc(db, USERS_COLLECTION, userId);
  await setDoc(ref, normalized, { merge: true });
  return normalized;
}