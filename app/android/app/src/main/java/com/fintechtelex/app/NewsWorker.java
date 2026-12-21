package com.fintechtelex.app;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import android.text.Html;
import androidx.annotation.NonNull;
import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;
import androidx.work.Constraints;
import androidx.work.ExistingPeriodicWorkPolicy;
import androidx.work.NetworkType;
import androidx.work.PeriodicWorkRequest;
import androidx.work.WorkManager;
import androidx.work.Worker;
import androidx.work.WorkerParameters;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.TimeUnit;
import org.json.JSONArray;
import org.json.JSONObject;

/** Checks fintechtelex.com for new stories and shows a breaking-news alert. No personal data is sent. */
public class NewsWorker extends Worker {
    static final String EXTRA_POST_ID = "ft_post_id";
    static final String CHANNEL_ID = "breaking_news";
    private static final String WORK_NAME = "ft_news_check";
    private static final String FEED = "https://fintechtelex.com/wp-json/wp/v2/posts?per_page=1&_fields=id,title";

    public NewsWorker(@NonNull Context c, @NonNull WorkerParameters p) { super(c, p); }

    static void schedule(Context ctx) {
        createChannel(ctx);
        Constraints cons = new Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build();
        PeriodicWorkRequest req = new PeriodicWorkRequest.Builder(NewsWorker.class, 30, TimeUnit.MINUTES)
                .setConstraints(cons).build();
        WorkManager.getInstance(ctx).enqueueUniquePeriodicWork(WORK_NAME, ExistingPeriodicWorkPolicy.KEEP, req);
    }

    static void createChannel(Context ctx) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel ch = new NotificationChannel(CHANNEL_ID, "Breaking news", NotificationManager.IMPORTANCE_DEFAULT);
            ch.setDescription("Alerts when Fintech Telex publishes a new story");
            NotificationManager nm = ctx.getSystemService(NotificationManager.class);
            if (nm != null) nm.createNotificationChannel(ch);
        }
    }

    @NonNull
    @Override
    public Result doWork() {
        Context ctx = getApplicationContext();
        SharedPreferences cap = ctx.getSharedPreferences("CapacitorStorage", Context.MODE_PRIVATE);
        if ("off".equals(cap.getString("notify", "on"))) return Result.success();
        SharedPreferences sp = ctx.getSharedPreferences("ft_news", Context.MODE_PRIVATE);
        HttpURLConnection con = null;
        try {
            con = (HttpURLConnection) new URL(FEED).openConnection();
            con.setConnectTimeout(15000);
            con.setReadTimeout(15000);
            con.setRequestProperty("Accept", "application/json");
            con.setRequestProperty("User-Agent", "FintechTelexApp/2.0 (Android)");
            if (con.getResponseCode() != 200) return Result.retry();
            StringBuilder sb = new StringBuilder();
            try (BufferedReader r = new BufferedReader(new InputStreamReader(con.getInputStream(), "UTF-8"))) {
                String line; while ((line = r.readLine()) != null) sb.append(line);
            }
            JSONArray arr = new JSONArray(sb.toString());
            if (arr.length() == 0) return Result.success();
            JSONObject p = arr.getJSONObject(0);
            int id = p.getInt("id");
            String title = Html.fromHtml(p.getJSONObject("title").getString("rendered"), Html.FROM_HTML_MODE_LEGACY).toString();
            int last = sp.getInt("last_id", 0);
            sp.edit().putInt("last_id", Math.max(last, id)).apply();
            if (last == 0 || id <= last) return Result.success(); // first run sets a baseline only
            notify(ctx, id, title);
            return Result.success();
        } catch (Exception e) {
            return Result.retry();
        } finally {
            if (con != null) con.disconnect();
        }
    }

    private static void notify(Context ctx, int id, String title) {
        if (Build.VERSION.SDK_INT >= 33 && ContextCompat.checkSelfPermission(ctx, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return;
        createChannel(ctx);
        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        open.putExtra(EXTRA_POST_ID, id);
        PendingIntent pi = PendingIntent.getActivity(ctx, id, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder b = new NotificationCompat.Builder(ctx, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_stat_notify)
                .setColor(0xFF1E8A96)
                .setContentTitle("Fintech Telex")
                .setContentText(title)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(title))
                .setContentIntent(pi)
                .setAutoCancel(true)
                .setPriority(NotificationCompat.PRIORITY_DEFAULT);
        try { NotificationManagerCompat.from(ctx).notify(id, b.build()); } catch (SecurityException ignored) { }
    }
}
