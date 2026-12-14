package com.ritmocasa.appdemo;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Base64;
import java.util.Collections;
import java.util.List;

/** Signed child memberships. Course and modality always belong to the same child. No names are stored. */
final class SchoolStudents {
    static final int MAX_STUDENTS = 12;
    static final String TOPIC_PREFIX = "avisos_grupo_v1_";
    static final List<String> MODALITIES = Collections.unmodifiableList(Arrays.asList(
        "personalizada", "personalizada_bilingue", "live_class", "live_class_tarde", "off_class"));

    static final class Student {
        final String levelId;
        final String modalityId;
        private Student(String levelId, String modalityId) { this.levelId=levelId;this.modalityId=modalityId; }
    }
    static final class Audience {
        final List<String> levels;
        final List<String> modalities;
        private Audience(List<String> levels,List<String> modalities) { this.levels=levels;this.modalities=modalities; }
        boolean matches(List<Student> students) {
            if(students==null)return false;
            for(Student student:students)
                if((levels.isEmpty()||levels.contains(student.levelId))&&modalities.contains(student.modalityId))return true;
            return false;
        }
        String toData() { return "["+strings(levels)+","+strings(modalities)+"]"; }
    }
    private SchoolStudents() { }

    /** Null is unknown. A verified empty array is known, with no enrolled children. Twins remain separate tuples. */
    static List<Student> fromClaims(Object raw) {
        if(!(raw instanceof List<?>))return null;
        List<?> values=(List<?>)raw;if(values.size()>MAX_STUDENTS)return null;
        List<Student> students=new ArrayList<>();
        for(Object value:values){
            if(!(value instanceof List<?>))return null;
            List<?> tuple=(List<?>)value;
            if(tuple.size()!=2||!(tuple.get(0) instanceof String)||!(tuple.get(1) instanceof String))return null;
            String level=(String)tuple.get(0),mode=(String)tuple.get(1);
            if(!SchoolLevels.CANONICAL.contains(level)||!MODALITIES.contains(mode))return null;
            students.add(new Student(level,mode));
        }
        return Collections.unmodifiableList(students);
    }

    /** A valid child claim is authoritative even if an administrator left an older level claim behind. */
    static List<String> levelsFor(List<String> legacy,List<Student> students) {
        if(students==null)return SchoolLevels.fromClaims(legacy);
        List<String> levels=new ArrayList<>();
        for(String level:SchoolLevels.CANONICAL)
            for(Student student:students)if(level.equals(student.levelId)){levels.add(level);break;}
        return Collections.unmodifiableList(levels);
    }

    /** Strict bounded ASCII JSON for the private cache. No escapes, objects, coercion or inferred modality. */
    static List<Student> parseData(String raw) {
        try {
            Cursor json=new Cursor(raw);List<List<String>> tuples=new ArrayList<>();json.expect('[');
            if(!json.take(']')){
                do { if(tuples.size()==MAX_STUDENTS)return null;tuples.add(json.array(2)); } while(json.take(','));
                json.expect(']');
            }
            json.end();return fromClaims(tuples);
        }catch(IllegalArgumentException invalid){return null;}
    }
    static String toData(List<Student> students) {
        if(students==null||students.size()>MAX_STUDENTS)throw new IllegalArgumentException("Invalid students");
        StringBuilder out=new StringBuilder("[");
        for(Student student:students){
            if(student==null||!SchoolLevels.CANONICAL.contains(student.levelId)||!MODALITIES.contains(student.modalityId))throw new IllegalArgumentException("Invalid student");
            if(out.length()>1)out.append(',');out.append("[\"").append(student.levelId).append("\",\"").append(student.modalityId).append("\"]");
        }
        return out.append(']').toString();
    }

    /** Notice wire contract: [levels[],modalities[]]. Empty levels means all courses; a mode is required. */
    static Audience parseAudience(String raw) {
        try {
            Cursor json=new Cursor(raw);json.expect('[');List<String> levels=json.array(SchoolLevels.CANONICAL.size());
            json.expect(',');List<String> modes=json.array(MODALITIES.size());json.expect(']');json.end();
            if(modes.isEmpty()||!SchoolLevels.CANONICAL.containsAll(levels)||!MODALITIES.containsAll(modes))return null;
            return new Audience(ordered(levels,SchoolLevels.CANONICAL),ordered(modes,MODALITIES));
        }catch(IllegalArgumentException invalid){return null;}
    }
    static String topic(String level,String modality) {
        if(level==null||(!level.isEmpty()&&!SchoolLevels.CANONICAL.contains(level))||!MODALITIES.contains(modality))throw new IllegalArgumentException("Invalid student topic");
        String pair="[\""+level+"\",\""+modality+"\"]";
        return TOPIC_PREFIX+Base64.getUrlEncoder().withoutPadding().encodeToString(pair.getBytes(StandardCharsets.US_ASCII));
    }
    static boolean validTopic(String topic) {
        if(topic==null||!topic.startsWith(TOPIC_PREFIX)||topic.length()>128)return false;
        try {
            String suffix=topic.substring(TOPIC_PREFIX.length());
            String raw=new String(Base64.getUrlDecoder().decode(suffix),StandardCharsets.US_ASCII);
            Cursor json=new Cursor(raw);List<String> pair=json.array(2);json.end();
            return pair.size()==2&&topic.equals(topic(pair.get(0),pair.get(1)));
        }catch(IllegalArgumentException invalid){return false;}
    }
    private static List<String> ordered(List<String> values,List<String> catalogue) {
        List<String> ordered=new ArrayList<>();for(String value:catalogue)if(values.contains(value))ordered.add(value);
        return Collections.unmodifiableList(ordered);
    }
    private static String strings(List<String> values) {
        StringBuilder out=new StringBuilder("[");for(String value:values){if(out.length()>1)out.append(',');out.append('"').append(value).append('"');}return out.append(']').toString();
    }
    /** Only the tiny literal-string JSON grammar needed for canonical identifiers is accepted. */
    private static final class Cursor {
        private final String text;private int at;
        Cursor(String raw) { if(raw==null||raw.length()>2048)throw new IllegalArgumentException();text=raw; }
        void space(){while(at<text.length()&&(text.charAt(at)==' '||text.charAt(at)=='\t'||text.charAt(at)=='\r'||text.charAt(at)=='\n'))at++;}
        boolean take(char wanted){space();if(at<text.length()&&text.charAt(at)==wanted){at++;return true;}return false;}
        void expect(char wanted){if(!take(wanted))throw new IllegalArgumentException();}
        List<String> array(int max){
            expect('[');List<String> out=new ArrayList<>();if(take(']'))return out;
            do {if(out.size()==max)throw new IllegalArgumentException();out.add(string());}while(take(','));expect(']');return out;
        }
        String string(){
            expect('"');int start=at;
            while(at<text.length()&&text.charAt(at)!='"'){
                char c=text.charAt(at++);if(!((c>='a'&&c<='z')||(c>='0'&&c<='9')||c=='_'))throw new IllegalArgumentException();
            }
            if(at>=text.length())throw new IllegalArgumentException();String value=text.substring(start,at);at++;return value;
        }
        void end(){space();if(at!=text.length())throw new IllegalArgumentException();}
    }
}
