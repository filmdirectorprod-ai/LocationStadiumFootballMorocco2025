import { Team, Match, Stadium, Hotel, Restaurant, FanZone, TransportStation, TransportRoute } from '@/types';
import { firebaseService } from './firebase';
import firestore from '@react-native-firebase/firestore';

export class DataService {
  private static instance: DataService;
  private dataCache: Map<string, any> = new Map();
  private cacheExpiry: Map<string, number> = new Map();

  public static getInstance(): DataService {
    if (!DataService.instance) {
      DataService.instance = new DataService();
    }
    return DataService.instance;
  }

  // Équipes participantes à la CAN 2025 (données fictives basées sur les qualifications)
  getTeams(): Team[] {
    const cacheKey = 'teams';
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    const teams: Team[] = [
      // Groupe A
      {
        id: 'mar',
        name: 'Maroc',
        nameAr: 'المغرب',
        code: 'MAR',
        flag: '🇲🇦',
        group: 'A',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },
      {
        id: 'alg',
        name: 'Algérie',
        nameAr: 'الجزائر',
        code: 'ALG',
        flag: '🇩🇿',
        group: 'A',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },
      {
        id: 'tun',
        name: 'Tunisie',
        nameAr: 'تونس',
        code: 'TUN',
        flag: '🇹🇳',
        group: 'A',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },
      {
        id: 'egy',
        name: 'Égypte',
        nameAr: 'مصر',
        code: 'EGY',
        flag: '🇪🇬',
        group: 'A',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },

      // Groupe B
      {
        id: 'sen',
        name: 'Sénégal',
        nameAr: 'السنغال',
        code: 'SEN',
        flag: '🇸🇳',
        group: 'B',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },
      {
        id: 'civ',
        name: 'Côte d\'Ivoire',
        nameAr: 'ساحل العاج',
        code: 'CIV',
        flag: '🇨🇮',
        group: 'B',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },
      {
        id: 'mli',
        name: 'Mali',
        nameAr: 'مالي',
        code: 'MLI',
        flag: '🇲🇱',
        group: 'B',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },
      {
        id: 'gha',
        name: 'Ghana',
        nameAr: 'غانا',
        code: 'GHA',
        flag: '🇬🇭',
        group: 'B',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },

      // Groupe C
      {
        id: 'cmr',
        name: 'Cameroun',
        nameAr: 'الكاميرون',
        code: 'CMR',
        flag: '🇨🇲',
        group: 'C',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },
      {
        id: 'nga',
        name: 'Nigeria',
        nameAr: 'نيجيريا',
        code: 'NGA',
        flag: '🇳🇬',
        group: 'C',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },
      {
        id: 'zaf',
        name: 'Afrique du Sud',
        nameAr: 'جنوب أفريقيا',
        code: 'ZAF',
        flag: '🇿🇦',
        group: 'C',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },
      {
        id: 'cpv',
        name: 'Cap-Vert',
        nameAr: 'الرأس الأخضر',
        code: 'CPV',
        flag: '🇨🇻',
        group: 'C',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },

      // Groupe D
      {
        id: 'bdi',
        name: 'Burundi',
        nameAr: 'بوروندي',
        code: 'BDI',
        flag: '🇧🇮',
        group: 'D',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },
      {
        id: 'gnb',
        name: 'Guinée-Bissau',
        nameAr: 'غينيا بيساو',
        code: 'GNB',
        flag: '🇬🇼',
        group: 'D',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },
      {
        id: 'ken',
        name: 'Kenya',
        nameAr: 'كينيا',
        code: 'KEN',
        flag: '🇰🇪',
        group: 'D',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },
      {
        id: 'mrt',
        name: 'Mauritanie',
        nameAr: 'موريتانيا',
        code: 'MRT',
        flag: '🇲🇷',
        group: 'D',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },

      // Groupe E
      {
        id: 'ago',
        name: 'Angola',
        nameAr: 'أنغولا',
        code: 'AGO',
        flag: '🇦🇴',
        group: 'E',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },
      {
        id: 'bfa',
        name: 'Burkina Faso',
        nameAr: 'بوركينا فاسو',
        code: 'BFA',
        flag: '🇧🇫',
        group: 'E',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },
      {
        id: 'tcd',
        name: 'Tchad',
        nameAr: 'تشاد',
        code: 'TCD',
        flag: '🇹🇩',
        group: 'E',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },
      {
        id: 'cog',
        name: 'Congo',
        nameAr: 'الكونغو',
        code: 'COG',
        flag: '🇨🇬',
        group: 'E',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },

      // Groupe F
      {
        id: 'gmb',
        name: 'Gambie',
        nameAr: 'غامبيا',
        code: 'GMB',
        flag: '🇬🇲',
        group: 'F',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },
      {
        id: 'gin',
        name: 'Guinée',
        nameAr: 'غينيا',
        code: 'GIN',
        flag: '🇬🇳',
        group: 'F',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },
      {
        id: 'lbr',
        name: 'Liberia',
        nameAr: 'ليبيريا',
        code: 'LBR',
        flag: '🇱🇷',
        group: 'F',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      },
      {
        id: 'sle',
        name: 'Sierra Leone',
        nameAr: 'سيراليون',
        code: 'SLE',
        flag: '🇸🇱',
        group: 'F',
        statistics: { played: 0, won: 0, drawn: 0, lost: 0, goalsFor: 0, goalsAgainst: 0, points: 0 }
      }
    ];

    this.setCachedData(cacheKey, teams, 24 * 60 * 60 * 1000); // 24h
    return teams;
  }

