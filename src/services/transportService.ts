
import { TransportStation, TransportRoute, TransportAlert, Location } from '@/types';
import { locationService } from './location';
import { externalServicesConfig } from '@/constants/firebase';

export class TransportService {
  private static instance: TransportService;
  private realTimeData: Map<string, any> = new Map();
  private alertsCache: TransportAlert[] = [];
  private routesCache: TransportRoute[] = [];
  private stationsCache: TransportStation[] = [];

  public static getInstance(): TransportService {
    if (!TransportService.instance) {
      TransportService.instance = new TransportService();
    }
    return TransportService.instance;
  }

  // Récupérer les stations de transport près d'un stade
  async getStationsNearStadium(stadiumId: string, radiusKm: number = 5): Promise<TransportStation[]> {
    try {
      // Simulation d'appel API Transport Maroc
      const cacheKey = `stations_stadium_${stadiumId}_${radiusKm}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Données fictives basées sur les vraies stations du Maroc
      const stations: TransportStation[] = [
        {
          id: 'casa_train',
          name: 'Gare Casa-Port',
          nameAr: 'محطة الدار البيضاء الميناء',
          type: 'train',
          location: { latitude: 33.6000, longitude: -7.6100 },
          lines: ['TNR', 'Al Boraq', 'Train Navette'],
          accessibility: true,
          realTimeInfo: true,
        },
        {
          id: 'casa_tram_ain_diab',
          name: 'Tramway Ain Diab',
          nameAr: 'ترامواي عين دياب',
          type: 'tram',
          location: { latitude: 33.5830, longitude: -7.5900 },
          lines: ['T1', 'T2'],
          accessibility: true,
          realTimeInfo: true,
        },
        {
          id: 'casa_bus_ctm',
          name: 'Gare Routière CTM',
          nameAr: 'محطة الحافلات CTM',
          type: 'bus',
          location: { latitude: 33.5700, longitude: -7.5800 },
          lines: ['Casablanca-Rabat', 'Casablanca-Marrakech', 'Casablanca-Agadir', 'Casablanca-Fès'],
          accessibility: true,
          realTimeInfo: false,
        },
        {
          id: 'rabat_train',
          name: 'Gare de Rabat-Agdal',
          nameAr: 'محطة الرباط أكدال',
          type: 'train',
          location: { latitude: 33.9715, longitude: -6.8525 },
          lines: ['TNR', 'Al Boraq', 'Train Navette'],
          accessibility: true,
          realTimeInfo: true,
        },
        {
          id: 'rabat_tram',
          name: 'Tramway Tour Hassan',
          nameAr: 'ترامواي برج الحسن',
          type: 'tram',
          location: { latitude: 34.0224, longitude: -6.8236 },
          lines: ['T1', 'T2'],
          accessibility: true,
          realTimeInfo: true,
        },
        {
          id: 'tanger_train',
          name: 'Gare Tanger Ville',
          nameAr: 'محطة طنجة المدينة',
          type: 'train',
          location: { latitude: 35.7767, longitude: -5.8039 },
          lines: ['TNR', 'Al Boraq'],
          accessibility: true,
          realTimeInfo: true,
        },
        {
          id: 'fes_train',
          name: 'Gare de Fès',
          nameAr: 'محطة فاس',
          type: 'train',
          location: { latitude: 34.0331, longitude: -5.0031 },
          lines: ['TNR', 'Train Regional'],
          accessibility: true,
          realTimeInfo: true,
        },
        {
          id: 'marrakech_train',
          name: 'Gare de Marrakech',
          nameAr: 'محطة مراكش',
          type: 'train',
          location: { latitude: 31.6333, longitude: -8.0167 },
          lines: ['TNR', 'Train Supratours'],
          accessibility: true,
          realTimeInfo: true,
        },
        {
          id: 'agadir_bus',
          name: 'Gare Routière Agadir',
          nameAr: 'محطة الحافلات أكادير',
          type: 'bus',
          location: { latitude: 30.4200, longitude: -9.5833 },
          lines: ['Agadir-Casablanca', 'Agadir-Marrakech', 'Agadir-Rabat'],
          accessibility: true,
          realTimeInfo: false,
        },
      ];

      this.setCachedData(cacheKey, stations, 30 * 60 * 1000); // 30 minutes
      return stations;
    } catch (error) {
      console.error('Erreur lors de la récupération des stations:', error);
      return [];
    }
  }

  // Récupérer les horaires temps réel d'une station
  async getRealTimeSchedule(stationId: string): Promise<any> {
    try {
      const cacheKey = `realtime_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API Transport Maroc temps réel
      const realTimeData = {
        stationId,
        lastUpdate: new Date(),
        departures: [
          {
            line: 'T1',
            destination: 'Ain Diab',
            destinationAr: 'عين دياب',
            scheduledTime: '14:30',
            estimatedTime: '14:32',
            delay: 2,
            status: 'delayed',
          },
          {
            line: 'T2',
            destination: 'Sidi Bernoussi',
            destinationAr: 'سيدي برنوصي',
            scheduledTime: '14:35',
            estimatedTime: '14:35',
            delay: 0,
            status: 'on_time',
          },
          {
            line: 'Bus 56',
            destination: 'Centre Ville',
            destinationAr: 'وسط المدينة',
            scheduledTime: '14:40',
            estimatedTime: '14:45',
            delay: 5,
            status: 'delayed',
          },
        ],
        arrivals: [
          {
            line: 'T1',
            origin: 'Faculté',
            originAr: 'الكلية',
            scheduledTime: '14:28',
            estimatedTime: '14:30',
            delay: 2,
            status: 'delayed',
          },
        ],
      };

      this.setCachedData(cacheKey, realTimeData, 2 * 60 * 1000); // 2 minutes
      return realTimeData;
    } catch (error) {
      console.error('Erreur lors de la récupération des horaires temps réel:', error);
      return null;
    }
  }

  // Calculer l'itinéraire de transport public
  async calculatePublicTransportRoute(
    origin: Location,
    destination: Location,
    preferredMode: 'fastest' | 'cheapest' | 'eco_friendly' = 'fastest'
  ): Promise<any> {
    try {
      // Simulation d'appel API Transport Maroc
      const route = {
        totalDuration: 45, // minutes
        totalDistance: 12.5, // km
        totalCost: 8, // MAD
        carbonFootprint: 0.8, // kg CO2
        segments: [
          {
            mode: 'walking',
            duration: 8,
            distance: 0.6,
            instructions: 'Marchez jusqu\'à la station Ain Diab',
            instructionsAr: 'امشِ إلى محطة عين دياب',
            startLocation: origin,
            endLocation: { latitude: 33.5830, longitude: -7.5900 },
          },
          {
            mode: 'tram',
            line: 'T1',
            duration: 25,
            distance: 8.5,
            cost: 6,
            startStation: 'Ain Diab',
            endStation: 'Mohammed V',
            startStationAr: 'عين دياب',
            endStationAr: 'محمد الخامس',
            departureTime: '14:35',
            arrivalTime: '15:00',
          },
          {
            mode: 'walking',
            duration: 12,
            distance: 0.9,
            instructions: 'Marchez jusqu\'au stade',
            instructionsAr: 'امشِ إلى الملعب',
            startLocation: { latitude: 33.5832, longitude: -7.5898 },
            endLocation: destination,
          },
        ],
        alternatives: [
          {
            mode: 'bus',
            duration: 35,
            cost: 4,
            description: 'Bus direct + marche',
            descriptionAr: 'حافلة مباشرة + مشي',
          },
          {
            mode: 'taxi',
            duration: 20,
            cost: 25,
            description: 'Taxi rapide',
            descriptionAr: 'سيارة أجرة سريعة',
          },
        ],
      };

      return route;
    } catch (error) {
      console.error('Erreur lors du calcul de l\'itinéraire de transport public:', error);
      throw error;
    }
  }

