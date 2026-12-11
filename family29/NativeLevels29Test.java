package com.ritmocasa.appdemo;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;

/** Pure JVM checks; fixtures contain no production account, device token or credentials. */
public final class NativeLevels29Test {
    private static int checks;

    private static void check(boolean condition, String description) {
        checks++;
        if (!condition) throw new AssertionError(description);
    }

    private static Map<String, String> notice() {
        Map<String, String> data = new HashMap<>();
        data.put("schemaVersion", "1");
        data.put("id", "niveles:fixture-29");
        data.put("revision", "1");
        data.put("title", "Materiales de la próxima clase");
        data.put("body", "Se sugiere revisar los materiales.\nLa familia puede preparar sus preguntas.");
        data.put("category", "evaluaciones");
        data.put("publishedAt", "2026-12-09T10:00:00-03:00");
        return data;
    }

    private static void rejectAudience(String value) {
        Map<String, String> data = notice();
        data.put("audienceLevels", value);
        check(NoticeRecord.fromMap(data) == null, "Invalid audience must not become a general notice: " + value);
    }

    private static void rejectField(String key, String value) {
        Map<String, String> data = notice();
        data.put(key, value);
        check(NoticeRecord.fromMap(data) == null, "Existing validation remains strict: " + key);
    }

    public static void main(String[] args) {
        List<String> expected = Arrays.asList("prekinder", "kinder", "basico_1", "basico_2", "basico_3", "basico_4", "basico_5", "basico_6", "basico_7", "basico_8", "medio_1", "medio_2", "medio_3", "medio_4");
        check(SchoolLevels.CANONICAL.equals(expected), "All 14 canonical levels have a stable school order");
        check(SchoolLevels.fromClaims(null) == null, "Missing claim is unknown, never an inferred school level");
        check(SchoolLevels.fromClaims("basico_1") == null, "Claims must be a collection, not an untrusted string");
        check(SchoolLevels.fromClaims(29) == null, "Numbers are not a level collection");
        check(SchoolLevels.fromClaims(Collections.singletonMap("schoolLevels", "basico_1")) == null,
                "An object containing a level-looking value is not a verified collection");
        check(SchoolLevels.fromClaims(Arrays.asList("basico_4", "basico_1", "basico_4"))
                .equals(Arrays.asList("basico_1", "basico_4")), "Two children in different grades share one deduplicated, ordered membership");
        check(SchoolLevels.fromClaims(new LinkedHashSet<>(Arrays.asList("medio_4", "kinder", "basico_8")))
                .equals(Arrays.asList("kinder", "basico_8", "medio_4")), "Verified sets retain catalogue order");
        check(SchoolLevels.fromClaims(new ArrayList<>(expected)).equals(expected), "Every supported level can be represented");
        for (Object raw : Arrays.asList(
                Arrays.asList("basico_1", "unknown"),
                Arrays.asList("basico_1", 1),
                Arrays.asList("basico_1", null),
                Arrays.asList("1° básico"),
                Arrays.asList("BASICO_1"),
                Arrays.asList(" basico_1"),
                Arrays.asList("basico_0"),
                Arrays.asList("basico_9"),
                Arrays.asList("medio_0"),
                Arrays.asList("medio_5"))) {
            check(SchoolLevels.fromClaims(raw) == null, "Malformed or unknown claims fail closed as a whole");
        }

        check(SchoolLevels.parseData(null).isEmpty(), "An absent audience preserves general schema-1 notices");
        check(SchoolLevels.parseData("[\"basico_1\",\"basico_4\"]")
                .equals(Arrays.asList("basico_1", "basico_4")), "A multiple-level JSON audience parses");
        check(SchoolLevels.parseData("  [ \"medio_4\" , \"basico_1\", \"basico_1\" ] \n")
                .equals(Arrays.asList("basico_1", "medio_4")), "JSON whitespace is accepted and duplicates normalize");
        for (String value : new String[]{"", " ", "[]", "[ ]", "null", "{}", "\"basico_1\"", "basico_1", "[basico_1]",
                "['basico_1']", "[1]", "[null]", "[\"basico_1\",]", "[,\"basico_1\"]", "[\"basico_1\" \"basico_4\"]",
                "[\"basico_1\"] trailing", "[\"unknown\"]", "[\"basico_1\",\"unknown\"]", "[\"1° básico\"]",
                "[\"BASICO_1\"]", "[\"medio_5\"]", "[\"basico_1\",{\"admin\":true}]", "[\"basico_1\u0000\"]"}) {
            check(SchoolLevels.parseData(value) == null, "Malformed audience JSON is rejected: " + value);
            rejectAudience(value);
        }
        String encoded = SchoolLevels.toData(Arrays.asList("basico_4", "basico_1", "basico_4"));
        check(SchoolLevels.parseData(encoded).equals(Arrays.asList("basico_1", "basico_4")),
                "Persisted / FCM audience values round-trip without duplicating memberships");
        check(SchoolLevels.intersects(Arrays.asList("basico_1", "basico_4"), Arrays.asList("basico_4")),
                "A family with two children matches a message for either enrolled grade");
        check(!SchoolLevels.intersects(Arrays.asList("basico_1", "basico_4"), Arrays.asList("medio_1")),
                "Unrelated grades do not match");
        check(!SchoolLevels.intersects(Collections.emptyList(), Arrays.asList("basico_1")),
                "Unknown or empty memberships do not match a targeted message");
        check(!SchoolLevels.intersects(Arrays.asList("basico_1"), Collections.emptyList()),
                "An absent target is handled as general by its caller, not as an inferred match");

        NoticeRecord general = NoticeRecord.fromMap(notice());
        check(general != null && general.audienceLevels.isEmpty(), "Legacy messages remain general");
        check(general.schemaVersion == 1 && general.revision == 1, "Schema and revision remain unchanged");
        Map<String, String> multiple = notice();
        multiple.put("audienceLevels", encoded);
        NoticeRecord targeted = NoticeRecord.fromMap(multiple);
        check(targeted != null && targeted.audienceLevels.equals(Arrays.asList("basico_1", "basico_4")),
                "Targeted records retain their canonical audience");
        check(targeted.id.equals(general.id) && targeted.revision == general.revision,
                "Topic partitions keep the same id and revision for existing inbox deduplication");
        multiple.put("audienceLevels", "[\"kinder\"]");
        check(NoticeRecord.fromMap(multiple).audienceLevels.equals(Arrays.asList("kinder")), "Pre-school canonical ids are supported");

        Map<String, String> explicitGeneral = notice();
        explicitGeneral.put("audience", "general");
        check(NoticeRecord.fromMap(explicitGeneral) != null,
                "An explicit general audience preserves existing notice delivery");
        Map<String, String> missingLevels = notice();
        missingLevels.put("audience", "levels");
        check(NoticeRecord.fromMap(missingLevels) == null,
                "A targeted marker without a level list must never degrade to general delivery");
        missingLevels.put("audienceLevels", "[]");
        check(NoticeRecord.fromMap(missingLevels) == null,
                "A targeted marker with no selected grades is invalid");
        Map<String, String> explicitTarget = notice();
        explicitTarget.put("audience", "levels");
        explicitTarget.put("audienceLevels", encoded);
        check(NoticeRecord.fromMap(explicitTarget) != null,
                "The panel's explicit targeted marker and canonical levels are accepted");
        explicitTarget.put("audience", "general");
        check(NoticeRecord.fromMap(explicitTarget) == null,
                "Contradictory general marker and targeted list must fail closed");
        rejectField("audience", "private");
        rejectField("audience", "LEVELS");

        rejectField("schemaVersion", "2");
        rejectField("revision", "0");
        rejectField("revision", "2147483648");
        rejectField("id", "invalid/id");
        rejectField("title", "Line one\nLine two");
        rejectField("category", "private-grade");
        rejectField("body", "forbidden\u0000value");
        rejectField("publishedAt", "2026-12-09");
        rejectField("url", "http://example.invalid/");
        rejectField("url", "https://user:secret@example.invalid/");
        check(NoticeRecord.fromMap(null) == null, "Null input remains rejected");
        System.out.println("NativeLevels29Test passed " + checks + " checks");
    }
}
