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
  @Override public void onCreate(Bundle state) {
    super.onCreate(state);
    FrameLayout root=new FrameLayout(this);
    web=new WebView(this);
    web.setBackgroundColor(0xff203b30);
    if(android.os.Build.VERSION.SDK_INT>=29){root.setForceDarkAllowed(false);web.setForceDarkAllowed(false);}
    root.addView(web,new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,ViewGroup.LayoutParams.MATCH_PARENT));
    setContentView(root);
    root.setOnApplyWindowInsetsListener((v,insets)->{
      if(android.os.Build.VERSION.SDK_INT>=30){ android.graphics.Insets bars=insets.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime()); v.setPadding(bars.left,bars.top,bars.right,bars.bottom); }
      return insets;
    });
    root.requestApplyInsets();
    WebSettings settings=web.getSettings();
    if(android.os.Build.VERSION.SDK_INT>=33)settings.setAlgorithmicDarkeningAllowed(false);
    settings.setJavaScriptEnabled(true); settings.setDomStorageEnabled(true);
    settings.setAllowFileAccess(false); settings.setAllowContentAccess(false);
    settings.setAllowFileAccessFromFileURLs(false); settings.setAllowUniversalAccessFromFileURLs(false);
    settings.setBlockNetworkLoads(true); settings.setSupportMultipleWindows(false);
    web.setWebChromeClient(new WebChromeClient());
    web.setWebViewClient(new WebViewClient(){
      @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest request){
        Uri u=request.getUrl();
        if(request.isForMainFrame() && "https".equals(u.getScheme()) && ("www.poison.org".equals(u.getHost()) || "www.nccih.nih.gov".equals(u.getHost()) || "www.ema.europa.eu".equals(u.getHost()) || "pmc.ncbi.nlm.nih.gov".equals(u.getHost()) || "www.mdpi.com".equals(u.getHost()) || "www.anses.fr".equals(u.getHost()) || "www.sciencedirect.com".equals(u.getHost()) || "pubmed.ncbi.nlm.nih.gov".equals(u.getHost()) || "pubchem.ncbi.nlm.nih.gov".equals(u.getHost()) || "www.tandfonline.com".equals(u.getHost()) || "journals.sagepub.com".equals(u.getHost()) || "link.springer.com".equals(u.getHost()) || "www.spandidos-publications.com".equals(u.getHost()) || "onlinelibrary.wiley.com".equals(u.getHost()) || "www.fao.org".equals(u.getHost()) || "bioresources.cnr.ncsu.edu".equals(u.getHost()) || "www.ncbi.nlm.nih.gov".equals(u.getHost()) || "www.frontiersin.org".equals(u.getHost()) || "www.degruyterbrill.com".equals(u.getHost()) || "updatepublishing.com".equals(u.getHost()) || "powo.science.kew.org".equals(u.getHost()) || "www.tropicalplantresearch.com".equals(u.getHost()) || "www.tga.gov.au".equals(u.getHost()))){
          try{startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(Exception e){Toast.makeText(MainActivity.this,"No hay navegador disponible",Toast.LENGTH_SHORT).show();}
        }
        return true;
      }
    });
    getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
      @Override public void handleOnBackPressed() {
        if (web == null) { finish(); return; }
        web.evaluateJavascript("window.atlasBack && window.atlasBack()", value -> { if (!"true".equals(value)) finish(); });
      }
    });
    web.loadUrl("file:///android_asset/index.html");
  }
  @Override protected void onDestroy(){if(web!=null){web.destroy();web=null;}super.onDestroy();}
}
