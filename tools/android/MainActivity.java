package com.mauerer.barricada1815;

import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.DisplayCutout;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowManager;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import java.util.Locale;

// Form Square!: tela cheia de verdade (sem a barra de navegação e sem a faixa preta do recorte da câmera); o jogo desenha
// até a borda e o HUD se afasta do recorte pelas variáveis --sa-left/right/top/bottom, que esta atividade passa à página.
// A música do menu toca sem esperar um gesto (o WebView pede um, por padrão, para cada play()).
public class MainActivity extends BridgeActivity {
  private float sl = 0, sr = 0, st = 0, sb = 0;
  private final Handler h = new Handler(Looper.getMainLooper());

  @Override
  public void onCreate(Bundle b) {
    super.onCreate(b);
    if (Build.VERSION.SDK_INT >= 28) {
      WindowManager.LayoutParams lp = getWindow().getAttributes();
      lp.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
      getWindow().setAttributes(lp);
    }
    try { getBridge().getWebView().getSettings().setMediaPlaybackRequiresUserGesture(false); } catch (Exception e) { }
    imersivo();
    final View dv = getWindow().getDecorView();
    dv.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
      @Override public WindowInsets onApplyWindowInsets(View v, WindowInsets ins) { guarda(ins); return v.onApplyWindowInsets(ins); }
    });
    for (int t : new int[] { 800, 2500, 6000, 12000 }) h.postDelayed(new Runnable() { public void run() { manda(); } }, t);
  }

  @Override public void onResume() { super.onResume(); imersivo(); h.postDelayed(new Runnable() { public void run() { manda(); } }, 400); }

  @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) imersivo(); }

  @SuppressWarnings("deprecation")
  private void imersivo() {
    View d = getWindow().getDecorView();
    d.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
      | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
  }

  private void guarda(WindowInsets ins) {
    if (Build.VERSION.SDK_INT < 28 || ins == null) return;
    DisplayCutout c = ins.getDisplayCutout();
    float d = getResources().getDisplayMetrics().density;
    if (c != null) { sl = c.getSafeInsetLeft() / d; sr = c.getSafeInsetRight() / d; st = c.getSafeInsetTop() / d; sb = c.getSafeInsetBottom() / d; }
    else { sl = sr = st = sb = 0; }
    manda();
  }

  private void manda() {
    try {
      final WebView w = getBridge().getWebView();
      if (w == null) return;
      final String js = String.format(Locale.US,
        "(function(s){s.setProperty('--sa-left','%.1fpx');s.setProperty('--sa-right','%.1fpx');s.setProperty('--sa-top','%.1fpx');s.setProperty('--sa-bottom','%.1fpx');window.dispatchEvent(new Event('resize'))})(document.documentElement.style)",
        sl, sr, st, sb);
      w.post(new Runnable() { public void run() { w.evaluateJavascript(js, null); } });
    } catch (Exception e) { }
  }
}