  // Stades avec données complètes
  getStadiums(): Stadium[] {
    const cacheKey = 'stadiums';
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    const stadiums: Stadium[] = [
      {
        id: 'mohammed_v',
        name: 'Stade Mohammed V',
        nameAr: 'ملعب محمد الخامس',
        city: 'Casablanca',
        address: 'Boulevard d\'Océan, Casablanca',
        addressAr: 'شارع المحيط، الدار البيضاء',
        location: { latitude: 33.5832, longitude: -7.5898 },
        capacity: 67000,
        description: 'Stade historique de Casablanca, rénové pour la CAN 2025',
        descriptionAr: 'ملعب تاريخي في الدار البيضاء، تم تجديده لكأس أفريقيا 2025',
        facilities: ['Parking', 'Transport public', 'Métro', 'Accessibilité', 'WiFi', 'Restauration'],
        facilitiesAr: ['موقف سيارات', 'نقل عام', 'مترو', 'إمكانية الوصول', 'واي فاي', 'مطاعم'],
        accessibility: true,
        parking: true,
        publicTransport: true,
        contactInfo: {
          phone: '+212-522-123456',
          email: 'info@stademohammedv.ma',
          website: 'https://stademohammedv.ma',
        },
      },
      {
        id: 'moulay_abdellah',
        name: 'Stade Prince Moulay Abdellah',
        nameAr: 'ملعب الأمير مولاي عبد الله',
        city: 'Rabat',
        address: 'Avenue Allal El Fassi, Rabat',
        addressAr: 'شارع علال الفاسي، الرباط',
        location: { latitude: 33.9598, longitude: -6.8885 },
        capacity: 53000,
        description: 'Stade moderne de Rabat avec vue sur la capitale',
        descriptionAr: 'ملعب حديث في الرباط مع إطلالة على العاصمة',
        facilities: ['Parking', 'Tramway', 'Accessibilité', 'WiFi', 'Restauration', 'Boutiques'],
        facilitiesAr: ['موقف سيارات', 'ترامواي', 'إمكانية الوصول', 'واي فاي', 'مطاعم', 'متاجر'],
        accessibility: true,
        parking: true,
        publicTransport: true,
        contactInfo: {
          phone: '+212-537-123456',
          email: 'info@staderabat.ma',
          website: 'https://staderabat.ma',
        },
      },
      {
        id: 'ibn_batouta',
        name: 'Stade Ibn Batouta',
        nameAr: 'ملعب ابن بطوطة',
        city: 'Tanger',
        address: 'Route de Rabat, Tanger',
        addressAr: 'طريق الرباط، طنجة',
        location: { latitude: 35.7328, longitude: -5.8967 },
        capacity: 65000,
        description: 'Stade de Tanger avec vue panoramique sur la mer Méditerranée',
        descriptionAr: 'ملعب طنجة مع إطلالة بانورامية على البحر الأبيض المتوسط',
        facilities: ['Parking', 'Transport public', 'Accessibilité', 'WiFi', 'Restauration', 'Hôtel intégré'],
        facilitiesAr: ['موقف سيارات', 'نقل عام', 'إمكانية الوصول', 'واي فاي', 'مطاعم', 'فندق متكامل'],
        accessibility: true,
        parking: true,
        publicTransport: true,
        contactInfo: {
          phone: '+212-539-123456',
          email: 'info@stadetanger.ma',
          website: 'https://stadetanger.ma',
        },
      },
      {
        id: 'fes_stadium',
        name: 'Complexe Sportif de Fès',
        nameAr: 'المجمع الرياضي لفاس',
        city: 'Fès',
        address: 'Route d\'Imouzzer, Fès',
        addressAr: 'طريق إيموزار، فاس',
        location: { latitude: 34.0331, longitude: -5.0031 },
        capacity: 45000,
        description: 'Stade de la ville impériale de Fès',
        descriptionAr: 'ملعب المدينة الإمبراطورية فاس',
        facilities: ['Parking', 'Transport public', 'Accessibilité partielle', 'Restauration'],
        facilitiesAr: ['موقف سيارات', 'نقل عام', 'إمكانية وصول جزئية', 'مطاعم'],
        accessibility: false,
        parking: true,
        publicTransport: true,
        contactInfo: {
          phone: '+212-535-123456',
          email: 'info@stadefes.ma',
          website: 'https://stadefes.ma',
        },
      },
      {
        id: 'marrakech_stadium',
        name: 'Stade de Marrakech',
        nameAr: 'ملعب مراكش',
        city: 'Marrakech',
        address: 'Stade El Harti, Marrakech',
        addressAr: 'ملعب الحارثي، مراكش',
        location: { latitude: 31.6756, longitude: -8.0353 },
        capacity: 20000,
        description: 'Stade de la ville ocre, cœur de la culture marocaine',
        descriptionAr: 'ملعب المدينة الحمراء، قلب الثقافة المغربية',
        facilities: ['Parking', 'Transport public', 'Restauration', 'Boutiques'],
        facilitiesAr: ['موقف سيارات', 'نقل عام', 'مطاعم', 'متاجر'],
        accessibility: true,
        parking: true,
        publicTransport: true,
        contactInfo: {
          phone: '+212-524-123456',
          email: 'info@stademarrakech.ma',
          website: 'https://stademarrakech.ma',
        },
      },
      {
        id: 'agadir_stadium',
        name: 'Stade d\'Agadir',
        nameAr: 'ملعب أكادير',
        city: 'Agadir',
        address: 'Stade Al Inbiaate, Agadir',
        addressAr: 'ملعب الإنبياط، أكادير',
        location: { latitude: 30.4278, longitude: -9.5981 },
        capacity: 25000,
        description: 'Stade de la ville côtière d\'Agadir',
        descriptionAr: 'ملعب المدينة الساحلية أكادير',
        facilities: ['Parking', 'Transport public', 'Accessibilité', 'Restauration', 'Plage à proximité'],
        facilitiesAr: ['موقف سيارات', 'نقل عام', 'إمكانية الوصول', 'مطاعم', 'شاطئ قريب'],
        accessibility: true,
        parking: true,
        publicTransport: true,
        contactInfo: {
          phone: '+212-528-123456',
          email: 'info@stadeagadir.ma',
          website: 'https://stadeagadir.ma',
        },
      }
    ];

    this.setCachedData(cacheKey, stadiums, 24 * 60 * 60 * 1000); // 24h
    return stadiums;
  }

