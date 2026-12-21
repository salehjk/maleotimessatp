package com.maleo.timestamp.core.location

import android.Manifest
import android.annotation.SuppressLint
import android.content.Context
import android.content.pm.PackageManager
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import android.location.Geocoder
import android.os.Build
import android.os.Looper
import androidx.core.content.ContextCompat
import com.google.android.gms.location.FusedLocationProviderClient
import com.google.android.gms.location.LocationCallback
import com.google.android.gms.location.LocationRequest
import com.google.android.gms.location.LocationResult
import com.google.android.gms.location.LocationServices
import com.google.android.gms.location.Priority
import com.maleo.timestamp.domain.model.LocationSnapshot
import dagger.hilt.android.qualifiers.ApplicationContext
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import java.util.Locale
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class LocationTracker @Inject constructor(
    @ApplicationContext private val context: Context
) {
    private val fusedClient: FusedLocationProviderClient =
        LocationServices.getFusedLocationProviderClient(context)
    private val sensorManager = context.getSystemService(Context.SENSOR_SERVICE) as? SensorManager
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    private val _location = MutableStateFlow(LocationSnapshot(isAvailable = false))
    val location: StateFlow<LocationSnapshot> = _location.asStateFlow()

    private var lastGeocodedLat: Double? = null
    private var lastGeocodedLon: Double? = null
    private var isTracking = false

    private val compassListener = object : SensorEventListener {
        override fun onSensorChanged(event: SensorEvent) {
            if (event.sensor.type == Sensor.TYPE_ROTATION_VECTOR) {
                val rotationMatrix = FloatArray(9)
                val orientation = FloatArray(3)
                SensorManager.getRotationMatrixFromVector(rotationMatrix, event.values)
                SensorManager.getOrientation(rotationMatrix, orientation)
                val azimuthDeg = ((Math.toDegrees(orientation[0].toDouble()).toFloat()) + 360f) % 360f
                _location.value = _location.value.copy(compassBearingDeg = azimuthDeg)
            }
        }

        override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) = Unit
    }

    private val locationCallback = object : LocationCallback() {
        override fun onLocationResult(result: LocationResult) {
            val loc = result.lastLocation ?: return
            val current = _location.value
            _location.value = current.copy(
                latitude = loc.latitude,
                longitude = loc.longitude,
                altitudeMeters = if (loc.hasAltitude()) loc.altitude else null,
                accuracyMeters = if (loc.hasAccuracy()) loc.accuracy else null,
                isAvailable = true
            )
            maybeReverseGeocode(loc.latitude, loc.longitude)
        }
    }

    fun hasLocationPermission(): Boolean {
        val fine = ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
        val coarse = ContextCompat.checkSelfPermission(context, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED
        return fine || coarse
    }

    @SuppressLint("MissingPermission")
    fun startTracking() {
        if (isTracking || !hasLocationPermission()) return
        isTracking = true

        val request = LocationRequest.Builder(Priority.PRIORITY_HIGH_ACCURACY, 4_000L)
            .setMinUpdateIntervalMillis(2_000L)
            .build()

        fusedClient.lastLocation.addOnSuccessListener { loc ->
            if (loc != null) {
                _location.value = _location.value.copy(
                    latitude = loc.latitude,
                    longitude = loc.longitude,
                    altitudeMeters = if (loc.hasAltitude()) loc.altitude else null,
                    accuracyMeters = if (loc.hasAccuracy()) loc.accuracy else null,
                    isAvailable = true
                )
                maybeReverseGeocode(loc.latitude, loc.longitude)
            }
        }

        fusedClient.requestLocationUpdates(request, locationCallback, Looper.getMainLooper())
        sensorManager?.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR)?.let { sensor ->
            sensorManager.registerListener(compassListener, sensor, SensorManager.SENSOR_DELAY_UI)
        }
    }

    fun stopTracking() {
        if (!isTracking) return
        isTracking = false
        fusedClient.removeLocationUpdates(locationCallback)
        sensorManager?.unregisterListener(compassListener)
    }

    private fun maybeReverseGeocode(lat: Double, lon: Double) {
        val prevLat = lastGeocodedLat
        val prevLon = lastGeocodedLon
        if (prevLat != null && prevLon != null &&
            kotlin.math.abs(prevLat - lat) < 0.0005 &&
            kotlin.math.abs(prevLon - lon) < 0.0005
        ) return

        if (!Geocoder.isPresent()) return
        lastGeocodedLat = lat
        lastGeocodedLon = lon

        scope.launch {
            runCatching {
                val geocoder = Geocoder(context, Locale.getDefault())
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                    geocoder.getFromLocation(lat, lon, 1) { addresses ->
                        addresses.firstOrNull()?.let { addr ->
                            _location.value = _location.value.copy(
                                locationName = addr.featureName,
                                addressLine = addr.thoroughfare ?: addr.subLocality,
                                city = addr.locality ?: addr.subAdminArea,
                                province = addr.adminArea,
                                country = addr.countryName
                            )
                        }
                    }
                } else {
                    @Suppress("DEPRECATION")
                    val addr = geocoder.getFromLocation(lat, lon, 1)?.firstOrNull()
                    if (addr != null) {
                        _location.value = _location.value.copy(
                            locationName = addr.featureName,
                            addressLine = addr.thoroughfare ?: addr.subLocality,
                            city = addr.locality ?: addr.subAdminArea,
                            province = addr.adminArea,
                            country = addr.countryName
                        )
                    }
                }
            }
        }
    }
}
