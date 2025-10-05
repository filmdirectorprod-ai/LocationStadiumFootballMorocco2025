import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Match, MatchesState } from '@/types';
import { footballDataService } from '@/services/footballData';

// État initial
const initialState: MatchesState = {
  matches: [],
  selectedMatch: null,
  filteredMatches: [],
  isLoading: false,
  error: null,
  lastUpdated: null,
};

// Types pour les actions asynchrones
type AsyncThunkConfig = {
  rejectValue: string;
};

// Async thunks pour les opérations API
export const fetchCAN2025Matches = createAsyncThunk<
  Match[],
  void,
  AsyncThunkConfig
>(
  'matches/fetchCAN2025Matches',
  async (_: void, { rejectWithValue }) => {
    try {
      const matches = await footballDataService.getCAN2025Matches();
      return matches;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Erreur lors du chargement des matchs');
    }
  }
);

export const fetchTodayMatches = createAsyncThunk<
  Match[],
  void,
  AsyncThunkConfig
>(
  'matches/fetchTodayMatches',
  async (_: void, { rejectWithValue }) => {
    try {
      const matches = await footballDataService.getTodayMatches();
      return matches;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Erreur lors du chargement des matchs du jour');
    }
  }
);

export const fetchLiveMatches = createAsyncThunk<
  Match[],
  void,
  AsyncThunkConfig
>(
  'matches/fetchLiveMatches',
  async (_: void, { rejectWithValue }) => {
    try {
      const matches = await footballDataService.getLiveMatches();
      return matches;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Erreur lors du chargement des matchs en direct');
    }
  }
);

export const searchMatches = createAsyncThunk<
  Match[],
  {
    dateFrom?: string;
    dateTo?: string;
    status?: string;
    teamId?: number;
  },
  AsyncThunkConfig
>(
  'matches/searchMatches',
  async (filters, { rejectWithValue }) => {
    try {
      const matches = await footballDataService.searchMatches(filters);
      return matches;
    } catch (error: any) {
      return rejectWithValue(error.message || 'Erreur lors de la recherche de matchs');
    }
  }
);

// Slice Redux
const matchesSlice = createSlice({
  name: 'matches',
  initialState,
  reducers: {
    // Sélectionner un match
    selectMatch: (state: MatchesState, action: PayloadAction<Match | null>) => {
      state.selectedMatch = action.payload;
    },

    // Filtrer les matchs
    filterMatches: (state: MatchesState, action: PayloadAction<{
      dateRange?: { start: string; end: string };
      stadiums?: string[];
      teams?: string[];
      stage?: Match['stage'];
      status?: Match['status'];
    }>) => {
      const { dateRange, stadiums, teams, stage, status } = action.payload;

      state.filteredMatches = state.matches.filter((match: Match) => {
        // Filtre par date
        if (dateRange) {
          const matchDate = match.date;
          if (matchDate < dateRange.start || matchDate > dateRange.end) {
            return false;
          }
        }

        // Filtre par stades
        if (stadiums && stadiums.length > 0) {
          if (!stadiums.includes(match.stadium.id)) {
            return false;
          }
        }

        // Filtre par équipes
        if (teams && teams.length > 0) {
          const matchTeams = [match.homeTeam.id, match.awayTeam.id];
          if (!teams.some((teamId: string) => matchTeams.includes(teamId))) {
            return false;
          }
        }

        // Filtre par phase
        if (stage && match.stage !== stage) {
          return false;
        }

        // Filtre par statut
        if (status && match.status !== status) {
          return false;
        }

        return true;
      });
    },

    // Effacer les filtres
    clearFilters: (state: MatchesState) => {
      state.filteredMatches = state.matches;
    },

    // Mettre à jour un match (pour les scores en direct)
    updateMatch: (state: MatchesState, action: PayloadAction<Match>) => {
      const updatedMatch = action.payload;
      const index = state.matches.findIndex((match: Match) => match.id === updatedMatch.id);

      if (index !== -1) {
        state.matches[index] = updatedMatch;
        // Mettre à jour aussi dans filteredMatches si présent
        const filteredIndex = state.filteredMatches.findIndex((match: Match) => match.id === updatedMatch.id);
        if (filteredIndex !== -1) {
          state.filteredMatches[filteredIndex] = updatedMatch;
        }
      }
    },

    // Nettoyer l'état
    clearMatches: (state: MatchesState) => {
      state.matches = [];
      state.filteredMatches = [];
      state.selectedMatch = null;
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // Fetch CAN 2025 Matches
      .addCase(fetchCAN2025Matches.pending, (state: MatchesState) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCAN2025Matches.fulfilled, (state: MatchesState, action: PayloadAction<Match[]>) => {
        state.isLoading = false;
        state.matches = action.payload;
        state.filteredMatches = action.payload;
        state.lastUpdated = new Date().toISOString();
        state.error = null;
      })
      .addCase(fetchCAN2025Matches.rejected, (state: MatchesState, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Fetch Today Matches
      .addCase(fetchTodayMatches.pending, (state: MatchesState) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchTodayMatches.fulfilled, (state: MatchesState, action: PayloadAction<Match[]>) => {
        state.isLoading = false;
        // Mettre à jour uniquement les matchs du jour dans la liste existante
        const todayMatches = action.payload;
        todayMatches.forEach((todayMatch: Match) => {
          const existingIndex = state.matches.findIndex((match: Match) => match.id === todayMatch.id);
          if (existingIndex !== -1) {
            state.matches[existingIndex] = todayMatch;
          }
        });
        state.lastUpdated = new Date().toISOString();
        state.error = null;
      })
      .addCase(fetchTodayMatches.rejected, (state: MatchesState, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Fetch Live Matches
      .addCase(fetchLiveMatches.pending, (state: MatchesState) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchLiveMatches.fulfilled, (state: MatchesState, action: PayloadAction<Match[]>) => {
        state.isLoading = false;
        // Mettre à jour les matchs en direct dans la liste existante
        const liveMatches = action.payload;
        liveMatches.forEach((liveMatch: Match) => {
          const existingIndex = state.matches.findIndex((match: Match) => match.id === liveMatch.id);
          if (existingIndex !== -1) {
            state.matches[existingIndex] = liveMatch;
          }
        });
        state.lastUpdated = new Date().toISOString();
        state.error = null;
      })
      .addCase(fetchLiveMatches.rejected, (state: MatchesState, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })

      // Search Matches
      .addCase(searchMatches.pending, (state: MatchesState) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(searchMatches.fulfilled, (state: MatchesState, action: PayloadAction<Match[]>) => {
        state.isLoading = false;
        state.filteredMatches = action.payload;
        state.error = null;
      })
      .addCase(searchMatches.rejected, (state: MatchesState, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

// Exporter les actions
export const {
  selectMatch,
  filterMatches,
  clearFilters,
  updateMatch,
  clearMatches,
} = matchesSlice.actions;

// Exporter le reducer
export default matchesSlice.reducer;