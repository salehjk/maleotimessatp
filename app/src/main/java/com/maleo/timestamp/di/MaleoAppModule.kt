package com.maleo.timestamp.di

import android.content.Context
import androidx.room.Room
import com.maleo.timestamp.data.database.CapturedMediaDao
import com.maleo.timestamp.data.database.MaleoDatabase
import com.maleo.timestamp.feature.video.VideoTimestampProcessor
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.android.qualifiers.ApplicationContext
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object MaleoAppModule {

    @Provides
    @Singleton
    fun provideDatabase(@ApplicationContext context: Context): MaleoDatabase {
        return Room.databaseBuilder(
            context,
            MaleoDatabase::class.java,
            "maleo_timestamp.db"
        ).fallbackToDestructiveMigration().build()
    }

    @Provides
    fun provideCapturedMediaDao(db: MaleoDatabase): CapturedMediaDao = db.capturedMediaDao()

    @Provides
    @Singleton
    fun provideVideoTimestampProcessor(@ApplicationContext context: Context): VideoTimestampProcessor {
        return VideoTimestampProcessor(context)
    }
}