  // Calendrier des matchs CAN 2025 (données fictives)
  getMatches(): Match[] {
    const cacheKey = 'matches';
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    const teams = this.getTeams();
    const stadiums = this.getStadiums();

    const matches: Match[] = [
      // Phase de groupes - Journée 1
      {
        id: 'match_1',
        homeTeam: teams.find(t => t.id === 'mar')!,
        awayTeam: teams.find(t => t.id === 'alg')!,
        stadium: stadiums.find(s => s.id === 'mohammed_v')!,
        date: '2025-06-21',
        time: '20:00',
        stage: 'group',
        group: 'A',
        status: 'scheduled'
      },
      {
        id: 'match_2',
        homeTeam: teams.find(t => t.id === 'tun')!,
        awayTeam: teams.find(t => t.id === 'egy')!,
        stadium: stadiums.find(s => s.id === 'mohammed_v')!,
        date: '2025-06-21',
        time: '17:00',
        stage: 'group',
        group: 'A',
        status: 'scheduled'
      },
      {
        id: 'match_3',
        homeTeam: teams.find(t => t.id === 'sen')!,
        awayTeam: teams.find(t => t.id === 'civ')!,
        stadium: stadiums.find(s => s.id === 'moulay_abdellah')!,
        date: '2025-06-22',
        time: '20:00',
        stage: 'group',
        group: 'B',
        status: 'scheduled'
      },
      {
        id: 'match_4',
        homeTeam: teams.find(t => t.id === 'mli')!,
        awayTeam: teams.find(t => t.id === 'gha')!,
        stadium: stadiums.find(s => s.id === 'moulay_abdellah')!,
        date: '2025-06-22',
        time: '17:00',
        stage: 'group',
        group: 'B',
        status: 'scheduled'
      },
      {
        id: 'match_5',
        homeTeam: teams.find(t => t.id === 'cmr')!,
        awayTeam: teams.find(t => t.id === 'nga')!,
        stadium: stadiums.find(s => s.id === 'ibn_batouta')!,
        date: '2025-06-23',
        time: '20:00',
        stage: 'group',
        group: 'C',
        status: 'scheduled'
      },
      {
        id: 'match_6',
        homeTeam: teams.find(t => t.id === 'zaf')!,
        awayTeam: teams.find(t => t.id === 'cpv')!,
        stadium: stadiums.find(s => s.id === 'ibn_batouta')!,
        date: '2025-06-23',
        time: '17:00',
        stage: 'group',
        group: 'C',
        status: 'scheduled'
      },
      // Plus de matchs à ajouter...
    ];

    this.setCachedData(cacheKey, matches, 60 * 60 * 1000); // 1h
    return matches;
  }

