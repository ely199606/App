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
        return desired(eligible,levels,null);
    }
    static List<String> desired(boolean eligible, List<String> levels, List<SchoolStudents.Student> students) {
        if (!eligible) return Collections.emptyList();
        List<String> result = new ArrayList<>(); result.add(GENERAL);
        List<String> valid = SchoolStudents.levelsFor(levels,students);
        if (valid != null) for (String level : valid) result.add(LEVEL_PREFIX + level);
        if(students!=null)for(SchoolStudents.Student student:students){
            String all=SchoolStudents.topic("",student.modalityId),course=SchoolStudents.topic(student.levelId,student.modalityId);
            if(!result.contains(all))result.add(all);
            if(!result.contains(course))result.add(course);
        }
        return result;
    }
    static boolean validTopic(String value) {
        return GENERAL.equals(value) || SchoolStudents.validTopic(value) || (value != null && value.startsWith(LEVEL_PREFIX)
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
