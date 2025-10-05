module.exports = {
  presets: ['module:metro-react-native-babel-preset'],
  plugins: [
    'react-native-reanimated/plugin',
    [
      'module-resolver',
      {
        root: ['./src'],
        extensions: ['.ios.js', '.android.js', '.js', '.ts', '.tsx', '.json'],
        alias: {
          '@': './src',
          '@/components': './src/components',
          '@/screens': './src/screens',
          '@/services': './src/services',
          '@/utils': './src/utils',
          '@/navigation': './src/navigation',
          '@/store': './src/store',
          '@/assets': './src/assets',
          '@/constants': './src/constants',
          '@/types': './src/types',
          '@/api': './src/api',
          '@/hooks': './src/hooks',
        },
      },
    ],
  ],
};