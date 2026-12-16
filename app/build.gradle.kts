plugins { id("com.android.application") }
android {
    namespace = "com.lusanstudios.essenceoilatlas"
    compileSdk = 36
    defaultConfig {
        applicationId = "com.lusanstudios.essenceoilatlas"
        minSdk = 26
        targetSdk = 36
        versionCode = 38
        versionName = "0.1.38"
    }
    compileOptions { sourceCompatibility = JavaVersion.VERSION_17; targetCompatibility = JavaVersion.VERSION_17 }
}
// Commercial publication is deliberately blocked until the content is reviewed.
tasks.matching { it.name == "bundleRelease" }.configureEach {
    doFirst { error("Commercial release blocked: editorial review, imagery rights, Android tests and product approval required.") }
}

dependencies { implementation("androidx.activity:activity:1.10.1") }
