package com.horizon2094.midnightexpress

import android.os.Bundle
import com.getcapacitor.BridgeActivity
import com.google.android.gms.games.PlayGamesSdk

class MainActivity : BridgeActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        // Initialize Play Games Services v2 before registering Capacitor plugins
        PlayGamesSdk.initialize(this)
        registerPlugin(PlayGamesBridgePlugin::class.java)
        super.onCreate(savedInstanceState)
    }
}
