package com.horizon2094.midnightexpress

import android.app.Activity
import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.contract.ActivityResultContracts
import com.getcapacitor.JSObject
import com.getcapacitor.Plugin
import com.getcapacitor.PluginCall
import com.getcapacitor.PluginMethod
import com.getcapacitor.annotation.CapacitorPlugin
import com.google.android.gms.games.PlayGames
import com.google.android.gms.games.SnapshotsClient
import com.google.android.gms.games.snapshot.SnapshotMetadataChange
import java.nio.charset.StandardCharsets

private const val SAVE_SLOT = "horizon_2094_cloud_v1"

@CapacitorPlugin(name = "PlayGamesBridge")
class PlayGamesBridgePlugin : Plugin() {

    private var resolutionLauncher: ActivityResultLauncher<android.content.Intent>? = null

    override fun load() {
        resolutionLauncher = activity.registerForActivityResult(
            ActivityResultContracts.StartActivityForResult()
        ) { /* Resolution intent completed */ }
    }

    @PluginMethod
    fun isSignedIn(call: PluginCall) {
        PlayGames.getGamesSignInClient(activity).isAuthenticated
            .addOnCompleteListener { task ->
                val res = JSObject()
                res.put("authenticated", task.isSuccessful && task.result.isAuthenticated)
                call.resolve(res)
            }
    }

    @PluginMethod
    fun signIn(call: PluginCall) {
        PlayGames.getGamesSignInClient(activity).signIn()
            .addOnCompleteListener { task ->
                val res = JSObject()
                res.put("authenticated", task.isSuccessful && task.result.isAuthenticated)
                call.resolve(res)
            }
    }

    @PluginMethod
    fun loadCloudSave(call: PluginCall) {
        val snapshots = PlayGames.getSnapshotsClient(activity)
        snapshots.open(
            SAVE_SLOT,
            true,
            SnapshotsClient.RESOLUTION_POLICY_MOST_RECENTLY_MODIFIED
        ).addOnSuccessListener { dataOrConflict ->
            val snapshot = dataOrConflict.data
            if (snapshot == null) {
                call.resolve(JSObject().put("data", ""))
                return@addOnSuccessListener
            }
            try {
                val bytes = snapshot.snapshotContents.readFully()
                val json = String(bytes, StandardCharsets.UTF_8)
                call.resolve(JSObject().put("data", json))
            } catch (e: Exception) {
                call.reject("Failed to read snapshot", e)
            }
        }.addOnFailureListener { e ->
            call.reject("Failed to open snapshot", e)
        }
    }

    @PluginMethod
    fun writeCloudSave(call: PluginCall) {
        val json = call.getString("data") ?: run {
            call.reject("Missing 'data' JSON string")
            return
        }
        val description = call.getString("description") ?: "HORIZON 2094 Cloud Save"
        val snapshots = PlayGames.getSnapshotsClient(activity)
        snapshots.open(
            SAVE_SLOT,
            true,
            SnapshotsClient.RESOLUTION_POLICY_MOST_RECENTLY_MODIFIED
        ).addOnSuccessListener { dataOrConflict ->
            val snapshot = dataOrConflict.data
            if (snapshot == null) {
                call.reject("Snapshot conflict unresolved")
                return@addOnSuccessListener
            }
            snapshot.snapshotContents.writeBytes(json.toByteArray(StandardCharsets.UTF_8))
            val metadata = SnapshotMetadataChange.Builder()
                .setDescription(description)
                .build()
            snapshots.commitAndClose(snapshot, metadata)
                .addOnSuccessListener { call.resolve(JSObject().put("saved", true)) }
                .addOnFailureListener { e -> call.reject("Failed to commit snapshot", e) }
        }.addOnFailureListener { e ->
            call.reject("Failed to open snapshot for write", e)
        }
    }

    @PluginMethod
    fun submitScore(call: PluginCall) {
        val leaderboardId = call.getString("leaderboardId") ?: run {
            call.reject("Missing leaderboardId")
            return
        }
        val score = call.getInt("score") ?: 0
        PlayGames.getLeaderboardsClient(activity)
            .submitScore(leaderboardId, score.toLong())
        call.resolve(JSObject().put("submitted", true))
    }

    @PluginMethod
    fun showLeaderboard(call: PluginCall) {
        val leaderboardId = call.getString("leaderboardId")
        val client = PlayGames.getLeaderboardsClient(activity)
        val intentTask = if (leaderboardId != null) {
            client.getLeaderboardIntent(leaderboardId)
        } else {
            client.allLeaderboardsIntent
        }
        intentTask.addOnSuccessListener { intent ->
            activity.runOnUiThread {
                resolutionLauncher?.launch(intent)
            }
            call.resolve()
        }.addOnFailureListener { e ->
            call.reject("Unable to open Play Games leaderboard UI", e)
        }
    }
}
