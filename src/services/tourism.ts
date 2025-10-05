import { Hotel, Restaurant, FanZone, Location } from '@/types';

// Service de tourisme pour la CAN 2025 Maroc
class TourismService {
  // Hôtels près des stades CAN 2025

  // Hôtels près du Stade Mohammed V (Casablanca)
  private casablancaHotels: Hotel[] = [
    {
      id: 'hotel_casablanca_1',
      name: 'Hôtel Sofitel Casablanca Tour Blanche',
      nameAr: 'فندق سوفيتيل الدار البيضاء تور بلانش',
      description: 'Hôtel de luxe 5 étoiles avec vue sur la mer',
      descriptionAr: 'فندق فاخر من فئة 5 نجوم مع إطلالة على البحر',
      location: { latitude: 33.5970, longitude: -7.6180 },
      address: 'Rue Sidi Belyout, Casablanca',
      addressAr: 'شارع سيدي بليوط، الدار البيضاء',
      stars: 5,
      priceRange: 'luxury',
      amenities: ['Piscine', 'Spa', 'Restaurant', 'Salle de sport', 'WiFi gratuit'],
      amenitiesAr: ['مسبح', 'سبا', 'مطعم', 'صالة رياضة', 'واي فاي مجاني'],
      images: ['https://example.com/sofiel1.jpg', 'https://example.com/sofiel2.jpg'],
      contactInfo: {
        phone: '+212-522-456700',
        email: 'info@sofielcasablanca.com',
        website: 'https://sofielcasablanca.com',
      },
      distanceToStadium: 2.5,
      rating: 4.5,
      reviews: 1250,
    },
    {
      id: 'hotel_casablanca_2',
      name: 'Hôtel Kenzi Tower',
      nameAr: 'فندق كنزي تاور',
      description: 'Hôtel moderne avec vue panoramique sur Casablanca',
      descriptionAr: 'فندق حديث مع إطلالة بانورامية على الدار البيضاء',
      location: { latitude: 33.5890, longitude: -7.6320 },
      address: 'Twin Center, Casablanca',
      addressAr: 'توين سنتر، الدار البيضاء',
      stars: 5,
      priceRange: 'luxury',
      amenities: ['Piscine', 'Restaurant', 'Bar', 'Salle de conférence', 'Parking'],
      amenitiesAr: ['مسبح', 'مطعم', 'بار', 'قاعة مؤتمرات', 'موقف سيارات'],
      images: ['https://example.com/kenzi1.jpg'],
      contactInfo: {
        phone: '+212-522-978000',
        email: 'info@kenzitower.com',
        website: 'https://kenzitower.com',
      },
      distanceToStadium: 1.8,
      rating: 4.3,
      reviews: 890,
    },
    {
      id: 'hotel_casablanca_3',
      name: 'Hôtel Ibis Casablanca City Center',
      nameAr: 'فندق إيبيس الدار البيضاء سيتي سنتر',
      description: 'Hôtel économique moderne au centre-ville',
      descriptionAr: 'فندق اقتصادي حديث في وسط المدينة',
      location: { latitude: 33.5950, longitude: -7.6150 },
      address: 'Angle Zaid Ou Hmad et Rue Ibn Aicha, Casablanca',
      addressAr: 'زاوية زيد أوحماد وابن عائشة، الدار البيضاء',
      stars: 3,
      priceRange: 'moderate',
      amenities: ['WiFi gratuit', 'Restaurant', 'Bar', 'Parking'],
      amenitiesAr: ['واي فاي مجاني', 'مطعم', 'بار', 'موقف سيارات'],
      images: ['https://example.com/ibis1.jpg'],
      contactInfo: {
        phone: '+212-522-468100',
        email: 'info@ibiscasablanca.com',
      },
      distanceToStadium: 3.2,
      rating: 4.0,
      reviews: 650,
    },
  ];