  // Hôtels près des stades
  getHotels(): Hotel[] {
    const cacheKey = 'hotels';
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    const hotels: Hotel[] = [
      {
        id: 'hotel_1',
        name: 'Hôtel Casablanca Centre',
        nameAr: 'فندق الدار البيضاء المركز',
        description: 'Hôtel de luxe au cœur de Casablanca',
        descriptionAr: 'فندق فاخر في قلب الدار البيضاء',
        location: { latitude: 33.5900, longitude: -7.6000 },
        address: '123 Avenue Hassan II, Casablanca',
        addressAr: '123 شارع الحسن الثاني، الدار البيضاء',
        stars: 5,
        priceRange: 'luxury',
        amenities: ['WiFi', 'Piscine', 'Spa', 'Restaurant', 'Parking', 'Navette stade'],
        amenitiesAr: ['واي فاي', 'مسبح', 'سبا', 'مطعم', 'موقف سيارات', 'نقل إلى الملعب'],
        images: ['hotel1.jpg', 'hotel2.jpg'],
        contactInfo: {
          phone: '+212-522-987654',
          email: 'info@hotelcasablanca.ma',
          website: 'https://hotelcasablanca.ma',
        },
        distanceToStadium: 2.5,
        rating: 4.5,
        reviews: 1250,
      },
      {
        id: 'hotel_2',
        name: 'Riad Marrakech Tradition',
        nameAr: 'رياض مراكش التقليدي',
        description: 'Riad traditionnel au cœur de la médina',
        descriptionAr: 'رياض تقليدي في قلب المدينة العتيقة',
        location: { latitude: 31.6300, longitude: -8.0000 },
        address: '45 Derb Sidi Ahmed, Marrakech',
        addressAr: '45 درب سيدي أحمد، مراكش',
        stars: 4,
        priceRange: 'moderate',
        amenities: ['WiFi', 'Piscine', 'Restaurant', 'Terrasse', 'Service personnalisé'],
        amenitiesAr: ['واي فاي', 'مسبح', 'مطعم', 'تراس', 'خدمة شخصية'],
        images: ['riad1.jpg', 'riad2.jpg'],
        contactInfo: {
          phone: '+212-524-876543',
          email: 'info@riadmarrakech.ma',
          website: 'https://riadmarrakech.ma',
        },
        distanceToStadium: 5.2,
        rating: 4.2,
        reviews: 890,
      },
      // Plus d'hôtels...
    ];

    this.setCachedData(cacheKey, hotels, 24 * 60 * 60 * 1000); // 24h
    return hotels;
  }

