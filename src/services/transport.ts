import { TransportStation, TransportRoute, TransportAlert, Location } from '@/types';
import { externalServicesConfig } from '@/constants/firebase';

// Données statiques des stations de transport près des stades CAN 2025

class TransportService {
  // Stations près du Stade Mohammed V (Casablanca)
  private casablancaStations: TransportStation[] = [
    {
      id: 'casa_tram_ain_diab',
      name: 'Ain Diab',
      nameAr: 'عين دياب',
      type: 'tram',
      location: { latitude: 33.5820, longitude: -7.5900 },
      lines: ['T1'],
      schedule: {
        'T1': ['05:30', '06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30', '23:00'],
      },
      accessibility: true,
      realTimeInfo: true,
    },
    {
      id: 'casa_bus_ain_diab',
      name: 'Bus Ain Diab',
      nameAr: 'حافلة عين دياب',
      type: 'bus',
      location: { latitude: 33.5815, longitude: -7.5895 },
      lines: ['55', '56', '120'],
      schedule: {
        '55': ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00'],
        '56': ['06:15', '07:15', '08:15', '09:15', '10:15', '11:15', '12:15', '13:15', '14:15', '15:15', '16:15', '17:15', '18:15', '19:15', '20:15', '21:15'],
        '120': ['05:45', '06:45', '07:45', '08:45', '09:45', '10:45', '11:45', '12:45', '13:45', '14:45', '15:45', '16:45', '17:45', '18:45', '19:45', '20:45'],
      },
      accessibility: true,
      realTimeInfo: false,
    },
    {
      id: 'casa_taxi_ain_diab',
      name: 'Station Taxi Ain Diab',
      nameAr: 'محطة تاكسي عين دياب',
      type: 'taxi',
      location: { latitude: 33.5808, longitude: -7.5888 },
      lines: ['Taxi Rouge', 'Taxi Vert'],
      accessibility: false,
      realTimeInfo: false,
    },
  ];

  // Stations près du Stade Prince Moulay Abdellah (Rabat)
  private rabatStations: TransportStation[] = [
    {
      id: 'rabat_tram_madinate_al_irfane',
      name: 'Madinate Al Irfane',
      nameAr: 'مدينة العرفان',
      type: 'tram',
      location: { latitude: 33.9600, longitude: -6.8880 },
      lines: ['2'],
      schedule: {
        '2': ['05:30', '06:00', '06:30', '07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30', '23:00'],
      },
      accessibility: true,
      realTimeInfo: true,
    },
    {
      id: 'rabat_bus_stade',
      name: 'Bus Stade Moulay Abdellah',
      nameAr: 'حافلة ملعب مولاي عبد الله',
      type: 'bus',
      location: { latitude: 33.9595, longitude: -6.8875 },
      lines: ['30', '35', '45'],
      schedule: {
        '30': ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'],
        '35': ['06:20', '07:20', '08:20', '09:20', '10:20', '11:20', '12:20', '13:20', '14:20', '15:20', '16:20', '17:20', '18:20', '19:20', '20:20'],
        '45': ['05:45', '06:45', '07:45', '08:45', '09:45', '10:45', '11:45', '12:45', '13:45', '14:45', '15:45', '16:45', '17:45', '18:45', '19:45'],
      },
      accessibility: true,
      realTimeInfo: false,
    },
  ];

