package com.hakalab.karate.settings

import com.intellij.openapi.application.ApplicationManager
import com.intellij.openapi.components.PersistentStateComponent
import com.intellij.openapi.components.State
import com.intellij.openapi.components.Storage

@State(name = "KarateDojoSettings", storages = [Storage("KarateDojo.xml")])
class KarateSettings : PersistentStateComponent<KarateSettings.State> {

    data class State(
        var provider: String = "gemini",
        var apiKey: String = "",
        var model: String = "gemini-2.0-flash",
        var baseUrl: String = "",
        var mockServerPort: Int = 9876
    )

    private var myState = State()

    override fun getState(): State = myState

    override fun loadState(state: State) {
        myState = state
    }

    companion object {
        fun getInstance(): KarateSettings =
            ApplicationManager.getApplication().getService(KarateSettings::class.java)
    }
}
