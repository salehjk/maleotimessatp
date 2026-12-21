package com.maleo.timestamp.data.database

import androidx.room.Dao
import androidx.room.Database
import androidx.room.Entity
import androidx.room.Insert
import androidx.room.OnConflictStrategy
import androidx.room.PrimaryKey
import androidx.room.Query
import androidx.room.RoomDatabase
import com.maleo.timestamp.domain.model.CapturedMedia
import kotlinx.coroutines.flow.Flow

@Entity(tableName = "captured_media")
data class CapturedMediaEntity(
    @PrimaryKey(autoGenerate = true) val id: Long = 0L,
    val mediaStoreUri: String,
    val originalBackupUri: String? = null,
    val displayName: String,
    val isVideo: Boolean,
    val shutterEpochMillis: Long,
    val formattedTimestamp: String,
    val latitude: Double? = null,
    val longitude: Double? = null,
    val addressSummary: String? = null,
    val width: Int = 0,
    val height: Int = 0,
    val sizeBytes: Long = 0L,
    val quickNote: String = ""
) {
    fun toDomain() = CapturedMedia(
        id = id,
        mediaStoreUri = mediaStoreUri,
        originalBackupUri = originalBackupUri,
        displayName = displayName,
        isVideo = isVideo,
        shutterEpochMillis = shutterEpochMillis,
        formattedTimestamp = formattedTimestamp,
        latitude = latitude,
        longitude = longitude,
        addressSummary = addressSummary,
        width = width,
        height = height,
        sizeBytes = sizeBytes,
        quickNote = quickNote
    )

    companion object {
        fun fromDomain(m: CapturedMedia) = CapturedMediaEntity(
            id = m.id,
            mediaStoreUri = m.mediaStoreUri,
            originalBackupUri = m.originalBackupUri,
            displayName = m.displayName,
            isVideo = m.isVideo,
            shutterEpochMillis = m.shutterEpochMillis,
            formattedTimestamp = m.formattedTimestamp,
            latitude = m.latitude,
            longitude = m.longitude,
            addressSummary = m.addressSummary,
            width = m.width,
            height = m.height,
            sizeBytes = m.sizeBytes,
            quickNote = m.quickNote
        )
    }
}

@Dao
interface CapturedMediaDao {
    @Query("SELECT * FROM captured_media ORDER BY shutterEpochMillis DESC")
    fun observeAll(): Flow<List<CapturedMediaEntity>>

    @Query("SELECT * FROM captured_media WHERE id = :id LIMIT 1")
    suspend fun getById(id: Long): CapturedMediaEntity?

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insert(entity: CapturedMediaEntity): Long

    @Query("UPDATE captured_media SET quickNote = :note WHERE id = :id")
    suspend fun updateNote(id: Long, note: String)

    @Query("DELETE FROM captured_media WHERE id = :id")
    suspend fun deleteById(id: Long)
}

@Database(entities = [CapturedMediaEntity::class], version = 1, exportSchema = false)
abstract class MaleoDatabase : RoomDatabase() {
    abstract fun capturedMediaDao(): CapturedMediaDao
}
