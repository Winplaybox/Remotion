plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.horizon2094.midnightexpress"
    compileSdk = 36

    defaultConfig {
        applicationId = "com.horizon2094.midnightexpress"
        minSdk = 24
        targetSdk = 36
        versionCode = 1
        versionName = "0.1.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation(project(":capacitor-android"))
    // Google Play Games Services v2 (replaces deprecated v1 / play-services-auth)
    implementation("com.google.android.gms:play-services-games-v2:20.1.2")
    implementation("com.android.billingclient:billing-ktx:7.1.1")
}
