package com.ritmocasa.appdemo;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;

/** Pure JVM subscription transition fixtures. No account, Firebase token or network is used. */
public final class NoticeTopicPlan29Test {
    private static int checks;
    private static void check(boolean value, String description) {
        checks++;
        if (!value) throw new AssertionError(description);
    }
    private static String level(String value) { return NoticeTopicPlan.LEVEL_PREFIX + value; }
    private static List<String> list(String... values) { return new ArrayList<>(Arrays.asList(values)); }

    /** Model successful SDK acknowledgements; desired membership is supplied fresh each iteration. */
    private static List<String> reconcile(List<String> observed, List<String> desired, List<String> operations) {
        List<String> actual = new ArrayList<>(observed);
        for (int guard=0;guard<40;guard++) {
            String remove=NoticeTopicPlan.firstRemoval(actual,desired);
            if (remove!=null) { actual.remove(remove);operations.add("remove:"+remove);continue; }
            String add=NoticeTopicPlan.firstAddition(actual,desired);
            if (add!=null) { check(!actual.contains(add),"An already acknowledged subscription is not repeated");actual.add(add);operations.add("add:"+add);continue; }
            check(new HashSet<>(actual).equals(new HashSet<>(desired)),"A completed plan equals the current account's membership");
            return actual;
        }
        throw new AssertionError("Topic reconciliation failed to converge");
    }
    public static void main(String[] args) {
        List<String> all=NoticeTopicPlan.desired(true,SchoolLevels.CANONICAL);
        check(all.size()==15,"All fourteen supported grades plus the general channel can be subscribed");
        check(all.get(0).equals(NoticeTopicPlan.GENERAL),"General notices remain available alongside grade notices");
        check(new HashSet<>(all).size()==all.size(),"Every desired channel is unique");
        for(String id:SchoolLevels.CANONICAL) check(all.contains(level(id)),"Each administered grade maps to one canonical channel");
        check(NoticeTopicPlan.desired(false,SchoolLevels.CANONICAL).isEmpty(),"A signed-out, disabled or unconsented account has no desired subscriptions");
        check(NoticeTopicPlan.desired(true,null).equals(Collections.singletonList(NoticeTopicPlan.GENERAL)),"Legacy unknown levels permit only general notices");
        check(NoticeTopicPlan.desired(true,Collections.emptyList()).equals(Collections.singletonList(NoticeTopicPlan.GENERAL)),"An explicitly empty grade list cannot infer a grade");
        List<String> duplicated=list("basico_4","basico_1","basico_4");
        check(NoticeTopicPlan.desired(true,duplicated).equals(list(NoticeTopicPlan.GENERAL,level("basico_1"),level("basico_4"))),"Two children in different grades do not duplicate subscriptions");
        check(duplicated.equals(list("basico_4","basico_1","basico_4")),"Planning never mutates the verified claim collection");
        check(NoticeTopicPlan.desired(true,list("basico_1","unknown")).equals(Collections.singletonList(NoticeTopicPlan.GENERAL)),"Malformed claims fail closed as a complete list");
        check(NoticeTopicPlan.validTopic(NoticeTopicPlan.GENERAL),"The existing general topic is valid");
        check(NoticeTopicPlan.validTopic(level("medio_4")),"The final supported canonical grade is valid");
        for(String invalid:Arrays.asList("", "avisos_nivel_basico_0", "avisos_nivel_basico_9", "avisos_nivel_medio_5", "avisos_nivel_1° básico", "avisos_generales || 'other' in topics", "avisos_nivel_basico_1/other"))
            check(!NoticeTopicPlan.validTopic(invalid),"Unrecognized channels cannot be installed: "+invalid);
        check(!NoticeTopicPlan.validTopic(null),"Null topic input is invalid");

        List<String> observed=list(NoticeTopicPlan.GENERAL,level("basico_1"),level("basico_4"));
        List<String> wanted=NoticeTopicPlan.desired(true,list("medio_2"));
        List<String> operations=new ArrayList<>();
        reconcile(observed,wanted,operations);
        check(operations.equals(list("remove:"+level("basico_1"),"remove:"+level("basico_4"),"add:"+level("medio_2"))),"Changing accounts removes old grade memberships before adding the new account's grade");

        // A subscribe was sent for account A. It succeeds after A logs out: acknowledge it,
        // then recompute from an empty desired set rather than executing A's captured plan.
        observed=list(NoticeTopicPlan.GENERAL,level("basico_1"));
        String inFlight=NoticeTopicPlan.firstAddition(observed,NoticeTopicPlan.desired(true,list("basico_1","basico_4")));
        check(level("basico_4").equals(inFlight),"The fixture captures A's in-flight grade addition");
        observed.add(inFlight);operations.clear();
        List<String> afterLogout=reconcile(observed,NoticeTopicPlan.desired(false,list("basico_1","basico_4")),operations);
        check(afterLogout.isEmpty(),"A completed old-account subscribe is removed after logout");
        check(operations.stream().noneMatch(value->value.startsWith("add:")),"A logout reconciliation never re-adds a captured old-account grade");

        // The same delayed acknowledgement arrives after account B has already signed in.
        observed=list(NoticeTopicPlan.GENERAL,level("basico_1"),inFlight);operations.clear();
        List<String> accountB=NoticeTopicPlan.desired(true,list("medio_1","medio_2"));
        List<String> afterSwitch=reconcile(observed,accountB,operations);
        check(new HashSet<>(afterSwitch).equals(new HashSet<>(accountB)),"An in-flight A subscribe cannot survive a switch to B");
        check(operations.get(0).startsWith("remove:")&&operations.get(1).startsWith("remove:"),"All stale grade removals precede B's additions");
        check(!afterSwitch.contains(level("basico_1"))&&!afterSwitch.contains(level("basico_4")),"B does not inherit A's children's grades");

        // Logout's unsubscribe can finish after login B. Its acknowledgement must be
        // represented, then the general channel restored for B after stale grades are removed.
        observed=list(NoticeTopicPlan.GENERAL,level("basico_1"));
        String oldRemoval=NoticeTopicPlan.firstRemoval(observed,Collections.emptyList());
        check(NoticeTopicPlan.GENERAL.equals(oldRemoval),"The fixture captures logout's in-flight unsubscribe");
        observed.remove(oldRemoval);operations.clear();
        afterSwitch=reconcile(observed,NoticeTopicPlan.desired(true,list("kinder")),operations);
        check(new HashSet<>(afterSwitch).equals(new HashSet<>(list(NoticeTopicPlan.GENERAL,level("kinder")))),"A late logout acknowledgement converges to the newly signed-in account");
        check(operations.get(0).equals("remove:"+level("basico_1")),"Late unsubscribe recovery still removes stale grades before re-subscription");

        operations.clear();reconcile(all,all,operations);check(operations.isEmpty(),"A fully synchronized account issues no redundant SDK operation");
        System.out.println("NoticeTopicPlan29Test passed "+checks+" checks");
    }
}
