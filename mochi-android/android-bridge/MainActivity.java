package com.mochi.workbench;
import android.os.Bundle;
import android.graphics.Color;
import android.view.View;
import android.view.WindowManager;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
 @Override public void onCreate(Bundle savedInstanceState) {
  registerPlugin(FileExportPlugin.class);
  super.onCreate(savedInstanceState);
  WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
  getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
  View content=findViewById(android.R.id.content);
  content.setBackgroundColor(Color.rgb(248,245,241));
  WindowInsetsControllerCompat bars=WindowCompat.getInsetsController(getWindow(),content);
  bars.setAppearanceLightStatusBars(true);bars.setAppearanceLightNavigationBars(true);
  ViewCompat.setOnApplyWindowInsetsListener(content,(view,insets)->{
   Insets safe=insets.getInsets(WindowInsetsCompat.Type.systemBars()|WindowInsetsCompat.Type.displayCutout());
   Insets keyboard=insets.getInsets(WindowInsetsCompat.Type.ime());
   view.setPadding(safe.left,safe.top,safe.right,Math.max(safe.bottom,keyboard.bottom));
   return WindowInsetsCompat.CONSUMED;
  });
  ViewCompat.requestApplyInsets(content);
 }
}
