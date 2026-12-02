import { useEffect, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchMentorsThunk } from "../store/mentorsSlice";
import { selectMentorsState, selectMentorsWithFavoriteFlag } from "../store/selectors";

export function useMentorsQuery(queryParams) {
  const dispatch = useDispatch();
  const mentorsState = useSelector(selectMentorsState);
  const items = useSelector(selectMentorsWithFavoriteFlag);
  const lastQueryKeyRef = useRef("");

  const serializedKey = useMemo(() => JSON.stringify(queryParams), [queryParams]);

  useEffect(() => {
    if (lastQueryKeyRef.current === serializedKey) {
      return;
    }
    lastQueryKeyRef.current = serializedKey;
    dispatch(fetchMentorsThunk(queryParams));
  }, [dispatch, queryParams, serializedKey]);

  const refetch = () => {
    lastQueryKeyRef.current = serializedKey;
    dispatch(fetchMentorsThunk(queryParams));
  };

  return {
    items,
    totalItems: mentorsState.totalItems,
    totalPages: mentorsState.totalPages,
    page: mentorsState.page,
    limit: mentorsState.limit,
    isLoading: mentorsState.listStatus === "loading",
    error: mentorsState.listError,
    refetch
  };
}