  // Hôtels près du Stade Prince Moulay Abdellah (Rabat)
  private rabatHotels: Hotel[] = [
    {
      id: 'hotel_rabat_1',
      name: 'Hôtel La Tour Hassan',
      nameAr: 'فندق لا تور حسن',
      description: 'Hôtel de luxe avec vue sur la médina',
      descriptionAr: 'فندق فاخر مع إطلالة على المدينة العتيقة',
      location: { latitude: 34.0200, longitude: -6.8400 },
      address: '26 Rue Chellah, Rabat',
      addressAr: '26 شارع شالة، الرباط',
      stars: 5,
      priceRange: 'luxury',
      amenities: ['Piscine', 'Spa', 'Restaurant gastronomique', 'Salle de sport'],
      amenitiesAr: ['مسبح', 'سبا', 'مطعم راقي', 'صالة رياضة'],
      images: ['https://example.com/tourhassan1.jpg'],
      contactInfo: {
        phone: '+212-537-239000',
        email: 'info@tourhassan.com',
        website: 'https://tourhassan.com',
      },
      distanceToStadium: 4.5,
      rating: 4.6,
      reviews: 980,
    },
    {
      id: 'hotel_rabat_2',
      name: 'Hôtel Rabat',
      nameAr: 'فندق الرباط',
      description: 'Hôtel historique au cœur de la ville',
      descriptionAr: 'فندق تاريخي في قلب المدينة',
      location: { latitude: 34.0150, longitude: -6.8350 },
      address: '21 Rue de Tunis, Rabat',
      addressAr: '21 شارع تونس، الرباط',
      stars: 4,
      priceRange: 'moderate',
      amenities: ['Restaurant', 'Bar', 'WiFi gratuit', 'Parking'],
      amenitiesAr: ['مطعم', 'بار', 'واي فاي مجاني', 'موقف سيارات'],
      images: ['https://example.com/hotelrabat1.jpg'],
      contactInfo: {
        phone: '+212-537-707070',
        email: 'info@hotelrabat.ma',
      },
      distanceToStadium: 5.2,
      rating: 4.2,
      reviews: 720,
    },
  ];

  // Restaurants près des stades

  // Restaurants près du Stade Mohammed V (Casablanca)
  private casablancaRestaurants: Restaurant[] = [
    {
      id: 'restaurant_casa_1',
      name: 'Le Poisson d\'Or',
      nameAr: 'السمكة الذهبية',
      description: 'Restaurant de fruits de mer frais',
      descriptionAr: 'مطعم أسماك بحرية طازجة',
      location: { latitude: 33.5830, longitude: -7.5900 },
      address: 'Corniche Ain Diab, Casablanca',
      addressAr: 'كورنيش عين دياب، الدار البيضاء',
      cuisine: ['Fruits de mer', 'Marocaine', 'Méditerranéenne'],
      cuisineAr: ['أسماك بحرية', 'مغربية', 'متوسطية'],
      priceRange: 'expensive',
      amenities: ['Terrasse', 'Vue mer', 'Parking', 'Cartes de crédit'],
      amenitiesAr: ['تراس', 'إطلالة بحر', 'موقف سيارات', 'بطاقات الائتمان'],
      images: ['https://example.com/poisson1.jpg'],
      contactInfo: {
        phone: '+212-522-797373',
        email: 'info@lepoissondor.ma',
        website: 'https://lepoissondor.ma',
      },
      distanceToStadium: 0.8,
      rating: 4.4,
      reviews: 450,
      openingHours: {
        'monday': '12:00-23:00',
        'tuesday': '12:00-23:00',
        'wednesday': '12:00-23:00',
        'thursday': '12:00-23:00',
        'friday': '12:00-23:00',
        'saturday': '12:00-23:00',
        'sunday': '12:00-23:00',
      },
    },
    {
      id: 'restaurant_casa_2',
      name: 'Tajine wa Tanjia',
      nameAr: 'طاجين والطنجية',
      description: 'Cuisine marocaine traditionnelle',
      descriptionAr: 'مطبخ مغربي تقليدي',
      location: { latitude: 33.5850, longitude: -7.5950 },
      address: 'Rue de la Mer Rouge, Casablanca',
      addressAr: 'شارع البحر الأحمر، الدار البيضاء',
      cuisine: ['Marocaine', 'Halal'],
      cuisineAr: ['مغربية', 'حلال'],
      priceRange: 'moderate',
      amenities: ['Terrasse', 'Cuisine traditionnelle', 'Végétarien'],
      amenitiesAr: ['تراس', 'مطبخ تقليدي', 'نباتي'],
      images: ['https://example.com/tajine1.jpg'],
      contactInfo: {
        phone: '+212-522-123456',
        email: 'info@tajinewatangia.ma',
      },
      distanceToStadium: 1.2,
      rating: 4.3,
      reviews: 380,
      openingHours: {
        'monday': '11:00-22:00',
        'tuesday': '11:00-22:00',
        'wednesday': '11:00-22:00',
        'thursday': '11:00-22:00',
        'friday': '11:00-22:00',
        'saturday': '11:00-22:00',
        'sunday': 'Fermé',
      },
    },
  ];

