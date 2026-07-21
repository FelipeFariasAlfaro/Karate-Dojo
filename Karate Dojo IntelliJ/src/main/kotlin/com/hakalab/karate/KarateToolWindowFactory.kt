package com.hakalab.karate

import com.intellij.openapi.project.Project
import com.intellij.openapi.wm.ToolWindow
import com.intellij.openapi.wm.ToolWindowFactory
import com.intellij.ui.content.ContentFactory
import com.hakalab.karate.bridge.MessageHandler

class KarateToolWindowFactory : ToolWindowFactory {
    override fun createToolWindowContent(project: Project, toolWindow: ToolWindow) {
        val content = createJcefContent(project, toolWindow)
        toolWindow.contentManager.addContent(content)
    }

    private fun createJcefContent(project: Project, toolWindow: ToolWindow): com.intellij.ui.content.Content {
        val browser = com.intellij.ui.jcef.JBCefBrowser()
        val messageHandler = MessageHandler(project, browser)

        val jsQuery = com.intellij.ui.jcef.JBCefJSQuery.create(browser)
        jsQuery.addHandler { message ->
            messageHandler.handleMessage(message)
            null
        }

        browser.jbCefClient.addLoadHandler(object : org.cef.handler.CefLoadHandlerAdapter() {
            override fun onLoadEnd(cefBrowser: org.cef.browser.CefBrowser?, frame: org.cef.browser.CefFrame?, httpStatusCode: Int) {
                val bridgeScript = """
                    window.postMessageToHost = function(msg) {
                        ${jsQuery.inject("msg")}
                    };
                    window.vscode = {
                        postMessage: function(msg) {
                            window.postMessageToHost(JSON.stringify(msg));
                        }
                    };
                """.trimIndent()
                cefBrowser?.executeJavaScript(bridgeScript, "bridge://inject", 0)
            }
        }, browser.cefBrowser)

        browser.loadHTML(WebviewHtml.getContent())
        return ContentFactory.getInstance().createContent(browser.component, "", false)
    }
}
