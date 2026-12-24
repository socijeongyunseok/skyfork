package personal.skyfork.splash

import android.content.res.Resources
import android.os.Build
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ForkSplashModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ForkSplash")

    // Android 12 on. The system remembers it by name, across restarts.
    Function("setTheme") { name: String? ->
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return@Function false
      val activity = appContext.currentActivity ?: throw Exceptions.MissingActivity()
      val id = if (name == null) {
        Resources.ID_NULL
      } else {
        activity.resources.getIdentifier(name, "style", activity.packageName)
      }
      if (name != null && id == Resources.ID_NULL) return@Function false
      activity.splashScreen.setSplashScreenTheme(id)
      return@Function true
    }
  }
}
