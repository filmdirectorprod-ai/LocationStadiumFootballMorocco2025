import axios, { AxiosResponse } from 'axios';
import { externalServicesConfig } from '@/constants/firebase';
import { Match, Team, Competition } from '@/types';

// Configuration de l'API
const FOOTBALL_DATA_BASE_URL = externalServicesConfig.footballDataApi.baseUrl;
const API_KEY = externalServicesConfig.footballDataApi.apiKey;

// Interface pour les réponses de l'API Football Data
interface FootballDataResponse<T> {
  data: T;
  status: number;
  statusText: string;
  headers: any;
}

interface FootballDataMatch {
  id: number;
  utcDate: string;
  status: string;
  matchday: number;
  stage: string;
  group: string | null;
  homeTeam: {
    id: number;
    name: string;
    shortName: string;
    tla: string;
    crest: string;
  };
  awayTeam: {
    id: number;
    name: string;
    shortName: string;
    tla: string;
    crest: string;
  };
  score: {
    winner: string | null;
    duration: string;
    fullTime: {
      home: number | null;
      away: number | null;
    };
    halfTime: {
      home: number | null;
      away: number | null;
    };
  };
  competition: {
    id: number;
    name: string;
    code: string;
    type: string;
    emblem: string;
  };
  season: {
    id: number;
    startDate: string;
    endDate: string;
    currentMatchday: number;
  };
}

interface FootballDataTeam {
  id: number;
  name: string;
  shortName: string;
  tla: string;
  crest: string;
  website: string;
  founded: number;
  clubColors: string;
  venue: string;
  address: string;
}

class FootballDataService {
  private axiosInstance = axios.create({
    baseURL: FOOTBALL_DATA_BASE_URL,
    headers: {
      'X-Auth-Token': API_KEY,
      'Content-Type': 'application/json',
    },
  });

  // Récupérer les compétitions disponibles
  async getCompetitions(): Promise<Competition[]> {
    try {
      const response: AxiosResponse = await this.axiosInstance.get('/competitions');
      return response.data.competitions;
    } catch (error) {
      console.error('Erreur lors de la récupération des compétitions:', error);
      throw error;
    }
  }

  // Récupérer la compétition CAN (Africa Cup of Nations)
  async getCANCompetition(): Promise<Competition | null> {
    try {
      const competitions = await this.getCompetitions();
      const canCompetition = competitions.find(
        (comp) => comp.code === 'AFR' || comp.name.toLowerCase().includes('africa cup')
      );
      return canCompetition || null;
    } catch (error) {
      console.error('Erreur lors de la récupération de la compétition CAN:', error);
      return null;
    }
  }

  // Récupérer les matchs d'une compétition
  async getMatchesByCompetition(competitionId: number): Promise<Match[]> {
    try {
      const response: AxiosResponse = await this.axiosInstance.get(
        `/competitions/${competitionId}/matches`
      );

      // Convertir les données Football Data en notre format Match
      const footballMatches: FootballDataMatch[] = response.data.matches;

      return footballMatches.map(this.convertFootballDataMatchToMatch);
    } catch (error) {
      console.error('Erreur lors de la récupération des matchs:', error);
      throw error;
    }
  }

  // Récupérer les matchs CAN 2025
  async getCAN2025Matches(): Promise<Match[]> {
    try {
      const canCompetition = await this.getCANCompetition();
      if (!canCompetition) {
        console.warn('Compétition CAN non trouvée');
        return [];
      }

      return await this.getMatchesByCompetition(canCompetition.id);
    } catch (error) {
      console.error('Erreur lors de la récupération des matchs CAN 2025:', error);
      return [];
    }
  }