  // Récupérer les alertes de transport
  async getTransportAlerts(): Promise<TransportAlert[]> {
    try {
      const cacheKey = 'transport_alerts';
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API Transport Maroc
      const alerts: TransportAlert[] = [
        {
          id: 'alert_1',
          routeId: 'tram_t1',
          type: 'delay',
          title: 'Retard sur la ligne T1',
          titleAr: 'تأخير في الخط T1',
          description: 'Incident technique à la station Maarif',
          descriptionAr: 'حادث فني في محطة معاريف',
          severity: 'medium',
          startTime: new Date().toISOString(),
          endTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // +2h
          affectedStations: ['maarif', 'anfa', 'ain_diab'],
          alternativeRoutes: ['bus_56', 't2'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'alert_2',
          routeId: 'train_tnr',
          type: 'maintenance',
          title: 'Travaux sur la ligne TNR',
          titleAr: 'أعمال في خط TNR',
          description: 'Travaux de maintenance programmés',
          descriptionAr: 'أعمال صيانة مخططة',
          severity: 'low',
          startTime: '2025-06-20T22:00:00Z',
          endTime: '2025-06-21T06:00:00Z',
          affectedStations: ['casa_port', 'rabat_agdal'],
          alternativeRoutes: ['bus_casa_rabat'],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];

      this.setCachedData(cacheKey, alerts, 15 * 60 * 1000); // 15 minutes
      return alerts;
    } catch (error) {
      console.error('Erreur lors de la récupération des alertes:', error);
      return [];
    }
  }

  // Trouver les stations à proximité de l'utilisateur
  async getNearbyStations(
    userLocation: Location,
    radiusKm: number = 2,
    transportTypes?: string[]
  ): Promise<TransportStation[]> {
    try {
      const allStations = await this.getStationsNearStadium('all', 50); // Récupérer toutes les stations

      let nearbyStations = allStations.filter(station => {
        const distance = locationService.calculateDistance(userLocation, station.location);
        return distance <= radiusKm;
      });

      // Filtrer par type de transport si spécifié
      if (transportTypes && transportTypes.length > 0) {
        nearbyStations = nearbyStations.filter(station =>
          transportTypes.includes(station.type)
        );
      }

      // Trier par distance
      nearbyStations.sort((a, b) => {
        const distanceA = locationService.calculateDistance(userLocation, a.location);
        const distanceB = locationService.calculateDistance(userLocation, b.location);
        return distanceA - distanceB;
      });

      return nearbyStations;
    } catch (error) {
      console.error('Erreur lors de la recherche de stations à proximité:', error);
      return [];
    }
  }

  // Obtenir les horaires d'une ligne spécifique
  async getLineSchedule(lineId: string, direction?: 'aller' | 'retour'): Promise<any> {
    try {
      const cacheKey = `line_${lineId}_${direction || 'aller'}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API Transport Maroc
      const schedule = {
        lineId,
        direction: direction || 'aller',
        frequency: 15, // minutes
        operatingHours: {
          start: '05:30',
          end: '23:30',
        },
        stops: [
          {
            stationId: 'ain_diab',
            stationName: 'Ain Diab',
            stationNameAr: 'عين دياب',
            arrivalTime: '14:00',
            departureTime: '14:01',
          },
          {
            stationId: 'anfa',
            stationName: 'Anfa',
            stationNameAr: 'أنفا',
            arrivalTime: '14:05',
            departureTime: '14:06',
          },
          {
            stationId: 'mohammed_v',
            stationName: 'Mohammed V',
            stationNameAr: 'محمد الخامس',
            arrivalTime: '14:10',
            departureTime: '14:11',
          },
        ],
        realTimeUpdates: true,
      };

      this.setCachedData(cacheKey, schedule, 60 * 60 * 1000); // 1 heure
      return schedule;
    } catch (error) {
      console.error('Erreur lors de la récupération des horaires de ligne:', error);
      return null;
    }
  }

  // Calculer le temps d'attente à une station
  async getWaitingTime(stationId: string, lineId: string): Promise<number> {
    try {
      const realTimeData = await this.getRealTimeSchedule(stationId);

      if (realTimeData && realTimeData.departures) {
        const nextDeparture = realTimeData.departures.find((dep: any) => dep.line === lineId);

        if (nextDeparture) {
          const now = new Date();
          const departureTime = new Date();
          const [hours, minutes] = nextDeparture.estimatedTime.split(':');
          departureTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

          const waitTime = Math.max(0, Math.floor((departureTime.getTime() - now.getTime()) / (1000 * 60)));
          return waitTime;
        }
      }

      return 15; // Temps d'attente par défaut
    } catch (error) {
      console.error('Erreur lors du calcul du temps d\'attente:', error);
      return 15;
    }
  }

  // Obtenir les informations de tarification
  async getFareInfo(routeId: string, passengerType: 'adult' | 'student' | 'senior' | 'child'): Promise<any> {
    try {
      const cacheKey = `fare_${routeId}_${passengerType}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API Transport Maroc
      const fareInfo = {
        routeId,
        passengerType,
        baseFare: 6, // MAD
        discounts: {
          student: 0.5, // 50% de réduction
          senior: 0.3,  // 30% de réduction
          child: 0.5,   // 50% de réduction
        },
        cards: {
          rechargeable: 50, // MAD
          monthly: 300,     // MAD
          yearly: 3000,     // MAD
        },
        paymentMethods: ['cash', 'card', 'mobile_wallet', 'transport_card'],
      };

      this.setCachedData(cacheKey, fareInfo, 24 * 60 * 60 * 1000); // 24h
      return fareInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations de tarification:', error);
      return null;
    }
  }

  // Vérifier l'accessibilité d'une station
  async getAccessibilityInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `accessibility_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API Transport Maroc
      const accessibilityInfo = {
        stationId,
        wheelchairAccessible: true,
        elevator: true,
        ramps: true,
        tactilePaving: true,
        audioAnnouncements: true,
        visualDisplays: true,
        staffAssistance: true,
        parking: {
          accessible: true,
          spaces: 5,
        },
        lastUpdated: new Date().toISOString(),
      };

      this.setCachedData(cacheKey, accessibilityInfo, 24 * 60 * 60 * 1000); // 24h
      return accessibilityInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations d\'accessibilité:', error);
      return null;
    }
  }

  // Obtenir les statistiques de ponctualité d'une ligne
  async getLinePunctuality(lineId: string, period: 'day' | 'week' | 'month' = 'day'): Promise<any> {
    try {
      const cacheKey = `punctuality_${lineId}_${period}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API Transport Maroc
      const punctualityData = {
        lineId,
        period,
        totalTrips: 120,
        onTimeTrips: 108,
        delayedTrips: 12,
        cancelledTrips: 0,
        averageDelay: 3.2, // minutes
        punctualityRate: 90, // pourcentage
        lastUpdated: new Date().toISOString(),
      };

      this.setCachedData(cacheKey, punctualityData, 60 * 60 * 1000); // 1h
      return punctualityData;
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques de ponctualité:', error);
      return null;
    }
  }

  // Rechercher des itinéraires alternatifs en cas de perturbation
  async findAlternativeRoutes(originalRoute: any, alert: TransportAlert): Promise<any[]> {
    try {
      const alternatives = [];

      // Bus alternatifs
      if (originalRoute.mode === 'tram') {
        const busAlternative = {
          mode: 'bus',
          duration: originalRoute.duration + 10,
          cost: originalRoute.cost - 1,
          description: 'Bus via centre-ville',
          descriptionAr: 'حافلة عبر وسط المدينة',
          changes: 0,
        };
        alternatives.push(busAlternative);
      }

      // Itinéraire piéton
      const walkingAlternative = {
        mode: 'walking',
        duration: originalRoute.duration * 3,
        cost: 0,
        description: 'Marche à travers le parc',
        descriptionAr: 'المشي عبر الحديقة',
        changes: 0,
      };
      alternatives.push(walkingAlternative);

      // Taxi/ride-sharing
      const taxiAlternative = {
        mode: 'taxi',
        duration: Math.floor(originalRoute.duration / 2),
        cost: originalRoute.cost * 4,
        description: 'Taxi rapide',
        descriptionAr: 'سيارة أجرة سريعة',
        changes: 0,
      };
      alternatives.push(taxiAlternative);

      return alternatives;
    } catch (error) {
      console.error('Erreur lors de la recherche d\'itinéraires alternatifs:', error);
      return [];
    }
  }

  // Obtenir les prévisions d'affluence
  async getCrowdPrediction(stationId: string, time: Date): Promise<any> {
    try {
      const cacheKey = `crowd_${stationId}_${time.toISOString()}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API Transport Maroc
      const crowdData = {
        stationId,
        time: time.toISOString(),
        predictedCrowd: 'medium',
        occupancyRate: 65, // pourcentage
        waitingTime: 8, // minutes
        recommendations: [
          'Arrivez 10 minutes en avance',
          'Utilisez l\'application mobile pour acheter vos tickets',
          'Considérez les transports alternatifs si possible',
        ],
        recommendationsAr: [
          'وصلوا قبل 10 دقائق',
          'استخدموا التطبيق لشراء التذاكر',
          'فكروا في وسائل النقل البديلة',
        ],
      };

      this.setCachedData(cacheKey, crowdData, 30 * 60 * 1000); // 30 minutes
      return crowdData;
    } catch (error) {
      console.error('Erreur lors de la récupération des prévisions d\'affluence:', error);
      return null;
    }
  }

  // Calculer l'empreinte carbone d'un trajet
  calculateCarbonFootprint(distance: number, mode: string): number {
    const emissionFactors = {
      tram: 0.05,    // kg CO2/km
      bus: 0.08,     // kg CO2/km
      train: 0.04,   // kg CO2/km
      metro: 0.03,   // kg CO2/km
      walking: 0,    // kg CO2/km
      taxi: 0.15,    // kg CO2/km
    };

    const factor = emissionFactors[mode as keyof typeof emissionFactors] || 0.1;
    return Math.round(distance * factor * 100) / 100;
  }

  // Obtenir les informations de stationnement près des arrêts
  async getParkingInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `parking_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const parkingInfo = {
        stationId,
        availableParking: 150,
        totalParking: 200,
        occupancyRate: 75,
        hourlyRate: 5, // MAD
        maxStay: 24, // heures
        features: ['Sécurité 24/7', 'Éclairage', 'Caméras', 'Accès handicapés'],
        featuresAr: ['أمن 24/7', 'إضاءة', 'كاميرات', 'وصول للمعاقين'],
        realTimeUpdates: true,
      };

      this.setCachedData(cacheKey, parkingInfo, 15 * 60 * 1000); // 15 minutes
      return parkingInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations de stationnement:', error);
      return null;
    }
  }

  // Obtenir les services de covoiturage disponibles
  async getRideSharingOptions(origin: Location, destination: Location): Promise<any[]> {
    try {
      // Simulation d'appel APIs de covoiturage
      const rideOptions = [
        {
          provider: 'Careem',
          estimatedCost: 25, // MAD
          estimatedTime: 15, // minutes
          estimatedArrival: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
          carType: 'Economy',
          rating: 4.5,
        },
        {
          provider: 'Uber',
          estimatedCost: 28, // MAD
          estimatedTime: 12, // minutes
          estimatedArrival: new Date(Date.now() + 3 * 60 * 1000).toISOString(),
          carType: 'Comfort',
          rating: 4.3,
        },
        {
          provider: 'inDrive',
          estimatedCost: 22, // MAD
          estimatedTime: 18, // minutes
          estimatedArrival: new Date(Date.now() + 7 * 60 * 1000).toISOString(),
          carType: 'Standard',
          rating: 4.1,
        },
      ];

      return rideOptions;
    } catch (error) {
      console.error('Erreur lors de la récupération des options de covoiturage:', error);
      return [];
    }
  }