  // Restaurants recommandés
  getRestaurants(): Restaurant[] {
    const cacheKey = 'restaurants';
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    const restaurants: Restaurant[] = [
      {
        id: 'restaurant_1',
        name: 'La Maison du Couscous',
        nameAr: 'بيت الكسكس',
        description: 'Spécialités marocaines traditionnelles',
        descriptionAr: 'تخصصات مغربية تقليدية',
        location: { latitude: 33.5950, longitude: -7.6050 },
        address: '78 Rue Ibn Rochd, Casablanca',
        addressAr: '78 شارع ابن رشد، الدار البيضاء',
        cuisine: ['Marocaine', 'Halal', 'Végétarienne'],
        cuisineAr: ['مغربية', 'حلال', 'نباتية'],
        priceRange: 'moderate',
        amenities: ['WiFi', 'Terrasse', 'Climatisation', 'Cartes de crédit'],
        amenitiesAr: ['واي فاي', 'تراس', 'تكييف', 'بطاقات الائتمان'],
        images: ['couscous1.jpg', 'couscous2.jpg'],
        contactInfo: {
          phone: '+212-522-555123',
          email: 'info@maisoncouscous.ma',
          website: 'https://maisoncouscous.ma',
        },
        distanceToStadium: 1.8,
        rating: 4.3,
        reviews: 567,
        openingHours: {
          'Lundi': '12:00-22:00',
          'Mardi': '12:00-22:00',
          'Mercredi': '12:00-22:00',
          'Jeudi': '12:00-22:00',
          'Vendredi': '12:00-23:00',
          'Samedi': '12:00-23:00',
          'Dimanche': '12:00-22:00',
        },
      },
      {
        id: 'restaurant_2',
        name: 'Le Poisson d\'Argent',
        nameAr: 'السمكة الفضية',
        description: 'Spécialités de poissons et fruits de mer',
        descriptionAr: 'تخصصات الأسماك والمأكولات البحرية',
        location: { latitude: 35.7800, longitude: -5.8100 },
        address: 'Port de Tanger, Tanger',
        addressAr: 'ميناء طنجة، طنجة',
        cuisine: ['Fruits de mer', 'Méditerranéenne', 'Marocaine'],
        cuisineAr: ['مأكولات بحرية', 'متوسطية', 'مغربية'],
        priceRange: 'expensive',
        amenities: ['WiFi', 'Vue sur mer', 'Terrasse', 'Parking', 'Climatisation'],
        amenitiesAr: ['واي فاي', 'إطلالة على البحر', 'تراس', 'موقف سيارات', 'تكييف'],
        images: ['poisson1.jpg', 'poisson2.jpg'],
        contactInfo: {
          phone: '+212-539-444567',
          email: 'info@poissondargent.ma',
          website: 'https://poissondargent.ma',
        },
        distanceToStadium: 8.5,
        rating: 4.6,
        reviews: 892,
        openingHours: {
          'Lundi': '11:30-23:00',
          'Mardi': '11:30-23:00',
          'Mercredi': '11:30-23:00',
          'Jeudi': '11:30-23:00',
          'Vendredi': '11:30-00:00',
          'Samedi': '11:30-00:00',
          'Dimanche': '11:30-23:00',
        },
      },
      // Plus de restaurants...
    ];

    this.setCachedData(cacheKey, restaurants, 24 * 60 * 60 * 1000); // 24h
    return restaurants;
  }

