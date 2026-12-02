import { useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "../contexts/AuthContext";
import {
  toggleFavoriteMentorThunk,
  updateUserRoleThunk
} from "../store/userSpaceSlice";
import {
  createRequestThunk,
  updateRequestThunk,
  deleteRequestThunk,
  assignMentorToRequestThunk
} from "../store/requestsSlice";
import { selectUserSpace } from "../store/selectors";

export function useMentorshipActions() {
  const dispatch = useDispatch();
  const { user } = useAuth();
  const userSpace = useSelector(selectUserSpace);

  const isLeadership =
    userSpace.role === "Head Mentor" || userSpace.role === "Vice-Head Mentor";

  const toggleFavoriteMentor = useCallback(
    (mentorId) =>
      dispatch(
        toggleFavoriteMentorThunk({
          userId: user?.uid || null,
          mentorId
        })
      ).unwrap(),
    [dispatch, user]
  );

  const changeUserRole = useCallback(
    (role) =>
      dispatch(
        updateUserRoleThunk({
          userId: user?.uid || null,
          role
        })
      ).unwrap(),
    [dispatch, user]
  );

  const createRequest = useCallback(
    (payload) =>
      dispatch(
        createRequestThunk({
          payload,
          user
        })
      ).unwrap(),
    [dispatch, user]
  );

  const updateRequest = useCallback(
    (requestId, updates) =>
      dispatch(
        updateRequestThunk({
          requestId,
          updates
        })
      ).unwrap(),
    [dispatch]
  );

  const deleteRequest = useCallback(
    (requestId) => dispatch(deleteRequestThunk(requestId)).unwrap(),
    [dispatch]
  );

  const assignMentor = useCallback(
    ({ requestId, mentorId, sessionDate }) =>
      dispatch(
        assignMentorToRequestThunk({
          requestId,
          mentorId,
          sessionDate
        })
      ).unwrap(),
    [dispatch]
  );

  return {
    role: userSpace.role,
    isLeadership,
    favoriteMentorIds: userSpace.favoriteMentorIds,
    toggleFavoriteMentor,
    changeUserRole,
    createRequest,
    updateRequest,
    deleteRequest,
    assignMentor
  };
}