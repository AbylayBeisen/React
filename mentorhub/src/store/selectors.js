import { createSelector } from "@reduxjs/toolkit";

export const selectMentorsState = (state) => state.mentors;
export const selectRequestsState = (state) => state.requests;
export const selectUserSpace = (state) => state.userSpace;

export const selectAllMentorsSnapshot = createSelector(
  [selectMentorsState],
  (mentorsState) => mentorsState.allSnapshot || []
);

export const selectFavoriteMentorIdsSet = createSelector(
  [selectUserSpace],
  (userSpace) => new Set(userSpace.favoriteMentorIds || [])
);

export const selectMentorsWithFavoriteFlag = createSelector(
  [selectMentorsState, selectFavoriteMentorIdsSet],
  (mentorsState, favSet) =>
    (mentorsState.items || []).map((mentor) => ({
      ...mentor,
      isFavorite: favSet.has(mentor.id)
    }))
);

export const selectFavoriteMentorsList = createSelector(
  [selectAllMentorsSnapshot, selectFavoriteMentorIdsSet],
  (allMentors, favSet) => allMentors.filter((mentor) => favSet.has(mentor.id))
);

export const selectAvailableMentorsForAssignment = createSelector(
  [selectAllMentorsSnapshot],
  (allMentors) =>
    allMentors.filter((mentor) => mentor.activeMenteesCount < mentor.maxCapacity)
);

export const selectPendingRequests = createSelector(
  [selectRequestsState],
  (requestsState) =>
    (requestsState.items || []).filter((item) => item.status === "Pending")
);

export const selectDashboardAnalytics = createSelector(
  [selectAllMentorsSnapshot, selectRequestsState],
  (mentors, requestsState) => {
    const requests = requestsState.items || [];
    const totalMentors = mentors.length;
    const totalCapacity = mentors.reduce((sum, m) => sum + (m.maxCapacity || 0), 0);
    const totalAssignedMentees = mentors.reduce((sum, m) => sum + (m.activeMenteesCount || 0), 0);
    const utilizationRate =
      totalCapacity > 0 ? Math.round((totalAssignedMentees / totalCapacity) * 100) : 0;
    const openRequestsCount = requests.filter((r) => r.status === "Pending").length;
    const assignedRequestsCount = requests.filter((r) => r.status === "Assigned").length;
    const averageRating =
      totalMentors > 0
        ? (mentors.reduce((sum, m) => sum + (m.rating || 0), 0) / totalMentors).toFixed(2)
        : "0.00";

    const byFacultyMap = {};
    for (const m of mentors) {
      if (!byFacultyMap[m.faculty]) {
        byFacultyMap[m.faculty] = {
          faculty: m.faculty,
          mentorsCount: 0,
          activeMentees: 0,
          capacity: 0
        };
      }
      byFacultyMap[m.faculty].mentorsCount += 1;
      byFacultyMap[m.faculty].activeMentees += m.activeMenteesCount || 0;
      byFacultyMap[m.faculty].capacity += m.maxCapacity || 0;
    }

    const byStatusMap = {};
    for (const m of mentors) {
      byStatusMap[m.status] = (byStatusMap[m.status] || 0) + 1;
    }

    const byRequestStatusMap = {};
    for (const r of requests) {
      byRequestStatusMap[r.status] = (byRequestStatusMap[r.status] || 0) + 1;
    }

    return {
      metrics: {
        totalMentors,
        utilizationRate,
        openRequestsCount,
        assignedRequestsCount,
        averageRating,
        assignmentsLogCount: (requestsState.assignments || []).length
      },
      facultyBreakdown: Object.values(byFacultyMap),
      mentorStatusBreakdown: Object.entries(byStatusMap).map(([status, count]) => ({
        status,
        count
      })),
      requestStatusBreakdown: Object.entries(byRequestStatusMap).map(([status, count]) => ({
        status,
        count
      }))
    };
  }
);