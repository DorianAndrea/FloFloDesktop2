
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import { useLocation } from "react-router-dom";

import { useFloFlo } from "./FloFloContext";
import { useSelectedChild } from "./SelectedChildContext";

import {
  getMyAchievementCount,
  getChildAchievementCount,
} from "../services/achievementService";

const RewardContext = createContext(null);

export const RewardProvider = ({ children }) => {
  const { user } = useFloFlo();
  const location = useLocation();

  const {
    selectedChildId,
    selectedAccessProfile,
    selectedRelationshipKey,
    loadingChildren,
  } = useSelectedChild();

  const [result, setResult] = useState(null);
  const [refreshVersion, setRefreshVersion] = useState(0);

  const isChild = user?.role === "child";
  const isParent = user?.role === "parent";

  const isCaregiver = [
    "primary_caregiver",
    "caregiver",
  ].includes(selectedAccessProfile);

  const isHome = location.pathname === "/";

  const canLoad =
    Boolean(user?.id) &&
    (
      isChild ||
      (
        isParent &&
        !loadingChildren &&
        Boolean(selectedChildId) &&
        (isCaregiver || isHome)
      )
    );

  const contextKey = canLoad
    ? JSON.stringify([
        user.id,
        user.role,
        isParent ? selectedChildId : "self",
        isParent ? selectedAccessProfile : "child",
        isParent ? selectedRelationshipKey : null,
      ])
    : null;

  const refreshRewards = useCallback(() => {
    setRefreshVersion((previous) => previous + 1);
  }, []);

  useEffect(() => {
    if (!contextKey) {
      setResult(null);
      return;
    }

    let cancelled = false;

    setResult({
      contextKey,
      loading: true,
      achievementCount: null,
      error: null,
    });

    const loadRewards = async () => {
      try {
        const data = isParent
          ? await getChildAchievementCount(selectedChildId)
          : await getMyAchievementCount();

        if (cancelled) return;

        if (
          isParent &&
          Number(data?.child_id) !== Number(selectedChildId)
        ) {
          throw new Error(
            "Las recompensas pertenecen a otro perfil."
          );
        }

        const count = Number(data?.achievements);

        if (
          data?.achievements == null ||
          !Number.isInteger(count) ||
          count < 0
        ) {
          throw new Error("Contador de logros inválido.");
        }

        setResult({
          contextKey,
          loading: false,
          achievementCount: count,
          error: null,
        });
      } catch (error) {
        if (cancelled) return;

        setResult({
          contextKey,
          loading: false,
          achievementCount: null,
          error:
            error?.response?.status === 403
              ? "No tienes permiso para consultar este perfil."
              : "No pudimos cargar los logros.",
        });
      }
    };

    loadRewards();

    return () => {
      cancelled = true;
    };
  }, [
    contextKey,
    isParent,
    selectedChildId,
    refreshVersion,
    location.pathname,
  ]);

  const currentResult =
    contextKey && result?.contextKey === contextKey
      ? result
      : null;

  const value = {
    achievementCount:
      currentResult?.achievementCount ?? null,

    loading:
      canLoad && (!currentResult || currentResult.loading),

    error: currentResult?.error ?? null,

    refreshRewards,
  };

  return (
    <RewardContext.Provider value={value}>
      {children}
    </RewardContext.Provider>
  );
};

export const useRewards = () => {
  const context = useContext(RewardContext);

  if (!context) {
    throw new Error(
      "useRewards debe utilizarse dentro de RewardProvider."
    );
  }

  return context;
};
