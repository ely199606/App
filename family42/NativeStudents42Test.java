package com.ritmocasa.appdemo;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;

/** School routing scenarios. Java 17 only; no Android, Firebase, real accounts or device tokens. */
public final class NativeStudents42Test {
    private static int checks;
    private static void check(boolean condition,String goal){checks++;if(!condition)throw new AssertionError(goal);}
    private static List<SchoolStudents.Student> children(String... ids){
        List<List<String>> tuples=new ArrayList<>();for(int i=0;i<ids.length;i+=2)tuples.add(Arrays.asList(ids[i],ids[i+1]));
        return SchoolStudents.fromClaims(tuples);
    }
    private static Map<String,String> notice(){
        Map<String,String> data=new HashMap<>();data.put("schemaVersion","1");data.put("revision","1");data.put("id","students:fixture-42");
        data.put("title","Materiales de la clase");data.put("body","La familia puede revisar sus materiales.");
        data.put("category","evaluaciones");data.put("publishedAt","2026-12-10T10:00:00-03:00");return data;
    }
    private static NoticeRecord target(String wire){Map<String,String> data=notice();data.put("audience","students");data.put("audienceStudents",wire);return NoticeRecord.fromMap(data);}
    private static void reject(String wire){check(target(wire)==null,"An invalid student selector cannot broaden delivery: "+wire);}