  // Obtenir les informations de vélo en libre-service
  async getBikeSharingInfo(location: Location): Promise<any> {
    try {
      const cacheKey = `bikesharing_${location.latitude}_${location.longitude}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API vélo en libre-service
      const bikeInfo = {
        location,
        availableBikes: 12,
        totalDocks: 20,
        occupancyRate: 40,
        hourlyRate: 2, // MAD
        dailyRate: 15, // MAD
        stations: [
          {
            id: 'bike_001',
            name: 'Station Ain Diab',
            nameAr: 'محطة عين دياب',
            location: { latitude: 33.5830, longitude: -7.5900 },
            availableBikes: 5,
            distance: 0.3, // km
          },
          {
            id: 'bike_002',
            name: 'Station Anfa',
            nameAr: 'محطة أنفا',
            location: { latitude: 33.5800, longitude: -7.5950 },
            availableBikes: 7,
            distance: 0.5, // km
          },
        ],
      };

      this.setCachedData(cacheKey, bikeInfo, 10 * 60 * 1000); // 10 minutes
      return bikeInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations de vélo:', error);
      return null;
    }
  }

  // Planifier un trajet multimodal
  async planMultimodalTrip(
    origin: Location,
    destination: Location,
    preferences: {
      maxWalkingDistance?: number;
      includeRideSharing?: boolean;
      ecoFriendly?: boolean;
      budget?: number;
    } = {}
  ): Promise<any[]> {
    try {
      const plans = [];

      // Plan 1: Transport public uniquement
      const publicPlan = await this.calculatePublicTransportRoute(origin, destination);
      if (publicPlan) {
        plans.push({
          id: 'public_only',
          name: 'Transport public',
          nameAr: 'النقل العام',
          totalDuration: publicPlan.totalDuration,
          totalCost: publicPlan.totalCost,
          carbonFootprint: this.calculateCarbonFootprint(publicPlan.totalDistance, 'tram'),
          segments: publicPlan.segments,
          rating: 4.2,
        });
      }

      // Plan 2: Mix transport public + covoiturage
      if (preferences.includeRideSharing) {
        const mixedPlan = {
          id: 'mixed_transport',
          name: 'Mix transport + covoiturage',
          nameAr: 'مزيج النقل والركوب المشترك',
          totalDuration: 35,
          totalCost: 20,
          carbonFootprint: 1.2,
          segments: [
            {
              mode: 'walking',
              duration: 5,
              distance: 0.4,
              instructions: 'Marchez jusqu\'au point de covoiturage',
              instructionsAr: 'امشِ إلى نقطة الركوب المشترك',
            },
            {
              mode: 'ride_sharing',
              duration: 20,
              distance: 8.0,
              cost: 18,
              provider: 'Careem',
            },
            {
              mode: 'walking',
              duration: 10,
              distance: 0.8,
              instructions: 'Marchez jusqu\'au stade',
              instructionsAr: 'امشِ إلى الملعب',
            },
          ],
          rating: 4.5,
        };
        plans.push(mixedPlan);
      }

      // Plan 3: Écologique (marche + vélo + transport public)
      if (preferences.ecoFriendly) {
        const ecoPlan = {
          id: 'eco_friendly',
          name: 'Écologique',
          nameAr: 'صديق للبيئة',
          totalDuration: 65,
          totalCost: 4,
          carbonFootprint: 0.3,
          segments: [
            {
              mode: 'bike',
              duration: 25,
              distance: 6.0,
              cost: 2,
            },
            {
              mode: 'tram',
              duration: 30,
              distance: 5.0,
              cost: 6,
            },
            {
              mode: 'walking',
              duration: 10,
              distance: 0.8,
            },
          ],
          rating: 4.8,
        };
        plans.push(ecoPlan);
      }

      // Trier les plans par préférences utilisateur
      if (preferences.budget) {
        plans.sort((a, b) => a.totalCost - b.totalCost);
      } else {
        plans.sort((a, b) => a.totalDuration - b.totalDuration);
      }

      return plans;
    } catch (error) {
      console.error('Erreur lors de la planification du trajet multimodal:', error);
      return [];
    }
  }

  // Cache management
  private getCachedData(key: string): any {
    const cached = this.realTimeData.get(key);
    return cached || null;
  }

  private setCachedData(key: string, data: any, ttl: number): void {
    this.realTimeData.set(key, data);
    setTimeout(() => {
      this.realTimeData.delete(key);
    }, ttl);
  }

  // Nettoyer le cache
  clearCache(): void {
    this.realTimeData.clear();
    this.alertsCache = [];
  }

  // Obtenir les statistiques de transport pour une ville
  async getTransportStats(city: string): Promise<any> {
    try {
      const cacheKey = `stats_${city}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const stats = {
        city,
        totalStations: 45,
        totalLines: 12,
        dailyPassengers: 150000,
        punctualityRate: 87.5,
        averageWaitingTime: 8, // minutes
        mostPopularLine: 'T1',
        peakHours: ['07:00-09:00', '17:00-19:00'],
        modalSplit: {
          tram: 35,
          bus: 40,
          train: 15,
          walking: 10,
        },
        lastUpdated: new Date().toISOString(),
      };

      this.setCachedData(cacheKey, stats, 60 * 60 * 1000); // 1h
      return stats;
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques:', error);
      return null;
    }
  }

  // Obtenir les tendances de mobilité
  async getMobilityTrends(period: 'day' | 'week' | 'month' = 'week'): Promise<any> {
    try {
      const cacheKey = `trends_${period}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const trends = {
        period,
        data: [
          { date: '2025-06-15', passengers: 145000, avgDelay: 3.2 },
          { date: '2025-06-16', passengers: 152000, avgDelay: 2.8 },
          { date: '2025-06-17', passengers: 148000, avgDelay: 3.5 },
          { date: '2025-06-18', passengers: 155000, avgDelay: 2.9 },
          { date: '2025-06-19', passengers: 160000, avgDelay: 3.1 },
        ],
        insights: [
          'Augmentation de 8% du trafic cette semaine',
          'Retards en baisse de 15%',
          'Pic d\'utilisation le vendredi',
        ],
        insightsAr: [
          'زيادة 8% في الحركة هذا الأسبوع',
          'انخفاض التأخير بنسبة 15%',
          'ذروة الاستخدام يوم الجمعة',
        ],
      };

      this.setCachedData(cacheKey, trends, 60 * 60 * 1000); // 1h
      return trends;
    } catch (error) {
      console.error('Erreur lors de la récupération des tendances:', error);
      return null;
    }
  }

  // Obtenir les recommandations personnalisées
  async getPersonalizedRecommendations(
    userLocation: Location,
    userPreferences: {
      maxWalkingDistance: number;
      preferredTransport: string[];
      budget: number;
      ecoFriendly: boolean;
    }
  ): Promise<any[]> {
    try {
      const recommendations = [];

      // Recommandation 1: Station la plus proche
      const nearbyStations = await this.getNearbyStations(userLocation, 1);
      if (nearbyStations.length > 0) {
        const closestStation = nearbyStations[0];
        recommendations.push({
          type: 'nearest_station',
          title: 'Station la plus proche',
          titleAr: 'أقرب محطة',
          description: `${closestStation.name} - ${locationService.formatDistance(
            locationService.calculateDistance(userLocation, closestStation.location)
          )}`,
          descriptionAr: `${closestStation.nameAr} - ${locationService.formatDistance(
            locationService.calculateDistance(userLocation, closestStation.location)
          )}`,
          priority: 'high',
          action: 'navigate_to_station',
          data: closestStation,
        });
      }

      // Recommandation 2: Itinéraire écologique
      if (userPreferences.ecoFriendly) {
        recommendations.push({
          type: 'eco_route',
          title: 'Itinéraire écologique',
          titleAr: 'مسار صديق للبيئة',
          description: 'Utilisez le vélo et le tramway pour réduire votre empreinte carbone',
          descriptionAr: 'استخدم الدراجة والترامواي لتقليل البصمة الكربونية',
          priority: 'medium',
          action: 'show_eco_route',
        });
      }

      // Recommandation 3: Économie
      if (userPreferences.budget < 10) {
        recommendations.push({
          type: 'budget_friendly',
          title: 'Option économique',
          titleAr: 'خيار اقتصادي',
          description: 'Bus + marche pour économiser',
          descriptionAr: 'حافلة + مشي للتوفير',
          priority: 'medium',
          action: 'show_budget_route',
        });
      }

      return recommendations;
    } catch (error) {
      console.error('Erreur lors de la récupération des recommandations:', error);
      return [];
    }
  }

  // Obtenir les informations de sécurité
  async getSafetyInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `safety_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const safetyInfo = {
        stationId,
        securityLevel: 'high',
        cameras: 8,
        securityPersonnel: 4,
        emergencyPhones: 2,
        lighting: 'excellent',
        lastIncident: null, // Pas d'incident récent
        safetyTips: [
          'Restez vigilant dans les zones bondées',
          'Gardez vos objets de valeur en sécurité',
          'Utilisez les zones éclairées',
          'Signalez tout comportement suspect',
        ],
        safetyTipsAr: [
          'ابقَ حذراً في المناطق المزدحمة',
          'احفظ أغراضك الثمينة آمنة',
          'استخدم المناطق المضيئة',
          'أبلغ عن أي سلوك مشبوه',
        ],
      };

      this.setCachedData(cacheKey, safetyInfo, 60 * 60 * 1000); // 1h
      return safetyInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations de sécurité:', error);
      return null;
    }
  }

  // Obtenir les services disponibles à une station
  async getStationServices(stationId: string): Promise<any> {
    try {
      const cacheKey = `services_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const services = {
        stationId,
        availableServices: [
          {
            type: 'ticket_office',
            name: 'Guichet',
            nameAr: 'شباك التذاكر',
            operatingHours: '06:00-22:00',
            services: ['Vente de tickets', 'Recharge de cartes', 'Informations'],
            servicesAr: ['بيع التذاكر', 'شحن البطاقات', 'معلومات'],
          },
          {
            type: 'shop',
            name: 'Boutique',
            nameAr: 'متجر',
            operatingHours: '07:00-20:00',
            services: ['Boissons', 'Collations', 'Journaux'],
            servicesAr: ['مشروبات', 'وجبات خفيفة', 'صحف'],
          },
          {
            type: 'wifi',
            name: 'WiFi gratuit',
            nameAr: 'واي فاي مجاني',
            operatingHours: '24/7',
            services: ['Accès internet haut débit'],
            servicesAr: ['وصول إنترنت عالي السرعة'],
          },
        ],
      };

      this.setCachedData(cacheKey, services, 60 * 60 * 1000); // 1h
      return services;
    } catch (error) {
      console.error('Erreur lors de la récupération des services de station:', error);
      return null;
    }
  }

  // Obtenir les prévisions météo pour le transport
  async getTransportWeather(stationId: string): Promise<any> {
    try {
      const cacheKey = `weather_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API météo
      const weatherInfo = {
        stationId,
        current: {
          temperature: 22,
          condition: 'ensoleillé',
          conditionAr: 'مشمس',
          windSpeed: 15,
          humidity: 65,
        },
        forecast: [
          {
            time: '15:00',
            temperature: 24,
            condition: 'ensoleillé',
            conditionAr: 'مشمس',
            impact: 'Conditions idéales pour le transport',
            impactAr: 'ظروف مثالية للنقل',
          },
          {
            time: '18:00',
            temperature: 20,
            condition: 'nuageux',
            conditionAr: 'غائم',
            impact: 'Légère baisse de température',
            impactAr: 'انخفاض طفيف في درجة الحرارة',
          },
        ],
        transportAdvice: [
          'Conditions météo favorables',
          'Pas d\'impact sur les horaires',
        ],
        transportAdviceAr: [
          'ظروف جوية مواتية',
          'لا تأثير على المواعيد',
        ],
      };

      this.setCachedData(cacheKey, weatherInfo, 30 * 60 * 1000); // 30 minutes
      return weatherInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération de la météo transport:', error);
      return null;
    }
  }

