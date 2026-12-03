package com.sandogra.mysteryworld

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.view.View
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewAssetLoader
import java.io.IOException

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    @Volatile
    private var gameReady = false
    private var lastBackPressMs = 0L

    override fun onCreate(savedInstanceState: Bundle?) {
        val splashScreen = installSplashScreen()
        super.onCreate(savedInstanceState)

        splashScreen.setKeepOnScreenCondition { !gameReady }

        configureImmersiveWindow()

        webView = WebView(this).apply {
            setBackgroundColor(Color.parseColor("#090D16"))
            setLayerType(View.LAYER_TYPE_HARDWARE, null)
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false
            overScrollMode = View.OVER_SCROLL_NEVER
        }
        setContentView(webView)

        configureWebView()
        registerBackNavigation()

        // Fallback safety in case WebView takes longer on low-end devices
        webView.postDelayed({ gameReady = true }, 2400L)
        webView.loadUrl("https://appassets.androidplatform.net/index.html")
    }

    private fun configureImmersiveWindow() {
        WindowCompat.setDecorFitsSystemWindows(window, false)
        val controller = WindowInsetsControllerCompat(window, window.decorView)
        controller.hide(WindowInsetsCompat.Type.systemBars())
        controller.systemBarsBehavior =
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configureWebView() {
        val assetLoader = WebViewAssetLoader.Builder()
            .setDomain("appassets.androidplatform.net")
            .addPathHandler("/", WwwAssetsPathHandler(this))
            .build()

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            mediaPlaybackRequiresUserGesture = false
            allowFileAccess = false
            allowContentAccess = false
            useWideViewPort = true
            loadWithOverviewMode = true
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            cacheMode = WebSettings.LOAD_DEFAULT
        }

        webView.addJavascriptInterface(DograAndroidBridge(), "DograAndroid")
        webView.webChromeClient = WebChromeClient()
        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView,
                request: WebResourceRequest
            ): WebResourceResponse? {
                return assetLoader.shouldInterceptRequest(request.url)
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                gameReady = true
            }
        }
    }

    private fun registerBackNavigation() {
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                webView.evaluateJavascript(
                    "(function(){ window.dispatchEvent(new CustomEvent('dogra:android-back')); return document.body ? 'ok' : ''; })()"
                ) {
                    val now = System.currentTimeMillis()
                    if (now - lastBackPressMs < 1100L) {
                        isEnabled = false
                        onBackPressedDispatcher.onBackPressed()
                    }
                    lastBackPressMs = now
                }
            }
        })
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) {
            configureImmersiveWindow()
        }
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
    }

    override fun onPause() {
        webView.onPause()
        super.onPause()
    }

    override fun onDestroy() {
        webView.destroy()
        super.onDestroy()
    }

    inner class DograAndroidBridge {
        @JavascriptInterface
        fun vibrate(durationMs: Long) {
            val safeMs = durationMs.coerceIn(5L, 250L)
            runOnUiThread {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    val vm = getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
                    vm?.defaultVibrator?.vibrate(
                        VibrationEffect.createOneShot(safeMs, VibrationEffect.DEFAULT_AMPLITUDE)
                    )
                } else {
                    @Suppress("DEPRECATION")
                    val vib = getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        vib?.vibrate(
                            VibrationEffect.createOneShot(safeMs, VibrationEffect.DEFAULT_AMPLITUDE)
                        )
                    } else {
                        @Suppress("DEPRECATION")
                        vib?.vibrate(safeMs)
                    }
                }
            }
        }

        @JavascriptInterface
        fun onGameReady() {
            gameReady = true
        }

        @JavascriptInterface
        fun setKeepScreenOn(enabled: Boolean) {
            runOnUiThread {
                if (enabled) {
                    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                } else {
                    window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                }
            }
        }

        @JavascriptInterface
        fun getPlatformInfo(): String {
            return "Android ${Build.VERSION.RELEASE} (API ${Build.VERSION.SDK_INT}) · ${Build.MANUFACTURER} ${Build.MODEL}"
        }
    }

    private class WwwAssetsPathHandler(private val context: Context) :
        WebViewAssetLoader.PathHandler {

        override fun handle(path: String): WebResourceResponse? {
            val clean = path.trimStart('/').ifEmpty { "index.html" }
            val assetPath = "www/$clean"
            return try {
                val stream = context.assets.open(assetPath)
                WebResourceResponse(guessMimeType(clean), "UTF-8", stream).apply {
                    responseHeaders = mapOf("Access-Control-Allow-Origin" to "*")
                }
            } catch (_: IOException) {
                if (!clean.contains('.')) {
                    try {
                        val fallback = context.assets.open("www/index.html")
                        WebResourceResponse("text/html", "UTF-8", fallback)
                    } catch (_: IOException) {
                        null
                    }
                } else {
                    null
                }
            }
        }

        private fun guessMimeType(filePath: String): String {
            return when {
                filePath.endsWith(".html", ignoreCase = true) -> "text/html"
                filePath.endsWith(".js", ignoreCase = true) ||
                    filePath.endsWith(".mjs", ignoreCase = true) -> "application/javascript"
                filePath.endsWith(".css", ignoreCase = true) -> "text/css"
                filePath.endsWith(".json", ignoreCase = true) -> "application/json"
                filePath.endsWith(".jpg", ignoreCase = true) ||
                    filePath.endsWith(".jpeg", ignoreCase = true) -> "image/jpeg"
                filePath.endsWith(".png", ignoreCase = true) -> "image/png"
                filePath.endsWith(".svg", ignoreCase = true) -> "image/svg+xml"
                filePath.endsWith(".webp", ignoreCase = true) -> "image/webp"
                filePath.endsWith(".woff2", ignoreCase = true) -> "font/woff2"
                else -> "application/octet-stream"
            }
        }
    }
}
