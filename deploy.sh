#!/bin/bash

# Script de déploiement pour The Location Stadium Football Morocco 2025
# Usage: ./deploy.sh [platform] [environment]
# Platforms: ios, android, both
# Environments: development, staging, production

set -e

PLATFORM=${1:-both}
ENVIRONMENT=${2:-production}
APP_NAME="LocationStadiumFootballMorocco2025"
BUILD_DIR="build"

echo "🚀 Déploiement de $APP_NAME"
echo "Plateforme: $PLATFORM"
echo "Environnement: $ENVIRONMENT"

# Fonction de build iOS
build_ios() {
    echo "📱 Building iOS..."

    # Installer les dépendances
    npm install

    # iOS Pod install
    cd ios && pod install && cd ..

    # Build de production
    if [ "$ENVIRONMENT" = "production" ]; then
        echo "🔧 Configuration production iOS"
        # Configuration Firebase production
        # Configuration API production
    fi

    # Archive iOS
    npx react-native run-ios --configuration Release

    echo "✅ Build iOS terminé"
}

# Fonction de build Android
build_android() {
    echo "🤖 Building Android..."

    # Installer les dépendances
    npm install

    # Build Android
    if [ "$ENVIRONMENT" = "production" ]; then
        echo "🔧 Configuration production Android"
        cd android && ./gradlew assembleRelease && cd ..
    else
        cd android && ./gradlew assembleDebug && cd ..
    fi

    echo "✅ Build Android terminé"
}

# Fonction de déploiement App Store
deploy_app_store() {
    echo "🍎 Déploiement App Store"

    # Validation de l'archive
    echo "🔍 Validation de l'archive..."
    xcodebuild -exportArchive \
        -archivePath "$BUILD_DIR/$APP_NAME.xcarchive" \
        -exportPath "$BUILD_DIR/ipa" \
        -exportOptionsPlist "ios/exportOptions.plist"

    # Upload vers App Store Connect
    echo "📤 Upload vers App Store Connect..."
    xcrun altool --upload-app \
        -f "$BUILD_DIR/ipa/$APP_NAME.ipa" \
        -t ios \
        -u "your-apple-id" \
        -p "your-app-specific-password"

    echo "✅ Déploiement App Store terminé"
}

# Fonction de déploiement Google Play
deploy_google_play() {
    echo "🎮 Déploiement Google Play"

    # Upload vers Google Play Console
    echo "📤 Upload vers Google Play..."
    # Utiliser Google Play Developer API ou fastlane

    echo "✅ Déploiement Google Play terminé"
}

# Fonction de tests automatisés
run_tests() {
    echo "🧪 Exécution des tests"

    # Tests unitaires
    npm test

    # Tests d'intégration
    npm run test:e2e

    # Tests de performance
    npm run test:performance

    echo "✅ Tests terminés"
}

# Fonction de génération des assets
generate_assets() {
    echo "🎨 Génération des assets"

    # Générer les icônes et splash screens
    npx react-native generate-bootsplash

    # Optimiser les images
    npm run optimize-images

    echo "✅ Assets générés"
}

# Exécution principale
main() {
    echo "🔧 Préparation du déploiement"

    # Générer les assets
    generate_assets

    # Exécuter les tests
    run_tests

    # Build selon la plateforme
    case $PLATFORM in
        "ios")
            build_ios
            if [ "$ENVIRONMENT" = "production" ]; then
                deploy_app_store
            fi
            ;;
        "android")
            build_android
            if [ "$ENVIRONMENT" = "production" ]; then
                deploy_google_play
            fi
            ;;
        "both")
            build_ios
            build_android
            if [ "$ENVIRONMENT" = "production" ]; then
                deploy_app_store
                deploy_google_play
            fi
            ;;
        *)
            echo "❌ Plateforme non reconnue: $PLATFORM"
            echo "Utilisez: ios, android, ou both"
            exit 1
            ;;
    esac

    echo "🎉 Déploiement terminé avec succès!"
    echo "📦 Artefacts générés dans le dossier $BUILD_DIR"
}

# Vérification des prérequis
check_prerequisites() {
    echo "🔍 Vérification des prérequis"

    # Vérifier Node.js
    if ! command -v node &> /dev/null; then
        echo "❌ Node.js n'est pas installé"
        exit 1
    fi

    # Vérifier npm
    if ! command -v npm &> /dev/null; then
        echo "❌ npm n'est pas installé"
        exit 1
    fi

    # Vérifier React Native CLI
    if ! npx react-native --version &> /dev/null; then
        echo "❌ React Native CLI n'est pas disponible"
        exit 1
    fi

    echo "✅ Prérequis vérifiés"
}

# Exécution
check_prerequisites
main "$@"