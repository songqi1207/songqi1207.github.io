package com.mochi.workbench;
import android.app.*;
import android.content.*;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.Collections;

public class MainActivity extends Activity {
 private static final String LOCAL="https://appassets.androidplatform.net/assets/index.html";
 private static final int PICK=100,EXPORT=101,UNLOCK=102,LOCK_SETTING=103;
 private WebView web; private ValueCallback<Uri[]> picker; private String pendingBackup;
 private boolean requestedLock; private SharedPreferences privacy; private KeyguardManager keyguard;
 @Override public void onCreate(Bundle saved){
  super.onCreate(saved); privacy=getSharedPreferences("privacy",MODE_PRIVATE);keyguard=(KeyguardManager)getSystemService(KEYGUARD_SERVICE);
  getWindow().setStatusBarColor(0xfff8f5f1);getWindow().setNavigationBarColor(0xfffffdfa);getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
  web=new WebView(this);web.setBackgroundColor(0xfff8f5f1);web.setVisibility(View.INVISIBLE);setContentView(web);
  WebSettings w=web.getSettings();w.setJavaScriptEnabled(true);w.setDomStorageEnabled(true);w.setAllowFileAccess(false);w.setAllowContentAccess(true);w.setAllowFileAccessFromFileURLs(false);w.setAllowUniversalAccessFromFileURLs(false);w.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);w.setJavaScriptCanOpenWindowsAutomatically(false);w.setSupportMultipleWindows(false);w.setBlockNetworkLoads(true);
  WebView.setWebContentsDebuggingEnabled(false);web.addJavascriptInterface(new NativeBridge(),"MochiNative");
  web.setWebViewClient(new WebViewClient(){
   @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req){
    String url=req.getUrl().toString();if(url.equals(LOCAL)){try{return new WebResourceResponse("text/html","UTF-8",getAssets().open("index.html"));}catch(IOException ex){return denied();}}
    if(url.startsWith("data:")||url.startsWith("blob:"))return null;return denied();
   }
   @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){return !LOCAL.equals(req.getUrl().toString());}
   @Override public boolean shouldOverrideUrlLoading(WebView v,String url){return !LOCAL.equals(url);}
  });
  web.setWebChromeClient(new WebChromeClient(){
   @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams params){if(picker!=null)picker.onReceiveValue(null);picker=cb;try{startActivityForResult(params.createIntent(),PICK);}catch(ActivityNotFoundException ex){picker.onReceiveValue(null);picker=null;toast("未找到文件选择器");}return true;}
   @Override public boolean onJsConfirm(WebView v,String url,String msg,JsResult res){new AlertDialog.Builder(MainActivity.this).setMessage(msg).setPositiveButton("确认",(d,x)->res.confirm()).setNegativeButton("取消",(d,x)->res.cancel()).setOnCancelListener(d->res.cancel()).show();return true;}
  });
  if(privacy.getBoolean("lock",false)&&keyguard.isDeviceSecure())authenticate(UNLOCK);else{if(!keyguard.isDeviceSecure())privacy.edit().putBoolean("lock",false).apply();showApp();}
 }
 private WebResourceResponse denied(){return new WebResourceResponse("text/plain","UTF-8",403,"Forbidden",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));}
 private void showApp(){web.setVisibility(View.VISIBLE);web.loadUrl(LOCAL);}
 private void authenticate(int req){Intent i=keyguard.createConfirmDeviceCredentialIntent("麻薯工作台","验证手机屏幕锁");if(i==null){if(req==UNLOCK)finish();else toast("请先设置手机屏幕锁");return;}startActivityForResult(i,req);}
 private void toast(String s){runOnUiThread(()->Toast.makeText(this,s,Toast.LENGTH_LONG).show());}
 public final class NativeBridge{
  @JavascriptInterface public void saveBackup(String json,String name){runOnUiThread(()->{if(json==null||json.length()>50_000_000){toast("备份过大");return;}pendingBackup=json;Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE,name==null?"mochi-backup.json":name);try{startActivityForResult(i,EXPORT);}catch(ActivityNotFoundException ex){pendingBackup=null;toast("未找到文件保存器");}});}
  @JavascriptInterface public boolean isLockEnabled(){return privacy.getBoolean("lock",false);}
  @JavascriptInterface public boolean hasDeviceLock(){return keyguard.isDeviceSecure();}
  @JavascriptInterface public void requestLock(boolean enabled){runOnUiThread(()->{if(!keyguard.isDeviceSecure()){toast("请先设置手机屏幕锁");return;}requestedLock=enabled;authenticate(LOCK_SETTING);});}
 }
 @Override protected void onActivityResult(int req,int result,Intent data){super.onActivityResult(req,result,data);
  if(req==PICK){if(picker!=null){picker.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(result,data));picker=null;}return;}
  if(req==EXPORT){String backup=pendingBackup;pendingBackup=null;if(result==RESULT_OK&&data!=null&&data.getData()!=null&&backup!=null){try(OutputStream out=getContentResolver().openOutputStream(data.getData(),"wt")){if(out==null)throw new IOException();out.write(backup.getBytes(StandardCharsets.UTF_8));toast("备份已保存");}catch(Exception ex){toast("保存失败，请重试");}}return;}
  if(req==UNLOCK){if(result==RESULT_OK)showApp();else finish();return;}
  if(req==LOCK_SETTING&&result==RESULT_OK){privacy.edit().putBoolean("lock",requestedLock).apply();web.evaluateJavascript("window.mochiRefreshPrivacy && window.mochiRefreshPrivacy()",null);toast(requestedLock?"启动应用锁已启用":"启动应用锁已关闭");}
 }
 @Override public void onBackPressed(){web.evaluateJavascript("window.mochiNativeBack ? window.mochiNativeBack() : false",value->{if(!"true".equals(value))super.onBackPressed();});}
}