  // Récupérer une équipe par son ID
  async getTeamById(teamId: number): Promise<Team | null> {
    try {
      const response: AxiosResponse = await this.axiosInstance.get(`/teams/${teamId}`);
      const footballTeam: FootballDataTeam = response.data;

      return this.convertFootballDataTeamToTeam(footballTeam);
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'équipe:', error);
      return null;
    }
  }

  // Récupérer les équipes d'une compétition
  async getTeamsByCompetition(competitionId: number): Promise<Team[]> {
    try {
      const response: AxiosResponse = await this.axiosInstance.get(
        `/competitions/${competitionId}/teams`
      );

      const footballTeams: FootballDataTeam[] = response.data.teams;
      return footballTeams.map(this.convertFootballDataTeamToTeam);
    } catch (error) {
      console.error('Erreur lors de la récupération des équipes:', error);
      return [];
    }
  }

  // Récupérer les équipes CAN 2025
  async getCAN2025Teams(): Promise<Team[]> {
    try {
      const canCompetition = await this.getCANCompetition();
      if (!canCompetition) {
        console.warn('Compétition CAN non trouvée');
        return [];
      }

      return await this.getTeamsByCompetition(canCompetition.id);
    } catch (error) {
      console.error('Erreur lors de la récupération des équipes CAN 2025:', error);
      return [];
    }
  }

  // Récupérer les matchs en direct
  async getLiveMatches(): Promise<Match[]> {
    try {
      const response: AxiosResponse = await this.axiosInstance.get('/matches');
      const footballMatches: FootballDataMatch[] = response.data.matches;

      // Filtrer uniquement les matchs en cours (LIVE)
      const liveMatches = footballMatches.filter(match => match.status === 'LIVE');

      return liveMatches.map(this.convertFootballDataMatchToMatch);
    } catch (error) {
      console.error('Erreur lors de la récupération des matchs en direct:', error);
      return [];
    }
  }

  // Récupérer les matchs du jour
  async getTodayMatches(): Promise<Match[]> {
    try {
      const today = new Date().toISOString().split('T')[0];
      const response: AxiosResponse = await this.axiosInstance.get(
        `/matches?dateFrom=${today}&dateTo=${today}`
      );

      const footballMatches: FootballDataMatch[] = response.data.matches;
      return footballMatches.map(this.convertFootballDataMatchToMatch);
    } catch (error) {
      console.error('Erreur lors de la récupération des matchs du jour:', error);
      return [];
    }
  }

  // Convertir un match Football Data en notre format Match
  private convertFootballDataMatchToMatch(footballMatch: FootballDataMatch): Match {
    return {
      id: footballMatch.id.toString(),
      homeTeam: {
        id: footballMatch.homeTeam.id.toString(),
        name: footballMatch.homeTeam.name,
        nameAr: footballMatch.homeTeam.name, // À traduire si nécessaire
        code: footballMatch.homeTeam.tla,
        flag: footballMatch.homeTeam.crest,
        group: footballMatch.group || undefined,
      },
      awayTeam: {
        id: footballMatch.awayTeam.id.toString(),
        name: footballMatch.awayTeam.name,
        nameAr: footballMatch.awayTeam.name, // À traduire si nécessaire
        code: footballMatch.awayTeam.tla,
        flag: footballMatch.awayTeam.crest,
        group: footballMatch.group || undefined,
      },
      stadium: {
        id: 'temp', // À mapper avec nos données de stades
        name: 'Stade à déterminer',
        nameAr: 'ملعب يحدد لاحقاً',
        city: 'Ville à déterminer',
        address: 'Adresse à déterminer',
        addressAr: 'عنوان يحدد لاحقاً',
        location: { latitude: 0, longitude: 0 }, // À géocoder
        capacity: 0,
        facilities: ['À déterminer'],
        facilitiesAr: ['يحدد لاحقاً'],
        accessibility: true,
        parking: true,
        publicTransport: true,
        contactInfo: {},
      },
      date: footballMatch.utcDate.split('T')[0],
      time: footballMatch.utcDate.split('T')[1].substring(0, 5),
      stage: this.mapStage(footballMatch.stage),
      group: footballMatch.group || undefined,
      status: this.mapStatus(footballMatch.status),
      score: (footballMatch.score.fullTime.home !== null && footballMatch.score.fullTime.away !== null) ? {
        home: footballMatch.score.fullTime.home,
        away: footballMatch.score.fullTime.away,
      } : undefined,
    };
  }

  // Convertir une équipe Football Data en notre format Team
  private convertFootballDataTeamToTeam(footballTeam: FootballDataTeam): Team {
    return {
      id: footballTeam.id.toString(),
      name: footballTeam.name,
      nameAr: footballTeam.name, // À traduire si nécessaire
      code: footballTeam.tla,
      flag: footballTeam.crest,
      statistics: {
        played: 0,
        won: 0,
        drawn: 0,
        lost: 0,
        goalsFor: 0,
        goalsAgainst: 0,
        points: 0,
      },
    };
  }

  // Mapper le stage du match
  private mapStage(stage: string): Match['stage'] {
    switch (stage.toLowerCase()) {
      case 'group stage':
      case 'group':
        return 'group';
      case 'round of 16':
      case 'last 16':
        return 'round_of_16';
      case 'quarter final':
      case 'quarter finals':
        return 'quarter_final';
      case 'semi final':
      case 'semi finals':
        return 'semi_final';
      case 'final':
        return 'final';
      default:
        return 'group';
    }
  }

  // Mapper le statut du match
  private mapStatus(status: string): Match['status'] {
    switch (status.toUpperCase()) {
      case 'SCHEDULED':
        return 'scheduled';
      case 'LIVE':
      case 'IN_PLAY':
        return 'live';
      case 'FINISHED':
      case 'FINISHED':
        return 'finished';
      case 'CANCELLED':
        return 'cancelled';
      case 'POSTPONED':
        return 'postponed';
      default:
        return 'scheduled';
    }
  }

  // Recherche de matchs avec filtres
  async searchMatches(filters: {
    dateFrom?: string;
    dateTo?: string;
    status?: string;
    teamId?: number;
  }): Promise<Match[]> {
    try {
      let url = '/matches?';

      if (filters.dateFrom) url += `dateFrom=${filters.dateFrom}&`;
      if (filters.dateTo) url += `dateTo=${filters.dateTo}&`;
      if (filters.status) url += `status=${filters.status}&`;
      if (filters.teamId) url += `teamId=${filters.teamId}&`;

      const response: AxiosResponse = await this.axiosInstance.get(url);
      const footballMatches: FootballDataMatch[] = response.data.matches;

      return footballMatches.map(this.convertFootballDataMatchToMatch);
    } catch (error) {
      console.error('Erreur lors de la recherche de matchs:', error);
      return [];
    }
  }
}

// Exporter une instance unique du service
export const footballDataService = new FootballDataService();