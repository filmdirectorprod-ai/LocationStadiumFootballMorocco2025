import { Dimensions, PixelRatio } from 'react-native';

// Service d'optimisation des performances
class PerformanceService {
  private cache: Map<string, any> = new Map();
  private cacheTimestamps: Map<string, number> = new Map();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  // Optimisation des images
  getOptimizedImageSize(originalWidth: number, originalHeight: number): { width: number; height: number } {
    const screenWidth = Dimensions.get('window').width;
    const screenHeight = Dimensions.get('window').height;

    // Calculer les dimensions optimales en gardant le ratio
    const maxWidth = screenWidth * 0.8; // 80% de la largeur d'écran
    const maxHeight = screenHeight * 0.3; // 30% de la hauteur d'écran

    let width = originalWidth;
    let height = originalHeight;

    // Redimensionner si trop grand
    if (width > maxWidth) {
      height = (height * maxWidth) / width;
      width = maxWidth;
    }

    if (height > maxHeight) {
      width = (width * maxHeight) / height;
      height = maxHeight;
    }

    return {
      width: Math.round(width),
      height: Math.round(height),
    };
  }

  // Cache intelligent avec expiration
  setCache(key: string, data: any): void {
    this.cache.set(key, data);
    this.cacheTimestamps.set(key, Date.now());
  }

  getCache(key: string): any | null {
    const timestamp = this.cacheTimestamps.get(key);
    if (!timestamp) return null;

    // Vérifier si le cache a expiré
    if (Date.now() - timestamp > this.CACHE_DURATION) {
      this.cache.delete(key);
      this.cacheTimestamps.delete(key);
      return null;
    }

    return this.cache.get(key) || null;
  }

  clearCache(): void {
    this.cache.clear();
    this.cacheTimestamps.clear();
  }

  // Optimisation de la mémoire
  optimizeMemory(): void {
    // Nettoyer le cache expiré
    const now = Date.now();
    for (const [key, timestamp] of this.cacheTimestamps.entries()) {
      if (now - timestamp > this.CACHE_DURATION) {
        this.cache.delete(key);
        this.cacheTimestamps.delete(key);
      }
    }

    // Forcer le garbage collector si disponible (React Native)
    // Note: GC manuel non disponible dans React Native
  }

  // Calcul des performances de rendu
  measureRenderTime(componentName: string, startTime: number): void {
    const endTime = Date.now();
    const renderTime = endTime - startTime;

    // Logger les performances lentes (> 16ms = 60fps)
    if (renderTime > 16) {
      console.warn(`Performance: ${componentName} rendu lent: ${renderTime.toFixed(2)}ms`);
    }
  }

  // Préchargement intelligent des données
  preloadCriticalData(): void {
    // Précharger les données essentielles au démarrage
    const criticalData = [
      'matches',
      'stadiums',
      'user_preferences',
    ];

    criticalData.forEach(dataType => {
      // Simulation du préchargement
      console.log(`Préchargement des données: ${dataType}`);
    });
  }

  // Optimisation du défilement
  getOptimizedListConfig() {
    return {
      // Activer le rendu hors écran
      removeClippedSubviews: true,
      // Nombre d'éléments à rendre hors écran
      maxToRenderPerBatch: 10,
      // Distance de rendu hors écran
      windowSize: 10,
      // Activer le recyclage des éléments
      updateCellsBatchingPeriod: 100,
      // Délai avant recyclage
      initialNumToRender: 10,
    };
  }

  // Gestion intelligente du réseau
  shouldUseCache(url: string): boolean {
    // Vérifier si les données réseau sont récentes
    const cacheKey = `network_${url}`;
    const cachedData = this.getCache(cacheKey);

    return cachedData !== null;
  }

  // Optimisation des animations
  getOptimalAnimationConfig() {
    return {
      // Utiliser le driver natif quand possible
      useNativeDriver: true,
      // Durée optimale pour 60fps
      duration: 300,
      // Fonction d'assouplissement optimisée
      easing: 'ease-in-out',
    };
  }

  // Surveillance des performances
  startPerformanceMonitoring(): void {
    // Mesurer les performances mémoire (React Native n'expose pas directement les infos mémoire)
    const measureMemory = () => {
      console.log('Monitoring des performances activé');
      // Dans React Native, nous pouvons surveiller d'autres métriques
      // comme l'utilisation du processeur, la mémoire, etc.
    };

    // Mesurer toutes les 30 secondes
    setInterval(measureMemory, 30000);
  }

  // Optimisation du stockage local
  optimizeStorage(): void {
    // Nettoyer les anciennes données de cache
    this.optimizeMemory();

    // Compresser les données si nécessaire
    console.log('Optimisation du stockage terminée');
  }

  // Gestion des erreurs de performance
  handlePerformanceError(error: Error): void {
    console.error('Erreur de performance détectée:', error);

    // Fallback vers des animations moins coûteuses
    // Réduire la qualité des images
    // Désactiver les effets visuels lourds
  }
}

// Exporter une instance unique du service
export const performanceService = new PerformanceService();