  // Fan Zones officielles

  private fanZones: FanZone[] = [
    {
      id: 'fanzone_casa_1',
      name: 'Fan Zone Casablanca Centre',
      nameAr: 'منطقة المشجعين الدار البيضاء المركز',
      description: 'Zone officielle de célébration avec écrans géants',
      descriptionAr: 'منطقة احتفال رسمية مع شاشات عملاقة',
      location: { latitude: 33.5731, longitude: -7.5898 },
      address: 'Place des Nations Unies, Casablanca',
      addressAr: 'ساحة الأمم المتحدة، الدار البيضاء',
      type: 'official',
      capacity: 5000,
      amenities: ['Écrans géants', 'Restauration', 'Animations', 'Sécurité'],
      amenitiesAr: ['شاشات عملاقة', 'مطاعم', 'أنشطة ترفيهية', 'أمن'],
      images: ['https://example.com/fanzone_casa1.jpg'],
      events: [
        {
          id: 'event_1',
          name: 'Cérémonie d\'ouverture',
          nameAr: 'حفل الافتتاح',
          description: 'Cérémonie officielle d\'ouverture de la CAN 2025',
          descriptionAr: 'الحفل الرسمي لافتتاح كأس أفريقيا 2025',
          startTime: '2025-06-15T18:00:00Z',
          endTime: '2025-06-15T22:00:00Z',
          type: 'live_screening',
        },
      ],
      openingHours: {
        'monday': '10:00-23:00',
        'tuesday': '10:00-23:00',
        'wednesday': '10:00-23:00',
        'thursday': '10:00-23:00',
        'friday': '10:00-23:00',
        'saturday': '10:00-23:00',
        'sunday': '10:00-23:00',
      },
      contactInfo: {
        phone: '+212-522-000000',
        email: 'fanzone@can2025.ma',
        website: 'https://fanzone.can2025.ma',
      },
      distanceToStadium: 3.5,
      rating: 4.2,
      reviews: 320,
    },
    {
      id: 'fanzone_rabat_1',
      name: 'Fan Zone Rabat Médina',
      nameAr: 'منطقة المشجعين الرباط المدينة العتيقة',
      description: 'Fan zone historique au cœur de la médina',
      descriptionAr: 'منطقة المشجعين التاريخية في قلب المدينة العتيقة',
      location: { latitude: 34.0200, longitude: -6.8400 },
      address: 'Place du Méchouar, Rabat',
      addressAr: 'ساحة المشور، الرباط',
      type: 'official',
      capacity: 3000,
      amenities: ['Écrans géants', 'Musique live', 'Artisanat local', 'Sécurité'],
      amenitiesAr: ['شاشات عملاقة', 'موسيقى حية', 'حرف تقليدية', 'أمن'],
      images: ['https://example.com/fanzone_rabat1.jpg'],
      events: [
        {
          id: 'event_2',
          name: 'Soirée culturelle',
          nameAr: 'أمسية ثقافية',
          description: 'Soirée culturelle marocaine pendant la CAN',
          descriptionAr: 'أمسية ثقافية مغربية خلال كأس أفريقيا',
          startTime: '2025-06-16T19:00:00Z',
          endTime: '2025-06-16T23:00:00Z',
          type: 'music',
        },
      ],
      openingHours: {
        'monday': '14:00-23:00',
        'tuesday': '14:00-23:00',
        'wednesday': '14:00-23:00',
        'thursday': '14:00-23:00',
        'friday': '14:00-23:00',
        'saturday': '10:00-23:00',
        'sunday': '10:00-23:00',
      },
      contactInfo: {
        phone: '+212-537-000000',
        email: 'fanzone.rabat@can2025.ma',
      },
      distanceToStadium: 6.8,
      rating: 4.4,
      reviews: 280,
    },
  ];

