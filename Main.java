package co.andre.mesero;
import android.app.*;
import android.content.*;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.FrameLayout;
import org.json.*;

public class Main extends Activity {
    private WebView web;
    private static final String CHANNEL="pendientes";
    public void onCreate(Bundle state){
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        FrameLayout root=new FrameLayout(this);
        root.setBackgroundColor(0xff083d32);
        web=new WebView(this);
        root.addView(web);
        if(Build.VERSION.SDK_INT>=35){
            root.setOnApplyWindowInsetsListener((v,insets)->{
                android.graphics.Insets i=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(i.left,i.top,i.right,i.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(root);
        WebSettings settings=web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        web.setWebViewClient(new WebViewClient(){
            @Override public void onPageFinished(WebView view,String url){
                view.evaluateJavascript("document.querySelector('#page').innerText.includes('Nueva mesa') && menu.length===210 && !!window.Device",
                    ok->android.util.Log.i("MeseroStartup","Service ready="+ok));
            }
            @Override public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest r){return true;}
        });
        web.setWebChromeClient(new WebChromeClient());
        web.addJavascriptInterface(new Bridge(),"Device");
        web.loadUrl("file:///android_asset/index.html");
        getSystemService(NotificationManager.class).createNotificationChannel(
            new NotificationChannel(CHANNEL,"Pendientes de servicio",NotificationManager.IMPORTANCE_HIGH));
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("window.goBack ? goBack() : false",value->{
            if(!"true".equals(value)) moveTaskToBack(true);
        });
    }
    public class Bridge{
        @JavascriptInterface public String read(){return getSharedPreferences("local",0).getString("orders","");}
        @JavascriptInterface public boolean write(String data){
            return getSharedPreferences("local",0).edit().putString("orders",data).commit();
        }
        @JavascriptInterface public void permit(){
            if(Build.VERSION.SDK_INT>=33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=0)
                runOnUiThread(()->requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},1));
        }
        @JavascriptInterface public void schedule(String alarms){
            getSharedPreferences("local",0).edit().putString("next",alarms).apply();
            getSystemService(NotificationManager.class).cancel(1);
            Reminder.process(Main.this,false);
        }
    }
    public static class Reminder extends BroadcastReceiver{
        public void onReceive(Context c, Intent intent){process(c,true);}
        static synchronized void process(Context c, boolean fire){
            AlarmManager am=c.getSystemService(AlarmManager.class);
            PendingIntent alarm=PendingIntent.getBroadcast(c,0,new Intent(c,Reminder.class),PendingIntent.FLAG_IMMUTABLE);
            am.cancel(alarm);
            try{
                long now=System.currentTimeMillis(),next=Long.MAX_VALUE;
                StringBuilder tables=new StringBuilder();
                JSONObject map=new JSONObject(c.getSharedPreferences("local",0).getString("next","{}"));
                for(int t=1;t<=29;t++){
                    long time=map.optLong(""+t,0);
                    if(time<=0)continue;
                    if(time<=now){
                        if(tables.length()>0)tables.append(", ");
                        tables.append(t);
                        time=now+600000;
                    }
                    next=Math.min(next,time);
                }
                if(next<Long.MAX_VALUE)am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,next,alarm);
                if(fire && tables.length()>0){
                    PendingIntent open=PendingIntent.getActivity(c,1,new Intent(c,Main.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP),PendingIntent.FLAG_IMMUTABLE);
                    c.getSystemService(NotificationManager.class).notify(1,new Notification.Builder(c,CHANNEL)
                        .setSmallIcon(android.R.drawable.ic_lock_idle_alarm).setContentTitle("Servicio pendiente")
                        .setContentText("Revisa las mesas "+tables).setAutoCancel(true).setContentIntent(open).build());
                }
            }catch(JSONException|SecurityException ignored){}
        }
    }
}
