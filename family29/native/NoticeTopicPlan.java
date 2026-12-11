package com.ritmocasa.appdemo;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** Pure topic reconciliation: complete one SDK operation, then recompute from the current account. */
final class NoticeTopicPlan {
    static final String GENERAL = "avisos_generales";
    static final String LEVEL_PREFIX = "avisos_nivel_";
    private NoticeTopicPlan() { }
    static List<String> desired(boolean eligible, List<String> levels) {
        if (!eligible) return Collections.emptyList();
        List<String> result = new ArrayList<>(); result.add(GENERAL);
        List<String> valid = SchoolLevels.fromClaims(levels);
        if (valid != null) for (String level : valid) result.add(LEVEL_PREFIX + level);
        return result;
    }
    static boolean validTopic(String value) {
        return GENERAL.equals(value) || (value != null && value.startsWith(LEVEL_PREFIX)
            && SchoolLevels.CANONICAL.contains(value.substring(LEVEL_PREFIX.length())));
    }
    static String firstRemoval(List<String> observed, List<String> desired) {
        for (String topic : observed) if (!desired.contains(topic)) return topic;
        return null;
    }
    static String firstAddition(List<String> observed, List<String> desired) {
        for (String topic : desired) if (!observed.contains(topic)) return topic;
        return null;
    }
}