  // Tous les hôtels
  private allHotels: Hotel[] = [
    ...this.casablancaHotels,
    ...this.rabatHotels,
    // Ajouter les autres villes selon le même modèle
  ];

  // Tous les restaurants
  private allRestaurants: Restaurant[] = [
    ...this.casablancaRestaurants,
    // Ajouter les autres villes selon le même modèle
  ];

  // Toutes les fan zones
  private allFanZones: FanZone[] = this.fanZones;

  // Récupérer les hôtels près d'un stade
  getHotelsNearStadium(stadiumId: string, maxDistanceKm: number = 5): Hotel[] {
    const stadiumLocations: { [key: string]: Location } = {
      '1': { latitude: 33.5832, longitude: -7.5898 }, // Stade Mohammed V
      '2': { latitude: 33.9598, longitude: -6.8885 }, // Stade Prince Moulay Abdellah
      '3': { latitude: 35.7328, longitude: -5.8967 }, // Stade Ibn Batouta
      '4': { latitude: 34.0331, longitude: -5.0031 }, // Stade de Fès
      '5': { latitude: 31.6756, longitude: -8.0353 }, // Stade de Marrakech
      '6': { latitude: 30.4278, longitude: -9.5981 }, // Stade d'Agadir
    };

    const stadiumLocation = stadiumLocations[stadiumId];
    if (!stadiumLocation) return [];

    return this.allHotels.filter(hotel => {
      const distance = this.calculateDistance(stadiumLocation, hotel.location);
      return distance <= maxDistanceKm;
    }).sort((a, b) => (a.distanceToStadium || 0) - (b.distanceToStadium || 0));
  }

  // Récupérer les restaurants près d'un stade
  getRestaurantsNearStadium(stadiumId: string, maxDistanceKm: number = 3): Restaurant[] {
    const stadiumLocations: { [key: string]: Location } = {
      '1': { latitude: 33.5832, longitude: -7.5898 }, // Stade Mohammed V
      '2': { latitude: 33.9598, longitude: -6.8885 }, // Stade Prince Moulay Abdellah
      '3': { latitude: 35.7328, longitude: -5.8967 }, // Stade Ibn Batouta
      '4': { latitude: 34.0331, longitude: -5.0031 }, // Stade de Fès
      '5': { latitude: 31.6756, longitude: -8.0353 }, // Stade de Marrakech
      '6': { latitude: 30.4278, longitude: -9.5981 }, // Stade d'Agadir
    };

    const stadiumLocation = stadiumLocations[stadiumId];
    if (!stadiumLocation) return [];

    return this.allRestaurants.filter(restaurant => {
      const distance = this.calculateDistance(stadiumLocation, restaurant.location);
      return distance <= maxDistanceKm;
    }).sort((a, b) => (a.distanceToStadium || 0) - (b.distanceToStadium || 0));
  }

  // Récupérer les fan zones près d'un stade
  getFanZonesNearStadium(stadiumId: string, maxDistanceKm: number = 10): FanZone[] {
    const stadiumLocations: { [key: string]: Location } = {
      '1': { latitude: 33.5832, longitude: -7.5898 }, // Stade Mohammed V
      '2': { latitude: 33.9598, longitude: -6.8885 }, // Stade Prince Moulay Abdellah
      '3': { latitude: 35.7328, longitude: -5.8967 }, // Stade Ibn Batouta
      '4': { latitude: 34.0331, longitude: -5.0031 }, // Stade de Fès
      '5': { latitude: 31.6756, longitude: -8.0353 }, // Stade de Marrakech
      '6': { latitude: 30.4278, longitude: -9.5981 }, // Stade d'Agadir
    };

    const stadiumLocation = stadiumLocations[stadiumId];
    if (!stadiumLocation) return [];

    return this.allFanZones.filter(fanZone => {
      const distance = this.calculateDistance(stadiumLocation, fanZone.location);
      return distance <= maxDistanceKm;
    }).sort((a, b) => (a.distanceToStadium || 0) - (b.distanceToStadium || 0));
  }

