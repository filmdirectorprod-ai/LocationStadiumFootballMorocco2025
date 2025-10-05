// Déclarations globales pour React Native
declare const __DEV__: boolean;

// Extensions pour les modules tiers sans types TypeScript
declare module 'react-native-svg-transformer';
declare module 'react-native-svg';
declare module 'react-native-vector-icons/*';
declare module 'react-native-maps';
declare module 'react-native-geolocation-service';
declare module 'react-native-push-notification';
declare module 'react-native-permissions';
declare module 'react-native-share';
declare module 'react-native-image-picker';
declare module 'react-native-fast-image';
declare module 'react-native-localize';
declare module 'react-native-mmkv';
declare module 'react-native-linear-gradient';
declare module 'react-native-modal';
declare module 'react-native-animatable';
declare module 'react-native-chart-kit';
declare module 'react-native-calendar-events';
declare module 'react-native-contacts';
declare module 'react-native-device-info';
declare module 'react-native-keychain';
declare module 'react-native-local-mongodb';
declare module 'react-native-offline';
declare module 'react-native-background-timer';
declare module 'react-native-sound';
declare module 'react-native-video';
declare module 'react-native-webview';
declare module 'react-native-document-picker';
declare module 'react-native-fs';
declare module 'react-native-zip-archive';
declare module 'react-native-orientation-locker';
declare module 'react-native-splash-screen';
declare module 'react-native-gifted-chat';
declare module 'react-native-typing-animation';
declare module 'socket.io-client';
declare module 'react-native-websocket';

// Extensions pour les fichiers statiques
declare module '*.svg' {
  import { SvgProps } from 'react-native-svg';
  const content: React.ComponentType<SvgProps>;
  export default content;
}

declare module '*.png' {
  const content: any;
  export default content;
}

declare module '*.jpg' {
  const content: any;
  export default content;
}

declare module '*.jpeg' {
  const content: any;
  export default content;
}

declare module '*.gif' {
  const content: any;
  export default content;
}

declare module '*.webp' {
  const content: any;
  export default content;
}

// Extensions pour les polices
declare module '*.ttf';
declare module '*.otf';
declare module '*.woff';
declare module '*.woff2';