  // Stations près du Stade Ibn Batouta (Tanger)
  private tangerStations: TransportStation[] = [
    {
      id: 'tanger_bus_ibn_batouta',
      name: 'Bus Ibn Batouta',
      nameAr: 'حافلة ابن بطوطة',
      type: 'bus',
      location: { latitude: 35.7330, longitude: -5.8965 },
      lines: ['10', '15', '20'],
      schedule: {
        '10': ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'],
        '15': ['06:15', '07:15', '08:15', '09:15', '10:15', '11:15', '12:15', '13:15', '14:15', '15:15', '16:15', '17:15', '18:15', '19:15', '20:15'],
        '20': ['05:45', '06:45', '07:45', '08:45', '09:45', '10:45', '11:45', '12:45', '13:45', '14:45', '15:45', '16:45', '17:45', '18:45', '19:45'],
      },
      accessibility: false,
      realTimeInfo: false,
    },
    {
      id: 'tanger_train_tanger_ville',
      name: 'Gare Tanger Ville',
      nameAr: 'محطة طنجة المدينة',
      type: 'train',
      location: { latitude: 35.7590, longitude: -5.8030 },
      lines: ['TGV', 'Al Boraq', 'Train classique'],
      schedule: {
        'TGV': ['06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00'],
        'Al Boraq': ['07:00', '09:00', '11:00', '13:00', '15:00', '17:00', '19:00', '21:00'],
        'Train classique': ['05:30', '06:30', '07:30', '08:30', '09:30', '10:30', '11:30', '12:30', '13:30', '14:30', '15:30', '16:30', '17:30', '18:30', '19:30', '20:30'],
      },
      accessibility: true,
      realTimeInfo: true,
    },
  ];

  // Toutes les stations de transport
  private allStations: TransportStation[] = [
    ...this.casablancaStations,
    ...this.rabatStations,
    ...this.tangerStations,
    // Ajouter les autres villes selon le même modèle
  ];

  // Récupérer les stations près d'un stade
  getStationsNearStadium(stadiumId: string): TransportStation[] {
    // Mapping des stades vers leurs stations
    const stadiumStations: { [key: string]: string[] } = {
      '1': ['casa_tram_ain_diab', 'casa_bus_ain_diab', 'casa_taxi_ain_diab'], // Stade Mohammed V
      '2': ['rabat_tram_madinate_al_irfane', 'rabat_bus_stade'], // Stade Prince Moulay Abdellah
      '3': ['tanger_bus_ibn_batouta', 'tanger_train_tanger_ville'], // Stade Ibn Batouta
      '4': ['fes_bus_stade'], // Stade de Fès
      '5': ['marrakech_bus_stade'], // Stade de Marrakech
      '6': ['agadir_bus_stade'], // Stade d'Agadir
    };

    const stationIds = stadiumStations[stadiumId] || [];
    return this.allStations.filter(station => stationIds.includes(station.id));
  }

  // Récupérer les stations par ville
  getStationsByCity(city: string): TransportStation[] {
    const cityMapping: { [key: string]: string[] } = {
      'Casablanca': ['casa_tram_ain_diab', 'casa_bus_ain_diab', 'casa_taxi_ain_diab'],
      'Rabat': ['rabat_tram_madinate_al_irfane', 'rabat_bus_stade'],
      'Tanger': ['tanger_bus_ibn_batouta', 'tanger_train_tanger_ville'],
      'Fès': ['fes_bus_stade'],
      'Marrakech': ['marrakech_bus_stade'],
      'Agadir': ['agadir_bus_stade'],
    };

    const stationIds = cityMapping[city] || [];
    return this.allStations.filter(station => stationIds.includes(station.id));
  }

  // Récupérer les stations près d'une localisation
  getStationsNearLocation(location: Location, radiusKm: number = 1): TransportStation[] {
    return this.allStations.filter(station => {
      const distance = this.calculateDistance(location, station.location);
      return distance <= radiusKm;
    });
  }