  // Fan zones officielles
  getFanZones(): FanZone[] {
    const cacheKey = 'fanzones';
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    const fanZones: FanZone[] = [
      {
        id: 'fanzone_1',
        name: 'Fan Zone Casablanca',
        nameAr: 'منطقة المشجعين الدار البيضاء',
        description: 'Zone officielle des supporters à Casablanca',
        descriptionAr: 'المنطقة الرسمية للمشجعين في الدار البيضاء',
        location: { latitude: 33.5700, longitude: -7.6200 },
        address: 'Place des Nations Unies, Casablanca',
        addressAr: 'ساحة الأمم المتحدة، الدار البيضاء',
        type: 'official',
        capacity: 5000,
        amenities: ['Écrans géants', 'Restauration', 'Animations', 'WiFi', 'Sécurité'],
        amenitiesAr: ['شاشات عملاقة', 'مطاعم', 'أنشطة', 'واي فاي', 'أمن'],
        images: ['fanzone1.jpg', 'fanzone2.jpg'],
        events: [
          {
            id: 'event_1',
            name: 'Concert d\'ouverture',
            nameAr: 'حفل الافتتاح',
            description: 'Concert avec des artistes marocains',
            descriptionAr: 'حفل موسيقي مع فنانين مغاربة',
            startTime: '2025-06-20T19:00:00',
            endTime: '2025-06-20T23:00:00',
            type: 'music',
          }
        ],
        openingHours: {
          'Lundi': '10:00-00:00',
          'Mardi': '10:00-00:00',
          'Mercredi': '10:00-00:00',
          'Jeudi': '10:00-00:00',
          'Vendredi': '10:00-01:00',
          'Samedi': '10:00-01:00',
          'Dimanche': '10:00-00:00',
        },
        contactInfo: {
          phone: '+212-522-111222',
          email: 'info@fanzonecasablanca.ma',
          website: 'https://fanzonecasablanca.ma',
        },
        distanceToStadium: 3.2,
        rating: 4.4,
        reviews: 2100,
      },
      {
        id: 'fanzone_2',
        name: 'Fan Zone Rabat',
        nameAr: 'منطقة المشجعين الرباط',
        description: 'Zone officielle des supporters à Rabat',
        descriptionAr: 'المنطقة الرسمية للمشجعين في الرباط',
        location: { latitude: 34.0200, longitude: -6.8400 },
        address: 'Esplanade de la Tour Hassan, Rabat',
        addressAr: 'كورنيش برج الحسن، الرباط',
        type: 'official',
        capacity: 3000,
        amenities: ['Écrans géants', 'Restauration', 'Animations', 'WiFi', 'Parking'],
        amenitiesAr: ['شاشات عملاقة', 'مطاعم', 'أنشطة', 'واي فاي', 'موقف سيارات'],
        images: ['fanzone_rabat1.jpg', 'fanzone_rabat2.jpg'],
        events: [],
        openingHours: {
          'Lundi': '10:00-23:00',
          'Mardi': '10:00-23:00',
          'Mercredi': '10:00-23:00',
          'Jeudi': '10:00-23:00',
          'Vendredi': '10:00-00:00',
          'Samedi': '10:00-00:00',
          'Dimanche': '10:00-23:00',
        },
        contactInfo: {
          phone: '+212-537-333444',
          email: 'info@fanzonerabat.ma',
          website: 'https://fanzonerabat.ma',
        },
        distanceToStadium: 4.1,
        rating: 4.1,
        reviews: 1450,
      },
      // Plus de fan zones...
    ];

    this.setCachedData(cacheKey, fanZones, 24 * 60 * 60 * 1000); // 24h
    return fanZones;
  }

  // Stations de transport
  getTransportStations(): TransportStation[] {
    const cacheKey = 'transport_stations';
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    const stations: TransportStation[] = [
      {
        id: 'station_1',
        name: 'Gare Casa-Port',
        nameAr: 'محطة الدار البيضاء الميناء',
        type: 'train',
        location: { latitude: 33.6000, longitude: -7.6100 },
        lines: ['TNR', 'Al Boraq'],
        accessibility: true,
        realTimeInfo: true,
      },
      {
        id: 'station_2',
        name: 'Tramway Mohammed V',
        nameAr: 'ترامواي محمد الخامس',
        type: 'tram',
        location: { latitude: 33.5830, longitude: -7.5900 },
        lines: ['T1', 'T2'],
        accessibility: true,
        realTimeInfo: true,
      },
      {
        id: 'station_3',
        name: 'Gare Routière CTM',
        nameAr: 'محطة الحافلات CTM',
        type: 'bus',
        location: { latitude: 33.5700, longitude: -7.5800 },
        lines: ['Casablanca-Rabat', 'Casablanca-Marrakech', 'Casablanca-Agadir'],
        accessibility: true,
        realTimeInfo: false,
      },
      // Plus de stations...
    ];

    this.setCachedData(cacheKey, stations, 12 * 60 * 60 * 1000); // 12h
    return stations;
  }

