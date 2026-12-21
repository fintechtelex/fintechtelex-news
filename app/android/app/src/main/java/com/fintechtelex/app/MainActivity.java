package com.fintechtelex.app;

import android.content.Intent;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        NewsWorker.schedule(this);
        handleIntent(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        handleIntent(intent);
    }

    private void handleIntent(Intent intent) {
        if (intent == null) return;
        final int postId = intent.getIntExtra(NewsWorker.EXTRA_POST_ID, 0);
        if (postId <= 0) return;
        intent.removeExtra(NewsWorker.EXTRA_POST_ID);
        final String js = "window.ftOpenPost ? window.ftOpenPost(" + postId + ") : (window.__pendingPostId=" + postId + ")";
        if (getBridge() != null && getBridge().getWebView() != null) {
            getBridge().getWebView().postDelayed(() -> getBridge().getWebView().evaluateJavascript(js, null), 600);
        }
    }
}