    public static void main(String[] args){
        List<String> legacy=Arrays.asList("basico_1","basico_4");
        List<SchoolStudents.Student> siblings=children("basico_1","live_class","basico_4","personalizada");
        NoticeRecord crossed=target("[[\"basico_1\"],[\"personalizada\"]]");
        check(crossed!=null&&crossed.isTargeted(),"A course/modality notice remains targeted even with no legacy audienceLevels");
        check(!crossed.matches(legacy,siblings),"A live first-grader and personalized fourth-grader never authorize first-grade personalized content");
        check(target("[[\"basico_1\"],[\"live_class\"]]").matches(legacy,siblings),"The first child's exact course/mode matches");
        check(target("[[\"basico_4\"],[\"personalizada\"]]").matches(legacy,siblings),"The second child's exact course/mode matches");
        check(!target("[[\"basico_4\"],[\"live_class\"]]").matches(legacy,siblings),"The reverse cross-child combination also fails closed");
        check(target("[[],[\"live_class\"]]").matches(Collections.emptyList(),siblings),"All courses in an enrolled mode matches without consulting legacy levels");
        check(!target("[[],[\"off_class\"]]").matches(legacy,siblings),"All courses does not imply every mode");
        check(!crossed.matches(legacy,null)&&!crossed.matches(legacy,Collections.emptyList()),"Unknown and known-empty child memberships deny student targets");
        check(!crossed.matches(legacy,SchoolStudents.fromClaims(null)),"Legacy schoolLevels never supply a child's default mode");
        check(!crossed.matches(Collections.singletonList("basico_1"),children("basico_4","personalizada")),"An old level claim cannot invent a missing course/mode pair");
        check(crossed.matches(Collections.emptyList(),children("basico_1","personalizada")),"A signed exact child pair is sufficient without a legacy levels claim");

        List<String> canonicalModes=Arrays.asList("personalizada","personalizada_bilingue","live_class","live_class_tarde","off_class");
        check(SchoolStudents.MODALITIES.equals(canonicalModes),"All five official modes have stable IDs");
        for(String mode:canonicalModes){
            List<SchoolStudents.Student> one=children("kinder",mode);
            check(target("[[\"kinder\"],[\""+mode+"\"]]").matches(null,one),"Each official mode routes independently: "+mode);
            check(target("[[],[\""+mode+"\"]]").matches(null,one),"Each official mode supports all courses: "+mode);
        }
        List<SchoolStudents.Student> sameCourse=children("basico_1","live_class","basico_1","personalizada");
        check(crossed.matches(null,sameCourse),"Two children in the same course with different modes are represented separately");
        List<SchoolStudents.Student> twins=children("basico_1","live_class","basico_1","live_class");
        check(twins.size()==2&&SchoolStudents.toData(twins).equals("[[\"basico_1\",\"live_class\"],[\"basico_1\",\"live_class\"]]"),"Twin tuples survive signed claims and private cache without deduplication");
        check(SchoolStudents.parseData(SchoolStudents.toData(siblings)).size()==2,"Private student cache round-trips multiple children");
        check(SchoolStudents.fromClaims(Collections.emptyList()).isEmpty()&&SchoolStudents.parseData("[]").isEmpty(),"Explicit empty memberships are known, with no children");
        List<List<String>> twelve=new ArrayList<>();for(int i=0;i<12;i++)twelve.add(Arrays.asList("medio_4","off_class"));
        check(SchoolStudents.fromClaims(twelve).size()==12,"The school supports all twelve child slots, including twins");
        twelve.add(Arrays.asList("medio_4","off_class"));check(SchoolStudents.fromClaims(twelve)==null,"A thirteenth child is rejected rather than silently truncated");
        for(Object invalid:Arrays.asList("[]",42,Collections.singletonMap("levelId","basico_1"),
                Arrays.asList("basico_1","live_class"),Arrays.asList(Arrays.asList("basico_1")),
                Arrays.asList(Arrays.asList("basico_1","live_class","Ana")),
                Arrays.asList(Arrays.asList("1° básico","live_class")),Arrays.asList(Arrays.asList("basico_1","Live Class")),
                Arrays.asList(Arrays.asList("basico_1","")),Arrays.asList(Arrays.asList("basico_1",null)),
                Arrays.asList(Arrays.asList("basico_1",1)),Arrays.asList(Arrays.asList("basico_1a","live_class")),
                Arrays.asList(Arrays.asList("basico_1","live_class"),Arrays.asList("medio_5","off_class"))))
            check(SchoolStudents.fromClaims(invalid)==null,"Malformed student claims are unknown as a whole, with no names or course letters");
        for(String invalid:new String[]{null,"","null","{}","[\"basico_1\",\"live_class\"]","[[\"basico_1\",\"live_class\",\"Ana\"]]",
                "[[\"basico_1\",\"live_class\"],]","[[\"basico_1\",\"live_class\"]] x","[[\"basico_1\",null]]","[[\"basico_1\",\"LIVE_CLASS\"]]",
                "[[\"basico_1\",\"live\\u005fclass\"]]"})check(SchoolStudents.parseData(invalid)==null,"Malformed student cache never becomes valid signed membership");
        for(String invalid:new String[]{null,"","null","[]","[[],[]]","[[\"basico_1\"]]","[[\"basico_1\"],[\"live_class\"],[]]",
                "[[\"basico_1\"],\"live_class\"]","[[\"basico_1a\"],[\"live_class\"]]","[[\"1° básico\"],[\"live_class\"]]",
                "[[\"basico_1\"],[\"unknown\"]]","[[\"basico_1\"],[null]]","[[\"basico_1\"],[\"live_class\",]]",
                "[[\"basico_1\"],[\"live_class\"]] trailing","[[\"basico_1\"],[\"live\\u005fclass\"]]",
                "[[\"basico_1\"],[\"live_class\",\"live_class\",\"live_class\",\"live_class\",\"live_class\",\"live_class\"]]"})reject(invalid);
        check(target(" [ [ \"medio_4\", \"basico_1\" ], [ \"off_class\", \"live_class\" ] ] ").audienceStudents.toData()
            .equals("[[\"basico_1\",\"medio_4\"],[\"live_class\",\"off_class\"]]"),"Valid ASCII arrays normalize to school order");
        String tooManyLevels="["+SchoolLevels.toData(SchoolLevels.CANONICAL).replace("]",",\"basico_1\"]")+",[\"live_class\"]]";
        reject(tooManyLevels);

        NoticeRecord general=NoticeRecord.fromMap(notice());
        check(general!=null&&!general.isTargeted()&&general.matches(null,null),"Existing general notices stay general");
        Map<String,String> old=notice();old.put("audience","levels");old.put("audienceLevels","[\"basico_1\"]");
        NoticeRecord oldTarget=NoticeRecord.fromMap(old);
        check(oldTarget!=null&&oldTarget.isTargeted()&&oldTarget.matches(legacy,null),"Existing course-only notices keep their legacy membership rule");
        check(oldTarget.matches(Collections.singletonList("medio_1"),siblings),"The union of signed child course IDs repairs an out-of-date legacy course claim");
        check(!oldTarget.matches(Collections.singletonList("basico_1"),children("basico_4","live_class")),"An inconsistent older level claim cannot grant a course absent from the authoritative child claim");
        check(!oldTarget.matches(Collections.singletonList("basico_1"),Collections.emptyList()),"An explicitly empty signed child claim revokes stale legacy course membership");
        check(oldTarget.matches(Collections.singletonList("basico_1"),null),"An absent or malformed child claim preserves valid legacy course-only access");
        Map<String,String> conflict=notice();conflict.put("audience","students");conflict.put("audienceStudents","[[],[\"live_class\"]]");
        conflict.put("audienceLevels","[\"basico_1\"]");check(NoticeRecord.fromMap(conflict)==null,"Conflicting legacy targeting is rejected");
        conflict.put("audienceLevels",null);check(NoticeRecord.fromMap(conflict)==null,"A null legacy selector cannot hide a conflicting field");
        conflict.remove("audienceLevels");conflict.remove("audience");check(NoticeRecord.fromMap(conflict)==null,"Student selectors require an explicit students marker");
        conflict.put("audience","general");check(NoticeRecord.fromMap(conflict)==null,"General cannot override a student selector");
        conflict.put("audience","levels");conflict.put("audienceLevels","[\"basico_1\"]");check(NoticeRecord.fromMap(conflict)==null,"Legacy mode cannot ignore a student selector");

        String allLive="avisos_grupo_v1_WyIiLCJsaXZlX2NsYXNzIl0";
        String firstLive="avisos_grupo_v1_WyJiYXNpY29fMSIsImxpdmVfY2xhc3MiXQ";
        String allPersonal="avisos_grupo_v1_WyIiLCJwZXJzb25hbGl6YWRhIl0";
        String fourthPersonal="avisos_grupo_v1_WyJiYXNpY29fNCIsInBlcnNvbmFsaXphZGEiXQ";
        String firstPersonal="avisos_grupo_v1_WyJiYXNpY29fMSIsInBlcnNvbmFsaXphZGEiXQ";
        check(SchoolStudents.topic("","live_class").equals(allLive)&&SchoolStudents.topic("basico_1","live_class").equals(firstLive),"Live-class topic bytes agree with the shared JavaScript vectors");
        check(SchoolStudents.topic("","personalizada").equals(allPersonal)&&SchoolStudents.topic("basico_4","personalizada").equals(fourthPersonal),"Personalized topic bytes agree with the shared JavaScript vectors");
        List<String> wanted=NoticeTopicPlan.desired(true,legacy,siblings);
        check(wanted.equals(Arrays.asList("avisos_generales","avisos_nivel_basico_1","avisos_nivel_basico_4",allLive,firstLive,allPersonal,fourthPersonal)),"Each child adds only its mode and exact pair; existing general/course topics remain");
        check(!wanted.contains(firstPersonal),"The guardian never subscribes to a cross-child course/mode topic");
        check(NoticeTopicPlan.desired(true,Collections.singletonList("basico_1"),twins).size()==4,"Twin claims subscribe only once to each topic");
        check(NoticeTopicPlan.desired(true,Collections.singletonList("basico_1"),sameCourse).size()==6,"Different modes in one course each receive their own two topics");
        check(NoticeTopicPlan.desired(true,legacy,null).equals(NoticeTopicPlan.desired(true,legacy)),"Unknown new claims retain only legacy subscriptions");
        check(NoticeTopicPlan.desired(false,legacy,siblings).isEmpty(),"Logout or suspension removes every old and new subscription");
        for(String topic:wanted)check(NoticeTopicPlan.validTopic(topic),"The persisted SDK ledger retains supported old/new topics");
        for(String invalid:Arrays.asList(firstLive+"=",firstLive+"/",SchoolStudents.TOPIC_PREFIX+"bad",SchoolStudents.TOPIC_PREFIX,
                "avisos_grupo_v1_WyJiYXNpY29fMSIsIm5vbmUiXQ","avisos_nivel_basico_1a"))check(!NoticeTopicPlan.validTopic(invalid),"Unsupported/padded/noncanonical topics are never subscribed");
        HashSet<String> catalogue=new HashSet<>();
        for(String mode:canonicalModes){catalogue.add(SchoolStudents.topic("",mode));for(String level:SchoolLevels.CANONICAL)catalogue.add(SchoolStudents.topic(level,mode));}
        check(catalogue.size()==75&&catalogue.size()<=120,"The complete course/mode topic vocabulary is bounded below 120");
        List<List<String>> distinct=new ArrayList<>();for(int i=0;i<12;i++)distinct.add(Arrays.asList(SchoolLevels.CANONICAL.get(i),canonicalModes.get(i%5)));
        List<String> largest=NoticeTopicPlan.desired(true,SchoolLevels.CANONICAL,SchoolStudents.fromClaims(distinct));
        check(largest.size()==30&&new HashSet<>(largest).size()==30,"A maximum twelve-child account needs only 30 topics; stale legacy-only courses add no subscriptions");
        check(NoticeTopicPlan.desired(true,Collections.singletonList("basico_1"),children("basico_4","live_class"))
            .equals(Arrays.asList("avisos_generales","avisos_nivel_basico_4",allLive,SchoolStudents.topic("basico_4","live_class"))),"Subscriptions use the signed child course union despite an inconsistent manually edited legacy claim");

        // Model an SDK subscription finishing after logout: preserve it in the ledger, then remove it.
        List<String> observed=new ArrayList<>(wanted);List<String> none=Collections.emptyList();
        while(NoticeTopicPlan.firstRemoval(observed,none)!=null)observed.remove(NoticeTopicPlan.firstRemoval(observed,none));
        observed.add(firstPersonal);
        check(firstPersonal.equals(NoticeTopicPlan.firstRemoval(observed,none)),"An in-flight subscription that finishes after logout still owes a removal");
        observed.remove(firstPersonal);check(NoticeTopicPlan.firstAddition(observed,none)==null,"A suspended account never re-adds topics");
        List<String> newAccount=NoticeTopicPlan.desired(true,Collections.singletonList("basico_1"),children("basico_1","personalizada"));
        observed=new ArrayList<>(wanted);boolean adding=false;
        while(true){String remove=NoticeTopicPlan.firstRemoval(observed,newAccount);if(remove!=null){check(!adding,"Account switches remove stale topics before any additions");observed.remove(remove);continue;}
            String add=NoticeTopicPlan.firstAddition(observed,newAccount);if(add==null)break;adding=true;observed.add(add);}
        check(new HashSet<>(observed).equals(new HashSet<>(newAccount))&&!observed.contains(firstLive)&&!observed.contains(fourthPersonal),"Account-switch reconciliation leaves no prior child's topics");
        check(!target("[[\"basico_1\"],[\"live_class\"]]").matches(Collections.singletonList("basico_1"),children("basico_1","personalizada")),"Stale FCM subscription delivery still fails the current signed membership check");
        System.out.println("NativeStudents42Test passed "+checks+" checks");
    }
}
