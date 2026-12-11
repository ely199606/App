package com.ritmocasa.appdemo;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.RectF;
import android.graphics.Typeface;
import android.widget.TextView;

/** Lays out the original school logo without redrawing or distorting its artwork. */
final class SchoolBrand {
    private SchoolBrand() {}

    /** Formal typography for school-owned explanatory notices, without altering Android system dialogs. */
    static void formalText(TextView view, boolean heading) {
        view.setTypeface(Typeface.create("serif", heading ? Typeface.BOLD : Typeface.NORMAL));
        view.setTextSize(heading ? 20 : 18);
    }

    static Bitmap largeIcon(Context context) {
        Bitmap source = BitmapFactory.decodeResource(context.getResources(), R.drawable.colegio_logo);
        final int size = 256;
        final float padding = 20f;
        Bitmap result = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(result);
        canvas.drawColor(Color.WHITE);
        if (source != null && source.getWidth() > 0 && source.getHeight() > 0) {
            float scale = Math.min((size - 2 * padding) / source.getWidth(),
                    (size - 2 * padding) / source.getHeight());
            float width = source.getWidth() * scale;
            float height = source.getHeight() * scale;
            RectF target = new RectF((size - width) / 2f, (size - height) / 2f,
                    (size + width) / 2f, (size + height) / 2f);
            Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG);
            canvas.drawBitmap(source, null, target, paint);
        }
        return result;
    }
}