  // Recherche d'hôtels par critères
  searchHotels(filters: {
    city?: string;
    priceRange?: string[];
    stars?: number[];
    maxDistance?: number;
    amenities?: string[];
  }): Hotel[] {
    let results = this.allHotels;

    if (filters.city) {
      results = results.filter(hotel => hotel.address.includes(filters.city!));
    }

    if (filters.priceRange && filters.priceRange.length > 0) {
      results = results.filter(hotel => filters.priceRange!.includes(hotel.priceRange));
    }

    if (filters.stars && filters.stars.length > 0) {
      results = results.filter(hotel => filters.stars!.includes(hotel.stars));
    }

    if (filters.maxDistance) {
      results = results.filter(hotel => (hotel.distanceToStadium || 0) <= filters.maxDistance!);
    }

    if (filters.amenities && filters.amenities.length > 0) {
      results = results.filter(hotel =>
        filters.amenities!.some(amenity => hotel.amenities.includes(amenity))
      );
    }

    return results;
  }

  // Recherche de restaurants par critères
  searchRestaurants(filters: {
    city?: string;
    cuisine?: string[];
    priceRange?: string[];
    maxDistance?: number;
  }): Restaurant[] {
    let results = this.allRestaurants;

    if (filters.city) {
      results = results.filter(restaurant => restaurant.address.includes(filters.city!));
    }

    if (filters.cuisine && filters.cuisine.length > 0) {
      results = results.filter(restaurant =>
        filters.cuisine!.some(cuisine => restaurant.cuisine.includes(cuisine))
      );
    }

    if (filters.priceRange && filters.priceRange.length > 0) {
      results = results.filter(restaurant => filters.priceRange!.includes(restaurant.priceRange));
    }

    if (filters.maxDistance) {
      results = results.filter(restaurant => (restaurant.distanceToStadium || 0) <= filters.maxDistance!);
    }

    return results;
  }

  // Récupérer les établissements près d'une localisation
  getNearbyPlaces(location: Location, radiusKm: number = 2): {
    hotels: Hotel[];
    restaurants: Restaurant[];
    fanZones: FanZone[];
  } {
    const hotels = this.allHotels.filter(hotel => {
      const distance = this.calculateDistance(location, hotel.location);
      return distance <= radiusKm;
    });

    const restaurants = this.allRestaurants.filter(restaurant => {
      const distance = this.calculateDistance(location, restaurant.location);
      return distance <= radiusKm;
    });

    const fanZones = this.allFanZones.filter(fanZone => {
      const distance = this.calculateDistance(location, fanZone.location);
      return distance <= radiusKm;
    });

    return { hotels, restaurants, fanZones };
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

  // Récupérer tous les hôtels
  getAllHotels(): Hotel[] {
    return this.allHotels;
  }

  // Récupérer tous les restaurants
  getAllRestaurants(): Restaurant[] {
    return this.allRestaurants;
  }

  // Récupérer toutes les fan zones
  getAllFanZones(): FanZone[] {
    return this.allFanZones;
  }

  // Récupérer les établissements par ville
  getPlacesByCity(city: string): {
    hotels: Hotel[];
    restaurants: Restaurant[];
    fanZones: FanZone[];
  } {
    const hotels = this.allHotels.filter(hotel => hotel.address.includes(city));
    const restaurants = this.allRestaurants.filter(restaurant => restaurant.address.includes(city));
    const fanZones = this.allFanZones.filter(fanZone => fanZone.address.includes(city));

    return { hotels, restaurants, fanZones };
  }

  // Récupérer les événements d'une fan zone
  getFanZoneEvents(fanZoneId: string): FanZone['events'] {
    const fanZone = this.allFanZones.find(fz => fz.id === fanZoneId);
    return fanZone?.events || [];
  }

  // Vérifier si un restaurant est ouvert
  isRestaurantOpen(restaurantId: string, day: string, time: string): boolean {
    const restaurant = this.allRestaurants.find(r => r.id === restaurantId);
    if (!restaurant) return false;

    const openingHours = restaurant.openingHours[day.toLowerCase()];
    if (!openingHours) return false;

    const [openTime, closeTime] = openingHours.split('-');
    return time >= openTime && time <= closeTime;
  }
}

// Exporter une instance unique du service
export const tourismService = new TourismService();