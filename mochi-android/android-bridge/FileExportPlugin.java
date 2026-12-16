package com.mochi.workbench;

import android.content.ContentValues;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name = "FileExport")
public class FileExportPlugin extends Plugin {
    @PluginMethod
    public void save(PluginCall call) {
        String filename = call.getString("filename");
        String content = call.getString("content");
        if (filename == null || filename.trim().isEmpty()) filename = "mochi-workbench-backup.json";
        filename = new File(filename).getName().replaceAll("[^A-Za-z0-9._-]", "_");
        if (content == null) { call.reject("Backup content is empty."); return; }
        try {
            JSObject result = new JSObject();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentValues values = new ContentValues();
                values.put(MediaStore.MediaColumns.DISPLAY_NAME, filename);
                values.put(MediaStore.MediaColumns.MIME_TYPE, "application/json");
                values.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/MochiWorkbench");
                values.put(MediaStore.MediaColumns.IS_PENDING, 1);
                Uri uri = getContext().getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                if (uri == null) throw new IllegalStateException("Could not create the backup file.");
                try (OutputStream output = getContext().getContentResolver().openOutputStream(uri)) {
                    if (output == null) throw new IllegalStateException("Could not open the backup file.");
                    output.write(content.getBytes(StandardCharsets.UTF_8)); output.flush();
                }
                ContentValues completed = new ContentValues(); completed.put(MediaStore.MediaColumns.IS_PENDING, 0);
                getContext().getContentResolver().update(uri, completed, null, null);
                result.put("uri", uri.toString()); result.put("location", "下载/MochiWorkbench");
            } else {
                File directory = getContext().getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                if (directory == null) throw new IllegalStateException("App storage is unavailable.");
                if (!directory.exists() && !directory.mkdirs()) throw new IllegalStateException("Could not create app storage.");
                File target = new File(directory, filename);
                try (FileOutputStream output = new FileOutputStream(target)) { output.write(content.getBytes(StandardCharsets.UTF_8)); output.flush(); }
                result.put("uri", target.getAbsolutePath()); result.put("location", "应用专属存储/Download");
            }
            result.put("fileName", filename); call.resolve(result);
        } catch (Exception error) { call.reject("Backup could not be saved: " + error.getMessage(), error); }
    }
}
