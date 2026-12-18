/* Northstar CSM Playbook: decision trees with word for word scripts.
   Node types: say (words to say), ask (question, then branch on the answer), do (an action, no words), end (finish and what to record).
   Content is data only. Edit here, the Playbook tab renders it. */
var CSM_PLAYBOOK = (function () {
  var P = { rules: {}, modules: [], flows: {}, drills: [] };
  var n = function (t, s, go, o) { return Object.assign({ t: t, s: s, go: go || [] }, o || {}); };
  P.n = n;

  P.rules = {
    golden: [
      'Calm beats clever. A slow, steady voice sounds certain even when you are still thinking.',
      'Listen first. Let them finish. Never defend, never argue, never correct in the first minute.',
      'Isolate the problem: is it the TUTOR, the GRADES, the SCHEDULE or the STUDENT EFFORT? Almost everything is one of these four.',
      'Never assume what anyone tells you is true. Check it: session notes, hours, homework in the platform. Then decide.',
      'Get BOTH stories (tutor and family) before you give advice. Tutor first, family second when you can.',
      'Write it down while they talk. Say "let me write that down so I get it exactly right." It buys time and shows care.',
      'Use their exact words when you pass feedback to the tutor. Word for word, not your summary.',
      'Every call ends with an action: what changes, who does it, and when you check again. Say it out loud before you hang up.',
      'No academic promises. Say what we will DO, never what the grade WILL be.',
      'You never decide refunds, discounts or exceptions. Say "I will bring this to Sahib today" and do it.',
      'All communication stays in the group chat or approved calls. No private texting or dialing between tutor, student and parent.'
    ],
    rescue: [
      ['You froze', '"That is a fair point. Give me a second to write that down so I get it exactly right."'],
      ['You do not know the answer', '"I do not want to guess and give you the wrong answer. Let me check and I will get back to you by [time today]."'],
      ['They are talking fast or angry', '"I hear you. I want to make sure I understand, can I repeat back what I heard?"  Then repeat it in your own words.'],
      ['You need more detail', '"Can you tell me more about that?"  or  "What does that look like in a session?"'],
      ['They ask something outside your power', '"That is a decision Sahib makes. I will bring him your exact words today and he will follow up with you."'],
      ['You need to buy 10 seconds', '"Great question. Let me pull up their file so I give you real numbers."'],
      ['They go quiet', 'Wait. Count to five in your head. Then: "Take your time. What is on your mind?"']
    ],
    never: [
      '"I am new." / "I do not know." / "That is not my job."  Say: "Let me find out and get back to you today."',
      '"That is our policy."  Say what we CAN do, then explain the policy only if asked.',
      '"I guarantee he will get an A."  Say: "Here is exactly what we are changing to move the grade."',
      '"You should have told us sooner."  Say: "Thank you for telling me. Let us fix it."',
      'Blaming the tutor to the family, or the family to the tutor. Stay neutral: "Here is what I heard."',
      'Promising a refund, a discount or free hours. Founder approval only.'
    ],
    policy: [
      ['Tutor fit guarantee', 'If the family is not happy with the tutor within the first 3 sessions: free tutor swap AND the hours used in those sessions go back into their hour bank. After 3 sessions a swap is still available any time, but the hours are not reimbursed.'],
      ['Hours, not cash', 'When we make it right, it is hours back in the bank, a tutor swap, or using hours for another subject. Cash refunds are the very last resort and only Sahib decides.'],
      ['4 week opt out', 'Families have a 4 week window to opt out with a prorated refund minus a 3 percent admin fee (check their signed agreement). You do not approve it. You document it and bring it to Sahib the same day.'],
      ['Rescheduling', '24 hour notice to reschedule a session. Within 24 hours, it can count as a used session. Exceptions go to Sahib.'],
      ['Response times', 'Parent or tutor issue: same business day. Scheduling question: within one business day. New applicant: within one business day. Safety concern: immediate escalation.'],
      ['Check-in rhythm', 'Tutor: weekly. Parent and student: every 2 weeks. Bigger review at 25 percent of hours (every 10 hours on programs of 30 hours or less). End of program: testimonial and renewal talk.']
    ],
    escalate: [
      ['Handle yourself', 'Routine scheduling, tutor intros, standard check-ins, tutor swaps within policy, hours back to the bank within the 3 session guarantee.'],
      ['Sahib decides (bring it same day)', 'Refunds, discounts, free hours, pricing, policy exceptions, serious complaints, tutor pay, hiring outside the rules.'],
      ['Tell Sahib IMMEDIATELY', 'Student safety, anything inappropriate by a tutor, privacy breach, legal threat, chargeback threat, a major incident. Write down the facts, keep the messages, and call or message Sahib right away.']
    ]
  };

  P.modules = [
    { id: 'checkins', title: 'Check-ins', icon: '📞', blurb: 'The calls you run every week and every 2 weeks.', flows: ['parent-checkin', 'student-checkin', 'tutor-weekly', 'first-three'] },
    { id: 'problems', title: 'Fixing problems', icon: '🛠️', blurb: 'Grades, tutor fit, scheduling, effort, and when stories do not match.', flows: ['grades-flat', 'tutor-fit', 'scheduling', 'effort', 'mismatch', 'tutor-quit'] },
    { id: 'hard', title: 'Hard calls', icon: '🔥', blurb: 'Upset parents, refund requests, cancellations, escalations.', flows: ['upset-parent', 'refund', 'cancel', 'discount', 'escalation'] },
    { id: 'hours', title: 'Hours and growth', icon: '📈', blurb: 'Low hours, renewals, testimonials.', flows: ['low-hours', 'testimonial'] },
    { id: 'assign', title: 'Assigning tutors and swaps', icon: '🔁', blurb: 'Find a tutor for a new family, swaps, a tutor leaving, covering a missed session.', flows: ['assign-student', 'no-tutor', 'swap-process', 'tutor-reassign', 'sub-coverage'] },
    { id: 'manage', title: 'Tutor management', icon: '📋', blurb: 'Weekly review, late or missed sessions, logging, quality checks, rule breaks, raises, capacity.', flows: ['tutor-review', 'tutor-late', 'tutor-admin', 'tutor-quality', 'tutor-conduct', 'tutor-ladder', 'tutor-growth', 'tutor-capacity'] },
    { id: 'family', title: 'Family situations', icon: '👨‍👩‍👧', blurb: 'Going quiet, tutor number, switching subjects, siblings, price, billing, bad scores, first week, travel, wrap-up.', flows: ['quiet-family', 'parent-wants-tutor-number', 'switch-subject', 'sibling-joining', 'price-too-high', 'billing-failed', 'bad-score', 'first-week', 'vacation-timezone', 'package-wrap'] },
    { id: 'tutors', title: 'Tutor hiring', icon: '🧑‍🏫', blurb: 'Screening call, audition video, the guide, the onboarding call, and assigning the first student.', flows: ['tutor-screen', 'audition-review', 'tutor-guide', 'tutor-onboarding-call', 'tutor-assign'] }
  ];

  /* ---------- CHECK-INS ---------- */
  P.flows['parent-checkin'] = {
    title: 'Parent and student check-in (every 2 weeks)', module: 'checkins',
    when: 'Every 14 days after the first session. Ideally a short call with parent, student and tutor. Do the tutor check-in first.',
    keywords: 'biweekly parent student check in how are things going progress call',
    start: 'prep',
    nodes: {
      prep: n('do', 'Before you dial: open the student in your list. Look at hours used, last 2 session notes, any grade you know, and what the tutor told you this week. Write one line: "What I want to learn on this call."', [['Ready, start the call', 'open']], { tip: 'If you have not spoken to the tutor yet this week, do that first. If you cannot, be transparent with the parent (see the rescue line "I still need to check with the tutor").' }),
      open: n('say', '"Hi [Parent first name], this is Sandy from Northstar Academic Prep. Thanks for taking a few minutes. This is just our regular check-in, about 10 minutes. I want to hear how things are going from your side and make sure we are doing everything we can for [Student]."', [['They are on, ask the first question', 'q1']], { tip: 'Smile while you say it. It changes your voice.' }),
      q1: n('ask', '"How are things going so far?"', [['Heck yes, everything is great', 'great'], ['"Fine" / "okay" / "should be fine" / hesitates', 'probe'], ['Not good, or names a problem', 'bucket']], { tip: 'You want a confident YES. Anything softer than that is uncertainty, and uncertainty is where the real problem hides. Always go one layer deeper.' }),
      great: n('say', '"I love hearing that. What has been the best part so far?"', [['Continue', 'results']], { tip: 'Let them talk. Their words are your testimonial material later.' }),
      results: n('ask', '"And how are the grades and test scores looking since we started?"', [['Improving', 'good-close'], ['Not improving / flat / dropped', 'grades-link'], ['No test yet / too early to tell', 'early']], { tip: 'Happy feelings with flat grades is the most common hidden problem. Always ask about results.' }),
      early: n('say', '"That makes sense. Which test or quiz is coming up next? I will make sure [Tutor] is prepping specifically for that, and I will check in right after so we see the result together."', [['Continue', 'good-close']]),
      probe: n('say', '"I want to make sure we are giving you a great experience. Is there anything at all, even something small, that you would change or want more of? Be as open as you like, it helps us."', [['They say no, all good', 'great'], ['They name something', 'bucket'], ['Still vague or unsure', 'dig']]),
      dig: n('say', '"No problem. Let me ask it a different way. If you could change one thing about the sessions, the tutor, the schedule or how [Student] is doing, what would it be?"', [['They name something', 'bucket'], ['Nothing, they are fine', 'great']], { tip: 'Do not rush. Silence is okay. Count to five.' }),
      bucket: n('ask', '"Thank you for telling me, that is exactly why I am checking in. I am writing this down. Which of these is closest: the tutoring itself, the grades, the schedule, [Student] not putting in the work, or something else?"', [['The tutor (do not like, not a fit, not comfortable)', 'tutor-link'], ['The grades are not improving', 'grades-link'], ['The schedule or availability', 'sched-link'], ['Student effort, focus or homework', 'effort-link'], ['They want to stop or want money back', 'refund-link'], ['Something else', 'other']], { tip: 'Do not fix anything yet. Name the bucket first, then open the matching flow.' }),
      other: n('say', '"Tell me more about that. What has been happening, and when did you first notice it?"', [['They explained, now pick the closest bucket', 'bucket']], { tip: 'Write down exact words. If it still fits no bucket, tell Sahib the same day.' }),
      'tutor-link': n('link', 'Open: Not happy with the tutor', [], { flow: 'tutor-fit' }),
      'grades-link': n('link', 'Open: Grades not improving', [], { flow: 'grades-flat' }),
      'sched-link': n('link', 'Open: Scheduling and availability', [], { flow: 'scheduling' }),
      'effort-link': n('link', 'Open: Student effort and engagement', [], { flow: 'effort' }),
      'refund-link': n('link', 'Open: Wants a refund', [], { flow: 'refund' }),
      'good-close': n('say', '"Perfect. Here is what happens next: [Tutor] keeps going on [topic / upcoming test]. I will check back in two weeks, sooner if a test comes up. If anything changes before then, message me in the group chat and I will answer the same day. Anything else on your mind?"', [['Done', 'end']]),
      end: n('end', 'Call complete. Check this off.', [], { log: 'Record: what the parent said (word for word), what the tutor said, hours used, any grade, the action items with who and when, and your confidence 1 to 5. Anything not a 5, say why.' })
    }
  };

  P.flows['student-checkin'] = {
    title: 'Student check-in (talking to the student)', module: 'checkins',
    when: 'With the parent aware or on the call. Students are minors, so no private side messaging.',
    keywords: 'student check in kid teen how are sessions explanations comfortable',
    start: 'open',
    nodes: {
      open: n('say', '"Hey [Student], it is Sandy from Northstar. You are not in trouble, I am not checking up on you. I just want to make sure the sessions are actually helping, and you are the person who knows best. Whatever you tell me stays between us and the team, and it will not get you or your tutor in trouble."', [['Continue', 'q1']]),
      q1: n('ask', '"Tell me about your last session. What did you work on?"', [['They answer clearly and specifically', 'q2'], ['Vague, one word, "I do not remember"', 'vague']], { tip: 'This question tests engagement without sounding like a test. A student who cannot describe the last session is not engaged or the sessions are not landing.' }),
      vague: n('say', '"No worries. What was the topic, or what did the problems look like? Did you do most of the talking or did the tutor?"', [['Now clearer', 'q2'], ['Still nothing', 'flag']], { tip: 'If they truly cannot say, it is a flag: check session notes and ask the tutor how the session was run.' }),
      flag: n('do', 'Note it. Check the last 2 session notes in the platform and ask the tutor in your next tutor check-in: "Walk me through your last session start to finish. How much did [Student] do on their own?" Then continue.', [['Continue the call', 'q2']]),
      q2: n('ask', '"Do the explanations make sense when your tutor shows you something?"', [['Yes, mostly', 'q3'], ['Sometimes or no', 'explain']]),
      explain: n('say', '"Thanks for being honest. What part loses you? Is it that they go too fast, or too slow, or the way they explain it, or you are missing earlier stuff?"', [['Pace or style', 'tutor-link2'], ['Missing earlier material', 'foundation'], ['Not sure', 'q3']]),
      'tutor-link2': n('link', 'Open: Not happy with the tutor (style)', [], { flow: 'tutor-fit' }),
      foundation: n('say', '"That is really useful, and very common. I am going to tell your tutor so you two can go back and rebuild that part. You are not behind, you just have a gap and we know how to fill it."', [['Continue', 'q3']], { tip: 'After the call tell the tutor word for word. Ask them to add a short foundation review.' }),
      q3: n('ask', '"Do you feel comfortable with your tutor? Could you ask a dumb question without worrying?"', [['Yes', 'q4'], ['Not really or no', 'uncomfortable']]),
      uncomfortable: n('say', '"Thank you for telling me, that took honesty. I am going to take care of it. Is it something about how they act, or how they teach, or just not clicking?"', [['They explained', 'tutor-link3']], { tip: 'Never push them to keep the tutor. If it is a conduct or safety concern, stop and use Escalation immediately.', warn: 'If anything inappropriate is mentioned, stop and open Escalation right now.' }),
      'tutor-link3': n('link', 'Open: Not happy with the tutor', [], { flow: 'tutor-fit' }),
      q4: n('ask', '"What feels easier now than when we started? And what is still hard?"', [['They name progress and one hard thing', 'q5'], ['Nothing is easier', 'grades-link2']]),
      'grades-link2': n('link', 'Open: Grades not improving', [], { flow: 'grades-flat' }),
      q5: n('say', '"Last one. If you could change one thing about the sessions, what would it be?"', [['Continue', 'close']]),
      close: n('say', '"Thank you, this is really helpful. Here is what I will do: I will pass along what you said to your tutor and we will make it happen. I will check in again in a couple of weeks."', [['Done', 'end']]),
      end: n('end', 'Call complete.', [], { log: 'Record what the student said (word for word), what the tutor needs to change, and your confidence 1 to 5.' })
    }
  };

  P.flows['tutor-weekly'] = {
    title: 'Weekly tutor check-in', module: 'checkins',
    when: 'Every active tutor, every week. A short call or approved written message. Do this BEFORE parent check-ins.',
    keywords: 'tutor check in weekly everything is fine concerns capacity students progress',
    start: 'open',
    nodes: {
      open: n('say', '"Hey [Tutor], it is Sandy from Northstar. Quick weekly check-in, about 5 minutes. I want to hear how your students are doing and see if you need anything from me."', [['Continue', 'q1']], { tip: 'Tutors often have things to say but will not text you. This call is where you get them.' }),
      q1: n('ask', '"How is [Student] doing? Where are you at in the material?"', [['Clear answer, positive', 'q2'], ['"Everything is fine" and nothing else', 'deep'], ['They raise a concern', 'concern']]),
      deep: n('say', '"Great. Walk me through your last session start to finish. What did you cover, how much did [Student] do on their own, and where did they get stuck?"', [['Real detail', 'q2'], ['Still vague', 'deep2']], { tip: 'A tutor who says "fine" is not wrong, but we need specifics. Specifics tell us if the plan is working.' }),
      deep2: n('say', '"Help me out with a specific. On a scale of 1 to 10, how confident are you [Student] would do well on a test tomorrow? What is the one thing holding that number down?"', [['Continue', 'q2']]),
      q2: n('ask', '"Are sessions happening on schedule? Any cancellations or lateness on either side?"', [['All good', 'q3'], ['Issues', 'sched-link']]),
      'sched-link': n('link', 'Open: Scheduling and availability', [], { flow: 'scheduling' }),
      q3: n('ask', '"Is [Student] doing the homework and practice between sessions? How engaged are they?"', [['Yes, engaged', 'q4'], ['No or low', 'effort-link']]),
      'effort-link': n('link', 'Open: Student effort and engagement', [], { flow: 'effort' }),
      q4: n('ask', '"Anything from the family I should know? Any concerns?"', [['None', 'q5'], ['Yes', 'concern']]),
      concern: n('say', '"Thank you for telling me. I am writing it down. Tell me exactly what happened, in your words, and when."', [['Tutor explained', 'concern2']], { tip: 'Write it word for word. Do not agree, disagree or promise anything yet. You are collecting.' }),
      concern2: n('say', '"Okay, here is what I will do: I will [check the platform / talk to the family] and come back to you by [time]. Is there anything you need from me before then?"', [['Continue', 'q5']], { tip: 'Relay what the tutor said to the family only after you have checked it. Same business day.' }),
      q5: n('ask', '"Do you have room to take on another student? How many hours a week are you comfortable with?"', [['Yes, has capacity', 'cap'], ['No, full', 'close']], { tip: 'Capacity rule for newer tutors: about 4 hours a week per student. Do not overload new tutors.' }),
      cap: n('do', 'Write down their capacity and subjects. Tell Sahib you have a tutor with room. Never promise a student before checking fit.', [['Continue', 'close']]),
      close: n('say', '"Thanks, this is great. Reminder: everything with the family goes through the group chat, no private texting. And remember, these students are paying for a result. What happens between sessions matters too. Talk next week."', [['Done', 'end']], { tip: 'Keep the tone friendly but serious. This is a job, not a favor.' }),
      end: n('end', 'Call complete.', [], { log: 'Record what the tutor said about each student (their words), any concerns, capacity, and follow ups with who and when. Confidence 1 to 5.' })
    }
  };

  P.flows['first-three'] = {
    title: 'After session 1 and after session 3 (tutor fit guarantee)', module: 'checkins',
    when: 'Call after the first session, and again after the third. Before the third session ends the family still has the guarantee: free swap AND hours back in the bank.',
    keywords: 'first session third session guarantee tutor fit satisfaction new student',
    start: 'pick',
    nodes: {
      pick: n('ask', 'Which check-in is this?', [['After session 1', 's1'], ['After session 3 (the guarantee call)', 's3']]),
      s1: n('say', '"Hi [Parent], Sandy from Northstar. How did the first session go? Anything you loved or anything you would change?"', [['They are happy', 's1-student'], ['Concern', 'concern']], { tip: 'First impressions decide the whole program. Do this the same day or next morning.' }),
      's1-student': n('say', 'To the student: "Did that feel okay? Were the explanations clear? Would you want anything done differently next time?" To the tutor: "How did it go? How did [Student] respond? Anything you noticed?"', [['Both fine', 'ok-close'], ['Any concern from anyone', 'concern']]),
      s3: n('say', '"Hi [Parent], Sandy from Northstar. [Student] has finished three sessions, which is our tutor fit guarantee window. Before we go further I want to be sure you and [Student] are comfortable with [Tutor]. If it is not the right fit, we swap tutors for free and the hours used in these first three sessions go back into your hour bank. So, honestly, how is it feeling?"', [['They are happy, keep the tutor', 's3-student'], ['Not sure or not happy', 'concern']], { tip: 'Say the guarantee out loud, it builds trust. Never pressure them to keep the tutor.' }),
      's3-student': n('say', 'To the student: "Are you enjoying sessions? Do you feel comfortable with [Tutor]? Is it making sense? Anything you would change?"  To the tutor: "How is [Student] responding? Is the student engaged? Any personality or communication mismatch? Do you foresee any issue?"', [['Everyone is happy', 'ok-close'], ['Anyone is not happy', 'concern']]),
      concern: n('say', '"Thank you for being honest, that is exactly what I need. Tell me what is not working, in your own words."', [['They explained', 'concern2']], { tip: 'Do not argue or defend the tutor. Do not rush. Write it down.' }),
      concern2: n('ask', '"If you could pick, would you rather we fix the specific thing with [Tutor], or try a different tutor?"', [['Try a different tutor', 'swap'], ['Fix it with the current tutor', 'fix']]),
      swap: n('link', 'Open: Tutor swap steps', [], { flow: 'tutor-fit' }),
      fix: n('say', '"Done. I will pass this feedback to [Tutor] word for word, they will adjust, and I will check in again after the next session. If it is still not right, we swap, no questions asked."', [['Done', 'end']], { tip: 'After the next session, check in with BOTH again. If you are fixing the same tutor a third time, take the initiative and offer the swap yourself.' }),
      'ok-close': n('say', '"Wonderful. We will keep going with [Tutor] on the game plan. I will check in again in two weeks, and you can message me in the group chat anytime."', [['Done', 'end']]),
      end: n('end', 'Check-in complete.', [], { log: 'Record: what the parent, student and tutor each said (word for word), the decision (keep this tutor or switch tutors), confidence 1 to 5. If a swap, note the date and that hours used in the first 3 sessions go back to the bank (Sahib applies it).' })
    }
  };

  /* ---------- FIXING PROBLEMS ---------- */
  P.flows['grades-flat'] = {
    title: 'Grades are not improving', module: 'problems',
    when: 'A parent or student says grades are flat or dropping, or you see it in the numbers.',
    keywords: 'grades not improving test score c minus failed bombed low plateau timing setup execution mock exam root cause',
    start: 'listen',
    nodes: {
      listen: n('say', '"Thank you for telling me, I know that is frustrating, and I want to get to the real cause rather than guess. Let me ask a few questions so we fix the right thing. What was the score on the last test, and what were the ones before it?"', [['They gave the scores', 'student']], { tip: 'Do NOT suggest changes yet. Facts first. Write down every score and date.', warn: 'Do not promise a grade or a timeline.' }),
      student: n('say', 'Ask the STUDENT: "Walk me through that test. What part felt hardest? Where did you get stuck or lose time? How did it feel when you first saw the problems?"', [['Ran out of time', 'cause-time'], ['Froze or did not know how to start', 'cause-setup'], ['Knew it but made mistakes in the steps', 'cause-exec'], ['Questions looked different from what we practice', 'cause-gap'], ['Panic or nerves', 'cause-nerves'], ['Not sure, cannot say', 'tutor-side']]),
      'tutor-side': n('do', 'Now get the TUTOR side. Call the tutor: "What have you covered in the last 2 to 3 weeks? What have you noticed about [Student]? What do you think went wrong on the test?" Then check the platform: homework done, practice test scores, hours used, session notes.', [['I have both stories', 'both']], { tip: 'Get what they TAUGHT first, then their theory. Do not suggest a cause to the tutor. Let them say it.' }),
      both: n('say', 'Say to yourself: "I have both sides. Now I give my advice." Compare: does the student story match the tutor story and the data? Pick the cause that fits ALL three.', [['Timing', 'cause-time'], ['Setup (start)', 'cause-setup'], ['Execution (steps)', 'cause-exec'], ['Practice easier than the test', 'cause-gap'], ['Nerves', 'cause-nerves'], ['Not enough practice outside sessions', 'cause-effort']], { tip: 'Setup means: "I did not know how to begin". Execution means: "I knew the method but messed up the steps". They need different fixes.' }),
      'cause-time': n('say', 'Fix: "The issue looks like pacing. Starting this week, every practice problem is done on a timer, with the tutor AND at home. [Tutor] will also do timed sections in session, and we will add a full timed mock about 5 to 6 days before the next big test. It sounds simple, but most students never practice with a clock, so it makes a real difference."', [['Continue', 'plan']]),
      'cause-setup': n('say', 'Fix: "When a student freezes at the start of a problem, it means the concept is not solid enough yet to recognize what to do. So we are going to slow down and rebuild the concept first: [Tutor] will explain it in a few different ways, have [Student] explain it back, and then try new problems. We build understanding before speed."', [['Continue', 'plan']]),
      'cause-exec': n('say', 'Fix: "[Student] knows the method, the points are leaking in the steps. We will do three things: more exam-level practice, an error log where every mistake is written down and categorized, and a mock exam before the next test so the mistakes show up in practice instead of on the real thing."', [['Continue', 'plan']]),
      'cause-gap': n('say', 'Fix: "That is a common one. The homework and review packets are easier than the real tests, so it does not prepare them for the hard questions. [Tutor] will move to exam-level problems, harder or equal to the test, so test day feels like review."', [['Continue', 'plan']]),
      'cause-nerves': n('say', 'Fix: "Test anxiety usually drops when the test stops being a surprise. We will run full mock exams under real conditions before the real one, so [Student] has already been through it."', [['Continue', 'plan']]),
      'cause-effort': n('link', 'Open: Student effort and engagement', [], { flow: 'effort' }),
      plan: n('say', 'Tell the family the plan: "Here is exactly what is changing: 1) [change one], 2) [change two], 3) [check-in date]. Please ask [Student] to [thing at home]. After the next test or quiz I will check in with you, [Tutor] and [Student] and we will look at the result together. If it is still not moving after that, we will rework the plan again, or look at the tutor."', [['Continue', 'tutor-relay']]),
      'tutor-relay': n('do', 'Call the tutor and give the feedback word for word. Ask: "Can we implement this starting the next session?" Wait for a clear yes. Put the change in the group chat notes. After the next session, check in with both again: "Was it better this time?"', [['Done', 'end']], { tip: 'If you have gone back and forth three times on the same tutor with no change, take the lead and offer a tutor swap.' }),
      end: n('end', 'Plan agreed.', [], { log: 'Record: the scores, what the student said, what the tutor said, the root cause you chose, the exact changes, who does them, and the date you check again. Confidence 1 to 5.' })
    }
  };

  P.flows['tutor-fit'] = {
    title: 'Not happy with the tutor (and how to swap)', module: 'problems',
    when: 'A family or student says they do not like the tutor, does not click, or the teaching does not work for them.',
    keywords: 'tutor swap change tutor not a fit comfortable personality style boring knowledge replacement guarantee',
    start: 'listen',
    nodes: {
      listen: n('say', '"Thank you for telling me. A tutor fit matters a lot, and changing tutors is not a failure, it is how we make sure it works. Tell me what is not working, in your own words."', [['They explained', 'detail']], { tip: 'Never defend the tutor. Never pressure them to keep going.' }),
      detail: n('ask', '"Is it more about how they teach, or about them as a person, or something practical like schedule or communication?"', [['How they teach (style, pace, explanations)', 'style'], ['Personality: just not comfortable or not clicking', 'comfort'], ['Knowledge: they do not seem to know it well', 'knowledge'], ['Practical: late, cancels, hard to reach', 'practical']]),
      style: n('say', '"Can you tell me more? Is it the lecturing? The way they walk through problems? The pace? Whatever you tell me I will pass to them word for word."', [['They gave specifics', 'try-or-swap']], { tip: 'Get detail. "Not good" is not enough. Ask for an example from a session.' }),
      comfort: n('say', '"That is completely okay, and I would not wait on this one. Let us find someone who is a better fit."', [['Go to swap', 'swap']], { tip: 'Comfort problems get an immediate swap. Do not trial them.', warn: 'If the discomfort is about anything inappropriate, stop and use Escalation immediately.' }),
      knowledge: n('say', '"Thank you. I will review this with [Tutor] and look at their session notes. If we agree the subject expertise is not strong enough, we will switch you to a tutor with stronger credentials."', [['Check, then decide', 'verify']]),
      verify: n('do', 'Check the tutor profile (subject, AP score) and the last sessions in the platform. Talk to the tutor: "What did you cover, how did it go?" If the concern holds, go to swap. If it does not, use the style path.', [['Concern holds', 'swap'], ['Concern does not hold, try fixing', 'try-or-swap']]),
      practical: n('link', 'Open: Scheduling and availability', [], { flow: 'scheduling' }),
      'try-or-swap': n('ask', '"Would you like me to give [Tutor] this feedback and try one more session, or would you rather switch tutors?"', [['Try one more session', 'feedback'], ['Switch tutors', 'swap'], ['This is the third time we are fixing the same tutor', 'swap']]),
      feedback: n('say', '"Done. I will give [Tutor] your exact words today. After the next session I will check in with both of you to see if it is better. If it still is not right, we switch, no questions asked."', [['Continue', 'tutor-feedback']]),
      'tutor-feedback': n('do', 'Call the tutor. Read the feedback word for word. Ask: "Can we do this from the next session?" Get a clear yes. After the next session check in with both: "Was everything better this time?"', [['Done', 'end-fix']]),
      swap: n('say', '"Absolutely. Here is exactly what happens: I will find you a new tutor and confirm they match [Student]\'s schedule and subject, and I will introduce them in the group chat within 24 hours. The game plan and everything we have done so far transfers over, so [Student] does not start over."', [['Continue', 'guarantee']]),
      guarantee: n('ask', 'Check: how many sessions has [Student] completed with this tutor?', [['3 or fewer (inside the guarantee)', 'g-yes'], ['More than 3', 'g-no']], { tip: 'Check the platform for the exact count before you speak.' }),
      'g-yes': n('say', '"You are inside our tutor fit guarantee, so the hours from those first sessions will go back into your hour bank. Sahib applies that, and I will confirm once it is done."', [['Continue', 'match']], { warn: 'You say hours go back to the bank. Do not say refund or cash.' }),
      'g-no': n('say', '"A tutor change is available at any time. Because [Student] is past the first three sessions, the earlier hours stay used, but the new tutor starts fresh with all the notes, so you lose no progress."', [['Continue', 'match']], { tip: 'If the family pushes back on hours, do not argue. Say: "I hear you. I will bring this to Sahib today and he will follow up." Then tell Sahib.' }),
      match: n('do', 'Match a replacement. Check in this order: subject expertise, availability that fits the student, personality (gender comfort for girls and female tutors), long-term commitment. Call the new tutor first and confirm: "Can you take [Student] for the full hours, starting [date]?" Get a clear yes before you tell the family.', [['New tutor confirmed', 'intro']], { tip: 'You always want a surplus of tutors so you can swap fast.' }),
      intro: n('do', 'Create or update the group chat. Send the intro text and ask the new tutor to post their intro video. Send the new tutor the trimmed onboarding form and the game plan. Tell Sahib so hours are adjusted and the old tutor is thanked.', [['Done', 'followup']]),
      followup: n('say', 'After the first session with the new tutor: "How did it go? Is [Student] comfortable? Anything you would change?"  Check in with the student too.', [['Done', 'end-swap']]),
      'end-fix': n('end', 'Fix agreed.', [], { log: 'Record: the exact complaint, what you told the tutor, the date of the next check, confidence 1 to 5.' }),
      'end-swap': n('end', 'Swap complete.', [], { log: 'Record: reason for the swap in the family\'s words, sessions completed, whether the guarantee applied, the new tutor, the date of the first session, and that you told Sahib.' })
    }
  };

  P.flows['scheduling'] = {
    title: 'Scheduling and availability', module: 'problems',
    when: 'Sessions are not happening consistently, times do not work, or someone keeps cancelling.',
    keywords: 'schedule availability reschedule cancel no show late time zone not enough sessions before test',
    start: 'ask',
    nodes: {
      ask: n('ask', '"Help me understand what is going on with the schedule. Which of these is closest?"', [['Tutor cancels, is late or no shows', 'tutor-bad'], ['Student or family cancels often', 'family-bad'], ['The times just do not work anymore (activities, school, time zone)', 'times'], ['They want more sessions before a test or finals', 'more']]),
      'tutor-bad': n('say', '"I am sorry, that is not the experience we want, and I am going to handle it. Tell me which sessions were missed or late, and the dates."', [['Got the dates', 'tutor-fix']], { tip: 'Apologize once, clearly. Do not blame the tutor in front of the family.' }),
      'tutor-fix': n('do', 'Check the platform for the dates. Talk to the tutor today: "The family reported [dates]. What happened? What do you need to make the schedule reliable?" Tell the tutor clearly: consistency is non negotiable. Make sure hours were not deducted for sessions the tutor missed, and tell Sahib. If it repeats, treat it as a tutor performance issue.', [['Done', 'tutor-tell']]),
      'tutor-tell': n('say', '"I spoke with [Tutor] today. Here is what is changing: [fixed day and time every week], and I will check in after the next two sessions. Any session the tutor missed will not count against your hours."', [['Done', 'end']], { warn: 'Only say hours will not count after you confirmed with Sahib the first time.' }),
      'family-bad': n('say', '"I understand schedules get busy. To keep [Student] on track, our policy is 24 hours notice to reschedule. Would it help to lock in a fixed weekly time, or would a different day work better?"', [['They agree on a time', 'lock'], ['They ask for flexibility', 'flex']]),
      flex: n('say', '"We will always try to be flexible. Let me ask [Tutor] what is possible and get back to you today. If you can give me two or three backup times each week, that makes it much easier."', [['Done', 'lock']], { tip: 'Exceptions to the 24 hour rule go to Sahib.' }),
      times: n('say', '"That makes sense, things change. What days and times work best now, and what is the time zone?"', [['Got the new times', 'rematch']]),
      rematch: n('do', 'Ask the tutor if the new times work. If yes, update everything and confirm in the group chat. If not, find a tutor whose availability matches and follow the swap steps. Do not make the family wait more than one business day for an answer.', [['Done', 'lock']]),
      more: n('say', '"Absolutely. Which test or date are we building toward? I will ask [Tutor] to add [number] extra sessions before it, and I will confirm the times in the group chat today."', [['Done', 'lock']], { tip: 'Extra sessions use hours from their bank. If they are low, move to the Hours and Renewal flow.' }),
      lock: n('say', 'Confirm out loud: "So, to repeat: [day/time] every week with [Tutor]. If anything changes, message the group chat at least 24 hours before. I will check in after the next two sessions."', [['Done', 'end']]),
      end: n('end', 'Schedule fixed.', [], { log: 'Record: the problem in their words, the exact new schedule, who agreed, and the date you check next. Confidence 1 to 5.' })
    }
  };

  P.flows['effort'] = {
    title: 'Student effort, focus and homework', module: 'problems',
    when: 'The tutor or parent says the student is not doing homework, is distracted, or is not engaged.',
    keywords: 'homework not doing distracted phone focus engaged lazy motivation practice between sessions end of day form',
    start: 'verify',
    nodes: {
      verify: n('do', 'Before you talk to anyone: check the platform for homework assigned vs done, and the last session notes. Facts first.', [['I have the facts', 'who']]),
      who: n('ask', 'Who raised it?', [['The tutor', 'student'], ['The parent', 'student'], ['I saw it in the data', 'student']]),
      student: n('say', 'Talk to the student without shame: "I am not here to get you in trouble. I want to understand what makes the homework hard to do. Is it too long, too hard, no time, or just not motivating?"', [['Too long or no time', 'time'], ['Too hard / confusing', 'hard'], ['Distracted (phone, gaming)', 'distract'], ['Does not see the point', 'point']]),
      time: n('say', '"Totally fair. Let us shrink it. We will set a small daily target, about 30 to 40 minutes, and [Tutor] will assign only what matters most. Small and consistent beats big and skipped."', [['Continue', 'parent']]),
      hard: n('say', '"Thank you for saying that, it is useful. It means the homework is ahead of where you are. I will ask [Tutor] to match the homework to where you are now and rebuild the base."', [['Continue', 'parent']]),
      distract: n('say', '"That is normal. Here is a trick that works: do the homework in a timed block with the phone out of the room, then take a break. Would 25 minutes on, 5 off work for you?"', [['Continue', 'parent']]),
      point: n('say', '"That is honest. Let me connect it to something real: [Student]\'s next test is on [date] and the goal is [goal]. The practice between sessions is what moves that number. What would make it feel worth it?"', [['Continue', 'parent']]),
      parent: n('say', 'To the parent, honestly and kindly: "Here is what I am seeing. The sessions are going well, but the practice between sessions is where grades really move, and that part is not happening consistently yet. Here is the plan: smaller daily homework, a short end of day form so we can see it, and I will check in on it weekly. It would help a lot if you could support a set time at home."', [['They agree', 'plan'], ['They push back or blame us', 'pushback']], { tip: 'We control the sessions and the plan. The student controls the practice. Say both with care.', warn: 'Do not promise a grade if effort does not change.' }),
      pushback: n('say', '"I hear you. I want to be straight: the tutor and I will do our part and I will make sure the work is the right size. But results come from both sides. Let us try this for two weeks and look at the numbers together."', [['Continue', 'plan']]),
      plan: n('do', 'Tell the tutor the agreed homework size and format word for word. Put the daily target in the group chat. Check homework completion in the platform weekly. After two weeks: if nothing changed, book a direct conversation with the parent and tell Sahib.', [['Done', 'end']]),
      end: n('end', 'Plan set.', [], { log: 'Record: the facts from the platform, what the student said, what the parent said, the agreed daily target, and the date you re-check. Confidence 1 to 5.' })
    }
  };

  P.flows['mismatch'] = {
    title: 'Stories do not match', module: 'problems',
    when: 'The tutor says one thing and the family or student says another, or everyone says fine but the grades say otherwise.',
    keywords: 'tutor says fine student says not both say fine grades not adding up defensive he said she said disagree',
    start: 'pick',
    nodes: {
      pick: n('ask', 'What is the situation?', [['Tutor says fine, student or parent says not fine', 'a'], ['Everyone says fine, but grades are flat or dropping', 'b'], ['Tutor blames the student, student blames the tutor', 'c'], ['Parent is unhappy and the tutor is defensive', 'd']], { tip: 'Do not decide who is right. Your job is to find out what is TRUE with data, then give both sides the same plan.' }),
      a: n('say', 'Step 1: go back to the person who said not fine and get specifics: "Tell me about a session where it was not working. What happened?" Step 2: check platform notes and homework. Step 3: ask the tutor neutrally: "The student mentioned [specific]. What is your view of that session?" Do not say who said it unless needed.', [['I have specifics and data', 'decide']]),
      b: n('say', 'Happy feelings with flat grades usually means: the sessions are comfortable but not hard enough, or the practice does not match the test. Ask the student: "What do the test questions look like compared to what you practice?" Ask the tutor: "Are we doing exam level problems? Are we timing it?" Check platform: practice tests and scores.', [['Continue', 'grades-link']]),
      'grades-link': n('link', 'Open: Grades not improving', [], { flow: 'grades-flat' }),
      c: n('say', 'Do not take a side. Say to each: "Thank you. I heard [their words]. I am going to share it with the other person so we can reset. Our goal is the same: getting [Student] to [goal]." Then have a joint conversation: "Here is what I heard from both sides. Here is what changes for each of you starting now." Be firm: sessions AND outside work are the commitment.', [['Continue', 'decide']], { tip: 'Tutors who feel underpaid or do not care will say "everything is fine". Stay firm: students pay for a result, not an hour.' }),
      d: n('say', 'To the tutor: "The family shared [exact feedback]. I checked the platform and [what you saw]. This is the standard we hold, and we need to change [X, Y, Z]. Are you on board?" Get a clear yes or no. A hesitation is information.', [['Tutor agrees', 'decide'], ['Tutor does not agree or pushes back', 'tutor-risk']]),
      'tutor-risk': n('say', '"I hear you. These students are paying for a result and we need a tutor who is fully committed to it, inside and outside sessions. Let us talk through what is making this hard."', [['Continue', 'decide']], { warn: 'If the tutor stays defensive, tell Sahib. A tutor swap may be the right call.' }),
      decide: n('ask', 'Based on the data, what is true?', [['The tutor needs to change something', 'fix-tutor'], ['The student needs to change something', 'effort-link'], ['It is a real fit problem', 'tutor-link'], ['Mixed, both need to adjust', 'both']]),
      'fix-tutor': n('do', 'Give the tutor the feedback word for word with a specific change and a date. Tell the family what is changing. Check both after the next session.', [['Done', 'end']]),
      'effort-link': n('link', 'Open: Student effort and engagement', [], { flow: 'effort' }),
      'tutor-link': n('link', 'Open: Not happy with the tutor', [], { flow: 'tutor-fit' }),
      both: n('do', 'Give each side one clear, specific change. Tell the family and the tutor the same plan. Set one check date for both.', [['Done', 'end']]),
      end: n('end', 'Resolved or plan set.', [], { log: 'Record: what each person said (word for word), what the platform showed, what you decided was true, the plan for each side, and the check date. Confidence 1 to 5.' })
    }
  };

  P.flows['tutor-quit'] = {
    title: 'Tutor wants to quit or becomes unavailable', module: 'problems',
    when: 'A tutor says they are dropping, cannot do finals, or stops responding.',
    keywords: 'tutor quit leaving drop out unavailable finals no response ghost replacement commitment pay',
    start: 'listen',
    nodes: {
      listen: n('say', '"Thanks for telling me directly. I appreciate it. Can you share what is going on? I want to understand it fully."', [['They explained', 'reason']], { tip: 'The family should never hear about this from the tutor first. You manage the message.' }),
      reason: n('ask', 'What is the main reason?', [['Too busy (school, finals, other job)', 'busy'], ['Pay', 'pay'], ['Problem with the family or student', 'family'], ['Just wants out', 'out']]),
      busy: n('say', '"I understand. Is there a smaller version that works, like fewer sessions a week for the next 2 to 3 weeks, or is it a full stop? I want to be honest with you that there is a student depending on this and a quick plan helps everyone."', [['Reduced hours possible', 'reduced'], ['Full stop', 'handoff']]),
      reduced: n('do', 'Agree the reduced schedule in writing (group chat). Tell the family about the temporary change before anything is missed. Start sourcing a backup tutor now.', [['Done', 'end']]),
      pay: n('say', '"Thank you for being open. Pay changes are Sahib\'s decision. I will bring it to him today and come back to you with an answer by tomorrow. In the meantime, can we count on you for the next sessions?"', [['Continue', 'tell-sahib']], { warn: 'Never promise a raise. Raises follow reliability and student results and are decided by Sahib.' }),
      'tell-sahib': n('do', 'Message Sahib today with the tutor name, the students they have, and exactly what they said about pay. Get the answer back to the tutor the next day.', [['Done', 'end']]),
      family: n('say', '"Thank you for telling me. Tell me exactly what happened and when. I will check it and talk to the family, and we will decide the best next step."', [['Continue', 'mismatch-link']]),
      'mismatch-link': n('link', 'Open: Stories do not match', [], { flow: 'mismatch' }),
      out: n('say', '"I appreciate the honesty. I need two things from you: please finish the sessions already scheduled, and write handoff notes for the next tutor, what you covered, where [Student] is strong, and where they struggle. That helps the student a lot."', [['Continue', 'handoff']]),
      handoff: n('do', 'Find a replacement NOW (follow the swap steps in "Not happy with the tutor"). Confirm the new tutor can commit to the full hours. Tell the family yourself, proactively: "Quick update, [Tutor] is no longer able to continue. I have already lined up [New Tutor], who is [credentials]. Here is the plan for the transition." Transfer the game plan and notes. Never say it was the tutor\'s fault or reveal reasons.', [['Done', 'end']], { tip: 'This is why we always build a tutor surplus.', warn: 'Do not blame the tutor to the family. Do not let the student go more than a few days without a session.' }),
      end: n('end', 'Handled.', [], { log: 'Record: the reason in the tutor\'s words, the decision, the replacement tutor, what you told the family and when, and the date of the first session with the new tutor. Tell Sahib.' })
    }
  };

  /* ---------- HARD CALLS ---------- */
  P.flows['upset-parent'] = {
    title: 'Angry or upset parent', module: 'hard',
    when: 'A parent is frustrated, raising their voice, or sending an angry message. Use this before you say anything back.',
    keywords: 'angry upset mad furious yelling complaint frustrated parent de-escalate calm',
    start: 'breathe',
    nodes: {
      breathe: n('do', 'Before you speak: breathe in for 3 seconds, out for 3. Lower your voice, slow your pace. They are angry about the situation, not at you. Your job is to be the calmest person on the call.', [['I am ready', 'listen']], { tip: 'If you freeze, use a rescue line: "Let me make sure I fully understand. Can you tell me more?" That buys you 30 seconds.' }),
      listen: n('say', 'Say: "Thank you for telling me directly, and I am sorry you are dealing with this. I want to understand exactly what happened so I can fix it. Please tell me everything, I will not interrupt."', [['They vented. I listened without interrupting.', 'reflect']], { tip: 'Do not defend, explain or correct while they vent. Write notes. Let them finish. Silence is fine.', warn: 'Never say "calm down", "that is not what happened", or "our policy is".' }),
      reflect: n('say', 'Repeat it back: "So what I am hearing is [1 to 3 points in their own words]. Did I get that right? Is there anything else?"', [['They confirm', 'empathy'], ['They add more', 'listen']], { tip: 'Wait for a yes. A parent who feels heard drops their voice by half.' }),
      empathy: n('say', '"That makes complete sense, and if I were in your position I would feel the same. You are investing in [Student], and you should expect it to work. Let me make this right."', [['Continue', 'bucket']]),
      bucket: n('ask', 'What is the actual issue underneath?', [['The tutor (quality, attitude, not showing up)', 'tutor'], ['Grades not moving', 'grades'], ['Scheduling or missed sessions', 'sched'], ['Student is not putting in effort', 'effort'], ['Billing, money, or wants out', 'refund'], ['Something I do not know yet', 'ask'], ['They calmed down and it is resolved', 'ending']]),
      ask: n('say', '"Help me pinpoint it. Is the biggest concern the tutor, the results, the schedule, or something else?"', [['They named it', 'bucket']]),
      tutor: n('link', 'Open: Not happy with the tutor', [], { flow: 'tutor-fit' }),
      grades: n('link', 'Open: Grades not improving', [], { flow: 'grades-flat' }),
      sched: n('link', 'Open: Scheduling and availability', [], { flow: 'scheduling' }),
      effort: n('link', 'Open: Student effort and engagement', [], { flow: 'effort' }),
      refund: n('link', 'Open: Wants a refund', [], { flow: 'refund' }),
      ending: n('end', 'Call handled.', [], { log: 'Record: everything the parent said (word for word), what they asked for, what you promised (should be only a follow up time), and tell Sahib the same day if there was any anger, refund talk or threat. Confidence 1 to 5.' })
    }
  };

  P.flows['refund'] = {
    title: 'Parent wants a refund', module: 'hard',
    when: 'A parent says "I want my money back", "cancel and refund", or mentions a chargeback.',
    keywords: 'refund money back cancel chargeback dispute guarantee lawyer demand cash',
    start: 'calm',
    nodes: {
      calm: n('say', 'Calm opening: "Thank you for telling me directly. I really appreciate it, and I want to make sure we handle this properly. Before we talk about options, help me understand what has been going on, because I want to make this right."', [['Continue', 'listen']], { tip: 'Never open with policy. Never say no first. Never say yes first. Open with curiosity.', warn: 'You never promise a refund, discount, free hours or any outcome. Only Sahib decides refunds.' }),
      listen: n('say', 'Let them talk fully. Then: "That is really helpful. Let me make sure I have it right: [repeat their reasons]. Is that the main thing?"', [['Continue', 'threat']]),
      threat: n('ask', 'Did they threaten legal action, a chargeback, a bad review, or raise a safety or conduct concern?', [['Yes: legal, chargeback, or safety', 'stop'], ['No', 'bucket']], { warn: 'Legal threat, chargeback or safety issue: stop here.' }),
      stop: n('say', '"I understand, and I take that seriously. I am going to bring this to Sahib right now and he will contact you today. I do not want to say anything that is not accurate, so I will let him address it directly. What is the best number and time to reach you?"', [['Done', 'escalate-now']], { warn: 'Do not argue, explain, defend, or promise anything.' }),
      'escalate-now': n('do', 'Message Sahib immediately with: family name, student, exactly what they said (word for word), when they want a callback. Do not wait until the end of the day.', [['Done', 'end-escalated']]),
      bucket: n('ask', 'What is the real reason behind the refund request?', [['Tutor is not good or not a fit', 'r-tutor'], ['Grades have not improved', 'r-grades'], ['Schedule or tutor reliability', 'r-sched'], ['Student is not engaged', 'r-effort'], ['Cost, money problem, or life change', 'r-cost'], ['Expectations were not what they thought', 'r-expect']], { tip: 'Most refund requests are really one of these. Fix the real issue and the refund request usually goes away.' }),
      'r-tutor': n('say', '"Thank you, that is useful. Before we talk about anything else, I would like to make that right: I can find [Student] a new tutor. We will match someone based on exactly what was not working, and I will personally follow up after their first session. If it is not right, tell me and we will keep adjusting. Would that be okay to try?"', [['They accept a swap', 'swap'], ['They still want out', 'check']]),
      swap: n('link', 'Open: Tutor swap steps', [], { flow: 'tutor-fit' }),
      'r-grades': n('say', '"That is the most important thing and I take it seriously. Let us look at why. Can I ask you a few questions about the last test, and then I will speak to [Tutor] and [Student] so we can change the plan?"', [['They agree', 'grades-link'], ['They refuse and still want out', 'check']]),
      'grades-link': n('link', 'Open: Grades not improving', [], { flow: 'grades-flat' }),
      'r-sched': n('say', '"I am sorry about that. That is not acceptable and I will fix it today. Let me look at what happened and propose a reliable schedule or a tutor change."', [['They agree', 'sched-link'], ['They still want out', 'check']]),
      'sched-link': n('link', 'Open: Scheduling and availability', [], { flow: 'scheduling' }),
      'r-effort': n('say', '"I appreciate your honesty. I can help with that: a smaller homework load, a simple daily routine, and I will check in weekly. Many students turn this around once the routine is right."', [['They agree', 'effort-link'], ['They still want out', 'check']]),
      'effort-link': n('link', 'Open: Student effort and engagement', [], { flow: 'effort' }),
      'r-cost': n('say', '"I completely understand, and I appreciate you telling me. Let me bring this to Sahib so he can look at what is possible. Can I take a note of your situation and have him contact you by [tomorrow]?"', [['Continue', 'escalate-now']], { warn: 'Do not offer discounts or payment plans. That is Sahib\'s decision.' }),
      'r-expect': n('say', '"Thank you for telling me. Let us look at what you were hoping for and what is realistic. What were you expecting to see by now?"', [['They explained', 'check']], { tip: 'Do not argue about what was promised. Write down their exact expectation and bring it to Sahib.' }),
      check: n('ask', 'They still want a refund after you tried to fix the real issue. Check eligibility first (platform and signed agreement). Which applies?', [['Within the first 3 sessions (tutor fit guarantee)', 'g3'], ['Within the first 4 weeks (opt-out window)', 'w4'], ['Outside both windows', 'out']]),
      g3: n('say', '"Because [Student] is within the first three sessions, our tutor fit guarantee applies: we switch tutors for free and the hours used in those sessions go back into your bank. Would you like me to find a new tutor, or would you prefer to use the hours for another subject?"', [['They accept', 'end-fixed'], ['They still insist on money back', 'w4']], { warn: 'Say "hours back into the bank". Never say "refund" or promise cash.' }),
      w4: n('say', '"I understand. I am going to document your request exactly as you gave it and bring it to Sahib today. He reviews every request personally. He will contact you by [time] with the options. I will not leave you without an answer."', [['Continue', 'escalate-now']], { tip: 'Check the signed agreement for the 4 week opt-out: prorated refund minus a 3% admin fee. YOU never approve or promise it. Sahib decides.', warn: 'Never say "we do not do refunds" and never say "I will refund you".' }),
      out: n('say', '"Thank you for being patient with me. Here is what I can do right now: [offer] a free tutor change, extra support sessions, or using the remaining hours for another subject. I will also bring your request to Sahib today so he can review it personally. Would any of those help while he looks at it?"', [['Continue', 'escalate-now']]),
      'end-fixed': n('end', 'Resolved without a refund.', [], { log: 'Record: the reason, what you offered, what they accepted, and the follow up date. Tell Sahib it was a close call.' }),
      'end-escalated': n('end', 'Escalated to Sahib.', [], { log: 'Record word for word everything the family said, which window applies, what you offered, and what time they expect a callback. Send to Sahib immediately.' })
    }
  };

  P.flows['cancel'] = {
    title: 'Family wants to stop or pause', module: 'hard',
    when: 'A family says they want to stop, take a break, or are not continuing, without asking for money back.',
    keywords: 'cancel stop pause break quit leave done no more sessions summer remaining hours',
    start: 'why',
    nodes: {
      why: n('say', '"Thank you for letting me know. I am sorry to hear that. Before anything else, can I understand what is behind the decision? It helps us improve, and there may be an easy fix."', [['They explained', 'bucket']]),
      bucket: n('ask', 'What is the reason?', [['Finished the goal (test done, grade achieved)', 'done'], ['Busy or need a break', 'break'], ['Money', 'money'], ['Unhappy (tutor, results, scheduling)', 'unhappy']]),
      done: n('say', '"That is wonderful, congratulations. If there are hours left in your bank, they stay available whenever [Student] needs them, for any subject. When the next class or test comes up, just message me."', [['Continue', 'end']], { tip: 'This is also the perfect moment for a testimonial. See that flow.' }),
      break: n('say', '"Totally understandable. Your remaining hours stay in your bank, so [Student] can come back to the exact point they stopped. Would you like me to check in with you in [2 to 4 weeks] to see what you need?"', [['Continue', 'end']]),
      money: n('say', '"I appreciate you telling me. I do not want to leave you without options. I am going to share your situation with Sahib so he can look at what is possible. Can he reach you by [tomorrow]?"', [['Continue', 'end']], { warn: 'You do not offer discounts or payment plans.' }),
      unhappy: n('say', '"I am sorry about that. I would like a chance to fix it. Tell me what is not working, and give me a week to make it right."', [['They explained', 'route']]),
      route: n('ask', 'Which issue?', [['Tutor', 'tutor'], ['Grades', 'grades'], ['Scheduling', 'sched'], ['Wants money back', 'refund']]),
      tutor: n('link', 'Open: Not happy with the tutor', [], { flow: 'tutor-fit' }),
      grades: n('link', 'Open: Grades not improving', [], { flow: 'grades-flat' }),
      sched: n('link', 'Open: Scheduling and availability', [], { flow: 'scheduling' }),
      refund: n('link', 'Open: Wants a refund', [], { flow: 'refund' }),
      end: n('end', 'Conversation complete.', [], { log: 'Record the reason, what you offered, hours remaining, and tell Sahib the same day if they are stopping.' })
    }
  };

  P.flows['discount'] = {
    title: 'Asks for a discount, extra free hours or special deal', module: 'hard',
    when: 'A family asks for a lower price, free sessions, or makes a special request about money.',
    keywords: 'discount free hours price cheaper deal negotiate promo coupon payment plan extra',
    start: 'say',
    nodes: {
      say: n('say', '"I understand, and I appreciate you asking. Pricing and any exceptions are decided by Sahib personally, so I do not want to promise something I cannot confirm. Let me take your request to him. Can you tell me a bit about the situation, so I can explain it properly?"', [['They explained', 'note']], { warn: 'Never promise a discount, free hour or payment plan. Never say "maybe" either.' }),
      note: n('say', '"Thank you. I am writing it down. Sahib will get back to you by [tomorrow]. In the meantime, is there anything with [Student]\'s tutoring I can help with?"', [['Done', 'end']]),
      end: n('end', 'Passed to Sahib.', [], { log: 'Send Sahib the family, student, exactly what they asked for and their reason, word for word.' })
    }
  };

  P.flows['escalation'] = {
    title: 'When to stop and call Sahib', module: 'hard',
    when: 'Anything serious, unusual or outside your authority. When in doubt, escalate.',
    keywords: 'escalate sahib safety legal threat chargeback conduct inappropriate harassment emergency approve decision',
    start: 'pick',
    nodes: {
      pick: n('ask', 'What is happening?', [['Safety or conduct concern (anything inappropriate, student safety)', 'safety'], ['Legal threat, chargeback, public review threat', 'legal'], ['Refund, discount, free hours or money request', 'money'], ['Tutor performance problem that keeps repeating', 'perf'], ['Something unusual I have not seen before', 'unusual']]),
      safety: n('say', 'Act immediately: 1) Ensure the student is safe. 2) Do not interrogate the student or tutor. 3) Message AND call Sahib right now. 4) Do not let that tutor continue sessions until Sahib decides. 5) Write down exactly what was said.', [['Done', 'end']], { warn: 'Safety issues are IMMEDIATE, not same day.' }),
      legal: n('say', 'Stay calm and say: "I take that seriously. I am bringing it to Sahib right now and he will contact you today." Do not argue, explain or promise. Message Sahib immediately with the exact words used.', [['Done', 'end']]),
      money: n('say', 'You never decide. Say: "Let me take this to Sahib and I will come back to you by [time]." Send Sahib: family, amount in question, what they asked, their reason, what window applies (3 sessions or 4 weeks).', [['Done', 'end']]),
      perf: n('say', 'If you have fixed the same tutor three times, take the initiative: offer the family a swap yourself and tell Sahib. Never leave a family waiting while the same problem repeats.', [['Done', 'end']]),
      unusual: n('say', 'Say to the family: "That is a good question. Let me look into it so I give you the right answer, and I will get back to you by [time]." Then ask Sahib. It is always okay to say you need to check.', [['Done', 'end']]),
      end: n('end', 'Escalated.', [], { log: 'Record what happened, when you told Sahib, and what you told the family.' })
    }
  };

  /* ---------- HOURS AND GROWTH ---------- */
  P.flows['low-hours'] = {
    title: 'Low on hours (check-in and renewal)', module: 'hours',
    when: 'Under 10 hours remaining is a check-in. 5 hours or fewer is a renewal check-in.',
    keywords: 'low hours renewal renew running out remaining bank extend more hours package',
    start: 'which',
    nodes: {
      which: n('ask', 'How many hours are left?', [['Under 10 hours (check-in)', 'checkin'], ['5 hours or fewer (renewal check-in)', 'renew']]),
      checkin: n('say', 'Check in naturally: "Hi [Parent], quick note: [Student] has about [X] hours left, so we are getting close to the end of the package. I wanted to see how things are going and what [Student] still needs before [test / end of year]. How are you feeling about the results so far?"', [['They are happy', 'plan'], ['They have concerns', 'concern']], { tip: 'You are not selling. You are checking in and mentioning hours. Sahib handles renewals and pricing.' }),
      renew: n('say', '"Hi [Parent], [Student] has about [X] hours left. I wanted to check in properly before we get there: how are you feeling about the progress, and what does [Student] still need to get to [goal]?"', [['They are happy and want more', 'plan'], ['They have concerns', 'concern'], ['They say they are done', 'cancel-link']]),
      plan: n('say', '"That is great. Based on what [Tutor] and I see, here is what [Student] still needs: [topics]. I will pass this to Sahib so he can reach out with the options for continuing. Is there a time that works for him to call you?"', [['Done', 'end']], { warn: 'You do not quote prices, packages or discounts. You pass it to Sahib with a note.' }),
      concern: n('say', '"Thank you for telling me. Let me fix that first, and we can talk about next steps after we see results."', [['Route to the issue', 'route']]),
      route: n('ask', 'Which issue?', [['Tutor', 'tutor'], ['Grades', 'grades'], ['Scheduling', 'sched'], ['Effort', 'effort']]),
      tutor: n('link', 'Open: Not happy with the tutor', [], { flow: 'tutor-fit' }),
      grades: n('link', 'Open: Grades not improving', [], { flow: 'grades-flat' }),
      sched: n('link', 'Open: Scheduling and availability', [], { flow: 'scheduling' }),
      effort: n('link', 'Open: Student effort and engagement', [], { flow: 'effort' }),
      'cancel-link': n('link', 'Open: Family wants to stop or pause', [], { flow: 'cancel' }),
      end: n('end', 'Done.', [], { log: 'Record hours left, what the family said, and tell Sahib so he can follow up on renewal.' })
    }
  };

  P.flows['testimonial'] = {
    title: 'Collect a testimonial (live interview call)', module: 'hours',
    when: 'A family is happy: great result, grade jump, finished a program, or a "heck yes" on a check-in. Always collect it live on a short recorded call, not by voice note.',
    keywords: 'testimonial review referral happy success story video interview live call record quote feedback',
    start: 'confirm',
    nodes: {
      confirm: n('ask', 'Is the family genuinely happy right now, with no open problems and a real win (test score, grade jump, finished hours)?', [['Yes', 'ask'], ['Not sure or something is open', 'wait']], { warn: 'Never ask while something is unresolved.', tip: 'Best moments: right after a great test result, at the end of a program, or on the check-in where they say "heck yes".' }),
      wait: n('end', 'Wait. Fix the issue first, then ask.', []),
      ask: n('say', '"I am so happy to hear that. [Student] worked really hard. We would love to capture it in your own words, because it helps other families who are where you were. Would you be open to a quick 15 minute call with [Student] and you, where I ask a few questions? It is just a relaxed conversation, nothing scripted. What day this week works?"', [['They say yes', 'schedule'], ['They only want something quick (voice note or text)', 'fallback'], ['They say no or not now', 'end']], { tip: 'Keep it light. Never push. A no is fine.' }),
      fallback: n('say', '"Of course, that works too. Just tell me in your own words: what was going on before, what changed, and how [Student] feels now. If you ever have time for a quick call, that is even better, because we can catch the full story."', [['Done', 'end-fallback']], { tip: 'A live interview always gets a better result than a voice note. Offer the call first, use this only if they decline.' }),
      schedule: n('do', 'Book the call and tell Sahib so he can join and run it, or run it yourself. Make sure the call is RECORDED (Fathom) and BOTH the student and the parent are on. Tell them to be on camera if possible. Let the family know it is recorded and what it will be used for. Get a clear yes on that before you start.', [['Call is booked', 'open']], { warn: 'Always get their permission to record and use it before the call starts.' }),
      open: n('say', 'Open warmly: "Thank you both for doing this. I am just going to ask a few questions, answer honestly, there are no wrong answers, and good and bad feedback are both useful. We are recording this so we can share it with other families, only with your okay."', [['Start the questions', 'q1']]),
      q1: n('ask', 'Q1. The overall feeling: "How did you feel about the program overall? How was your experience working with [Tutor]?"', [['Next', 'q2']], { tip: 'Ask it, then stop talking. Let the student answer first, then the parent. If an answer is short, say "Tell me more about that."' }),
      q2: n('ask', 'Q2. The result: "Tell me about your results. How is school going, what was your most recent test score, and how many tests have you taken so far?"', [['Next', 'q3']], { tip: 'Get a real number: the grade, test score or AP score. If they say "100 on my first test", ask "Wow, how did that feel?"' }),
      q3: n('ask', 'Q3. Before and after: "What was your situation before we started, and what is different now? What gaps did you not realize you had?"', [['Next', 'q4']], { tip: 'This is the most valuable answer. Ask follow ups: "When did you first realize that?" and "What did the program change for you?"' }),
      q4: n('ask', 'Q4. How it works: "If a friend were joining, how would you describe a typical session? How was the time commitment, and what advice would you give them?"', [['Next', 'q5']]),
      q5: n('ask', 'Q5. Homework and platform: "How was the homework, a good amount or too much? What did you think of the portal, the practice tools and the weekly emails?"', [['Next', 'q6']]),
      q6: n('ask', 'Q6. The tutor: "How was [Tutor] as a tutor? What did they do best? Is there anything they could have done better, any criticism at all?"', [['Next', 'q7']], { tip: 'Always ask for criticism. It makes the praise believable, and you learn something. Pass anything useful to the tutor, word for word.' }),
      q7: n('ask', 'Q7. Parent turn: "[Parent], how do you feel about the investment now? What did you see change in [Student], like ownership, accountability or attitude?"', [['Next', 'q8']]),
      q8: n('ask', 'Q8. Looking ahead: "What is coming up next, like your next test or class? Would you recommend Northstar to other families, and what would you tell them?"', [['Finish the call', 'close']]),
      close: n('say', '"Thank you both, this was so helpful. We are going to share the best parts only with your okay. I will message you in the group chat what we plan to use, and you can approve it."', [['Done', 'end']]),
      end: n('end', 'Interview complete.', [], { log: 'Make sure the recording is saved. Tell Sahib it exists (date, student, parent) and what the highlight quotes were. Never share a clip or quote until the family approves it in the group chat.' }),
      'end-fallback': n('end', 'Voice note or text collected.', [], { log: 'Record the quote word for word (only what they said, never rewrite it), tell Sahib it exists, and never share it without their approval. Try for a live call next time.' })
    }
  };

  /* ---------- TUTOR HIRING ---------- */
  P.flows['tutor-screen'] = {
    title: 'Step 1: Quick screening call with a tutor applicant', module: 'tutors',
    when: 'An applicant came in from an ad, Indeed, Handshake or a referral. Call before anything else. About 10 minutes.',
    keywords: 'tutor hiring screening call applicant interview base questions ap score availability commitment audition video first call',
    start: 'open',
    nodes: {
      open: n('say', '"Hi [Applicant], this is [Your name] from Northstar Academic Prep. Thanks for applying. Is now still a good time for a quick 10 minute call? I will ask a few basic questions, tell you how the job works, and if it feels like a fit, the next step is a short intro video."', [['They have time', 'q1'], ['Not a good time', 'resched']], { tip: 'Goal of this call: confirm they are a real, reliable person who can commit through AP season. You are vetting quickly. There are thousands of people who can tutor, so only move forward the ones who take it seriously.' }),
      resched: n('end', 'Reschedule within 24 hours and confirm by text.', [], { log: 'Note the applicant name, source and the new call time.' }),
      q1: n('ask', 'Q1. "Tell me a little about yourself. Where do you go to school, what is your major, and what year are you?"', [['Answered, clear and professional', 'q2'], ['Very short, unclear, or unprofessional', 'flag']], { tip: 'Listen to how they talk: clear, polite, confident. Stuttering, mumbling or one word answers are a flag, not a no.' }),
      flag: n('say', 'Probe once: "Tell me a bit more about that." If they are still very short or low energy, note it and continue. You will judge more on the video.', [['Continue', 'q2']]),
      q2: n('ask', 'Q2. "Which AP or Honors classes can you tutor? What did you score on those AP exams, or what grade did you get in the class?"', [['Strong scores (5s, 4s, A grades) in subjects we need', 'q3'], ['Weak scores or unsure', 'weak']], { tip: 'Most needed: AP Calc AB/BC, AP Precalc, Physics, Chem. Always ask the score. If they say something vague, ask for the exact number.' }),
      weak: n('say', '"Thanks for being honest. We usually look for strong scores in the subjects you teach. Is there a subject where you scored a 5 or 4?"', [['They have a stronger subject', 'q3'], ['No strong subject', 'pass']]),
      q3: n('ask', 'Q3. "Have you tutored before? How long, and what was your approach when a student was stuck?"', [['Has experience, explains a method', 'q4'], ['No experience but strong and eager', 'q4'], ['No clear method', 'q4']], { tip: 'Note the answer word for word. No experience is okay if they are sharp and professional. We train the method.' }),
      q4: n('ask', 'Q4. "Do you have an iPad or digital writing device with a stylus? Tutoring is online and you need to write out problems live."', [['Yes, iPad and stylus', 'q5'], ['Tablet or touchscreen laptop', 'q5'], ['No', 'noipad']], { warn: 'No digital writing device = cannot tutor math or science here.' }),
      noipad: n('say', '"Digital writing is required for most of our subjects. Can you get access to one before starting? Let me know and we can pick this up again."', [['They can get one', 'q5'], ['They cannot', 'pass']]),
      q5: n('ask', 'Q5. THE BIG ONE: "Our students sign up for 30 to 60 hours of tutoring spread over several months. Can you commit through AP exam season, until about May or June, with no long gaps? Is that a heck yes?"', [['A confident yes', 'q6'], ['Hesitation, "maybe", exams or trips coming', 'commit-probe'], ['No', 'pass']], { tip: 'This is the number one reason tutors fail. A tutor who quits at hour 15 causes refunds and bad reviews. You need a "heck yes", not a "probably".', warn: 'If you hear any uncertainty, dig. Do not move them forward on a maybe.' }),
      'commit-probe': n('say', '"Thank you for being honest. What is coming up in your schedule: finals, a job, travel, activities? What would make you need to pause?"', [['No real conflict, they commit', 'q6'], ['Real conflicts (finals gaps, travel weeks)', 'pass-soft']]),
      q6: n('ask', 'Q6. "What days and times are you usually free? What time zone are you in? Are you comfortable with later evening sessions, up to around 10:30 PM your time, for West Coast students?"', [['Good availability, flexible', 'q7'], ['Very limited', 'q7']], { tip: 'Our students are mostly in Pacific, Central and Eastern time zones. Flexible evenings makes someone much more useful.' }),
      q7: n('ask', 'Q7. "Roughly how many hours a week can you do? We usually start new tutors with one student, about 3 to 5 hours a week."', [['3 to 5 hours or more', 'q8'], ['Less than 3', 'q8']]),
      q8: n('ask', 'Pay: ask their expectation FIRST, before you say any number: "What are you hoping to make per hour?"', [['They say $24 an hour or less', 'pay-low'], ['They say more than $24', 'pay-high'], ['They do not have a number', 'pay-high']], { warn: 'Never say a number first. Ask what they expect, then respond.' }),
      'pay-low': n('say', '"That works for us. We can match [their number] an hour. It goes up with reliability, and we add bonuses and raises based on your students\' success."', [['Continue', 'decide']], { tip: 'Whatever they ask for at $24 or under, you match. Write the exact number in the Tutor Hiring tab.' }),
      'pay-high': n('say', '"We start at $23 an hour. If you are professional, reliable and respond fast, we bump you to $25 pretty quickly. After that, we add bonuses and raises based on your students\' success, like score improvements."', [['Continue', 'decide']], { tip: 'Bump to $25 is based on professionalism and mannerisms. Do not promise a date. If they push back above $25, say you will check with Sahib.' }),
      decide: n('ask', 'How did the call go?', [['Strong. Move to the audition video', 'advance'], ['Not sure, need to see the video first', 'advance'], ['Not a fit', 'pass'], ['Fine but timing is off, keep warm', 'pass-soft']]),
      advance: n('say', '"Great, here is the next step. Please record a short intro video, about 1 to 2 minutes, and send it to this number. Say your name, your school and major, which subjects you tutor, and why you want to work with students. It is not a lesson, just us seeing how you come across. Hold the phone at eye level, good lighting, and smile."', [['Done', 'end']], { tip: 'No mini lesson. We only want to see how they carry themselves. Tell them the video is the next step and nothing else is required yet.' }),
      pass: n('say', '"Thank you for your time and for applying. At this time we are looking for tutors who [match our current needs]. We will keep your info and reach out if something opens up. Best of luck."', [['Done', 'end-pass']]),
      'pass-soft': n('say', '"Thank you, this was really helpful. Your schedule is tough for the next few months, so let us reconnect in [month]. I will keep your info on file."', [['Done', 'end-pass']]),
      end: n('end', 'Applicant moves to the audition video.', [], { log: 'In the Tutor Hiring tab: name, school and major, subjects and scores, experience (their words), iPad yes/no, availability and time zone, hours per week, commitment answer (confident or hesitant), and your gut rating 1 to 5.' }),
      'end-pass': n('end', 'Not moving forward (or kept warm).', [], { log: 'Record the reason briefly in the Tutor Hiring tab. Do not tell the applicant details beyond the script.' })
    }
  };

  P.flows['audition-review'] = {
    title: 'Step 2: Review the audition video', module: 'tutors',
    when: 'An applicant sent their intro video. Decide quickly, within a day.',
    keywords: 'audition video intro review rubric camera angle professionalism energy stutter vet quickly decision',
    start: 'watch',
    nodes: {
      watch: n('do', 'Watch the whole video once. You are judging how they carry themselves in front of a family, not their teaching. Score each item yes or no: 1) Clear, confident voice 2) Smiling and friendly, good energy 3) Camera at eye level, face well lit (not looking down at a phone on a table) 4) Quiet background, no sniffling or distractions 5) Professional appearance and language 6) Said name, school and major, subjects 7) Would YOU trust them with your own child.', [['I scored it', 'result']], { tip: 'Parents pay a lot for this program. The tutor is the product. If you would feel uneasy putting them in front of a family, say no.' }),
      result: n('ask', 'What did the video show?', [['5 or more yes, clearly professional', 'good'], ['Good person, but something fixable (angle, lighting, energy)', 'fix'], ['Low energy, unclear, sloppy, or unprofessional', 'no']]),
      good: n('say', 'Move forward. Text the applicant: "Hi [Applicant], great video, thanks. Next step is our Northstar Tutor Guide. I am sending it now. Please read it carefully. After that we will book your onboarding call, about 30 minutes, and if everything looks good we will get you started."', [['Go to send the guide', 'guide-link']]),
      fix: n('say', 'One chance to fix it: "Thanks for the video, you did well. One quick thing: please re-record with the phone held at eye level and good lighting, and smile and be high energy. First impressions with families matter a lot. Send it back when ready."', [['They re-record, and it is good', 'good'], ['They do not respond within 2 days', 'end-pass']], { tip: 'Do not accept the same problem twice. If they cannot follow a simple instruction here, they will not follow it with a family.' }),
      no: n('say', '"Thank you for taking the time to apply and send the video. We have decided to go with other candidates for now. We will keep your info and reach out if something opens up. Best of luck."', [['Done', 'end-pass']]),
      'guide-link': n('link', 'Open: Step 3: Send the guide and book the onboarding call', [], { flow: 'tutor-guide' }),
      'end-pass': n('end', 'Not moving forward.', [], { log: 'Mark the applicant as passed in the Tutor Hiring tab with a short reason.' })
    }
  };

  P.flows['tutor-guide'] = {
    title: 'Step 3: Send the Tutor Guide and book the onboarding call', module: 'tutors',
    when: 'The audition video passed. Send the guide, then book the onboarding call.',
    keywords: 'tutor guide gamma hub review send book onboarding call schedule next step',
    start: 'send',
    nodes: {
      send: n('say', 'Text or email: "Hi [Applicant], great video. The next step is our Northstar Tutor Guide, which explains how we tutor, what we expect, and how the platform works: https://gamma.app/docs/Northstar-Tutor-Hub-Your-Complete-Onboarding-Guide-vmvwl4l8iyxyg9s . Please read it carefully, watch the example lessons, and write down any questions. On the onboarding call I will ask what you remember. When are you free for a 30 minute call in the next 2 days?"', [['Sent', 'book']], { tip: 'The guide does a lot of the teaching. On the call you check they actually read it.' }),
      book: n('do', 'Book the onboarding call (30 minutes, video on) with Sahib or whoever runs it. Confirm the day, time and time zone in writing, and send the meeting link. If they have not replied in 2 days, send one reminder, then drop them.', [['Call is booked', 'prep']]),
      prep: n('do', 'Before the call: open their Tutor Hiring entry, re-read your screening notes, and have the list of waiting students and their availability ready. Tell Sahib the call time so he can attend or approve the hire after.', [['Done', 'end']]),
      end: n('end', 'Onboarding call is booked.', [], { log: 'Record the call date and time, the time zone, and that the guide was sent.' })
    }
  };

  P.flows['tutor-onboarding-call'] = {
    title: 'Step 4: Onboarding call and hiring decision', module: 'tutors',
    when: 'The applicant read the guide and the call is booked. About 30 minutes. This is where you confirm commitment and get them hired.',
    keywords: 'tutor onboarding call commitment hire hired pay rate ipad ai prep log sessions group chat whatsapp intro video expectations sop hours',
    start: 'open',
    nodes: {
      open: n('say', '"Hi [Tutor], thanks for joining. This call is straightforward: I will go over our expectations and boundaries and answer your questions. If everything checks out, we will talk next steps and get you started."', [['Continue', 'recall']]),
      recall: n('ask', 'Check they read the guide: "Give me a high level of what you remember from the Northstar Tutor Guide. How would you explain our approach back to me?"', [['They explain it well', 'method'], ['Vague, did not read it', 'noread']], { tip: 'A good answer: proactive tutoring, diagnosing weaknesses before each session, the 5 step method, never asking the student "what do you want to work on today".' }),
      noread: n('say', '"I need you to go through the guide properly before we continue, because it is the core of how we work. Let us reschedule for [tomorrow] once you have read it."', [['Done', 'end-resched']], { warn: 'Do not hire someone who has not read the guide.' }),
      method: n('say', 'Reinforce: "Exactly. We are proactive. Students already do not know what they are struggling with, so you never show up asking what they want to work on. You get their syllabus, calendar and onboarding info ahead of time, find the weak spots, and build the plan before the session." Then ask: "How would you plan a first lesson for a new student?"', [['Good plan (diagnose, build lesson, practice)', 'device'], ['Weak plan', 'coach']]),
      coach: n('say', 'Coach once: "The first session should include a short diagnostic of what they know, then a plan for the next few sessions based on the syllabus and upcoming tests. Does that make sense?" If they cannot adjust, note it.', [['Continue', 'device']]),
      device: n('ask', 'Confirm tools: "Do you have an iPad or digital writing device with a stylus? Tutoring is digital, and you join from your laptop for the camera and your iPad for the whiteboard."', [['Yes', 'commit'], ['No', 'nodevice']]),
      nodevice: n('say', '"Digital writing is required for math and science. Can you get one before the first session?"', [['Yes, will have it', 'commit'], ['No', 'end-no']]),
      commit: n('say', 'THE COMMITMENT: "All of our students sign up for 30 to 60 hours, spread over several months. Most students do 2 sessions a week of about 1.5 hours, with 3 to 4 in exam or finals week. The worst outcome is you quitting at hour 15, because the student built trust with you and we lose them and get a refund and bad review. Do you have your next semester schedule planned out? Can you commit, heck yes, through AP exam season, May to June?"', [['A clear, confident yes', 'gaps'], ['Hesitation or maybe', 'probe'], ['No', 'end-no']], { warn: 'Never hire on a maybe. A confident yes only.' }),
      probe: n('say', '"Tell me what is making you unsure. Finals, a job, travel, something else?" If it is solvable (a short break and a sub), note it. If it is a real gap in the next 4 to 6 months, do not hire now.', [['Resolved, confident yes', 'gaps'], ['Not resolved', 'end-no']]),
      gaps: n('say', 'Gaps and reschedules: "Rescheduling a day here and there is fine, and a sub is possible for a short pause, but no hard stops and no two or three week gaps. If something comes up, tell us right away."', [['Continue', 'avail']]),
      avail: n('ask', 'Availability: "What does your schedule look like from now until May? Which days and times? Are you comfortable with later sessions, up to about 10:30 PM your time, for West Coast students? How many hours a week can you do?"', [['Gave days, times and hours', 'pay']], { tip: 'Write it all down. A typical student is about 3 hours a week with homework and planning. We label it 5 hours per student to be safe and start new tutors with one student, maybe two.' }),
      pay: n('ask', 'Pay: "What were you hoping to make per hour?" (Ask first. Do not say a number first.)', [['They say $24 or less', 'pay-match'], ['They say more than $24', 'pay-start'], ['They ask for more after hearing $23', 'pay-up']], { warn: 'The rule: $24 or less, we match what they asked for. Above $24, start at $23, bump to $25 based on professionalism and mannerisms, then bonuses and raises tied to student success.' }),
      'pay-match': n('say', '"That works. We will match [their number] an hour. It goes up with reliability, and bonuses and raises are tied to your students\' success."', [['Continue', 'ai']]),
      'pay-start': n('say', '"We start at $23 an hour. If you are professional and reliable and respond fast, we bump you to $25 quickly. After that, bonuses and raises come with your students\' success, like a student going from a C to an A."', [['They accept', 'ai'], ['They push for more', 'pay-up']]),
      'pay-up': n('say', '"I hear you. Our structure is $23 to start, $25 as you show reliability, then bonuses and raises with student success. If you want to discuss more, I will take it to Sahib and get back to you today. Are you good to move forward at the starting rate in the meantime?"', [['Yes', 'ai'], ['No', 'end-hold']]),
      ai: n('say', 'Prep time: "Use AI for lesson planning, slides, practice problems and grading. Session prep should only be about 10 to 15 minutes per hour of tutoring, or 20 to 25 percent of session time. Check everything for accuracy. If prep grows past that when you have more students, tell us and we can pay for it."', [['Continue', 'duties']]),
      duties: n('say', 'Duties outside the session: "After EVERY session: upload your materials and notes, assign homework, and log the session, right away. We only pay for sessions you log. Sessions come to us for approval and we pay every Sunday. Text us your hours for the week. Also grade homework quickly, schedule proactively, and keep the family updated. We do not micromanage, so reliability and fast replies are everything."', [['Continue', 'comm']]),
      comm: n('say', 'Communication: "All communication with the student and parent stays in the group chat on WhatsApp with you, me or the team, the parent and the student. No direct messaging. If a parent or student messages you directly, send them back to the group chat and let us know. It is not a big deal, we just always need to see what is happening. Please also record sessions through Fathom, and test it the day before, because new tutors sometimes hit glitches."', [['Continue', 'intro']]),
      intro: n('say', 'Intro video: "When we start a group chat for your first student, you will send a short intro video. Say your name, school, major, that you are part of the AP STEM department at Northstar, that you are super excited to work with them, and that you will paste your availability below so you can get scheduled. That is it. Eye level camera, good lighting, smile, high energy."', [['Continue', 'hire']]),
      hire: n('ask', 'Decision time. Does this tutor meet ALL criteria: read the guide, has iPad, confident commitment through AP season, availability that works, professional on camera?', [['Yes, all clear', 'hire-yes'], ['No or unsure', 'end-no']], { tip: 'If you are unsure, do not hire. Tell Sahib and let him decide. It is easier to say no now than to replace a tutor at hour 15.' }),
      'hire-yes': n('say', '"Great. Welcome to the team, we are excited to work with you. Within a few minutes you will get an email with your platform access and your access key. There will not be students in it until I assign them. Please re-watch the platform walkthrough video."', [['Go to the hire steps', 'steps']]),
      steps: n('do', 'Do now, in this order: 1) Add them in the Tutor Hiring tab and create the tutor profile with their rate, subjects and AP scores (Sahib approves the rate). 2) Send the welcome email with the Tutor Hub link, portal link and their login code in ONE email. 3) Confirm they got it and can log in. 4) Check you have their WhatsApp number and send them a first text. 5) Tell Sahib they are hired.', [['Done', 'assign-link']], { warn: 'The welcome email is one email with the Tutor Hub link, the portal link and the tutor login code together. Not separate follow ups.' }),
      'assign-link': n('link', 'Open: Step 5: Assign their first student', [], { flow: 'tutor-assign' }),
      'end-no': n('say', '"Thank you for your time. Based on what we discussed, we are not going to move forward right now. We appreciate it and we will keep your info on file."', [['Done', 'end-pass']]),
      'end-hold': n('end', 'On hold for Sahib.', [], { log: 'Tell Sahib the applicant name, the pay ask in their words, and that you promised an answer today.' }),
      'end-resched': n('end', 'Rescheduled.', [], { log: 'Record that they had not read the guide and the new call time.' }),
      'end-pass': n('end', 'Not hired.', [], { log: 'Mark passed in the Tutor Hiring tab with a short reason.' })
    }
  };

  P.flows['tutor-assign'] = {
    title: 'Step 5: Assign the first student and start', module: 'tutors',
    when: 'A tutor is hired and waiting for students, or a student needs a new tutor.',
    keywords: 'assign student match tutor first student group chat intro video trimmed form onboarding form swap handoff start session',
    start: 'match',
    nodes: {
      match: n('do', 'Match checklist, all must be YES: 1) SAME GENDER as the student. 2) Availability lines up (days, times, time zone). 3) The tutor is comfortable teaching that student\'s subject. 4) The tutor can commit to the student\'s full program (all the hours). If all four are yes, go ahead. Start new tutors with one student, two at most, and prefer a straightforward first student.', [['All four are yes', 'confirm'], ['Any one is no', 'match-no']], { tip: 'Never match across genders and never give a tutor a subject they are not comfortable with.', warn: 'If any of the four is a no, do not assign. Pick a different tutor or student.' }),
      'match-no': n('end', 'Do not assign. Find another tutor or student.', [], { log: 'Note which of the four checks failed so the next match is faster.' }),
      confirm: n('say', 'Call or text the tutor first: "I have [Student], [grade] in [course], [hours] hours. They are in [time zone] and prefer [days and times]. Can you take them for the full program, starting [date]? Their main need is [struggle]."', [['Tutor says yes', 'form'], ['Tutor says no', 'match']]),
      form: n('do', 'Send the tutor the TRIMMED onboarding form: student name, grade, school, preferred contact, contact notes, time zone, preferred days and times, scheduling notes, subjects, teacher, current and target grade, next test date, struggles. NEVER send the student email or phone, parent info, how they heard about us, or other notes. One email per student, subject "Onboarding form: [Student]". No intro email.', [['Sent', 'chat']], { warn: 'Never share parent or student contact details. All contact goes through the group chat.' }),
      chat: n('do', 'Create a WhatsApp group chat with the tutor, the parent, the student and you. WhatsApp only, no iMessage group chats anymore. Send the group chat message below. If this is a tutor swap, also create a chat with the old tutor and the new tutor so the old tutor can hand over anything that matters.', [['Chat is live and message sent', 'gcmsg']], { warn: 'WhatsApp only. All communication stays in the group chat.' }),
      gcmsg: n('say', 'Send this in the group chat: "Hey everyone it\'s [Your name] here! This will be the groupchat we\'ll utilize when it comes to scheduling, coordinating, and communication for our sessions. We\'re super excited to work with you guys. I\'ve added our instructor in here as well so I\'ll ping them to send their intro :) In the meantime let me know if there are any questions with getting logged onto the platform, and if we can have the student send over their class material, syllabus, exam dates, etc. so we can start mapping out our lessons :)"', [['Sent', 'video']], { tip: 'This is Sahib\'s standard group chat message. Keep it exactly like this so every family gets the same welcome.' }),
      video: n('say', 'Ping the tutor: "Please send your intro video in the group chat now. Keep it short and simple. Say: 1) your name, 2) your school, 3) your major, 4) that you are part of the AP STEM department at Northstar, 5) that you are super excited to work with them, 6) \"I will paste my availability down below so we can get scheduled, looking forward to meeting you guys soon.\" That is all. Camera at eye level, good lighting, smile, high energy."', [['Tutor sent the video', 'sched']], { tip: 'Approve the video before it goes in the chat if the tutor is new. The same generic video can be reused for every new student.', warn: 'Only say true things about themselves. Do not make up experience.' }),
      sched: n('do', 'The tutor pastes their availability under the video and starts scheduling the first session in the group chat. Make sure the student shares their class calendar, syllabus and exam dates (if they have not already), so the tutor can plan lessons. Then you are done.', [['Scheduling started', 'portal']]),
      portal: n('do', 'In the portal assign the tutor to the student so the student appears in the tutor\'s account. Confirm the tutor can see the student. Confirm the diagnostic is assigned.', [['Done', 'first']]),
      first: n('say', 'Tell the tutor: "Please schedule your first session in the group chat today. Before the session, review their material and prepare a short diagnostic and lesson plan. After the session, upload your notes, assign homework and log the session." Then tell the family: "Your tutor is [Tutor]. They will reach out to schedule your first session, and I will check in right after."', [['Done', 'end']]),
      end: n('end', 'Student assigned.', [], { log: 'Record: the tutor, the student, the date of the first session, and set a reminder to check in with the family and the tutor right after session 1 (see the first session check-in).' })
    }
  };

  /* ---------- ASSIGNING TUTORS AND SWAPS ---------- */
  P.flows['assign-student'] = {
    title: 'A family closed: find and assign their tutor', module: 'assign',
    when: 'Sahib says a family closed (paid). You start from the student and find the right tutor.',
    keywords: 'new student closed assign tutor find tutor match waiting list onboarding form new family start',
    start: 'facts',
    nodes: {
      facts: n('do', 'Gather from the portal and the onboarding form: course (exact variant like AB or BC), grade, gender, time zone, preferred days and times, hours purchased, next test date, struggles. If the family has not filled out the onboarding form yet, nudge them in the group chat and move on with what you know.', [['I have the facts', 'shortlist']], { tip: 'Only treat a family as closed when Sahib says they closed. Never assign for a family still deciding.' }),
      shortlist: n('do', 'Build a shortlist of 2 to 3 tutors. Must be ALL true: same gender as the student, teaches that subject and is comfortable with it, availability fits the student, has room (new tutors: one student, two at most), and can commit to all the hours. Prefer tutors with good reliability and results. Prefer a straightforward match for a brand new tutor.', [['I have a shortlist', 'any'], ['Nobody fits', 'none']]),
      any: n('say', 'Message the first tutor: "I have a new student, [grade] in [course], [hours] hours. They are in [time zone] and prefer [days and times]. Their main need is [struggle]. Are you comfortable with this subject and can you commit to the full program, starting about [date]?"', [['Tutor says yes', 'go'], ['Tutor says no', 'next'], ['No reply in a few hours', 'next']], { tip: 'Do not wait long. Message the next tutor on the shortlist if there is no reply within a few hours.' }),
      next: n('do', 'Move to the next tutor on your shortlist and message them the same way. If you run out of tutors, go to "No tutor available".', [['Another tutor said yes', 'go'], ['Ran out of tutors', 'none']]),
      none: n('link', 'Open: No tutor available', [], { flow: 'no-tutor' }),
      go: n('link', 'Open: Assign them (trimmed form, group chat, intro video)', [], { flow: 'tutor-assign' })
    }
  };

  P.flows['no-tutor'] = {
    title: 'No tutor available for a student', module: 'assign',
    when: 'Nobody on the shortlist fits or has room.',
    keywords: 'no tutor available waiting hiring pipeline delay wait family subject gender recruit',
    start: 'tell',
    nodes: {
      tell: n('do', 'Tell Sahib right away: the student, course, gender, time zone, availability and how long they have been waiting. He decides whether to recruit for it or relax a requirement. You never relax gender or subject comfort on your own.', [['Sahib knows', 'family']], { warn: 'Do not assign a tutor who is not comfortable with the subject, or a different gender, just to fill the spot.' }),
      family: n('say', 'Be honest and early with the family: "Quick update: we are matching [Student] with the best tutor for [course]. I want to make sure it is the right fit, so we should have your tutor confirmed by [day]. I will message you the moment I have them. Is there anything about the time or day that is flexible?"', [['Family answered', 'recruit']], { tip: 'Give a real date and keep it. Silence is what upsets families. Update them by the date even if the news is "still working on it".' }),
      recruit: n('do', 'Recruit for it: send the need to the hiring pipeline (applicants from ads, Indeed, Handshake, Nikhil) with the exact subject, gender and time zone. Ask current tutors if they know someone. Watch for audition videos for that subject.', [['Recruiting is moving', 'check']]),
      check: n('do', 'Check again every day. When a tutor is found, run the tutor hiring flow and then assign. If the wait passes the date you gave the family, tell them before they ask.', [['Found a tutor', 'assign']]),
      assign: n('link', 'Open: Assign them', [], { flow: 'tutor-assign' })
    }
  };

  P.flows['swap-process'] = {
    title: 'Swap a student to a new tutor (full steps)', module: 'assign',
    when: 'A tutor swap is approved: the family asked, the student is uncomfortable, or you decided after repeated issues.',
    keywords: 'swap tutor change new tutor replacement transfer handoff old tutor hours guarantee game plan notes',
    start: 'why',
    nodes: {
      why: n('ask', 'Why is the swap happening?', [['Family or student not happy', 'family'], ['Tutor cannot continue', 'tutor'], ['I decided after repeated issues', 'perf']]),
      family: n('say', 'To the family: "Absolutely, we will switch tutors. I will find someone who is a better fit for [what was not working], and I will introduce them in the group chat within 24 hours. Everything we have done so far transfers, so [Student] does not start over."', [['Continue', 'hours']], { warn: 'Do not make the family feel it is a problem. Never blame the old tutor.' }),
      tutor: n('say', 'To the family: "Quick update: [Tutor] is no longer able to continue. I have already lined up a replacement who [credentials], and here is the plan so there is no gap." Never give the real reason beyond "no longer able to continue".', [['Continue', 'hours']]),
      perf: n('say', 'To the family: "I have been looking at how the sessions are going, and I want to move [Student] to a tutor who is a stronger fit. I am introducing them in the group chat within 24 hours. The game plan and notes transfer over." Tell Sahib you made this call.', [['Continue', 'hours']]),
      hours: n('ask', 'How many sessions did the student complete with the old tutor?', [['3 or fewer (inside the guarantee)', 'g3'], ['More than 3', 'g4']]),
      g3: n('say', 'Tell the family: "You are inside our tutor fit guarantee. The hours from those first sessions go back into your hour bank." Then tell Sahib so he can apply it. Confirm to the family when it is done.', [['Continue', 'replace']], { warn: 'Hours go back to the bank. Never say refund or cash.' }),
      g4: n('say', 'Tell the family: "A tutor change is available at any time. The earlier hours stay used, but the new tutor starts with all the notes and the game plan, so you lose no progress." If they push back on hours, do not argue. Say "I will bring this to Sahib today" and tell him.', [['Continue', 'replace']]),
      replace: n('do', 'Find the replacement with the match checklist: same gender, availability fits, comfortable with the subject, can commit to the remaining hours. Confirm a clear yes from the new tutor before telling the family their name. Ask the new tutor: "Can you take [Student] for the full remaining hours, starting [date]?"', [['New tutor said yes', 'handoff'], ['Nobody available', 'none']]),
      none: n('link', 'Open: No tutor available', [], { flow: 'no-tutor' }),
      handoff: n('do', 'Handoff: 1) Ask the old tutor for brief notes: where the student is, strengths, weak spots, upcoming tests, homework status (the portal notes also transfer). 2) Create a WhatsApp chat with the old tutor and new tutor so the old tutor can pass anything important. 3) Send the new tutor the trimmed form and the game plan. 4) In the portal reassign the student to the new tutor, check the hours bank is correct, and make sure the diagnostic and homework carry over. 5) Thank the old tutor. Make sure every session they logged is approved so they are paid.', [['Handoff done', 'intro']], { warn: 'Never forget to pay the old tutor for logged sessions. Never let the old tutor and the family message each other privately.' }),
      intro: n('do', 'In the existing family group chat: add the new tutor, post the new tutor\'s intro video, and have them propose a first session time within 24 hours. Remove the old tutor from the family chat after the handoff.', [['Done', 'followup']]),
      followup: n('say', 'After the first session with the new tutor: ask the family "How did it go? Is [Student] comfortable?" and the student "Did it feel good? Anything you would change?" Check in with the tutor too. If it is still not right, a second swap is okay, no questions asked.', [['Done', 'end']]),
      end: n('end', 'Swap complete.', [], { log: 'Record: reason in the family\'s words, sessions with the old tutor, whether the guarantee applied, the new tutor, the date of the first session, hours bank adjustment, and that you told Sahib.' })
    }
  };

  P.flows['tutor-reassign'] = {
    title: 'A tutor can no longer continue (all their students)', module: 'assign',
    when: 'A tutor leaves, goes quiet, has an emergency, or is let go. They may have one student or several. Work fast so no student has a gap.',
    keywords: 'tutor leaving quit emergency pause ghost no response reassign students multiple coverage sub handoff gap',
    start: 'count',
    nodes: {
      count: n('do', 'List every student the tutor has: name, course, hours left, next test or finals date, time zone, gender and the next scheduled session. Put the students with upcoming tests or sessions this week at the top. Tell Sahib immediately with this list.', [['I have the list', 'cover']], { tip: 'Do this first, in minutes. The list is the whole plan.' }),
      cover: n('ask', 'Does any student have a session in the next 7 days?', [['Yes', 'sub'], ['No', 'plan']]),
      sub: n('link', 'Open: Cover a missed session (substitute)', [], { flow: 'sub-coverage' }),
      plan: n('do', 'For each student, run the match checklist (same gender, availability, subject comfort, can commit to all remaining hours). It is okay to give one new tutor two students, but not their hardest cases. If one tutor can take several students with the same needs, good.', [['I have a plan for each student', 'tell']]),
      tell: n('say', 'Tell each family BEFORE they notice a gap: "Quick update: [Tutor] is no longer able to continue. I have already lined up [New Tutor], who [credentials]. [Student] will have a session on [date] and nothing is lost: the game plan and all notes transfer." Never give the real reason. Never blame the tutor.', [['Families told', 'pay']], { warn: 'Never tell the family the tutor quit, was fired, or was unreliable.' }),
      handoff: n('link', 'Open: Swap steps (handoff, portal, intro, follow up)', [], { flow: 'swap-process' }),
      pay: n('do', 'Make sure every session the old tutor logged is approved and paid. If they stopped responding, still check what they logged and tell Sahib.', [['Now run the swap steps for each student', 'handoff'], ['All students are already handed off', 'end']]),
      end: n('end', 'All students covered.', [], { log: 'Record each student, their new tutor, the date of their next session, and that every family was told. Tell Sahib it is done.' })
    }
  };

  P.flows['sub-coverage'] = {
    title: 'Cover a missed session (substitute tutor)', module: 'assign',
    when: 'The tutor is sick, has an emergency, or cannot make a session and the student should not miss it, especially before a test.',
    keywords: 'substitute sub cover missed session sick emergency cancel tutor absent log session sid',
    start: 'time',
    nodes: {
      time: n('ask', 'How much notice do you have, and is a test coming up?', [['Test within a week, or the session is today or tomorrow', 'urgent'], ['More than a few days, no test', 'resched']]),
      resched: n('say', 'Ask the tutor to reschedule in the group chat within the same week. Rescheduling a day here or there is fine. If it becomes a pattern, treat it as a reliability problem and tell Sahib.', [['Done', 'end']]),
      urgent: n('do', 'Find a substitute: a Northstar tutor who teaches that subject (and ideally same gender as the student, or at least comfortable for the student) and is free at that time. Ask clearly: "Can you cover [Student] for [date and time], about [length]? Topic: [what the session should cover]."', [['A sub said yes', 'brief'], ['No sub available', 'family-reschedule']]),
      brief: n('do', 'Brief the sub: send the trimmed form, the next topic or test, and where the last session ended (from the tutor or the portal notes). The sub joins the group chat for the session only, or you introduce them there.', [['Sub is briefed', 'family']]),
      family: n('say', 'Tell the family: "Quick update: [Tutor] is not able to make [date], so [Sub] will cover so [Student] does not miss anything before [test]. They are fully briefed. [Tutor] will be back for the next session."', [['Done', 'log']]),
      'family-reschedule': n('say', 'Tell the family honestly: "[Tutor] cannot make [date]. I am working on a substitute, and if I cannot find one we will reschedule within the week. I will confirm by [time]." Then confirm by that time.', [['Done', 'end']]),
      log: n('do', 'Afterward make sure the substitute logs the session (topic "Substitute session"), and that Sahib approves it so the sub is paid and the student\'s hours are used correctly. Tell Sahib which students were subbed and the date.', [['Done', 'end']], { warn: 'The hours still count for the student, and the sub gets paid for the logged time. The original tutor is not paid for that session.' }),
      end: n('end', 'Covered.', [], { log: 'Record the date, the student, who subbed, the length, and that it was logged and sent to Sahib to approve.' })
    }
  };

  /* ---------- TUTOR MANAGEMENT ---------- */
  P.flows['tutor-review'] = {
    title: 'Weekly tutor performance review', module: 'manage',
    when: 'Every week, right after the weekly tutor check-in calls. Takes 20 minutes. This is how you spot problems before families do.',
    keywords: 'tutor performance weekly review quality scorecard metrics logged sessions homework graded response time results flag',
    start: 'pull',
    nodes: {
      pull: n('do', 'For each active tutor, look at the portal and your check-in notes. Score each item green, yellow or red: 1) Sessions happened on schedule (no missed or late). 2) Sessions logged right after each class. 3) Materials uploaded and homework assigned after each session. 4) Homework graded quickly. 5) Replies fast in the group chat. 6) Family and student feedback from your check-ins. 7) Student results (test scores, grade trend). 8) Followed the rules: no private messaging, group chat only.', [['I scored them', 'sort']], { tip: 'Do the quick scan first for everyone, then go deep only on the yellows and reds.' }),
      sort: n('ask', 'Where does this tutor land?', [['All green', 'green'], ['One or two yellows (small slips)', 'yellow'], ['Any red, or the same yellow twice in a row', 'red']]),
      green: n('say', 'Say in the weekly check-in: "Everything looks great. Thank you, the families are happy and [specific thing you noticed]." Note it. Strong, reliable tutors are your raise and bonus candidates.', [['Done', 'end']], { tip: 'Specific praise works better than general praise. Name the exact thing, like fast grading or a student result.' }),
      yellow: n('say', 'Give a light, friendly correction: "Quick note: I saw [specific thing, with the date]. Can you make sure [what you want] going forward? I will check next week." Keep it short and specific, not a lecture.', [['Done', 'end-note']], { tip: 'Fix small things early. Always write down the date and what you said.' }),
      red: n('ask', 'What is the red issue?', [['Missed sessions, lateness, no-shows', 'late'], ['Not logging sessions or not uploading work', 'unlogged'], ['Teaching quality or student results', 'quality'], ['Broke a rule (private messages, conduct)', 'conduct'], ['Same problem keeps coming back', 'ladder']]),
      late: n('link', 'Open: Late or missed sessions', [], { flow: 'tutor-late' }),
      unlogged: n('link', 'Open: Not logging or uploading', [], { flow: 'tutor-admin' }),
      quality: n('link', 'Open: Teaching quality check', [], { flow: 'tutor-quality' }),
      conduct: n('link', 'Open: Broke a rule or conduct concern', [], { flow: 'tutor-conduct' }),
      ladder: n('link', 'Open: Underperforming tutor ladder', [], { flow: 'tutor-ladder' }),
      'end-note': n('end', 'Feedback given.', [], { log: 'In the Tutor Hiring tab or notes: the tutor, the date, what you saw, exactly what you said, and the date you will check again.' }),
      end: n('end', 'Review done.', [], { log: 'Record the tutor, their score, and the date of the next review. Tell Sahib about any red.' })
    }
  };

  P.flows['tutor-late'] = {
    title: 'Late, missed or no-show sessions', module: 'manage',
    when: 'A tutor is late, cancels often, or does not show up.',
    keywords: 'tutor late no show missed session cancel reliability absent ghost 24 hours reschedule pattern',
    start: 'now',
    nodes: {
      now: n('ask', 'Is a session happening right now and the tutor is not there?', [['Yes, student is waiting now', 'urgent'], ['No, this is about a past miss or a pattern', 'past']]),
      urgent: n('do', 'Message and call the tutor immediately. Then say in the group chat: "Hi everyone, we are checking on [Tutor] and will update you in a few minutes. Sorry for the wait." If no reply in 10 minutes, find a substitute (see "Cover a missed session") and tell the family the plan. Never leave the student waiting without an update.', [['Resolved or covered', 'past']], { warn: 'Update the family within minutes. Silence is the worst part.' }),
      past: n('ask', 'How many times has this happened?', [['First time', 'first'], ['Second time', 'second'], ['Third time or more, or a pattern', 'third']]),
      first: n('say', 'Call the tutor: "I noticed [session] on [date] did not happen on time. What happened? Is everything okay?" Listen. If it was a real emergency, thank them and ask them to message the group chat earlier next time. Remind them: 24 hours notice for reschedules, and consistency is non negotiable.', [['Done', 'ensure']]),
      second: n('say', 'Be direct: "This is the second time. I need to be clear: the students pay for results and they build trust with you. If something is making this hard, tell me now. What do you need to make the schedule reliable?" Write down what they say. Say you will check again next week.', [['Done', 'ensure']]),
      third: n('link', 'Open: Underperforming tutor ladder', [], { flow: 'tutor-ladder' }),
      ensure: n('do', 'Make sure the family was told, the missed session is rescheduled this week, and the student\'s hours were NOT used for a session that did not happen. Tell Sahib if it is a repeat.', [['Done', 'end']]),
      end: n('end', 'Handled.', [], { log: 'Record the tutor, the date, the cause, what you said, and whether it is the 1st, 2nd or 3rd time.' })
    }
  };

  P.flows['tutor-admin'] = {
    title: 'Not logging sessions, uploading work or grading', module: 'manage',
    when: 'A tutor forgets to log sessions, upload notes and materials, assign homework, or grade homework.',
    keywords: 'tutor not logging sessions upload materials homework grading admin pay sunday late logging platform',
    start: 'check',
    nodes: {
      check: n('do', 'In the portal, find exactly what is missing: sessions not logged, materials not uploaded, homework not assigned or graded. Write down the dates.', [['I know what is missing', 'say']]),
      say: n('say', 'Message or call: "Quick reminder: after every session please upload your notes and materials, assign homework and log the session right away. I see [specific items and dates] missing. Can you get those done today? We only pay for logged sessions, and the weekly emails and parent updates depend on your notes."', [['They fix it', 'good'], ['They make excuses or do not respond', 'repeat']], { tip: 'Do not push it off. Logging late means things pile up and get forgotten.' }),
      good: n('say', 'Thank them: "Thank you, that helps a lot. Please keep doing it right after each session." Check again in a week.', [['Done', 'end']]),
      repeat: n('say', '"I need this to be consistent. If it keeps happening we will not be able to keep assigning students. Can you commit to logging and uploading after every session?"', [['They commit', 'good'], ['Still not fixed after a week', 'ladder']]),
      ladder: n('link', 'Open: Underperforming tutor ladder', [], { flow: 'tutor-ladder' }),
      end: n('end', 'Handled.', [], { log: 'Record what was missing, the dates, what you said, and the date you check again.' })
    }
  };

  P.flows['tutor-quality'] = {
    title: 'Teaching quality check', module: 'manage',
    when: 'A family or student has a concern, results are flat, or you want to spot check a tutor.',
    keywords: 'tutor quality teaching check spot check session recording fathom proactive lesson plan ai accuracy results',
    start: 'gather',
    nodes: {
      gather: n('do', 'Get the facts before judging: 1) Read the last 3 session notes in the portal. 2) Watch part of a recent session recording (Fathom) if available. 3) Check the homework: assigned, graded, matching the next test. 4) Check results: scores, grades. 5) Ask the student: "What do you do in sessions? Do the explanations make sense?"', [['I have the facts', 'judge']]),
      judge: n('ask', 'Check each of these. Which is failing?', [['Not proactive: asking the student "what do you want to work on today"', 'proactive'], ['Not matching the syllabus or next test', 'syllabus'], ['Explanations unclear, wrong, or too fast', 'explain'], ['Over-reliant on AI material with mistakes', 'ai'], ['Student is not doing any of the work in session', 'passive'], ['Looks fine, results are just slow', 'fine']]),
      proactive: n('say', 'Feedback: "Our model is proactive. You get the syllabus and class calendar ahead of time, find the weak spots, and prepare each session before you join. Please do not start by asking what the student wants to work on. Come in with a plan for the session."', [['Continue', 'followup']]),
      syllabus: n('say', 'Feedback: "I need the sessions mapped to [Student]\'s syllabus and the next test on [date]. Please send me your plan for the next two sessions in the group chat or to me."', [['Continue', 'followup']]),
      explain: n('say', 'Feedback: "[Student] said [exact words]. Can you slow down, explain the idea more than one way, and have [Student] explain it back to you? I want the student doing most of the talking and the problem solving." If the content itself is wrong, tell Sahib.', [['Continue', 'followup']]),
      ai: n('say', 'Feedback: "AI is great for prep, but you are responsible for accuracy. Please check every slide, problem and answer before the session. I found [specific mistake]."', [['Continue', 'followup']]),
      passive: n('say', 'Feedback: "I want [Student] working problems on their own during the session with you guiding, not watching you do them. Try giving a problem, letting them try for a few minutes, then reviewing."', [['Continue', 'followup']]),
      fine: n('say', 'No tutor feedback needed. Check the effort and grade flows to find the cause of slow results.', [['Done', 'end']]),
      followup: n('do', 'Give the feedback to the tutor word for word, and agree on what changes from the next session. Check again after that session with the student and the family. If the problem comes back, use the ladder.', [['Done', 'end']]),
      end: n('end', 'Quality check complete.', [], { log: 'Record: what you reviewed, what you found, exactly what you told the tutor, the change, and the date you will recheck.' })
    }
  };

  P.flows['tutor-conduct'] = {
    title: 'Broke a rule or conduct concern', module: 'manage',
    when: 'A tutor messages the family privately, shares their number, oversteps boundaries, or something feels off.',
    keywords: 'tutor conduct rules private message dm direct messaging boundary inappropriate off platform number safety',
    start: 'what',
    nodes: {
      what: n('ask', 'What happened?', [['Anything inappropriate or a safety concern with a student', 'safety'], ['Messaged the family directly or gave their number', 'dm'], ['Tried to take students off Northstar or be paid directly', 'poach'], ['Something else that feels wrong', 'other']]),
      safety: n('say', 'STOP. Do not investigate yourself. 1) Make sure the student is safe. 2) Pause that tutor\'s sessions. 3) Message AND call Sahib now. 4) Write down exactly what was said and who said it. Tell the family only what Sahib decides.', [['Done', 'end']], { warn: 'This is immediate, not same day.' }),
      dm: n('say', 'Talk to the tutor: "I noticed you [messaged the family directly]. Our rule is that everything stays in the group chat so the team can see what is happening. If a family messages you, send them back to the group chat and let us know. This is just a reminder, but I need it to follow from now on." Tell Sahib. A repeat goes to the ladder.', [['Done', 'end']], { tip: 'A first time is a correction, not a punishment. They did not break trust, they need to learn the rule.' }),
      poach: n('say', 'Tell Sahib right away and do not discuss it with the tutor first. Sahib decides.', [['Done', 'end']], { warn: 'Going around Northstar is a serious issue. Escalate immediately.' }),
      other: n('say', 'Write down what you saw and heard, word for word. Tell Sahib today and wait for his direction.', [['Done', 'end']]),
      end: n('end', 'Escalated or corrected.', [], { log: 'Record what happened, the date, who told you, what you said, and when you told Sahib.' })
    }
  };

  P.flows['tutor-ladder'] = {
    title: 'Underperforming tutor ladder (feedback to swap)', module: 'manage',
    when: 'The same tutor problem keeps coming back after you have already given feedback.',
    keywords: 'tutor underperforming warning plan swap remove fire let go feedback ladder repeated issues replace third time',
    start: 'step',
    nodes: {
      step: n('ask', 'Which step are you on? Check your notes for earlier feedback.', [['Step 1: first time, verbal feedback', 's1'], ['Step 2: second time, same issue', 's2'], ['Step 3: third time, or a serious issue', 's3']], { tip: 'Always check your notes first. The ladder only works if every step is written down with dates.' }),
      s1: n('say', 'Verbal feedback: "I want to talk about [specific issue and date]. Here is what the standard is: [standard]. What do you need to hit that?" Agree on the change and the date you will check.', [['Done', 'end-note']]),
      s2: n('say', 'Firm and fair: "We talked about this on [date]. It happened again on [date]. These students are paying for results, so I need this fixed. If I see it again, I will have to look at changing tutors for [Student]." Send the same message in writing in your own chat with them so there is a record.', [['Done', 'end-note']]),
      s3: n('say', 'Do not wait. Tell Sahib today with your notes (dates, what you said). Take the lead on the family\'s side: offer a tutor swap for the affected students and follow the swap steps. Sahib decides whether the tutor continues with other students.', [['Go to the swap steps', 'swap'], ['Done', 'end']], { warn: 'You never remove a tutor on your own. Sahib decides. But you always protect the student first: offer the swap.' }),
      swap: n('link', 'Open: Swap steps', [], { flow: 'swap-process' }),
      'end-note': n('end', 'Step recorded.', [], { log: 'Record the step number, the date, what you said, and the check date. Tell Sahib at step 2.' }),
      end: n('end', 'Escalated.', [], { log: 'Record that you told Sahib, the date, and what you decided for each affected student.' })
    }
  };

  P.flows['tutor-growth'] = {
    title: 'Raise, bonus and recognition for tutors', module: 'manage',
    when: 'A tutor is doing great, or asks about a raise, or has a student with a big result.',
    keywords: 'tutor raise bonus pay recognition reward 25 results student improvement retain top tutor ask',
    start: 'what',
    nodes: {
      what: n('ask', 'What is the situation?', [['A tutor asked for a raise', 'ask'], ['A tutor is excelling and you want to reward them', 'reward'], ['A tutor is reliable and still at the starting rate', 'bump']]),
      ask: n('say', '"Thank you for asking, I appreciate you being direct. Raises and bonuses are tied to reliability and student results. Let me look at how your students are doing and take it to Sahib. I will come back to you by [date]."', [['Continue', 'notes']], { warn: 'Never promise a raise. Pay is Sahib\'s decision.' }),
      notes: n('do', 'Prepare for Sahib: how long they have been with us, reliability (late, missed, logging), family and student feedback, and student results (before and after scores). Send it to him in a short note.', [['Done', 'end']]),
      reward: n('do', 'Tell Sahib with the specifics: the tutor, the student result, the quote from the family if you have one. Thank the tutor personally and specifically.', [['Done', 'end']]),
      bump: n('do', 'Starting rate goes to about $25 after the tutor shows professionalism and reliability, fast replies, and good mannerisms with families. Recommend the bump to Sahib with your notes. Bonuses and raises after that follow student success, like a score going from a C to an A.', [['Done', 'end']]),
      end: n('end', 'Passed to Sahib.', [], { log: 'Record the tutor, why, the evidence, and the date you told Sahib.' })
    }
  };

  P.flows['tutor-capacity'] = {
    title: 'Tutor overloaded, finals or need a break', module: 'manage',
    when: 'A tutor says they have too many students, finals are coming, they are burnt out, or need a pause.',
    keywords: 'tutor overloaded too many students finals break pause capacity burnout busy exams reduce hours',
    start: 'listen',
    nodes: {
      listen: n('say', '"Thank you for telling me early, that helps a lot. Tell me what is going on: how many students, what is coming up, and what you need."', [['They explained', 'type']]),
      type: n('ask', 'What do they need?', [['A short break (finals, travel) of 1 to 2 weeks', 'short'], ['Fewer students long term', 'fewer'], ['They want to stop completely', 'stop']]),
      short: n('say', '"Totally fine. Here is the plan: I will arrange a substitute for [dates], and you tell me what each student needs covered. After [date] you are back. Please tell the families nothing yet, I will do it."', [['Plan the cover', 'sub']]),
      sub: n('link', 'Open: Cover a missed session', [], { flow: 'sub-coverage' }),
      fewer: n('say', '"Understood. Let us decide which student is the best one to move. We will do it carefully with a proper handoff so the family does not feel it."', [['Go to the swap steps', 'swap']]),
      swap: n('link', 'Open: Swap steps', [], { flow: 'swap-process' }),
      stop: n('link', 'Open: A tutor can no longer continue', [], { flow: 'tutor-reassign' })
    }
  };

  /* ---------- FAMILY SCENARIOS ---------- */
  P.flows['quiet-family'] = {
    title: 'Family has gone quiet', module: 'family',
    when: 'A parent or student stops replying to check-ins, or stops showing up to sessions.',
    keywords: 'quiet ghost not replying no response silent unresponsive missed messages disappeared',
    start: 'since',
    nodes: {
      since: n('ask', 'How long has it been since they last replied?', [['2 to 4 days', 'soft'], ['5 to 9 days', 'second'], ['10 days or more, or they are also missing sessions', 'sahib']]),
      soft: n('say', 'Send a short, warm message on their preferred channel: "Hi [Parent], just checking in on [Student]. No rush, I just want to make sure everything is going smoothly. Is there anything you need from us?" Keep it to two lines.', [['Sent, they replied', 'end'], ['Sent, still nothing after 2 days', 'second']]),
      second: n('say', 'Try a different angle and channel (if you used text, try email, or the other parent): "Hi [Parent], I wanted to follow up. [Student] has [X] hours left and [Tutor] is ready whenever you are. If your schedule changed, tell me and I will find new times." Also ask the tutor if the student has been in touch.', [['They replied', 'end'], ['Still nothing', 'sahib']], { tip: 'Silence is usually a busy week or an unhappy family that has not said it yet. Make it easy to reply with one word.' }),
      sahib: n('say', 'Tell Sahib: family, last contact date, what you sent and where, hours left, sessions missed. He may call the parent himself. Do not keep sending messages every day.', [['Done', 'end']], { warn: 'Three unanswered messages is the stopping point. More than that feels like pressure.' }),
      end: n('end', 'Quiet family handled.', [], { log: 'Log each attempt: date, channel, what you said, and the result.' })
    }
  };

  P.flows['parent-wants-tutor-number'] = {
    title: 'Parent asks for the tutor\'s personal number', module: 'family',
    when: 'A parent wants to text or call the tutor directly instead of using the group chat.',
    keywords: 'tutor number phone contact personal whatsapp direct text imessage group chat privacy',
    start: 'say',
    nodes: {
      say: n('say', '"Great question. For everyone\'s privacy and so nothing gets lost, we keep all communication in the WhatsApp group chat with you, [Student], [Tutor] and the Northstar team. You can message [Tutor] there anytime and I am in there too if you need anything."', [['They are fine with that', 'end'], ['They insist on a direct number', 'insist']]),
      insist: n('say', '"I understand wanting a direct line. Our policy keeps everything in the group so both sides are protected, and I want to follow it. If there is something specific you need, tell me and I will make sure it is handled today."', [['They accepted', 'end'], ['They are still pushing', 'sahib']], { warn: 'Never hand out a tutor\'s personal number, and never give a family\'s number to a tutor outside the group chat.' }),
      sahib: n('say', 'Tell them: "Let me bring this to Sahib so I give you the right answer." Then message Sahib with what they asked and why.', [['Done', 'end']]),
      end: n('end', 'Handled.', [], { log: 'Note that the parent asked for a direct number and what you said.' })
    }
  };

  P.flows['switch-subject'] = {
    title: 'Student wants to switch or add a subject', module: 'family',
    when: 'A student or parent wants to use hours on a different subject than the one they signed up for.',
    keywords: 'switch subject change course add another class different subject use hours new class',
    start: 'say',
    nodes: {
      say: n('say', '"Of course, hours in your bank can be used for any subject we offer. Which subject would [Student] like to work on, and what is the goal (a grade, a test date)?"', [['They told me', 'check']]),
      check: n('ask', 'Does their current tutor teach the new subject?', [['Yes, and they are comfortable with it', 'same'], ['No, or I am not sure', 'new']]),
      same: n('say', 'Confirm with the tutor first, then tell the family: "Good news, [Tutor] can teach that too, so nothing changes. We will start on [subject] at your next session."', [['Done', 'update']]),
      new: n('say', 'Tell the family: "We will find the right tutor for that subject and introduce them in the group chat within a few days. Your hours move with you." Then follow the tutor matching steps.', [['Open the assign a tutor flow', 'assign-link'], ['Done', 'update']]),
      'assign-link': n('link', 'Open: Assign a tutor to a new student', [], { flow: 'assign-student' }),
      update: n('end', 'Subject switch handled.', [], { log: 'Update the student subject in the portal. If a diagnostic is needed for the new course, tell Sahib. Log what changed and why.' })
    }
  };

  P.flows['sibling-joining'] = {
    title: 'Sibling or friend wants to join', module: 'family',
    when: 'A parent mentions a second child, a friend, or a classmate who may want tutoring too.',
    keywords: 'sibling brother sister friend referral second child another student join refer family discount',
    start: 'say',
    nodes: {
      say: n('say', '"That is great to hear. I would love to help them too. Can you tell me their name, grade, which class they need help with, and any test coming up?"', [['They shared the details', 'pass']]),
      pass: n('say', '"Thank you. Sahib handles new enrollments and pricing personally, so I will pass this to him and he will reach out to you shortly."', [['Done', 'end']], { warn: 'Never quote a price, package or sibling discount. That is Sahib only.' }),
      end: n('end', 'Passed to Sahib.', [], { log: 'Send Sahib: parent, new student name, grade, course, test date, and how they heard (referral from which family).' })
    }
  };

  P.flows['price-too-high'] = {
    title: 'Price is too high or money is tight', module: 'family',
    when: 'A parent says Northstar is too expensive, or they cannot afford to renew or continue.',
    keywords: 'expensive price cost afford budget cheaper money tight too much renew payment plan',
    start: 'empathy',
    nodes: {
      empathy: n('say', '"Thank you for being honest with me, I really appreciate that. Can I ask what [Student] has gained so far, and what you still wish to see? I want to understand whether the value is there for you."', [['They described the value', 'bucket']]),
      bucket: n('ask', 'What is behind it?', [['They are happy with results but money is tight', 'tight'], ['They do not feel they are getting results', 'value'], ['They compared us to a cheaper option', 'compare']]),
      tight: n('say', '"I understand. Your hours stay in the bank, so nothing is lost. If you would like to continue later, they are here. For anything beyond that, Sahib is the one who can look at options. Would you like me to ask him to call you?"', [['Yes, ask Sahib', 'end'], ['No, they are fine pausing', 'end']], { warn: 'You never offer a discount or payment plan yourself.' }),
      value: n('say', 'Treat it as a results problem first: "Let me look at what [Student] has done and talk to [Tutor] so we can show you the progress and a clear plan." Then open the grades flow.', [['Open the grades flow', 'grades-link']]),
      'grades-link': n('link', 'Open: Grades not improving', [], { flow: 'grades-flat' }),
      compare: n('say', '"That makes sense to compare. What we do differently is match [Student] with one dedicated tutor, build a plan around their exact test, and track progress with you every two weeks. Is there something the other option offers that you feel is missing here?"', [['They explained', 'end']], { tip: 'Do not badmouth competitors. Ask what they are missing and pass it to Sahib.' }),
      end: n('end', 'Price concern handled.', [], { log: 'Send Sahib: family, what they said about price, hours left, and how happy they are.' })
    }
  };

  P.flows['billing-failed'] = {
    title: 'Payment failed or billing question', module: 'family',
    when: 'A card was declined, an invoice is unpaid, or a parent asks about a charge.',
    keywords: 'billing payment failed declined card invoice charge receipt overdue unpaid stripe paid',
    start: 'what',
    nodes: {
      what: n('ask', 'What is the situation?', [['A payment failed or is overdue', 'failed'], ['Parent asks about a charge or wants a receipt', 'question'], ['Parent says they paid but it does not show', 'paid']]),
      failed: n('say', 'Be kind and matter of fact: "Hi [Parent], it looks like the last payment did not go through, which happens often. Could you check the card or let Sahib know if you would like to use another one? Sessions continue as normal in the meantime."', [['Done', 'sahib']], { warn: 'You never touch payments, never ask for card numbers, and never pause sessions on your own.' }),
      question: n('say', '"Let me check and get you the right answer today." Collect what they are asking (which charge, what date, what amount).', [['Done', 'sahib']]),
      paid: n('say', '"Thank you for letting me know. I will check with Sahib and confirm today." Ask for the date, amount and how they paid (a screenshot helps).', [['Done', 'sahib']]),
      sahib: n('say', 'Message Sahib with the family, amount, date and exactly what they said. He handles all payments and will reply or call them.', [['Done', 'end']]),
      end: n('end', 'Passed to Sahib.', [], { log: 'Log the issue, when you told Sahib, and what you told the family.' })
    }
  };

  P.flows['bad-score'] = {
    title: 'Bad test result or AP score', module: 'family',
    when: 'A student got a low grade on a test, or a disappointing AP score, and the family tells you.',
    keywords: 'bad score failed test low grade ap score disappointed result exam 2 retake bombed',
    start: 'feel',
    nodes: {
      feel: n('say', 'Lead with care, not solutions: "Thank you for telling me. I am sorry, I know that was not the result [Student] was working for. How is [Student] feeling about it?"', [['They shared', 'ask']]),
      ask: n('say', '"Can you tell me what [Student] felt went wrong, and what the score or grade was? I would like to talk to [Tutor] so we can find exactly what happened."', [['They shared', 'type']]),
      type: n('ask', 'What kind of result was it?', [['A class test or quiz', 'classtest'], ['An AP exam score', 'ap']]),
      classtest: n('say', 'Tell the family: "We will go through the test with [Tutor] and find which topics were missed. The next session will be built around them." Then ask the tutor for a short plan and share it.', [['Done', 'followup']]),
      ap: n('say', '"Thank you for sharing. I would like to understand what [Student] plans next: is it about college credit, or a different goal? Sahib can talk through options with you, and any hours left in the bank stay available."', [['Done', 'followup']], { warn: 'Do not blame the tutor or the student, and do not promise a retake plan or refund. Anything about money goes to Sahib.' }),
      followup: n('end', 'Handled with care.', [], { log: 'Log the score, what the family said, and the plan. If the family sounds unhappy with Northstar, open the upset parent flow and tell Sahib.' })
    }
  };

  P.flows['first-week'] = {
    title: 'First week with a new family', module: 'family',
    when: 'A new family has just been matched with a tutor. Use this checklist in their first seven days.',
    keywords: 'first week new family onboarding welcome start first session intro group chat checklist',
    start: 'step1',
    nodes: {
      step1: n('say', 'Day 1: Make sure the group chat exists with the parent, student, tutor and the Northstar team, the tutor posted the intro video, and the student shared their class calendar, syllabus and exam dates.', [['Done', 'step2']]),
      step2: n('say', 'Day 1 to 2: Confirm the first session is on the calendar and the meeting link works. Make sure the family has the portal link and the student\'s access key.', [['Done', 'step3']]),
      step3: n('say', 'First session day: Check that it happened and was logged. If it did not, open the scheduling and missed sessions flow right away.', [['Done', 'step4']]),
      step4: n('say', 'Day after the first session: Message the parent: "Hi [Parent], how did the first session go? Is there anything you would like us to adjust?" Remember the tutor fit guarantee: a free swap with the hours returned if they want one within the first 3 sessions.', [['Done', 'end']], { tip: 'Catching a bad fit in week one saves the relationship.' }),
      end: n('end', 'First week done.', [], { log: 'Log the first check-in and what the family said.' })
    }
  };

  P.flows['vacation-timezone'] = {
    title: 'Vacation, holiday or time zone change', module: 'family',
    when: 'A family is traveling, has a break, or the student\'s schedule or time zone is changing.',
    keywords: 'vacation holiday travel break time zone timezone away summer schedule change trip',
    start: 'what',
    nodes: {
      what: n('ask', 'What is changing?', [['A short break or trip', 'break'], ['A time zone change (travel or move)', 'tz'], ['A new weekly schedule', 'sched']]),
      break: n('say', '"Thank you for letting us know. Your hours stay in the bank, so nothing is lost. Which dates will [Student] be away, and should we plan a session just before you leave or right when you return?"', [['Done', 'tell']]),
      tz: n('say', 'Ask for the dates and the new time zone. Double check every session time in both time zones before confirming, and tell the tutor. Update the student\'s time zone in the portal.', [['Done', 'tell']], { warn: 'Always write the time with its time zone when you confirm.' }),
      sched: n('say', '"No problem. Please send me the new days and times that work, and I will check with [Tutor]." If the tutor cannot do the new times, open the swap flow.', [['Done', 'tell']]),
      tell: n('end', 'Plan confirmed.', [], { log: 'Tell the tutor the new plan, update the portal, and log the dates.' })
    }
  };

  P.flows['package-wrap'] = {
    title: 'End of package wrap-up', module: 'family',
    when: 'A student has used all or almost all of their hours, or the school year or exam is over.',
    keywords: 'end finished wrap up complete graduation package done exam over last session thank you renewal',
    start: 'say',
    nodes: {
      say: n('say', '"Hi [Parent], [Student] has finished the program. First, congratulations on the work [Student] put in. I would love to hear: how do you feel about the results, and is there anything that could have been better?"', [['They are happy', 'happy'], ['They have concerns', 'concern']]),
      happy: n('say', '"That is wonderful to hear. Two things: would you be open to a short recorded interview call about [Student]\'s experience, and does [Student] have another class or test coming up where we can help?"', [['Open the testimonial flow', 'testimonial-link'], ['They want more hours', 'more']]),
      'testimonial-link': n('link', 'Open: Collect a testimonial', [], { flow: 'testimonial' }),
      more: n('say', '"Great, I will let Sahib know so he can reach out with the options."', [['Done', 'end']], { warn: 'You do not quote prices or packages.' }),
      concern: n('say', 'Listen fully, thank them, and route the issue to the matching flow. Tell Sahib.', [['Done', 'end']]),
      end: n('end', 'Wrap-up complete.', [], { log: 'Log the family\'s feedback, whether they want to continue, and any testimonial plan. Leftover hours stay in the bank.' })
    }
  };

  /* ---------- DRILLS ---------- */
  P.drills.push(
    { id: 'd1', title: 'Parent: "I want my money back."', flow: 'refund', prompt: 'Parent, flat and angry: "My son\'s grade has not moved in 6 weeks. I want a refund. Today."', must: ['Thank them for telling you directly', 'Let them finish, then repeat it back', 'Ask what the real issue is (tutor, grades, schedule, effort)', 'Offer to fix the real issue first', 'If they insist: check 3 session and 4 week windows, document, escalate to Sahib the same day'], avoid: ['"We do not do refunds"', '"I will refund you"', 'Arguing about the grade', 'Reading policy first'], model: '"Thank you for telling me directly, I really appreciate it. I am sorry the grade has not moved, that is not what we want either. Help me understand: what has the last test looked like, and what does [Student] say is happening in the sessions? I want to fix the real problem first. If after that you still want to talk about a refund, I will bring it to Sahib personally today and he will reach you by tomorrow. I will not leave you without an answer."' },
    { id: 'd2', title: 'Parent: "The tutor is terrible."', flow: 'tutor-fit', prompt: 'Parent: "My daughter says the tutor just reads off slides and she does not understand anything. This is a waste of money."', must: ['Apologize once, sincerely', 'Ask for specifics (lecturing, pace, knowledge, personality)', 'Offer feedback to tutor OR a swap', 'Check which guarantee window applies'], avoid: ['Defending the tutor', 'Asking them to give it more time', 'Promising refund'], model: '"Thank you for telling me, I am sorry. [Student] should always understand. Can you tell me what she said about how the sessions go, like is it too fast, is it lecturing, or is she missing earlier material? I will pass your exact words to the tutor today, or if you would rather, I can move her to a new tutor. Which would you prefer?"' },
    { id: 'd3', title: 'Both say fine but the grade dropped', flow: 'mismatch', prompt: 'Tutor: "All good." Student: "It is fine." Parent: "Sure." But the last test was a C minus, down from a B.', must: ['Do not accept "fine" with a dropping grade', 'Ask the student what the test felt like', 'Ask the tutor exactly what they covered', 'Pick a root cause: timing, setup, execution, gap, nerves', 'Give both sides a specific change and set a check date'], avoid: ['Blaming anyone', 'Vague advice', 'Waiting until next month'], model: '"I am glad the sessions feel good, and I want to look at the test together because the number does not match. [Student], walk me through the test: where did you get stuck or run out of time? [Tutor], what did you cover in the last two weeks, and did it look like the test?"' },
    { id: 'd4', title: 'You freeze mid-call', flow: 'upset-parent', prompt: 'Parent asks a question you cannot answer.', must: ['Use a rescue line', 'Say you will check and give a time', 'Follow through'], avoid: ['Guessing', 'Making something up', 'Long silence with no words'], model: '"That is a good question and I want to give you the right answer, not a guess. Let me check on it and get back to you by [time] today."' },
    { id: 'd5', title: 'Parent: "I will dispute the charge."', flow: 'refund', prompt: 'Parent: "If you do not refund me I am calling my bank and posting a review."', must: ['Stay calm, do not argue', 'Say you take it seriously', 'Tell them Sahib will call today', 'Message Sahib immediately'], avoid: ['Defending', 'Explaining policy', 'Promising anything'], model: '"I take that seriously and I do not want you to feel unheard. I am bringing this to Sahib right now and he will contact you today. What is the best number and time?"' },
    { id: 'd6', title: 'Tutor says "everything is fine" every week', flow: 'tutor-weekly', prompt: 'Tutor answers "fine, good" to everything.', must: ['Ask for a specific example from the last session', 'Ask a 1 to 10 confidence question', 'Check the platform yourself'], avoid: ['Taking "fine" at face value'], model: '"Great. Walk me through your last session start to finish. On a 1 to 10, how confident are you [Student] would do well on a test tomorrow, and what is the one thing holding that number down?"' },
    { id: 'd7', title: 'Parent asks for a discount', flow: 'discount', prompt: 'Parent: "Can you give us 5 free hours for the trouble?"', must: ['Do not promise', 'Take the request to Sahib', 'Give a time'], avoid: ['Saying "maybe"', 'Offering hours'], model: '"I understand, thank you for asking. Exceptions like that are Sahib\'s decision, so I will take your request to him and come back to you by [tomorrow]."' }
  );
  return P;
})();
if (typeof module !== "undefined") module.exports = CSM_PLAYBOOK;
