package com.lusanstudios.essenceoilatlas;
import androidx.activity.ComponentActivity;
import androidx.activity.OnBackPressedCallback;
import android.os.Bundle;
import android.webkit.*;
import android.content.Intent;
import android.net.Uri;
import android.view.WindowInsets;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.Toast;
public class MainActivity extends ComponentActivity {
  private WebView web;
  private FrameLayout root;
  private boolean backPending;
  private int rendererRecoveries;
  @Override public void onCreate(Bundle state) {
    super.onCreate(state);
    root=new FrameLayout(this);
    // Android 15+ draws transparent system bars over this inset background.
    root.setBackgroundColor(0xff203b30);
    if(android.os.Build.VERSION.SDK_INT>=29)root.setForceDarkAllowed(false);
    setContentView(root);
    androidx.core.view.WindowInsetsControllerCompat barController=androidx.core.view.WindowCompat.getInsetsController(getWindow(),root);
    barController.setAppearanceLightStatusBars(false);
    barController.setAppearanceLightNavigationBars(false);
    root.setOnApplyWindowInsetsListener((v,insets)->{
      if(android.os.Build.VERSION.SDK_INT>=30){ android.graphics.Insets bars=insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime()); v.setPadding(bars.left,bars.top,bars.right,bars.bottom); }
      return insets;
    });
    root.requestApplyInsets();
    getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
      @Override public void handleOnBackPressed() {
        final WebView active=web;
        if(active==null || backPending) return;
        backPending=true;
        active.evaluateJavascript("window.atlasBack && window.atlasBack()", value -> {
          if(web!=active || isFinishing() || isDestroyed()) return;
          backPending=false;
          if (!"true".equals(value)) finish();
        });
      }
    });
    createWebView();
  }

  private void createWebView() {
    web=new WebView(this);
    web.setBackgroundColor(0xff203b30);
    if(android.os.Build.VERSION.SDK_INT>=29)web.setForceDarkAllowed(false);
    root.addView(web,new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,ViewGroup.LayoutParams.MATCH_PARENT));
    WebSettings settings=web.getSettings();
    if(android.os.Build.VERSION.SDK_INT>=33)settings.setAlgorithmicDarkeningAllowed(false);
    settings.setJavaScriptEnabled(true); settings.setDomStorageEnabled(true);
    settings.setAllowFileAccess(false); settings.setAllowContentAccess(false);
    settings.setAllowFileAccessFromFileURLs(false); settings.setAllowUniversalAccessFromFileURLs(false);
    settings.setBlockNetworkLoads(true); settings.setSupportMultipleWindows(false);
    web.setWebChromeClient(new WebChromeClient());
    web.setWebViewClient(new WebViewClient(){
      @Override public boolean onRenderProcessGone(WebView view,RenderProcessGoneDetail detail){
        // A terminated renderer cannot be reused. Recover once, then stop rather than loop.
        if(view!=web)return true;
        releaseWebView(view);
        backPending=false;
        if(!isFinishing()&&!isDestroyed()){
          if(rendererRecoveries++==0){
            Toast.makeText(MainActivity.this,"Se ha reiniciado el visor. Vuelve a abrir la ficha.",Toast.LENGTH_LONG).show();
            root.post(()->{if(web==null&&!isFinishing()&&!isDestroyed())createWebView();});
          }else{
            Toast.makeText(MainActivity.this,"No se pudo recuperar el visor. Vuelve a abrir la aplicación.",Toast.LENGTH_LONG).show();
            finish();
          }
        }
        return true;
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest request){
        Uri u=request.getUrl();
        if(request.isForMainFrame() && "https".equals(u.getScheme()) && ("www.poison.org".equals(u.getHost()) || "www.nccih.nih.gov".equals(u.getHost()) || "www.ema.europa.eu".equals(u.getHost()) || "pmc.ncbi.nlm.nih.gov".equals(u.getHost()) || "www.mdpi.com".equals(u.getHost()) || "www.anses.fr".equals(u.getHost()) || "www.sciencedirect.com".equals(u.getHost()) || "pubmed.ncbi.nlm.nih.gov".equals(u.getHost()) || "pubchem.ncbi.nlm.nih.gov".equals(u.getHost()) || "www.tandfonline.com".equals(u.getHost()) || "journals.sagepub.com".equals(u.getHost()) || "link.springer.com".equals(u.getHost()) || "www.spandidos-publications.com".equals(u.getHost()) || "onlinelibrary.wiley.com".equals(u.getHost()) || "www.fao.org".equals(u.getHost()) || "bioresources.cnr.ncsu.edu".equals(u.getHost()) || "www.ncbi.nlm.nih.gov".equals(u.getHost()) || "www.frontiersin.org".equals(u.getHost()) || "www.degruyterbrill.com".equals(u.getHost()) || "updatepublishing.com".equals(u.getHost()) || "powo.science.kew.org".equals(u.getHost()) || "www.tropicalplantresearch.com".equals(u.getHost()) || "www.tga.gov.au".equals(u.getHost()))){
          try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception e){Toast.makeText(MainActivity.this,"No hay navegador disponible",Toast.LENGTH_SHORT).show();}
        }
        return true;
      }
    });
    web.loadUrl("file:///android_asset/index.html");
  }
  private void releaseWebView(WebView view){
    if(web==view)web=null;
    if(view.getParent() instanceof ViewGroup)((ViewGroup)view.getParent()).removeView(view);
    view.destroy();
  }
  @Override protected void onDestroy(){
    backPending=false;
    if(web!=null)releaseWebView(web);
    super.onDestroy();
  }
}
