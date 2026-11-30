package io.github.quantiverse.app;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // BridgeActivity switches from the launch theme to AppTheme.NoActionBar inside onCreate, so
        // edge-to-edge must be enabled afterwards (enabling it earlier installs the launch theme's decor).
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}