  // Lignes de transport
  getTransportRoutes(): TransportRoute[] {
    const cacheKey = 'transport_routes';
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    const routes: TransportRoute[] = [
      {
        id: 'route_1',
        name: 'Tramway T1',
        nameAr: 'ترامواي T1',
        type: 'tram',
        color: '#D4AF37',
        stations: [], // À remplir avec les vraies stations
        schedule: {
          'Lundi-Vendredi': ['06:00', '06:15', '06:30', '06:45', '07:00'],
          'Samedi': ['07:00', '07:20', '07:40', '08:00'],
          'Dimanche': ['08:00', '08:30', '09:00', '09:30'],
        },
        realTimeUpdates: true,
        accessibility: true,
        frequency: 15, // minutes
      },
      {
        id: 'route_2',
        name: 'Bus 56',
        nameAr: 'حافلة 56',
        type: 'bus',
        color: '#228B22',
        stations: [], // À remplir avec les vraies stations
        schedule: {
          'Lundi-Vendredi': ['05:30', '06:00', '06:30', '07:00'],
          'Samedi': ['06:30', '07:30', '08:30', '09:30'],
          'Dimanche': ['07:30', '08:30', '09:30', '10:30'],
        },
        realTimeUpdates: false,
        accessibility: false,
        frequency: 30, // minutes
      },
      // Plus de routes...
    ];

    this.setCachedData(cacheKey, routes, 12 * 60 * 60 * 1000); // 12h
    return routes;
  }

  // Points d'intérêt touristiques
  getTouristicSites(): any[] {
    const cacheKey = 'touristic_sites';
    const cached = this.getCachedData(cacheKey);
    if (cached) return cached;

    const sites = [
      {
        id: 'site_1',
        name: 'Mosquée Hassan II',
        nameAr: 'مسجد الحسن الثاني',
        description: 'Plus grande mosquée d\'Afrique',
        descriptionAr: 'أكبر مسجد في أفريقيا',
        location: { latitude: 33.6084, longitude: -7.6324 },
        category: 'religious',
        rating: 4.8,
        image: 'hassan2.jpg',
      },
      {
        id: 'site_2',
        name: 'Tour Hassan',
        nameAr: 'برج الحسن',
        description: 'Minaret historique de Rabat',
        descriptionAr: 'مئذنة تاريخية في الرباط',
        location: { latitude: 34.0224, longitude: -6.8236 },
        category: 'historical',
        rating: 4.5,
        image: 'tour_hassan.jpg',
      },
      {
        id: 'site_3',
        name: 'Jardin Majorelle',
        nameAr: 'حديقة ماجوريل',
        description: 'Jardin botanique célèbre de Marrakech',
        descriptionAr: 'حديقة نباتية شهيرة في مراكش',
        location: { latitude: 31.6422, longitude: -8.0019 },
        category: 'nature',
        rating: 4.6,
        image: 'majorelle.jpg',
      },
      // Plus de sites touristiques...
    ];

    this.setCachedData(cacheKey, sites, 24 * 60 * 60 * 1000); // 24h
    return sites;
  }

  // Cache management
  private getCachedData(key: string): any {
    const cached = this.dataCache.get(key);
    const expiry = this.cacheExpiry.get(key);

    if (cached && expiry && Date.now() < expiry) {
      return cached;
    }

    // Remove expired cache
    if (cached) {
      this.dataCache.delete(key);
      this.cacheExpiry.delete(key);
    }

    return null;
  }

  private setCachedData(key: string, data: any, ttl: number): void {
    this.dataCache.set(key, data);
    this.cacheExpiry.set(key, Date.now() + ttl);
  }

  // Clear all cache
  clearCache(): void {
    this.dataCache.clear();
    this.cacheExpiry.clear();
  }

  // Get data by ID
  getTeamById(id: string): Team | undefined {
    return this.getTeams().find(team => team.id === id);
  }

  getStadiumById(id: string): Stadium | undefined {
    return this.getStadiums().find(stadium => stadium.id === id);
  }

  getMatchById(id: string): Match | undefined {
    return this.getMatches().find(match => match.id === id);
  }

  // Get matches by date
  getMatchesByDate(date: string): Match[] {
    return this.getMatches().filter(match => match.date === date);
  }

  // Get matches by stadium
  getMatchesByStadium(stadiumId: string): Match[] {
    return this.getMatches().filter(match => match.stadium.id === stadiumId);
  }

  // Get matches by team
  getMatchesByTeam(teamId: string): Match[] {
    return this.getMatches().filter(match =>
      match.homeTeam.id === teamId || match.awayTeam.id === teamId
    );
  }

