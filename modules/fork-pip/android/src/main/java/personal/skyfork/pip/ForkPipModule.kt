package personal.skyfork.pip

import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class ForkPipModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ForkPip")

    Function("isSupported") {
      val packageManager = appContext.reactContext?.packageManager
      Build.VERSION.SDK_INT >= Build.VERSION_CODES.O &&
        packageManager?.hasSystemFeature(PackageManager.FEATURE_PICTURE_IN_PICTURE) == true
    }

    Function("open") { url: String, positionSeconds: Double, width: Int, height: Int, title: String ->
      val activity = appContext.currentActivity ?: throw Exceptions.MissingActivity()
      activity.startActivity(
        Intent(activity, ForkPipActivity::class.java).apply {
          addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_NO_ANIMATION)
          putExtra(ForkPipActivity.EXTRA_URL, url)
          putExtra(ForkPipActivity.EXTRA_POSITION_MS, (positionSeconds * 1000).toLong())
          putExtra(ForkPipActivity.EXTRA_WIDTH, width)
          putExtra(ForkPipActivity.EXTRA_HEIGHT, height)
          putExtra(ForkPipActivity.EXTRA_TITLE, title)
        }
      )
    }
  }
}
