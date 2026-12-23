package personal.skyfork.pip

import android.app.Activity
import android.app.PictureInPictureParams
import android.content.Intent
import android.content.res.Configuration
import android.os.Build
import android.os.Bundle
import android.util.Rational
import android.view.ViewGroup
import android.widget.Toast
import androidx.annotation.OptIn
import androidx.annotation.RequiresApi
import androidx.media3.common.AudioAttributes
import androidx.media3.common.C
import androidx.media3.common.MediaItem
import androidx.media3.common.MediaMetadata
import androidx.media3.common.PlaybackException
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.session.MediaSession
import androidx.media3.ui.PlayerView

/**
 * Plays one video in a picture-in-picture window. It has its own player, so it
 * keeps going when the post it came from scrolls out of the feed.
 *
 * Tapping "expand" turns it into an ordinary full-screen player.
 */
@OptIn(UnstableApi::class)
class ForkPipActivity : Activity() {
  companion object {
    const val EXTRA_URL = "url"
    const val EXTRA_POSITION_MS = "positionMs"
    const val EXTRA_WIDTH = "width"
    const val EXTRA_HEIGHT = "height"
    const val EXTRA_TITLE = "title"

    // Android rejects anything more extreme than 2.39:1 either way.
    private const val MAX_RATIO = 2.39
  }

  private var player: ExoPlayer? = null
  private var mediaSession: MediaSession? = null
  private var playerView: PlayerView? = null
  private var aspectRatio = Rational(16, 9)
  private var videoTitle = ""

  /** Set on launch: shrink as soon as Android allows it. */
  private var enterOnResume = false
  private var isStarted = false
  private var leftPip = false
  private var resumeOnStart = false

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)

    val player = ExoPlayer.Builder(this)
      // Pauses for calls and other players, and pauses them when this starts.
      .setAudioAttributes(
        AudioAttributes.Builder()
          .setUsage(C.USAGE_MEDIA)
          .setContentType(C.AUDIO_CONTENT_TYPE_MOVIE)
          .build(),
        true
      )
      .setHandleAudioBecomingNoisy(true)
      .build()
    player.addListener(object : Player.Listener {
      override fun onIsPlayingChanged(isPlaying: Boolean) {
        playerView?.keepScreenOn = isPlaying
      }

      override fun onPlayerError(error: PlaybackException) {
        Toast.makeText(applicationContext, R.string.fork_pip_error, Toast.LENGTH_SHORT).show()
        finishAndRemoveTask()
      }
    })
    this.player = player

    // The system draws the play/pause button in the small window from this.
    mediaSession = MediaSession.Builder(this, player).setId("fork-pip").build()

    val playerView = PlayerView(this).apply {
      layoutParams = ViewGroup.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT,
        ViewGroup.LayoutParams.MATCH_PARENT
      )
      useController = false
      setShowNextButton(false)
      setShowPreviousButton(false)
      setShowSubtitleButton(true)
      fitsSystemWindows = true
      this.player = player
    }
    this.playerView = playerView
    setContentView(playerView)

    load(intent)
  }

  override fun onNewIntent(intent: Intent) {
    super.onNewIntent(intent)
    setIntent(intent)
    load(intent)
  }

  private fun load(intent: Intent) {
    val url = intent.getStringExtra(EXTRA_URL)
    val player = player
    if (url == null || player == null) {
      finishAndRemoveTask()
      return
    }
    videoTitle = intent.getStringExtra(EXTRA_TITLE).orEmpty()
    aspectRatio = clampRatio(
      intent.getIntExtra(EXTRA_WIDTH, 16),
      intent.getIntExtra(EXTRA_HEIGHT, 9)
    )
    player.setMediaItem(
      MediaItem.Builder()
        .setUri(url)
        .setMediaMetadata(MediaMetadata.Builder().setTitle(videoTitle).build())
        .build(),
      intent.getLongExtra(EXTRA_POSITION_MS, 0L).coerceAtLeast(0L)
    )
    player.prepare()
    player.play()
    enterOnResume = true
    leftPip = false
  }

  private fun clampRatio(width: Int, height: Int): Rational {
    if (width <= 0 || height <= 0) return Rational(16, 9)
    val ratio = width.toDouble() / height
    return when {
      ratio > MAX_RATIO -> Rational(238, 100)
      ratio < 1 / MAX_RATIO -> Rational(100, 238)
      else -> Rational(width, height)
    }
  }

  @RequiresApi(Build.VERSION_CODES.O)
  private fun pipParams(): PictureInPictureParams =
    PictureInPictureParams.Builder()
      .setAspectRatio(aspectRatio)
      .apply {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
          setAutoEnterEnabled(true)
          setSeamlessResizeEnabled(true)
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
          setTitle(videoTitle)
        }
      }
      .build()

  private fun enterPip() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O || isFinishing) return
    val entered = try {
      enterPictureInPictureMode(pipParams())
    } catch (e: IllegalStateException) {
      false
    }
    // Turned off for this app in system settings: play full screen instead.
    if (!entered) playerView?.useController = true
  }

  override fun onPostResume() {
    super.onPostResume()
    leftPip = false
    if (enterOnResume) {
      enterOnResume = false
      window.decorView.post { enterPip() }
    }
  }

  override fun onUserLeaveHint() {
    super.onUserLeaveHint()
    // Android 12+ does this by itself (setAutoEnterEnabled).
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S && player?.isPlaying == true) {
      enterPip()
    }
  }

  override fun onPictureInPictureModeChanged(
    isInPictureInPictureMode: Boolean,
    newConfig: Configuration
  ) {
    super.onPictureInPictureModeChanged(isInPictureInPictureMode, newConfig)
    playerView?.useController = !isInPictureInPictureMode
    if (isInPictureInPictureMode) {
      leftPip = false
    } else if (isStarted) {
      // Expanded, or closed with onStop still to come.
      leftPip = true
    } else {
      // Closed with the X button.
      finishAndRemoveTask()
    }
  }

  override fun onStart() {
    super.onStart()
    isStarted = true
    if (resumeOnStart) {
      resumeOnStart = false
      player?.play()
    }
  }

  override fun onStop() {
    super.onStop()
    isStarted = false
    if (leftPip) {
      finishAndRemoveTask()
      return
    }
    // Screen off, or covered by something else.
    player?.let {
      resumeOnStart = it.playWhenReady
      it.pause()
    }
  }

  override fun onDestroy() {
    playerView?.player = null
    mediaSession?.release()
    mediaSession = null
    player?.release()
    player = null
    super.onDestroy()
  }
}