  // Get upcoming matches
  getUpcomingMatches(limit: number = 10): Match[] {
    const now = new Date();
    const currentDate = now.toISOString().split('T')[0];

    return this.getMatches()
      .filter(match => match.date >= currentDate)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, limit);
  }

  // Get live matches
  getLiveMatches(): Match[] {
    return this.getMatches().filter(match => match.status === 'live');
  }

  // Get finished matches
  getFinishedMatches(): Match[] {
    return this.getMatches().filter(match => match.status === 'finished');
  }

  // Search functionality
  searchStadiums(query: string): Stadium[] {
    const lowerQuery = query.toLowerCase();
    return this.getStadiums().filter(stadium =>
      stadium.name.toLowerCase().includes(lowerQuery) ||
      stadium.nameAr.includes(query) ||
      stadium.city.toLowerCase().includes(lowerQuery)
    );
  }

  searchHotels(query: string): Hotel[] {
    const lowerQuery = query.toLowerCase();
    return this.getHotels().filter(hotel =>
      hotel.name.toLowerCase().includes(lowerQuery) ||
      hotel.nameAr.includes(query) ||
      hotel.description.toLowerCase().includes(lowerQuery)
    );
  }

  searchRestaurants(query: string): Restaurant[] {
    const lowerQuery = query.toLowerCase();
    return this.getRestaurants().filter(restaurant =>
      restaurant.name.toLowerCase().includes(lowerQuery) ||
      restaurant.nameAr.includes(query) ||
      restaurant.cuisine.some(c => c.toLowerCase().includes(lowerQuery))
    );
  }

  // Get data by proximity
  getNearbyHotels(location: { latitude: number; longitude: number }, radiusKm: number = 5): Hotel[] {
    return this.getHotels().filter(hotel => {
      const distance = this.calculateDistance(location, hotel.location);
      return distance <= radiusKm;
    }).sort((a, b) => {
      const distanceA = this.calculateDistance(location, a.location);
      const distanceB = this.calculateDistance(location, b.location);
      return distanceA - distanceB;
    });
  }

  getNearbyRestaurants(location: { latitude: number; longitude: number }, radiusKm: number = 3): Restaurant[] {
    return this.getRestaurants().filter(restaurant => {
      const distance = this.calculateDistance(location, restaurant.location);
      return distance <= radiusKm;
    }).sort((a, b) => {
      const distanceA = this.calculateDistance(location, a.location);
      const distanceB = this.calculateDistance(location, b.location);
      return distanceA - distanceB;
    });
  }

  // Calculate distance between two points
  private calculateDistance(point1: { latitude: number; longitude: number }, point2: { latitude: number; longitude: number }): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRadians(point2.latitude - point1.latitude);
    const dLon = this.toRadians(point2.longitude - point1.longitude);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(point1.latitude)) *
      Math.cos(this.toRadians(point2.latitude)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  // Initialize data in Firebase
  async initializeFirebaseData(): Promise<void> {
    try {
      const teams = this.getTeams();
      const stadiums = this.getStadiums();
      const matches = this.getMatches();

      // Save teams
      for (const team of teams) {
        await firestore()
          .collection('teams')
          .doc(team.id)
          .set(team, { merge: true });
      }

      // Save stadiums
      for (const stadium of stadiums) {
        await firestore()
          .collection('stadiums')
          .doc(stadium.id)
          .set(stadium, { merge: true });
      }

      // Save matches
      for (const match of matches) {
        await firestore()
          .collection('matches')
          .doc(match.id)
          .set(match, { merge: true });
      }

      console.log('Données initialisées dans Firebase');
    } catch (error) {
      console.error('Erreur lors de l\'initialisation des données Firebase:', error);
    }
  }

  // Sync data with Firebase
  async syncWithFirebase(): Promise<void> {
    try {
      // Get data from Firebase
      const teamsSnapshot = await firestore()
        .collection('teams')
        .get();

      const stadiumsSnapshot = await firestore()
        .collection('stadiums')
        .get();

      const matchesSnapshot = await firestore()
        .collection('matches')
        .get();

      // Update local cache
      const teams = teamsSnapshot.docs.map(doc => doc.data() as Team);
      const stadiums = stadiumsSnapshot.docs.map(doc => doc.data() as Stadium);
      const matches = matchesSnapshot.docs.map(doc => doc.data() as Match);

      this.setCachedData('teams', teams, 60 * 60 * 1000); // 1h
      this.setCachedData('stadiums', stadiums, 60 * 60 * 1000); // 1h
      this.setCachedData('matches', matches, 30 * 60 * 1000); // 30min

      console.log('Données synchronisées avec Firebase');
    } catch (error) {
      console.error('Erreur lors de la synchronisation avec Firebase:', error);
    }
  }
}

// Export singleton instance
export const dataService = DataService.getInstance();
export default dataService;