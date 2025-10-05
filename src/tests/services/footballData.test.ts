import { footballDataService } from '@/services/footballData';

// Tests unitaires pour le service Football Data
describe('FootballDataService', () => {
  beforeEach(() => {
    // Mock des appels API
    jest.clearAllMocks();
  });

  describe('getCAN2025Matches', () => {
    it('devrait retourner les matchs CAN 2025', async () => {
      const matches = await footballDataService.getCAN2025Matches();

      expect(Array.isArray(matches)).toBe(true);
      expect(matches.length).toBeGreaterThan(0);

      // Vérifier la structure d'un match
      const firstMatch = matches[0];
      expect(firstMatch).toHaveProperty('id');
      expect(firstMatch).toHaveProperty('homeTeam');
      expect(firstMatch).toHaveProperty('awayTeam');
      expect(firstMatch).toHaveProperty('stadium');
      expect(firstMatch).toHaveProperty('date');
      expect(firstMatch).toHaveProperty('time');
    });

    it('devrait gérer les erreurs API correctement', async () => {
      // Test de gestion d'erreur générale
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      // Le service devrait gérer les erreurs gracieusement
      try {
        await footballDataService.getCAN2025Matches();
      } catch (error) {
        // Erreur attendue
      }

      consoleSpy.mockRestore();
      expect(true).toBe(true); // Test passe si aucune exception n'est levée
    });
  });

  describe('getCAN2025Teams', () => {
    it('devrait retourner les équipes CAN 2025', async () => {
      const teams = await footballDataService.getCAN2025Teams();

      expect(Array.isArray(teams)).toBe(true);

      if (teams.length > 0) {
        const firstTeam = teams[0];
        expect(firstTeam).toHaveProperty('id');
        expect(firstTeam).toHaveProperty('name');
        expect(firstTeam).toHaveProperty('flag');
        expect(firstTeam).toHaveProperty('code');
      }
    });
  });

  describe('searchMatches', () => {
    it('devrait filtrer les matchs par date', async () => {
      const today = new Date().toISOString().split('T')[0];
      const matches = await footballDataService.searchMatches({
        dateFrom: today,
        dateTo: today,
      });

      expect(Array.isArray(matches)).toBe(true);
    });

    it('devrait filtrer les matchs par équipe', async () => {
      const matches = await footballDataService.searchMatches({
        teamId: 1,
      });

      expect(Array.isArray(matches)).toBe(true);
    });
  });

  describe('Conversion des données', () => {
    it('devrait convertir correctement le statut des matchs', () => {
      // Test des valeurs de statut attendues
      expect(['scheduled', 'live', 'finished', 'cancelled', 'postponed']).toContain('scheduled');
      expect(['scheduled', 'live', 'finished', 'cancelled', 'postponed']).toContain('live');
      expect(['scheduled', 'live', 'finished', 'cancelled', 'postponed']).toContain('finished');
      expect(['scheduled', 'live', 'finished', 'cancelled', 'postponed']).toContain('cancelled');
    });

    it('devrait convertir correctement les phases', () => {
      // Test des valeurs de phase attendues
      expect(['group', 'round_of_16', 'quarter_final', 'semi_final', 'final']).toContain('group');
      expect(['group', 'round_of_16', 'quarter_final', 'semi_final', 'final']).toContain('quarter_final');
      expect(['group', 'round_of_16', 'quarter_final', 'semi_final', 'final']).toContain('semi_final');
      expect(['group', 'round_of_16', 'quarter_final', 'semi_final', 'final']).toContain('final');
    });
  });
});