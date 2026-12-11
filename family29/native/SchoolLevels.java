package com.ritmocasa.appdemo;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collection;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/** Canonical school levels, administered by the school; no child names are needed for routing. */
final class SchoolLevels {
    static final List<String> CANONICAL = Collections.unmodifiableList(Arrays.asList(
        "prekinder", "kinder", "basico_1", "basico_2", "basico_3", "basico_4",
        "basico_5", "basico_6", "basico_7", "basico_8", "medio_1", "medio_2", "medio_3", "medio_4"));
    private SchoolLevels() { }

    /** Null means missing or malformed. An explicit empty claim list is valid but cannot target a level. */
    static List<String> fromClaims(Object raw) {
        if (!(raw instanceof Collection<?>)) return null;
        Collection<?> values = (Collection<?>) raw;
        if (values.size() > CANONICAL.size()) return null;
        Set<String> unique = new HashSet<>();
        for (Object value : values) {
            if (!(value instanceof String) || !CANONICAL.contains(value)) return null;
            unique.add((String) value);
        }
        List<String> ordered = new ArrayList<>();
        for (String level : CANONICAL) if (unique.contains(level)) ordered.add(level);
        return Collections.unmodifiableList(ordered);
    }

    /** FCM values are strings. Accept only a JSON array of literal canonical IDs, never labels or escapes. */
    static List<String> parseData(String raw) {
        if (raw == null) return Collections.emptyList();
        String text = raw.trim();
        if (text.length() < 3 || text.length() > 512 || text.charAt(0) != '[' || text.charAt(text.length()-1) != ']') return null;
        String body = text.substring(1,text.length()-1).trim();
        if (body.isEmpty()) return null;
        String[] parts = body.split(",", -1);
        if (parts.length > CANONICAL.size()) return null;
        List<String> values = new ArrayList<>();
        for (String part : parts) {
            String value = part.trim();
            if (value.length() < 3 || value.charAt(0) != '"' || value.charAt(value.length()-1) != '"') return null;
            value = value.substring(1,value.length()-1);
            if (!CANONICAL.contains(value)) return null;
            values.add(value);
        }
        return fromClaims(values);
    }

    static String toData(Collection<String> raw) {
        List<String> values = fromClaims(raw);
        if (values == null) throw new IllegalArgumentException("Invalid school levels");
        StringBuilder result = new StringBuilder("[");
        for (String value : values) {
            if (result.length()>1) result.append(',');
            result.append('"').append(value).append('"');
        }
        return result.append(']').toString();
    }
    static boolean intersects(Collection<String> left, Collection<String> right) {
        if (left == null || right == null) return false;
        for (String value : left) if (right.contains(value)) return true;
        return false;
    }
}