  // Obtenir les informations de connectivité
  async getConnectivityInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `connectivity_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const connectivityInfo = {
        stationId,
        networkCoverage: {
          '2G': true,
          '3G': true,
          '4G': true,
          '5G': false,
        },
        wifiAvailable: true,
        wifiQuality: 'excellent',
        chargingStations: 3,
        signalStrength: 85, // pourcentage
        lastUpdated: new Date().toISOString(),
      };

      this.setCachedData(cacheKey, connectivityInfo, 60 * 60 * 1000); // 1h
      return connectivityInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations de connectivité:', error);
      return null;
    }
  }

  // Obtenir les informations d'accessibilité en temps réel
  async getRealTimeAccessibility(stationId: string): Promise<any> {
    try {
      const cacheKey = `realtime_accessibility_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const accessibilityInfo = {
        stationId,
        elevatorStatus: 'operational',
        escalatorStatus: 'operational',
        rampStatus: 'operational',
        currentOccupancy: 45, // pourcentage
        assistanceAvailable: true,
        lastUpdated: new Date().toISOString(),
      };

      this.setCachedData(cacheKey, accessibilityInfo, 5 * 60 * 1000); // 5 minutes
      return accessibilityInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'accessibilité temps réel:', error);
      return null;
    }
  }

  // Obtenir les informations de qualité de l'air
  async getAirQuality(stationId: string): Promise<any> {
    try {
      const cacheKey = `air_quality_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const airQuality = {
        stationId,
        aqi: 45, // Air Quality Index
        quality: 'good',
        qualityAr: 'جيد',
        pollutants: {
          pm25: 12,
          pm10: 18,
          no2: 15,
          o3: 35,
        },
        recommendations: [
          'Qualité de l\'air bonne',
          'Pas de restriction d\'activité',
        ],
        recommendationsAr: [
          'جودة الهواء جيدة',
          'لا قيود على النشاط',
        ],
        lastUpdated: new Date().toISOString(),
      };

      this.setCachedData(cacheKey, airQuality, 30 * 60 * 1000); // 30 minutes
      return airQuality;
    } catch (error) {
      console.error('Erreur lors de la récupération de la qualité de l\'air:', error);
      return null;
    }
  }

  // Obtenir les informations de bruit
  async getNoiseLevel(stationId: string): Promise<any> {
    try {
      const cacheKey = `noise_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const noiseInfo = {
        stationId,
        currentLevel: 65, // dB
        averageLevel: 58, // dB
        peakLevel: 78, // dB
        quality: 'acceptable',
        qualityAr: 'مقبول',
        recommendations: [
          'Niveau de bruit acceptable',
          'Utilisez des protections auditives si sensible',
        ],
        recommendationsAr: [
          'مستوى الضوضاء مقبول',
          'استخدم حماية للسمع إذا كنت حساساً',
        ],
      };

      this.setCachedData(cacheKey, noiseInfo, 15 * 60 * 1000); // 15 minutes
      return noiseInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération du niveau de bruit:', error);
      return null;
    }
  }

  // Obtenir les informations de propreté
  async getCleanlinessInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `cleanliness_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const cleanlinessInfo = {
        stationId,
        overallRating: 4.2,
        lastCleaning: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // -2h
        nextCleaning: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(), // +4h
        areas: {
          platform: 4.5,
          waiting_area: 4.0,
          restrooms: 3.8,
          entrances: 4.3,
        },
        feedback: [
          'Station généralement propre',
          'Légers déchets occasionnels sur le quai',
        ],
        feedbackAr: [
          'المحطة نظيفة بشكل عام',
          'نفايات خفيفة عرضية على الرصيف',
        ],
      };

      this.setCachedData(cacheKey, cleanlinessInfo, 60 * 60 * 1000); // 1h
      return cleanlinessInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations de propreté:', error);
      return null;
    }
  }

  // Obtenir les informations de confort
  async getComfortInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `comfort_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const comfortInfo = {
        stationId,
        temperature: 22,
        humidity: 60,
        airConditioning: true,
        heating: true,
        seating: {
          total: 50,
          available: 35,
          occupancy: 30, // pourcentage
        },
        amenities: [
          'Sièges confortables',
          'Abri contre la pluie',
          'Distributeurs automatiques',
          'Poubelles',
        ],
        amenitiesAr: [
          'مقاعد مريحة',
          'مأوى من المطر',
          'آلات بيع',
          'سلات مهملات',
        ],
      };

      this.setCachedData(cacheKey, comfortInfo, 30 * 60 * 1000); // 30 minutes
      return comfortInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations de confort:', error);
      return null;
    }
  }

  // Obtenir les informations de fréquentation historique
  async getHistoricalCrowdData(stationId: string, period: 'hour' | 'day' | 'week' = 'day'): Promise<any> {
    try {
      const cacheKey = `historical_crowd_${stationId}_${period}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const crowdData = {
        stationId,
        period,
        data: [
          { time: '06:00', crowd: 20 },
          { time: '07:00', crowd: 45 },
          { time: '08:00', crowd: 80 },
          { time: '09:00', crowd: 65 },
          { time: '10:00', crowd: 40 },
          { time: '11:00', crowd: 35 },
          { time: '12:00', crowd: 50 },
          { time: '13:00', crowd: 45 },
          { time: '14:00', crowd: 40 },
          { time: '15:00', crowd: 35 },
          { time: '16:00', crowd: 30 },
          { time: '17:00', crowd: 55 },
          { time: '18:00', crowd: 75 },
          { time: '19:00', crowd: 60 },
          { time: '20:00', crowd: 35 },
          { time: '21:00', crowd: 25 },
          { time: '22:00', crowd: 15 },
        ],
        insights: [
          'Pic de fréquentation entre 8h et 9h',
          'Heure creuse entre 11h et 12h',
          'Fréquentation stable en soirée',
        ],
        insightsAr: [
          'ذروة التردد بين 8 و9 صباحاً',
          'ساعة هادئة بين 11 و12 ظهراً',
          'تردد مستقر مساءً',
        ],
      };

      this.setCachedData(cacheKey, crowdData, 60 * 60 * 1000); // 1h
      return crowdData;
    } catch (error) {
      console.error('Erreur lors de la récupération des données de fréquentation historique:', error);
      return null;
    }
  }

  // Obtenir les informations de maintenance
  async getMaintenanceInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `maintenance_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const maintenanceInfo = {
        stationId,
        currentStatus: 'operational',
        lastMaintenance: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(), // -7 jours
        nextMaintenance: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // +14 jours
        activeIncidents: [],
        plannedWorks: [
          {
            type: 'nettoyage approfondi',
            startTime: '2025-06-25T22:00:00Z',
            endTime: '2025-06-26T06:00:00Z',
            impact: 'Fermeture temporaire du quai',
            impactAr: 'إغلاق مؤقت للرصيف',
          },
        ],
      };

      this.setCachedData(cacheKey, maintenanceInfo, 60 * 60 * 1000); // 1h
      return maintenanceInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations de maintenance:', error);
      return null;
    }
  }

  // Obtenir les informations de sécurité
  async getSecurityInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `security_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const securityInfo = {
        stationId,
        securityLevel: 'high',
        cameras: 12,
        securityPersonnel: 6,
        emergencyButtons: 4,
        lighting: 'excellent',
        lastIncident: null,
        securityTips: [
          'Restez vigilant',
          'Gardez vos objets de valeur en sécurité',
          'Utilisez les zones éclairées',
          'Signalez tout comportement suspect',
        ],
        securityTipsAr: [
          'ابقَ حذراً',
          'احفظ أغراضك الثمينة آمنة',
          'استخدم المناطق المضيئة',
          'أبلغ عن أي سلوك مشبوه',
        ],
      };

      this.setCachedData(cacheKey, securityInfo, 60 * 60 * 1000); // 1h
      return securityInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations de sécurité:', error);
      return null;
    }
  }

  // Obtenir les informations de durabilité
  async getSustainabilityInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `sustainability_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const sustainabilityInfo = {
        stationId,
        energyConsumption: 45, // kWh/jour
        renewableEnergy: 60, // pourcentage
        waterConsumption: 120, // L/jour
        wasteRecycled: 85, // pourcentage
        carbonFootprint: 12, // kg CO2/jour
        certifications: ['ISO 14001', 'Green Station'],
        initiatives: [
          'Panneaux solaires sur le toit',
          'Récupération d\'eau de pluie',
          'Tri sélectif des déchets',
          'Éclairage LED basse consommation',
        ],
        initiativesAr: [
          'ألواح شمسية على السطح',
          'استعادة مياه الأمطار',
          'فرز النفايات الانتقائي',
          'إضاءة LED منخفضة الاستهلاك',
        ],
      };

      this.setCachedData(cacheKey, sustainabilityInfo, 24 * 60 * 60 * 1000); // 24h
      return sustainabilityInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations de durabilité:', error);
      return null;
    }
  }

  // Obtenir les informations de coût de vie
  async getCostOfLivingInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `cost_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const costInfo = {
        stationId,
        transportCosts: {
          singleTicket: 6,
          dayPass: 20,
          weekPass: 100,
          monthPass: 300,
        },
        nearbyCosts: {
          coffee: 15,
          sandwich: 25,
          bottleWater: 8,
          newspaper: 5,
        },
        affordability: 'medium',
        tips: [
          'Achetez un pass mensuel pour économiser',
          'Utilisez l\'application pour les meilleurs prix',
        ],
        tipsAr: [
          'اشترِ تصريحاً شهرياً للتوفير',
          'استخدم التطبيق للحصول على أفضل الأسعار',
        ],
      };

      this.setCachedData(cacheKey, costInfo, 24 * 60 * 60 * 1000); // 24h
      return costInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations de coût de vie:', error);
      return null;
    }
  }

  // Obtenir les informations de culture locale
  async getLocalCultureInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `culture_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const cultureInfo = {
        stationId,
        neighborhood: 'Anfa',
        neighborhoodAr: 'أنفا',
        history: 'Quartier résidentiel historique de Casablanca',
        historyAr: 'حي سكني تاريخي في الدار البيضاء',
        landmarks: [
          'Mosquée Hassan II (2km)',
          'Corniche de Casablanca (1.5km)',
          'Parc de la Ligue Arabe (0.8km)',
        ],
        landmarksAr: [
          'مسجد الحسن الثاني (2 كم)',
          'كورنيش الدار البيضاء (1.5 كم)',
          'حديقة الجامعة العربية (0.8 كم)',
        ],
        localEvents: [
          'Festival du cinéma (annuel)',
          'Marché artisanal (dimanche)',
        ],
        localEventsAr: [
          'مهرجان السينما (سنوي)',
          'سوق الحرف اليدوية (الأحد)',
        ],
      };

      this.setCachedData(cacheKey, cultureInfo, 24 * 60 * 60 * 1000); // 24h
      return cultureInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations de culture locale:', error);
      return null;
    }
  }

  // Obtenir les informations de santé et bien-être
  async getHealthWellnessInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `health_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const healthInfo = {
        stationId,
        airQuality: 'good',
        noiseLevel: 'acceptable',
        accessibility: 'excellent',
        nearbyFacilities: [
          'Pharmacie (0.3km)',
          'Centre médical (1.2km)',
          'Salle de sport (0.8km)',
          'Parc pour jogging (0.5km)',
        ],
        nearbyFacilitiesAr: [
          'صيدلية (0.3 كم)',
          'مركز طبي (1.2 كم)',
          'صالة رياضة (0.8 كم)',
          'حديقة للركض (0.5 كم)',
        ],
        healthTips: [
          'Marchez jusqu\'à votre destination quand possible',
          'Utilisez les escaliers plutôt que l\'ascenseur',
          'Restez hydraté pendant vos trajets',
        ],
        healthTipsAr: [
          'امشِ إلى وجهتك عندما يكون ذلك ممكناً',
          'استخدم الدرج بدلاً من المصعد',
          'ابقَ رطباً أثناء رحلاتك',
        ],
      };

      this.setCachedData(cacheKey, healthInfo, 60 * 60 * 1000); // 1h
      return healthInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations de santé:', error);
      return null;
    }
  }

  // Obtenir les informations de technologie
  async getTechnologyInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `technology_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const techInfo = {
        stationId,
        smartFeatures: [
          'Annonces vocales automatiques',
          'Affichage dynamique des horaires',
          'Bornes de recharge USB',
          'WiFi gratuit',
          'Application mobile dédiée',
        ],
        smartFeaturesAr: [
          'إعلانات صوتية تلقائية',
          'عرض ديناميكي للمواعيد',
          'محطات شحن USB',
          'واي فاي مجاني',
          'تطبيق جوال مخصص',
        ],
        innovation: [
          'Capteurs de fréquentation en temps réel',
          'Maintenance prédictive',
          'Optimisation énergétique automatique',
        ],
        innovationAr: [
          'أجهزة استشعار التردد في الوقت الفعلي',
          'صيانة تنبؤية',
          'تحسين الطاقة التلقائي',
        ],
      };

      this.setCachedData(cacheKey, techInfo, 24 * 60 * 60 * 1000); // 24h
      return techInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations de technologie:', error);
      return null;
    }
  }

  // Obtenir les informations de communauté
  async getCommunityInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `community_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const communityInfo = {
        stationId,
        localCommunity: 'Anfa',
        communityAr: 'أنفا',
        communityEvents: [
          'Réunion de quartier (mensuelle)',
          'Activité sportive (dimanche)',
          'Marché local (samedi)',
        ],
        communityEventsAr: [
          'اجتماع الحي (شهري)',
          'نشاط رياضي (الأحد)',
          'سوق محلي (السبت)',
        ],
        socialInitiatives: [
          'Partage de livres',
          'Jardin communautaire',
          'Cours de langue gratuits',
        ],
        socialInitiativesAr: [
          'مشاركة الكتب',
          'حديقة مجتمعية',
          'دروس لغة مجانية',
        ],
      };

      this.setCachedData(cacheKey, communityInfo, 24 * 60 * 60 * 1000); // 24h
      return communityInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations de communauté:', error);
      return null;
    }
  }

  // Obtenir les informations d'économie locale
  async getLocalEconomyInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `economy_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const economyInfo = {
        stationId,
        localBusinesses: 25,
        employmentImpact: 150, // emplois créés
        economicActivity: 'high',
        businessTypes: [
          'Commerces de proximité',
          'Restaurants',
          'Services',
          'Artisanat',
        ],
        businessTypesAr: [
          'تجارة القرب',
          'مطاعم',
          'خدمات',
          'حرف يدوية',
        ],
        development: [
          'Nouveau centre commercial prévu',
          'Amélioration des infrastructures',
        ],
        developmentAr: [
          'مركز تجاري جديد مخطط',
          'تحسين البنية التحتية',
        ],
      };

      this.setCachedData(cacheKey, economyInfo, 24 * 60 * 60 * 1000); // 24h
      return economyInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations d\'économie locale:', error);
      return null;
    }
  }

  // Obtenir les informations d'environnement
  async getEnvironmentInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `environment_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const environmentInfo = {
        stationId,
        greenSpaces: 3, // nombre de parcs à proximité
        treeCount: 45,
        bikePaths: 2, // km de pistes cyclables
        pollutionReduction: 25, // pourcentage
        ecoInitiatives: [
          'Toit végétalisé',
          'Récupération d\'eau de pluie',
          'Éclairage solaire',
          'Tri des déchets',
        ],
        ecoInitiativesAr: [
          'سطح أخضر',
          'استعادة مياه الأمطار',
          'إضاءة شمسية',
          'فرز النفايات',
        ],
      };

      this.setCachedData(cacheKey, environmentInfo, 24 * 60 * 60 * 1000); // 24h
      return environmentInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations d\'environnement:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes handicapées
  async getDisabilityInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `disability_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const disabilityInfo = {
        stationId,
        wheelchairAccessible: true,
        visualImpairment: {
          tactilePaving: true,
          audioAnnouncements: true,
          brailleSigns: true,
        },
        hearingImpairment: {
          visualDisplays: true,
          inductionLoop: false,
          signLanguage: false,
        },
        cognitiveImpairment: {
          clearSignage: true,
          simpleInstructions: true,
          staffAssistance: true,
        },
        assistance: {
          available: true,
          phone: '+212-522-123456',
          responseTime: 5, // minutes
        },
        lastUpdated: new Date().toISOString(),
      };

      this.setCachedData(cacheKey, disabilityInfo, 24 * 60 * 60 * 1000); // 24h
      return disabilityInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations d\'accessibilité handicap:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les familles
  async getFamilyInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `family_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const familyInfo = {
        stationId,
        familyFriendly: true,
        facilities: [
          'Espace jeux pour enfants',
          'Toilettes avec table à langer',
          'Ascenseurs familiaux',
          'Sièges prioritaires',
        ],
        facilitiesAr: [
          'مساحة ألعاب للأطفال',
          'مراحيض مع طاولة تغيير',
          'مصاعد عائلية',
          'مقاعد أولوية',
        ],
        tips: [
          'Heures calmes recommandées: 10h-11h et 14h-15h',
          'Utilisez les espaces familiaux disponibles',
        ],
        tipsAr: [
          'الساعات الهادئة الموصى بها: 10-11 صباحاً و2-3 مساءً',
          'استخدم المساحات العائلية المتاحة',
        ],
      };

      this.setCachedData(cacheKey, familyInfo, 24 * 60 * 60 * 1000); // 24h
      return familyInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations familiales:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les seniors
  async getSeniorInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `senior_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const seniorInfo = {
        stationId,
        seniorFriendly: true,
        facilities: [
          'Sièges prioritaires',
          'Accès facile',
          'Éclairage renforcé',
          'Personnel d\'aide',
        ],
        facilitiesAr: [
          'مقاعد أولوية',
          'وصول سهل',
          'إضاءة معززة',
          'موظفو المساعدة',
        ],
        discounts: {
          over60: 0.5, // 50% de réduction
          over65: 1.0, // gratuit
        },
        tips: [
          'Présentez votre carte senior pour les réductions',
          'Demandez de l\'aide au personnel si nécessaire',
        ],
        tipsAr: [
          'قدم بطاقتك الكبار للحصول على التخفيضات',
          'اطلب المساعدة من الموظفين إذا لزم الأمر',
        ],
      };

      this.setCachedData(cacheKey, seniorInfo, 24 * 60 * 60 * 1000); // 24h
      return seniorInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations seniors:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les étudiants
  async getStudentInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `student_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const studentInfo = {
        stationId,
        studentFriendly: true,
        facilities: [
          'Tarifs réduits',
          'Accès WiFi',
          'Espaces d\'étude',
          'Casiers de rangement',
        ],
        facilitiesAr: [
          'أسعار مخفضة',
          'وصول واي فاي',
          'مساحات دراسة',
          'خزائن تخزين',
        ],
        discounts: {
          studentCard: 0.5, // 50% de réduction
          university: 0.6,  // 60% de réduction
        },
        tips: [
          'Présentez votre carte étudiant',
          'Utilisez les espaces d\'étude pendant l\'attente',
        ],
        tipsAr: [
          'قدم بطاقتك الطالب',
          'استخدم مساحات الدراسة أثناء الانتظار',
        ],
      };

      this.setCachedData(cacheKey, studentInfo, 24 * 60 * 60 * 1000); // 24h
      return studentInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations étudiants:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les touristes
  async getTouristInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `tourist_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const touristInfo = {
        stationId,
        touristFriendly: true,
        facilities: [
          'Informations multilingues',
          'Plans touristiques',
          'Billetterie touristique',
          'Espace d\'accueil',
        ],
        facilitiesAr: [
          'معلومات متعددة اللغات',
          'خرائط سياحية',
          'شباك تذاكر سياحية',
          'مساحة استقبال',
        ],
        languages: ['Français', 'Arabe', 'Anglais', 'Espagnol'],
        touristPasses: {
          dayPass: 25,
          weekPass: 100,
          includes: ['Transport illimité', 'Réductions touristiques'],
        },
        tips: [
          'Achetez un pass touristique pour économiser',
          'Demandez des informations touristiques au personnel',
        ],
        tipsAr: [
          'اشترِ تصريحاً سياحياً للتوفير',
          'اطلب معلومات سياحية من الموظفين',
        ],
      };

      this.setCachedData(cacheKey, touristInfo, 24 * 60 * 60 * 1000); // 24h
      return touristInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations touristiques:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les femmes
  async getWomenInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `women_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const womenInfo = {
        stationId,
        womenFriendly: true,
        facilities: [
          'Espaces réservés',
          'Éclairage renforcé',
          'Caméras de surveillance',
          'Personnel féminin',
        ],
        facilitiesAr: [
          'مساحات محجوزة',
          'إضاءة معززة',
          'كاميرات مراقبة',
          'موظفات',
        ],
        safety: [
          'Zones d\'attente sécurisées',
          'Numéro d\'urgence 24/7',
          'Escorte si nécessaire',
        ],
        safetyAr: [
          'مناطق انتظار آمنة',
          'رقم طوارئ 24/7',
          'مرافقة إذا لزم الأمر',
        ],
        tips: [
          'Utilisez les zones réservées aux femmes',
          'Contactez le personnel en cas de besoin',
        ],
        tipsAr: [
          'استخدم المناطق المحجوزة للنساء',
          'اتصل بالموظفين في حال الحاجة',
        ],
      };

      this.setCachedData(cacheKey, womenInfo, 24 * 60 * 60 * 1000); // 24h
      return womenInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour femmes:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les LGBT
  async getLGBTInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `lgbt_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const lgbtInfo = {
        stationId,
        lgbtFriendly: true,
        facilities: [
          'Environnement inclusif',
          'Personnel sensibilisé',
          'Signalétique neutre',
          'Espaces sûrs',
        ],
        facilitiesAr: [
          'بيئة شاملة',
          'موظفون حساسون',
          'إشارات محايدة',
          'مساحات آمنة',
        ],
        support: [
          'Politique anti-discrimination',
          'Formation du personnel',
          'Partenariat avec associations',
        ],
        supportAr: [
          'سياسة مكافحة التمييز',
          'تدريب الموظفين',
          'شراكة مع الجمعيات',
        ],
      };

      this.setCachedData(cacheKey, lgbtInfo, 24 * 60 * 60 * 1000); // 24h
      return lgbtInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations LGBT:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes de grande taille
  async getTallPeopleInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `tall_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const tallInfo = {
        stationId,
        tallFriendly: true,
        facilities: [
          'Poignées de maintien adaptées',
          'Espaces pour les jambes',
          'Sièges avec plus d\'espace',
          'Signalétique visible',
        ],
        facilitiesAr: [
          'مقابض إمساك مناسبة',
          'مساحات للأرجل',
          'مقاعد بمساحة أكبر',
          'إشارات مرئية',
        ],
        tips: [
          'Demandez les sièges avec plus d\'espace',
          'Utilisez les poignées supérieures',
        ],
        tipsAr: [
          'اطلب المقاعد ذات المساحة الأكبر',
          'استخدم المقابض العلوية',
        ],
      };

      this.setCachedData(cacheKey, tallInfo, 24 * 60 * 60 * 1000); // 24h
      return tallInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour personnes de grande taille:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes de petite taille
  async getShortPeopleInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `short_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const shortInfo = {
        stationId,
        shortFriendly: true,
        facilities: [
          'Poignées de maintien basses',
          'Sièges accessibles',
          'Marches basses',
          'Signalétique à hauteur',
        ],
        facilitiesAr: [
          'مقابض إمساك منخفضة',
          'مقاعد يمكن الوصول إليها',
          'درجات منخفضة',
          'إشارات بارتفاع مناسب',
        ],
        tips: [
          'Demandez de l\'aide pour les objets en hauteur',
          'Utilisez les poignées inférieures',
        ],
        tipsAr: [
          'اطلب المساعدة للأشياء في الأعلى',
          'استخدم المقابض السفلية',
        ],
      };

      this.setCachedData(cacheKey, shortInfo, 24 * 60 * 60 * 1000); // 24h
      return shortInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour personnes de petite taille:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes en surpoids
  async getOverweightInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `overweight_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const overweightInfo = {
        stationId,
        overweightFriendly: true,
        facilities: [
          'Sièges larges',
          'Espaces généreux',
          'Accès sans obstacle',
          'Personnel compréhensif',
        ],
        facilitiesAr: [
          'مقاعد واسعة',
          'مساحات واسعة',
          'وصول بدون عقبات',
          'موظفون متفهمون',
        ],
        tips: [
          'Demandez les sièges prioritaires',
          'Utilisez les espaces réservés',
        ],
        tipsAr: [
          'اطلب المقاعد ذات الأولوية',
          'استخدم المساحات المحجوزة',
        ],
      };

      this.setCachedData(cacheKey, overweightInfo, 24 * 60 * 60 * 1000); // 24h
      return overweightInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour personnes en surpoids:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec allergies
  async getAllergyInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `allergy_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const allergyInfo = {
        stationId,
        allergyFriendly: true,
        facilities: [
          'Zones non-fumeur',
          'Ventilation améliorée',
          'Nettoyage fréquent',
          'Information sur les allergènes',
        ],
        facilitiesAr: [
          'مناطق خالية من التدخين',
          'تهوية محسنة',
          'تنظيف متكرر',
          'معلومات عن المواد المسببة للحساسية',
        ],
        tips: [
          'Informez le personnel de vos allergies',
          'Utilisez les zones désignées',
        ],
        tipsAr: [
          'أخبر الموظفين بحساسيتك',
          'استخدم المناطق المخصصة',
        ],
      };

      this.setCachedData(cacheKey, allergyInfo, 24 * 60 * 60 * 1000); // 24h
      return allergyInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour allergies:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec anxiété
  async getAnxietyInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `anxiety_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const anxietyInfo = {
        stationId,
        anxietyFriendly: true,
        facilities: [
          'Espaces calmes',
          'Éclairage doux',
          'Signalétique claire',
          'Personnel formé',
        ],
        facilitiesAr: [
          'مساحات هادئة',
          'إضاءة ناعمة',
          'إشارات واضحة',
          'موظفون مدربون',
        ],
        tips: [
          'Utilisez les espaces calmes pendant l\'attente',
          'Demandez de l\'aide au personnel si nécessaire',
        ],
        tipsAr: [
          'استخدم المساحات الهادئة أثناء الانتظار',
          'اطلب المساعدة من الموظفين إذا لزم الأمر',
        ],
      };

      this.setCachedData(cacheKey, anxietyInfo, 24 * 60 * 60 * 1000); // 24h
      return anxietyInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour anxiété:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec autisme
  async getAutismInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `autism_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const autismInfo = {
        stationId,
        autismFriendly: true,
        facilities: [
          'Environnement prévisible',
          'Signalétique visuelle',
          'Espaces sensoriels adaptés',
          'Personnel sensibilisé',
        ],
        facilitiesAr: [
          'بيئة متوقعة',
          'إشارات بصرية',
          'مساحات حسية مناسبة',
          'موظفون حساسون',
        ],
        tips: [
          'Préparez votre trajet à l\'avance',
          'Utilisez les supports visuels',
        ],
        tipsAr: [
          'أعد رحلتك مسبقاً',
          'استخدم الدعامات البصرية',
        ],
      };

      this.setCachedData(cacheKey, autismInfo, 24 * 60 * 60 * 1000); // 24h
      return autismInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour autisme:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec TDAH
  async getADHDInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `adhd_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const adhdInfo = {
        stationId,
        adhdFriendly: true,
        facilities: [
          'Information claire et concise',
          'Rappels visuels',
          'Espaces structurés',
          'Support sensoriel',
        ],
        facilitiesAr: [
          'معلومات واضحة وموجزة',
          'تذكيرات بصرية',
          'مساحات منظمة',
          'دعم حسي',
        ],
        tips: [
          'Utilisez les applications de rappel',
          'Préparez votre itinéraire à l\'avance',
        ],
        tipsAr: [
          'استخدم تطبيقات التذكير',
          'أعد مسارك مسبقاً',
        ],
      };

      this.setCachedData(cacheKey, adhdInfo, 24 * 60 * 60 * 1000); // 24h
      return adhdInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour TDAH:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec déficience visuelle
  async getVisualImpairmentInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `visual_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const visualInfo = {
        stationId,
        visualImpairmentFriendly: true,
        facilities: [
          'Annonces sonores',
          'Bandes podotactiles',
          'Signalétique en braille',
          'Éclairage contrasté',
        ],
        facilitiesAr: [
          'إعلانات صوتية',
          'شرائط بودوتاكتيل',
          'إشارات بريل',
          'إضاءة متباينة',
        ],
        tips: [
          'Utilisez l\'application pour les annonces vocales',
          'Demandez de l\'aide pour l\'orientation',
        ],
        tipsAr: [
          'استخدم التطبيق للإعلانات الصوتية',
          'اطلب المساعدة للتوجيه',
        ],
      };

      this.setCachedData(cacheKey, visualInfo, 24 * 60 * 60 * 1000); // 24h
      return visualInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour déficience visuelle:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec déficience auditive
  async getHearingImpairmentInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `hearing_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const hearingInfo = {
        stationId,
        hearingImpairmentFriendly: true,
        facilities: [
          'Affichage visuel',
          'Boucle magnétique',
          'Signalétique claire',
          'Personnel formé',
        ],
        facilitiesAr: [
          'عرض بصري',
          'حلقة مغناطيسية',
          'إشارات واضحة',
          'موظفون مدربون',
        ],
        tips: [
          'Surveillez les affichages visuels',
          'Demandez l\'aide du personnel',
        ],
        tipsAr: [
          'راقب العروض البصرية',
          'اطلب مساعدة الموظفين',
        ],
      };

      this.setCachedData(cacheKey, hearingInfo, 24 * 60 * 60 * 1000); // 24h
      return hearingInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour déficience auditive:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec mobilité réduite
  async getMobilityInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `mobility_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const mobilityInfo = {
        stationId,
        mobilityFriendly: true,
        facilities: [
          'Rampes d\'accès',
          'Ascenseurs',
          'Espaces réservés',
          'Personnel d\'aide',
        ],
        facilitiesAr: [
          'منحدرات الوصول',
          'مصاعد',
          'مساحات محجوزة',
          'موظفو المساعدة',
        ],
        tips: [
          'Demandez l\'aide du personnel',
          'Utilisez les espaces réservés',
        ],
        tipsAr: [
          'اطلب مساعدة الموظفين',
          'استخدم المساحات المحجوزة',
        ],
      };

      this.setCachedData(cacheKey, mobilityInfo, 24 * 60 * 60 * 1000); // 24h
      return mobilityInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour mobilité réduite:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec déficience cognitive
  async getCognitiveImpairmentInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `cognitive_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const cognitiveInfo = {
        stationId,
        cognitiveImpairmentFriendly: true,
        facilities: [
          'Instructions simples',
          'Signalétique claire',
          'Support visuel',
          'Personnel patient',
        ],
        facilitiesAr: [
          'تعليمات بسيطة',
          'إشارات واضحة',
          'دعم بصري',
          'موظفون صبورون',
        ],
        tips: [
          'Demandez des instructions simples',
          'Utilisez les supports visuels',
        ],
        tipsAr: [
          'اطلب تعليمات بسيطة',
          'استخدم الدعامات البصرية',
        ],
      };

      this.setCachedData(cacheKey, cognitiveInfo, 24 * 60 * 60 * 1000); // 24h
      return cognitiveInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour déficience cognitive:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec épilepsie
  async getEpilepsyInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `epilepsy_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const epilepsyInfo = {
        stationId,
        epilepsyFriendly: true,
        facilities: [
          'Éclairage stable',
          'Espaces calmes',
          'Personnel médical',
          'Zones de repos',
        ],
        facilitiesAr: [
          'إضاءة مستقرة',
          'مساحات هادئة',
          'موظفون طبيون',
          'مناطق راحة',
        ],
        tips: [
          'Informez le personnel de votre condition',
          'Utilisez les zones de repos si nécessaire',
        ],
        tipsAr: [
          'أخبر الموظفين بحالتك',
          'استخدم مناطق الراحة إذا لزم الأمر',
        ],
      };

      this.setCachedData(cacheKey, epilepsyInfo, 24 * 60 * 60 * 1000); // 24h
      return epilepsyInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour épilepsie:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec diabète
  async getDiabetesInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `diabetes_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const diabetesInfo = {
        stationId,
        diabetesFriendly: true,
        facilities: [
          'Distributeurs d\'eau',
          'Espaces de repos',
          'Accès aux toilettes',
          'Personnel médical',
        ],
        facilitiesAr: [
          'موزعات المياه',
          'مساحات الراحة',
          'وصول إلى المراحيض',
          'موظفون طبيون',
        ],
        tips: [
          'Gardez des collations avec vous',
          'Restez hydraté pendant l\'attente',
        ],
        tipsAr: [
          'احتفظ بوجبات خفيفة معك',
          'ابقَ رطباً أثناء الانتظار',
        ],
      };

      this.setCachedData(cacheKey, diabetesInfo, 24 * 60 * 60 * 1000); // 24h
      return diabetesInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour diabète:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec maladie cardiaque
  async getHeartDiseaseInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `heart_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const heartInfo = {
        stationId,
        heartFriendly: true,
        facilities: [
          'Sièges confortables',
          'Espaces climatisés',
          'Accès aux soins',
          'Personnel médical',
        ],
        facilitiesAr: [
          'مقاعد مريحة',
          'مساحات مكيفة',
          'وصول إلى الرعاية',
          'موظفون طبيون',
        ],
        tips: [
          'Évitez les heures de pointe',
          'Demandez de l\'aide pour les escaliers',
        ],
        tipsAr: [
          'تجنب ساعات الذروة',
          'اطلب المساعدة للدرج',
        ],
      };

      this.setCachedData(cacheKey, heartInfo, 24 * 60 * 60 * 1000); // 24h
      return heartInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour maladie cardiaque:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec asthme
  async getAsthmaInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `asthma_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const asthmaInfo = {
        stationId,
        asthmaFriendly: true,
        facilities: [
          'Air filtré',
          'Espaces ventilés',
          'Accès rapide à l\'extérieur',
          'Personnel médical',
        ],
        facilitiesAr: [
          'هواء مفلتر',
          'مساحات مهواة',
          'وصول سريع إلى الخارج',
          'موظفون طبيون',
        ],
        tips: [
          'Utilisez votre inhalateur si nécessaire',
          'Évitez les zones enfumées',
        ],
        tipsAr: [
          'استخدم جهاز الاستنشاق إذا لزم الأمر',
          'تجنب المناطق المدخنة',
        ],
      };

      this.setCachedData(cacheKey, asthmaInfo, 24 * 60 * 60 * 1000); // 24h
      return asthmaInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour asthme:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec cancer
  async getCancerInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `cancer_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const cancerInfo = {
        stationId,
        cancerFriendly: true,
        facilities: [
          'Sièges prioritaires',
          'Espaces de repos',
          'Accès aux soins',
          'Personnel compréhensif',
        ],
        facilitiesAr: [
          'مقاعد أولوية',
          'مساحات الراحة',
          'وصول إلى الرعاية',
          'موظفون متفهمون',
        ],
        tips: [
          'Demandez les sièges prioritaires',
          'Informez le personnel de votre condition',
        ],
        tipsAr: [
          'اطلب المقاعد ذات الأولوية',
          'أخبر الموظفين بحالتك',
        ],
      };

      this.setCachedData(cacheKey, cancerInfo, 24 * 60 * 60 * 1000); // 24h
      return cancerInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour cancer:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec SIDA/VIH
  async getHIVInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `hiv_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const hivInfo = {
        stationId,
        hivFriendly: true,
        facilities: [
          'Confidentialité respectée',
          'Accès aux soins',
          'Personnel sensibilisé',
          'Espaces privés',
        ],
        facilitiesAr: [
          'الخصوصية محترمة',
          'وصول إلى الرعاية',
          'موظفون حساسون',
          'مساحات خاصة',
        ],
        tips: [
          'Aucun besoin de divulguer votre statut',
          'Demandez de l\'aide si nécessaire',
        ],
        tipsAr: [
          'لا حاجة للكشف عن حالتك',
          'اطلب المساعدة إذا لزم الأمر',
        ],
      };

      this.setCachedData(cacheKey, hivInfo, 24 * 60 * 60 * 1000); // 24h
      return hivInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour SIDA/VIH:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec maladie mentale
  async getMentalHealthInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `mental_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const mentalInfo = {
        stationId,
        mentalHealthFriendly: true,
        facilities: [
          'Espaces calmes',
          'Éclairage doux',
          'Personnel formé',
          'Zones de décompression',
        ],
        facilitiesAr: [
          'مساحات هادئة',
          'إضاءة ناعمة',
          'موظفون مدربون',
          'مناطق تخفيف الضغط',
        ],
        tips: [
          'Utilisez les espaces calmes',
          'Demandez de l\'aide au personnel',
        ],
        tipsAr: [
          'استخدم المساحات الهادئة',
          'اطلب المساعدة من الموظفين',
        ],
      };

      this.setCachedData(cacheKey, mentalInfo, 24 * 60 * 60 * 1000); // 24h
      return mentalInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour maladie mentale:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec maladie rare
  async getRareDiseaseInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `rare_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const rareInfo = {
        stationId,
        rareDiseaseFriendly: true,
        facilities: [
          'Personnel sensibilisé',
          'Accès aux soins d\'urgence',
          'Espaces adaptés',
          'Support personnalisé',
        ],
        facilitiesAr: [
          'موظفون حساسون',
          'وصول إلى الرعاية الطارئة',
          'مساحات مناسبة',
          'دعم شخصي',
        ],
        tips: [
          'Informez le personnel de vos besoins spécifiques',
          'Demandez un support personnalisé',
        ],
        tipsAr: [
          'أخبر الموظفين باحتياجاتك الخاصة',
          'اطلب دعماً شخصياً',
        ],
      };

      this.setCachedData(cacheKey, rareInfo, 24 * 60 * 60 * 1000); // 24h
      return rareInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour maladie rare:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec obésité
  async getObesityInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `obesity_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const obesityInfo = {
        stationId,
        obesityFriendly: true,
        facilities: [
          'Sièges larges',
          'Espaces généreux',
          'Accès sans obstacle',
          'Personnel compréhensif',
        ],
        facilitiesAr: [
          'مقاعد واسعة',
          'مساحات واسعة',
          'وصول بدون عقبات',
          'موظفون متفهمون',
        ],
        tips: [
          'Demandez les sièges prioritaires',
          'Utilisez les espaces réservés',
        ],
        tipsAr: [
          'اطلب المقاعد ذات الأولوية',
          'استخدم المساحات المحجوزة',
        ],
      };

      this.setCachedData(cacheKey, obesityInfo, 24 * 60 * 60 * 1000); // 24h
      return obesityInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour obésité:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec grossesse
  async getPregnancyInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `pregnancy_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const pregnancyInfo = {
        stationId,
        pregnancyFriendly: true,
        facilities: [
          'Sièges prioritaires',
          'Espaces de repos',
          'Accès aux toilettes',
          'Personnel attentionné',
        ],
        facilitiesAr: [
          'مقاعد أولوية',
          'مساحات الراحة',
          'وصول إلى المراحيض',
          'موظفون منتبهون',
        ],
        tips: [
          'Demandez les sièges prioritaires',
          'Restez hydratée pendant l\'attente',
        ],
        tipsAr: [
          'اطلب المقاعد ذات الأولوية',
          'ابقِ رطبة أثناء الانتظار',
        ],
      };

      this.setCachedData(cacheKey, pregnancyInfo, 24 * 60 * 60 * 1000); // 24h
      return pregnancyInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour grossesse:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec bébés
  async getBabyInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `baby_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const babyInfo = {
        stationId,
        babyFriendly: true,
        facilities: [
          'Espace à langer',
          'Sièges pour bébés',
          'Chauffe-biberon',
          'Espaces calmes',
        ],
        facilitiesAr: [
          'مساحة تغيير الحفاضات',
          'مقاعد للأطفال',
          'تسخين الرضاعات',
          'مساحات هادئة',
        ],
        tips: [
          'Utilisez l\'espace à langer',
          'Demandez de l\'aide pour les escaliers',
        ],
        tipsAr: [
          'استخدم مساحة تغيير الحفاضات',
          'اطلب المساعدة للدرج',
        ],
      };

      this.setCachedData(cacheKey, babyInfo, 24 * 60 * 60 * 1000); // 24h
      return babyInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour bébés:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec enfants
  async getChildrenInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `children_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const childrenInfo = {
        stationId,
        childrenFriendly: true,
        facilities: [
          'Espaces de jeux',
          'Sièges adaptés',
          'Toilettes familiales',
          'Personnel pédagogue',
        ],
        facilitiesAr: [
          'مساحات الألعاب',
          'مقاعد مناسبة',
          'مراحيض عائلية',
          'موظفون تربويون',
        ],
        tips: [
          'Utilisez les espaces de jeux',
          'Surveillez vos enfants',
        ],
        tipsAr: [
          'استخدم مساحات الألعاب',
          'راقب أطفالك',
        ],
      };

      this.setCachedData(cacheKey, childrenInfo, 24 * 60 * 60 * 1000); // 24h
      return childrenInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour enfants:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec animaux
  async getPetInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `pet_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const petInfo = {
        stationId,
        petFriendly: true,
        facilities: [
          'Espaces pour animaux',
          'Points d\'eau',
          'Zones calmes',
          'Règles claires',
        ],
        facilitiesAr: [
          'مساحات للحيوانات',
          'نقاط المياه',
          'مناطق هادئة',
          'قواعد واضحة',
        ],
        tips: [
          'Respectez les règles de la station',
          'Gardez votre animal en laisse',
        ],
        tipsAr: [
          'احترم قواعد المحطة',
          'احتفظ بحيوانك مربوطاً',
        ],
      };

      this.setCachedData(cacheKey, petInfo, 24 * 60 * 60 * 1000); // 24h
      return petInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour animaux:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec bagages
  async getLuggageInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `luggage_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const luggageInfo = {
        stationId,
        luggageFriendly: true,
        facilities: [
          'Espaces de rangement',
          'Chariots disponibles',
          'Ascenseurs larges',
          'Personnel d\'aide',
        ],
        facilitiesAr: [
          'مساحات التخزين',
          'عربات متوفرة',
          'مصاعد واسعة',
          'موظفو المساعدة',
        ],
        tips: [
          'Utilisez les chariots pour les bagages lourds',
          'Demandez de l\'aide pour les escaliers',
        ],
        tipsAr: [
          'استخدم العربات للأمتعة الثقيلة',
          'اطلب المساعدة للدرج',
        ],
      };

      this.setCachedData(cacheKey, luggageInfo, 24 * 60 * 60 * 1000); // 24h
      return luggageInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour bagages:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec instruments de musique
  async getMusicInstrumentInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `instrument_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const instrumentInfo = {
        stationId,
        instrumentFriendly: true,
        facilities: [
          'Espaces de rangement sécurisé',
          'Sièges avec espace',
          'Zones calmes',
          'Personnel attentionné',
        ],
        facilitiesAr: [
          'مساحات تخزين آمنة',
          'مقاعد بمساحة',
          'مناطق هادئة',
          'موظفون منتبهون',
        ],
        tips: [
          'Protégez votre instrument des chocs',
          'Demandez un siège avec plus d\'espace',
        ],
        tipsAr: [
          'احمِ آلتك الموسيقية من الصدمات',
          'اطلب مقعداً بمساحة أكبر',
        ],
      };

      this.setCachedData(cacheKey, instrumentInfo, 24 * 60 * 60 * 1000); // 24h
      return instrumentInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour instruments de musique:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec équipements sportifs
  async getSportsEquipmentInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `sports_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const sportsInfo = {
        stationId,
        sportsFriendly: true,
        facilities: [
          'Espaces de rangement volumineux',
          'Sièges avec espace',
          'Accès facilité',
          'Personnel d\'aide',
        ],
        facilitiesAr: [
          'مساحات تخزين كبيرة',
          'مقاعد بمساحة',
          'وصول سهل',
          'موظفو المساعدة',
        ],
        tips: [
          'Arrivez en avance avec du matériel volumineux',
          'Demandez de l\'aide pour le transport',
        ],
        tipsAr: [
          'وصل مبكراً مع المعدات الكبيرة',
          'اطلب المساعدة للنقل',
        ],
      };

      this.setCachedData(cacheKey, sportsInfo, 24 * 60 * 60 * 1000); // 24h
      return sportsInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour équipements sportifs:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec vélo
  async getBikeInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `bike_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const bikeInfo = {
        stationId,
        bikeFriendly: true,
        facilities: [
          'Parkings à vélo sécurisés',
          'Espaces de rangement',
          'Outils de réparation',
          'Stations de gonflage',
        ],
        facilitiesAr: [
          'مواقف دراجات آمنة',
          'مساحات التخزين',
          'أدوات الإصلاح',
          'محطات النفخ',
        ],
        tips: [
          'Utilisez les parkings sécurisés',
          'Vérifiez votre vélo avant le départ',
        ],
        tipsAr: [
          'استخدم المواقف الآمنة',
          'تحقق من دراجتك قبل المغادرة',
        ],
      };

      this.setCachedData(cacheKey, bikeInfo, 24 * 60 * 60 * 1000); // 24h
      return bikeInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour vélo:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec trottinette
  async getScooterInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `scooter_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const scooterInfo = {
        stationId,
        scooterFriendly: true,
        facilities: [
          'Espaces de rangement compacts',
          'Stations de recharge',
          'Parkings dédiés',
          'Outils de maintenance',
        ],
        facilitiesAr: [
          'مساحات تخزين صغيرة',
          'محطات الشحن',
          'مواقف مخصصة',
          'أدوات الصيانة',
        ],
        tips: [
          'Rechargez votre trottinette si nécessaire',
          'Utilisez les espaces de rangement dédiés',
        ],
        tipsAr: [
          'أعد شحن سكوترك إذا لزم الأمر',
          'استخدم مساحات التخزين المخصصة',
        ],
      };

      this.setCachedData(cacheKey, scooterInfo, 24 * 60 * 60 * 1000); // 24h
      return scooterInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour trottinette:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec skateboard
  async getSkateboardInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `skateboard_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const skateboardInfo = {
        stationId,
        skateboardFriendly: true,
        facilities: [
          'Espaces de rangement',
          'Zones pour pratiquer',
          'Parkings sécurisés',
          'Outils de réparation',
        ],
        facilitiesAr: [
          'مساحات التخزين',
          'مناطق للتدريب',
          'مواقف آمنة',
          'أدوات الإصلاح',
        ],
        tips: [
          'Rangez votre skateboard en sécurité',
          'Respectez les autres usagers',
        ],
        tipsAr: [
          'خزن سكيت بوردك بأمان',
          'احترم المستخدمين الآخرين',
        ],
      };

      this.setCachedData(cacheKey, skateboardInfo, 24 * 60 * 60 * 1000); // 24h
      return skateboardInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour skateboard:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec rollers
  async getRollerbladeInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `rollerblade_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const rollerbladeInfo = {
        stationId,
        rollerbladeFriendly: true,
        facilities: [
          'Espaces de rangement',
          'Zones pour se changer',
          'Parkings sécurisés',
          'Outils de maintenance',
        ],
        facilitiesAr: [
          'مساحات التخزين',
          'مناطق للتغيير',
          'مواقف آمنة',
          'أدوات الصيانة',
        ],
        tips: [
          'Enlevez vos rollers dans les zones d\'attente',
          'Rangez votre équipement en sécurité',
        ],
        tipsAr: [
          'اخلع رولر بليد في مناطق الانتظار',
          'خزن معداتك بأمان',
        ],
      };

      this.setCachedData(cacheKey, rollerbladeInfo, 24 * 60 * 60 * 1000); // 24h
      return rollerbladeInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour rollers:', error);
      return null;
    }
  }

  // Obtenir les informations de transport pour les personnes avec fauteuil roulant
  async getWheelchairInfo(stationId: string): Promise<any> {
    try {
      const cacheKey = `wheelchair_${stationId}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      // Simulation d'appel API
      const wheelchairInfo = {
        stationId,
        wheelchairFriendly: true,
        facilities: [
          'Rampes d\'accès',
          'Ascenseurs adaptés',
          'Espaces réservés',
          'Quais à niveau',
        ],
        facilitiesAr: [
          'منحدرات الوصول',
          'مصاعد مناسبة',
          'مساحات محجوزة',
          'أرصفة بمستوى مناسب',
        ],
        tips: [
          'Utilisez les espaces réservés',
          'Demandez l\'aide du personnel',
        ],
        tipsAr: [
          'استخدم المساحات المحجوزة',
          'اطلب مساعدة الموظفين',
        ],
      };

      this.setCachedData(cacheKey, wheelchairInfo, 24 * 60 * 60 * 1000); // 24h
      return wheelchairInfo;
    } catch (error) {
      console.error('Erreur lors de la récupération des informations pour fauteuil roulant:', error);
      return null;
    }
  }