  // Calculer la distance entre deux points (formule de Haversine)
  private calculateDistance(pos1: Location, pos2: Location): number {
    const R = 6371; // Rayon de la Terre en km
    const dLat = this.toRadians(pos2.latitude - pos1.latitude);
    const dLon = this.toRadians(pos2.longitude - pos1.longitude);

    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(pos1.latitude)) * Math.cos(this.toRadians(pos2.latitude)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  // Récupérer les horaires d'une station
  getStationSchedule(stationId: string): { [key: string]: string[] } | null {
    const station = this.allStations.find(s => s.id === stationId);
    return station?.schedule || null;
  }

  // Récupérer les horaires d'une ligne spécifique
  getLineSchedule(stationId: string, line: string): string[] | null {
    const schedule = this.getStationSchedule(stationId);
    return schedule?.[line] || null;
  }

  // Vérifier si une station a des informations en temps réel
  hasRealTimeInfo(stationId: string): boolean {
    const station = this.allStations.find(s => s.id === stationId);
    return station?.realTimeInfo || false;
  }

  // Récupérer les alertes de transport (simulées)
  getTransportAlerts(): TransportAlert[] {
    return [
      {
        id: 'alert_1',
        routeId: 'casa_tram_t1',
        type: 'delay',
        title: 'Retard sur la ligne T1',
        titleAr: 'تأخير في الخط ت1',
        description: 'Retard de 10 minutes en raison de travaux',
        descriptionAr: 'تأخير 10 دقائق بسبب الأشغال',
        severity: 'medium',
        startTime: new Date().toISOString(),
        endTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 heures
        affectedStations: ['casa_tram_ain_diab'],
        alternativeRoutes: ['55', '56'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];
  }

  // Calculer l'itinéraire multimodal (simplifié)
  calculateMultimodalRoute(
    startLocation: Location,
    endLocation: Location,
    preferredTransport?: string[]
  ): {
    totalDistance: number;
    totalDuration: number;
    steps: Array<{
      type: string;
      instruction: string;
      instructionAr: string;
      distance: number;
      duration: number;
      location: Location;
    }>;
  } {
    const distance = this.calculateDistance(startLocation, endLocation);

    // Simulation d'un itinéraire multimodal
    const steps = [
      {
        type: 'walking',
        instruction: 'Marchez jusqu\'à la station la plus proche',
        instructionAr: 'امشِ إلى أقرب محطة',
        distance: Math.min(distance * 0.2, 0.5),
        duration: Math.min(distance * 0.2 * 10, 5), // 10 min par km à pied
        location: startLocation,
      },
      {
        type: 'tram',
        instruction: 'Prenez le tramway ligne T1',
        instructionAr: 'خذ الترام خط ت1',
        distance: distance * 0.6,
        duration: distance * 0.6 * 2, // 2 min par km en tram
        location: { latitude: (startLocation.latitude + endLocation.latitude) / 2, longitude: (startLocation.longitude + endLocation.longitude) / 2 },
      },
      {
        type: 'walking',
        instruction: 'Marchez jusqu\'au stade',
        instructionAr: 'امشِ إلى الملعب',
        distance: distance * 0.2,
        duration: distance * 0.2 * 10,
        location: endLocation,
      },
    ];

    return {
      totalDistance: distance,
      totalDuration: steps.reduce((sum, step) => sum + step.duration, 0),
      steps,
    };
  }

  // Récupérer les gares ONCF près des stades
  getONCFStationsNearStadiums(): Array<{
    stadiumId: string;
    stationName: string;
    stationNameAr: string;
    distance: number;
    trains: string[];
  }> {
    return [
      {
        stadiumId: '1', // Stade Mohammed V
        stationName: 'Casa Voyageurs',
        stationNameAr: 'البيضاء المسافرين',
        distance: 8.5,
        trains: ['TGV', 'Al Boraq', 'Train classique'],
      },
      {
        stadiumId: '2', // Stade Prince Moulay Abdellah
        stationName: 'Rabat Agdal',
        stationNameAr: 'الرباط أكدال',
        distance: 5.2,
        trains: ['TGV', 'Al Boraq', 'Train classique'],
      },
      {
        stadiumId: '3', // Stade Ibn Batouta
        stationName: 'Tanger Ville',
        stationNameAr: 'طنجة المدينة',
        distance: 12.0,
        trains: ['TGV', 'Al Boraq', 'Train classique'],
      },
    ];
  }

  // Récupérer toutes les stations
  getAllStations(): TransportStation[] {
    return this.allStations;
  }

  // Recherche de stations par nom ou ligne
  searchStations(query: string): TransportStation[] {
    const lowerQuery = query.toLowerCase();
    return this.allStations.filter(station =>
      station.name.toLowerCase().includes(lowerQuery) ||
      station.nameAr.includes(query) ||
      station.lines.some(line => line.toLowerCase().includes(lowerQuery))
    );
  }
}

// Exporter une instance unique du service
export const transportService = new TransportService();