# Native course and modality routing

Apply the six Java files in `native/` to `app/src/main/java/com/ritmocasa/appdemo/` in the new 2.14 project. `SchoolLevels.java` stays identical to 2.13. No baseline project was edited.

`schoolStudents` is a Firebase-verified list of up to twelve `[levelId, modalityId]` tuples. Twins remain separate tuples in the cache. Missing or invalid claims are unknown, with no inferred modality. The cache is bound to the current Firebase UID and cleared on logout.

New notices use `audience=students` with `audienceStudents=[[levels],[modalities]]`. Empty levels means every course in the selected modes; at least one mode is required. Course and modality must match the same child's tuple. Legacy selectors cannot accompany this new selector. These notices always force refreshed Firebase claims before native storage or notification delivery.

Each child adds a mode-wide topic and an exact course/mode topic, deduplicated per account. Topic bytes use ASCII `avisos_grupo_v1_` plus unpadded Base64URL of `[levelOrEmpty,modalityId]`. The existing general/course topics and serial SDK reconciliation remain in place. When the signed child claim is valid, its course union is authoritative for legacy course notices and subscriptions; a stale manually edited legacy level claim cannot override it. Missing/malformed child claims preserve legacy course access. The full new topic vocabulary has 75 topics; the largest twelve-child account needs 30 subscriptions.

Stored records retain their selector. All inbox reads, finds, writes, mark-read operations and legacy migration recheck the current account's selector; signed claim refreshes prune revoked records. Only general records migrate from the old shared inbox.

Run the pure JVM suites from `dec8` with Java 17:

```sh
mkdir -p family42/jvm-classes
javac --release 17 -d family42/jvm-classes \
  AppSchooling_AndroidStudio_2_13/app/src/main/java/com/ritmocasa/appdemo/SchoolLevels.java \
  family42/native/SchoolStudents.java family42/native/NoticeRecord.java \
  family42/native/NoticeTopicPlan.java family42/NativeStudents42Test.java \
  family29/NativeLevels29Test.java family29/NoticeTopicPlan29Test.java \
  AppSchooling_AndroidStudio_2_13/qa/NoticeRecordTest.java
java -cp family42/jvm-classes com.ritmocasa.appdemo.NativeStudents42Test
java -cp family42/jvm-classes com.ritmocasa.appdemo.NativeLevels29Test
java -cp family42/jvm-classes com.ritmocasa.appdemo.NoticeTopicPlan29Test
java -cp family42/jvm-classes com.ritmocasa.appdemo.NoticeRecordTest
```

On this workspace the `javac` launcher and Java 17 `ct.sym` are absent; its Java 21 runtime includes the compiler module. The equivalent verified invocation used `java -m jdk.compiler/com.sun.tools.javac.Main -source 17 -target 17 -Xlint:-options` in place of `javac --release 17`. All 342 checks passed: 113 student scenarios, 95 legacy level, 54 legacy topic and 80 notice validation. The student topic vectors were checked against the backend agent's JavaScript vectors.

Android-dependent integration still requires the normal Gradle build. No build, signing, publishing, network action or real push was performed by the native payload task.
