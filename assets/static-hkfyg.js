/* HKFYG case study: step explorer, needs quiz, hover pathway and scroll effects.
   Static rebuild: the original canvas component classes drive the same DOM the page was rendered with. */
(function () {
  class DCLogic {
    constructor() { this.state = this.state || {}; this.props = { embedded: true }; }
    setState(u) {
      var p = typeof u === 'function' ? u(this.state) : u;
      this.state = Object.assign({}, this.state, p);
      if (this._r) this._r();
    }
  }
  var Explorer = (function () {
class Component extends DCLogic {

  state = { step: 0, picked: [], revealed: false, pathStep: 0 };

  stepData() {
    const T = (lab, val, fill) => ({ lab, val, style: 'background:' + fill });
    return [
      { num: '01', short: 'Observe', phase: 'observe',
        title: 'Listen to what she actually said',
        doIt: 'No survey. I sit in the sessions and write down the sentences people use when they are not being asked a question.',
        points: [
          'Recorded verbatim, in their words, never paraphrased into clinical language.',
          'The useful lines arrive in the ten minutes after a session, not on the form.',
          'Three of these from three different rooms is a pattern, not an anecdote.'
        ],
        panel: 'what she said', kind: 'quote',
        why: 'Everything downstream is built from this. Get the language wrong here and the service is invisible to the person it is for.' },

      { num: '02', short: 'Define needs', phase: 'define',
        title: 'Guess which needs are really live',
        doIt: 'She came asking about sleep. Pick the needs you think are actually in play, then reveal what screening found.',
        points: [
          'A stated need is a symptom, and usually the most socially acceptable one.',
          'Six need areas, because young people do not arrive pre-sorted into services.',
          'Guessing wrong here is the whole reason screening covers all six.'
        ],
        panel: 'your turn', kind: 'pick',
        why: 'This is the step most services skip. They design for the need that was said out loud.' },

      { num: '03', short: 'Engage', phase: 'engage',
        title: 'Talk to her before designing anything',
        doIt: 'A real conversation, unhurried, with no form between us. I am testing whether my read of the need survives contact.',
        points: [
          'Ten protected minutes at the end of every session, staffed on purpose.',
          'Open questions about her week, not her symptoms.',
          'One practitioner, so she is telling the story once rather than four times.'
        ],
        panel: 'what changes in the room', kind: 'diagram',
        diagram: [
          T('She says: "just tips for sleeping"', 'the safe ask', 'var(--tint-2)'),
          T('She mentions: nobody to eat with', 'the real one', 'var(--tint-3)'),
          T('She mentions: job going nowhere', 'and another', 'var(--tint-4)'),
          T('I stop guessing and start grouping', 'next step', 'var(--tint-1)')
        ],
        why: 'Psychotherapy training earns its keep here: hearing what sits under the presenting complaint without diagnosing it.' },

      { num: '04', short: 'Group', phase: 'group',
        title: 'Find the other forty people saying the same thing',
        doIt: 'One person is a story. I group similar accounts across programmes until the size of the segment justifies a service.',
        points: [
          'Cross-checked against digital engagement, since what people click and save shows whether the issue is common.',
          'Grouped by underlying need, not by which door they came through.',
          'Cross-checked against Youth Research Centre data and public health statistics.',
          'A segment too small to staff becomes a referral, not a programme.'
        ],
        panel: 'the segment', kind: 'diagram',
        diagram: [
          T('Young working adults, living alone', 'largest cluster', 'var(--tint-3)'),
          T('Sleep + isolation + career drift', 'shared pattern', 'var(--tint-2)'),
          T('Will not enter anything labelled mental health', 'shared blocker', 'var(--tint-5)'),
          T('Will turn up to something framed as an activity', 'the opening', 'var(--tint-1)')
        ],
        why: 'This is where a service designer differs from a counsellor. I am designing for a group, from evidence, not for the person in front of me.' },

      { num: '05', short: 'Underlying issue', phase: 'define',
        title: 'Name the struggle under the symptom',
        doIt: 'Write the problem statement the service has to answer, in one line, in language she would recognise.',
        points: [
          'Not "poor sleep hygiene". Closer to "she lies awake replaying the workday because there is nobody to tell it to".',
          'Structural: young adults leave school into a workplace with no peers their age and no low-stakes place to decompress.',
          'Testable: give her somewhere to put the day down, and the sleep follows.'
        ],
        panel: 'the problem statement', kind: 'quote',
        why: 'A vague problem statement produces a service that is pleasant and useless.' },

      { num: '07', short: 'Design it', phase: 'design',
        title: 'Design the service, and every join in it',
        doIt: 'Sessions, run sheet, intake, and the pathway out. Every handoff gets a named owner and a review date before it launches.',
        points: [
          'Front stage: what she experiences, in order, minute by minute.',
          'Back stage: who is holding each step, and what they do if it goes wrong.',
          'I led the design, with community wellness services and youth wellness practitioners in the room shaping it.',
          'Sourced community partners to run the forms we could not: wellness groups, lectures, and specialist sessions.',
          'The exit: screening, a plan, or a route into training if she wants a role.'
        ],
        panel: 'front stage, back stage', kind: 'diagram',
        diagram: [
          T('She works with her hands while the group talks about their week', 'front stage', 'var(--tint-2)'),
          T('Facilitator seats her beside two others living alone, and watches the room', 'back stage', 'var(--paper-sunk)'),
          T('She stays back ten minutes and says the job thing out loud', 'front stage', 'var(--tint-3)'),
          T('Disclosure of self-harm: same-day handover to the on-call clinician', 'back stage', 'var(--tint-5)')
        ],
        why: 'A service is not the sessions. It is the joins between them, which is where every failure I traced actually lived.' },

      { num: '08', short: 'Trial', phase: 'test',
        title: 'Run it small, with the people it is for',
        doIt: 'One cohort, real conditions, me in the room. I am watching behaviour rather than reading the satisfaction form.',
        points: [
          'Did they come back, unprompted, is the only signal I trust early.',
          'Where did the energy drop, and where did people linger.',
          'What did the practitioners quietly work around, because that is a design fault.'
        ],
        panel: 'what I watch', kind: 'diagram',
        diagram: [
          T('Return rate, unprompted', 'trust this', 'var(--tint-3)'),
          T('Who lingers after, and for how long', 'trust this', 'var(--tint-2)'),
          T('What staff improvise around', 'a design fault', 'var(--tint-5)'),
          T('Satisfaction score on the day', 'trust this least', 'var(--paper-sunk)')
        ],
        why: 'Pilots are cheap. Launching a fully staffed programme built on an untested assumption is not.' },

      { num: '09', short: 'Iterate', phase: 'iterate',
        title: 'Take the feedback, then write it down so it survives me',
        doIt: 'Change the thing, run it again, and turn what worked into a blueprint another team can open a centre from.',
        points: [
          'Feedback from participants, practitioners and the partners who fund it.',
          'Rewritten as a run sheet, an intake script and a training module.',
          'That written version is how the second centre opened, and why it opened faster.'
        ],
        panel: 'what the loop produced', kind: 'diagram',
        diagram: [
          T('400+ programmes across six needs', '2021 to 2024', 'var(--tint-1)'),
          T('1,500+ practitioners trained', '2021 to 2024', 'var(--tint-3)'),
          T('20,000+ young people reached', '2021 to 2024', 'var(--tint-2)'),
          T('15,000 service places planned', 'the 24-25 year alone', 'var(--tint-5)'),
          T('2 centres from one blueprint', 'replicated', 'var(--tint-4)')
        ],
        why: 'If it only works when I am in the room, it is not a system yet. That test is why this loop ran nine times, not once.' }
    ];
  }

  needDefs() {
    return [
      { name: 'emotional', live: true },
      { name: 'physical', live: true },
      { name: 'financial', live: false },
      { name: 'social', live: true },
      { name: 'digital', live: false },
      { name: 'career', live: true }
    ];
  }

  pathData() {
    return [
      ['01','Online discovery','content, campaigns, inbox',
       'They find us through content written in their own words. No form, no label, nothing to admit to. The only job of this step is to make the next one feel possible.'],
      ['02','Health screening','physical baseline',
       'A practitioner takes the physical baseline: sleep, weight, blood pressure, activity. It is deliberately concrete, because a body measurement is easier to accept than a mental health question.'],
      ['03','Wellness screening','the six needs',
       'One conversation covering all six needs at once, so nobody is sorted by whichever door they walked through. This is where the real need usually surfaces.'],
      ['04','Care plan','written with them',
       'The plan is written with the person, not for them, in their language. They keep a copy, which is what turns it from our record into their plan.'],
      ['05','Group programmes','the prescribed dose',
       'The prescription itself: a group programme matched to what screening found. Wellness experience gets them in the room, therapeutic technique makes it work.'],
      ['06','Community matching','somewhere to belong',
       'The link worker connects them to community resources beyond us, from exercise groups to interest classes. This is what makes the change outlast the programme.'],
      ['07','Specialist referral','when it is needed',
       'When something clinical shows up, the link worker refers out and stays in contact. A named owner on both ends, because a referral without one is where people disappear.'],
      ['08','Review','a date, not a hope',
       'A review date set at the start, not left to goodwill. The plan gets revised, and whether it worked feeds back into how the next one is designed.']
    ].map(([num, name, short, text]) => ({ num, name, short, text }));
  }

  baseVals() {
    const steps = this.stepData();
    const i = Math.max(0, Math.min(this.state.step, steps.length - 1));
    const cur = steps[i];
    const revealed = this.state.revealed;
    const picked = this.state.picked;

    const quotesFor = {
      '01': [
        '"I am fine, I just cannot sleep."',
        '"I have not really spoken to anyone since Tuesday."',
        '"Everyone at work is older than me."'
      ],
      '05': [
        '"I get home, and there is nobody to tell the day to."',
        'Young adults enter a workplace where everyone is older, so the workday goes unprocessed and follows them to bed.',
        'Design somewhere to put the day down, and the sleep follows.'
      ]
    };

    const needs = this.needDefs().map((n, idx) => {
      const isPicked = picked.indexOf(idx) > -1;
      let state = isPicked ? 'picked' : 'idle';
      let mark = '';
      if (revealed) {
        if (isPicked && n.live) { state = 'hit'; mark = 'live'; }
        else if (isPicked && !n.live) { state = 'miss'; mark = 'not this time'; }
        else if (!isPicked && n.live) { state = 'missed'; mark = 'also live'; }
        else { state = 'idle'; mark = ''; }
      }
      return {
        name: n.name, state, mark,
        toggle: () => this.setState(s => ({
          picked: s.picked.indexOf(idx) > -1 ? s.picked.filter(x => x !== idx) : s.picked.concat([idx])
        }))
      };
    });

    const liveCount = this.needDefs().filter(n => n.live).length;
    const hits = picked.filter(p => this.needDefs()[p].live).length;

    return {
      steps: steps.map((st, idx) => ({
        num: String(idx + 1).padStart(2, '0'), short: st.short,
        on: idx === i ? '1' : '0',
        done: idx < i ? '1' : '0',
        selected: idx === i ? 'true' : 'false',
        pick: () => this.setState({ step: idx })
      })),
      curNum: String(i + 1).padStart(2, '0'), curPhase: cur.phase, curTitle: cur.title, curDo: cur.doIt,
      curPoints: cur.points.slice(0, 2).map(text => ({ text })),
      shots: steps.map((st, idx) => ({ num: st.num, src: ({ '07': 'assets/uploads/4891e4905ccfbab16b6f24531522c17b.webp', '08': 'assets/uploads/6b1e05857517281846f2633820b70724.webp', '09': 'assets/uploads/24f56dffd54eaf26e085f39b9fc5c7a9.webp' })[st.num] || '', hide: idx !== i })),
      curPanelLab: cur.panel, curWhy: cur.why,
      isQuote: cur.kind === 'quote',
      isPick: cur.kind === 'pick',
      isDiagram: cur.kind === 'diagram',
      quotes: (quotesFor[cur.num] || []).map(text => ({ text })),
      diagram: cur.diagram || [],
      pickAsk: 'She asked about sleep. Which of the six needs do you think screening found?',
      needs,
      reveal: () => this.setState(s => ({ revealed: !s.revealed })),
      revealLabel: revealed ? 'reset' : 'reveal what screening found',
      pickResult: revealed
        ? hits + ' of ' + liveCount + ' live needs spotted. Four were in play, and she named one.'
        : '',
      pathSteps: this.pathData().map((p, idx) => ({
        num: p.num, name: p.name, short: p.short,
        on: idx === (this.state.pathStep ?? 0) ? '1' : '0',
        hover: () => this.setState({ pathStep: idx })
      })),
      clearStep: () => this.setState({ pathStep: 0 }),
      pathLab: 'step ' + this.pathData()[this.state.pathStep ?? 0].num + ' · ' + this.pathData()[this.state.pathStep ?? 0].name,
      pathText: this.pathData()[this.state.pathStep ?? 0].text,
      prev: () => this.setState({ step: Math.max(0, i - 1) }),
      next: () => this.setState({ step: (i + 1) % steps.length }),
      nextLabel: i === steps.length - 1 ? 'start again →' : 'next step →'
    };
  }

  

  renderVals() {
    const e = !!this.props.embedded, base = this.baseVals ? this.baseVals() : {};
    return Object.assign({}, base, { w1: e ? '' : 'v2', w2: e ? '' : 'cs cs-main', w3: e ? '' : 'cs-col', ws: e ? 'display:contents' : '' });
  }
}
    return Component;
  })();
  var Pathway = (function () {
class Component extends DCLogic {

  state = { step: 0, picked: [], revealed: false, pathStep: 0 };

  stepData() {
    const T = (lab, val, fill) => ({ lab, val, style: 'background:' + fill });
    return [
      { num: '01', short: 'Observe', phase: 'observe',
        title: 'Listen to what she actually said',
        doIt: 'No survey. I sit in the sessions and write down the sentences people use when they are not being asked a question.',
        points: [
          'Recorded verbatim, in their words, never paraphrased into clinical language.',
          'The useful lines arrive in the ten minutes after a session, not on the form.',
          'Three of these from three different rooms is a pattern, not an anecdote.'
        ],
        panel: 'what she said', kind: 'quote',
        why: 'Everything downstream is built from this. Get the language wrong here and the service is invisible to the person it is for.' },

      { num: '02', short: 'Define needs', phase: 'define',
        title: 'Guess which needs are really live',
        doIt: 'She came asking about sleep. Pick the needs you think are actually in play, then reveal what screening found.',
        points: [
          'A stated need is a symptom, and usually the most socially acceptable one.',
          'Six need areas, because young people do not arrive pre-sorted into services.',
          'Guessing wrong here is the whole reason screening covers all six.'
        ],
        panel: 'your turn', kind: 'pick',
        why: 'This is the step most services skip. They design for the need that was said out loud.' },

      { num: '03', short: 'Engage', phase: 'engage',
        title: 'Talk to her before designing anything',
        doIt: 'A real conversation, unhurried, with no form between us. I am testing whether my read of the need survives contact.',
        points: [
          'Ten protected minutes at the end of every session, staffed on purpose.',
          'Open questions about her week, not her symptoms.',
          'One practitioner, so she is telling the story once rather than four times.'
        ],
        panel: 'what changes in the room', kind: 'diagram',
        diagram: [
          T('She says: "just tips for sleeping"', 'the safe ask', 'var(--tint-2)'),
          T('She mentions: nobody to eat with', 'the real one', 'var(--tint-3)'),
          T('She mentions: job going nowhere', 'and another', 'var(--tint-4)'),
          T('I stop guessing and start grouping', 'next step', 'var(--tint-1)')
        ],
        why: 'Psychotherapy training earns its keep here: hearing what sits under the presenting complaint without diagnosing it.' },

      { num: '04', short: 'Group', phase: 'group',
        title: 'Find the other forty people saying the same thing',
        doIt: 'One person is a story. I group similar accounts across programmes until the size of the segment justifies a service.',
        points: [
          'Cross-checked against digital engagement, since what people click and save shows whether the issue is common.',
          'Grouped by underlying need, not by which door they came through.',
          'Cross-checked against Youth Research Centre data and public health statistics.',
          'A segment too small to staff becomes a referral, not a programme.'
        ],
        panel: 'the segment', kind: 'diagram',
        diagram: [
          T('Young working adults, living alone', 'largest cluster', 'var(--tint-3)'),
          T('Sleep + isolation + career drift', 'shared pattern', 'var(--tint-2)'),
          T('Will not enter anything labelled mental health', 'shared blocker', 'var(--tint-5)'),
          T('Will turn up to something framed as an activity', 'the opening', 'var(--tint-1)')
        ],
        why: 'This is where a service designer differs from a counsellor. I am designing for a group, from evidence, not for the person in front of me.' },

      { num: '05', short: 'Underlying issue', phase: 'define',
        title: 'Name the struggle under the symptom',
        doIt: 'Write the problem statement the service has to answer, in one line, in language she would recognise.',
        points: [
          'Not "poor sleep hygiene". Closer to "she lies awake replaying the workday because there is nobody to tell it to".',
          'Structural: young adults leave school into a workplace with no peers their age and no low-stakes place to decompress.',
          'Testable: give her somewhere to put the day down, and the sleep follows.'
        ],
        panel: 'the problem statement', kind: 'quote',
        why: 'A vague problem statement produces a service that is pleasant and useless.' },

      { num: '06', short: 'How to help', phase: 'design',
        title: 'Choose the ingredients, then who holds them',
        doIt: 'Wellness experience for the reason to come, therapeutic technique for the substance, professionals and community resources for the depth.',
        points: [
          'Psychotherapy skills: group facilitation, active listening, safe disclosure and escalation.',
          'Wellness experience: something to do with your hands, a room worth being in, food.',
          'Professionals and community: clinicians on call, and local partners for what we are not.'
        ],
        panel: 'the mix', kind: 'diagram',
        diagram: [
          T('Wellness experience', 'the reason she comes', 'var(--tint-1)'),
          T('Therapeutic technique', 'the reason it works', 'var(--tint-3)'),
          T('Professionals on call', 'the reason it is safe', 'var(--tint-4)'),
          T('Community resources', 'the reason it lasts', 'var(--tint-2)')
        ],
        why: 'Any one of these alone fails: a nice event with no substance, or a clinical service nobody enters.' },

      { num: '07', short: 'Design it', phase: 'design',
        title: 'Design the service, and every join in it',
        doIt: 'Sessions, run sheet, intake, and the pathway out. Every handoff gets a named owner and a review date before it launches.',
        points: [
          'Front stage: what she experiences, in order, minute by minute.',
          'Back stage: who is holding each step, and what they do if it goes wrong.',
          'I led the design, with community wellness services and youth wellness practitioners in the room shaping it.',
          'Sourced community partners to run the forms we could not: wellness groups, lectures, and specialist sessions.',
          'The exit: screening, a plan, or a route into training if she wants a role.'
        ],
        panel: 'front stage, back stage', kind: 'diagram',
        diagram: [
          T('She works with her hands while the group talks about their week', 'front stage', 'var(--tint-2)'),
          T('Facilitator seats her beside two others living alone, and watches the room', 'back stage', 'var(--paper-sunk)'),
          T('She stays back ten minutes and says the job thing out loud', 'front stage', 'var(--tint-3)'),
          T('Disclosure of self-harm: same-day handover to the on-call clinician', 'back stage', 'var(--tint-5)')
        ],
        why: 'A service is not the sessions. It is the joins between them, which is where every failure I traced actually lived.' },

      { num: '08', short: 'Trial', phase: 'test',
        title: 'Run it small, with the people it is for',
        doIt: 'One cohort, real conditions, me in the room. I am watching behaviour rather than reading the satisfaction form.',
        points: [
          'Did they come back, unprompted, is the only signal I trust early.',
          'Where did the energy drop, and where did people linger.',
          'What did the practitioners quietly work around, because that is a design fault.'
        ],
        panel: 'what I watch', kind: 'diagram',
        diagram: [
          T('Return rate, unprompted', 'trust this', 'var(--tint-3)'),
          T('Who lingers after, and for how long', 'trust this', 'var(--tint-2)'),
          T('What staff improvise around', 'a design fault', 'var(--tint-5)'),
          T('Satisfaction score on the day', 'trust this least', 'var(--paper-sunk)')
        ],
        why: 'Pilots are cheap. Launching a fully staffed programme built on an untested assumption is not.' },

      { num: '09', short: 'Iterate', phase: 'iterate',
        title: 'Take the feedback, then write it down so it survives me',
        doIt: 'Change the thing, run it again, and turn what worked into a blueprint another team can open a centre from.',
        points: [
          'Feedback from participants, practitioners and the partners who fund it.',
          'Rewritten as a run sheet, an intake script and a training module.',
          'That written version is how the second centre opened, and why it opened faster.'
        ],
        panel: 'what the loop produced', kind: 'diagram',
        diagram: [
          T('400+ programmes across six needs', '2021 to 2024', 'var(--tint-1)'),
          T('1,500+ practitioners trained', '2021 to 2024', 'var(--tint-3)'),
          T('20,000+ young people reached', '2021 to 2024', 'var(--tint-2)'),
          T('15,000 service places planned', 'the 24-25 year alone', 'var(--tint-5)'),
          T('2 centres from one blueprint', 'replicated', 'var(--tint-4)')
        ],
        why: 'If it only works when I am in the room, it is not a system yet. That test is why this loop ran nine times, not once.' }
    ];
  }

  needDefs() {
    return [
      { name: 'emotional', live: true },
      { name: 'physical', live: true },
      { name: 'financial', live: false },
      { name: 'social', live: true },
      { name: 'digital', live: false },
      { name: 'career', live: true }
    ];
  }

  pathData() {
    return [
      ['01','Online discovery','content, campaigns, inbox',
       'They find us through content written in their own words. No form, no label, nothing to admit to. The only job of this step is to make the next one feel possible.'],
      ['02','Health screening','physical baseline',
       'A practitioner takes the physical baseline: sleep, weight, blood pressure, activity. It is deliberately concrete, because a body measurement is easier to accept than a mental health question.'],
      ['03','Wellness screening','the six needs',
       'One conversation covering all six needs at once, so nobody is sorted by whichever door they walked through. This is where the real need usually surfaces.'],
      ['04','Care plan','written with them',
       'The plan is written with the person, not for them, in their language. They keep a copy, which is what turns it from our record into their plan.'],
      ['05','Group programmes','the prescribed dose',
       'The prescription itself: a group programme matched to what screening found. Wellness experience gets them in the room, therapeutic technique makes it work.'],
      ['06','Community matching','somewhere to belong',
       'The link worker connects them to community resources beyond us, from exercise groups to interest classes. This is what makes the change outlast the programme.'],
      ['07','Specialist referral','when it is needed',
       'When something clinical shows up, the link worker refers out and stays in contact. A named owner on both ends, because a referral without one is where people disappear.'],
      ['08','Review','a date, not a hope',
       'A review date set at the start, not left to goodwill. The plan gets revised, and whether it worked feeds back into how the next one is designed.']
    ].map(([num, name, short, text]) => ({ num, name, short, text }));
  }

  baseVals() {
    const steps = this.stepData();
    const i = Math.max(0, Math.min(this.state.step, steps.length - 1));
    const cur = steps[i];
    const revealed = this.state.revealed;
    const picked = this.state.picked;

    const quotesFor = {
      '01': [
        '"I am fine, I just cannot sleep."',
        '"I have not really spoken to anyone since Tuesday."',
        '"Everyone at work is older than me."'
      ],
      '05': [
        '"I get home, and there is nobody to tell the day to."',
        'Young adults enter a workplace where everyone is older, so the workday goes unprocessed and follows them to bed.',
        'Design somewhere to put the day down, and the sleep follows.'
      ]
    };

    const needs = this.needDefs().map((n, idx) => {
      const isPicked = picked.indexOf(idx) > -1;
      let state = isPicked ? 'picked' : 'idle';
      let mark = '';
      if (revealed) {
        if (isPicked && n.live) { state = 'hit'; mark = 'live'; }
        else if (isPicked && !n.live) { state = 'miss'; mark = 'not this time'; }
        else if (!isPicked && n.live) { state = 'missed'; mark = 'also live'; }
        else { state = 'idle'; mark = ''; }
      }
      return {
        name: n.name, state, mark,
        toggle: () => this.setState(s => ({
          picked: s.picked.indexOf(idx) > -1 ? s.picked.filter(x => x !== idx) : s.picked.concat([idx])
        }))
      };
    });

    const liveCount = this.needDefs().filter(n => n.live).length;
    const hits = picked.filter(p => this.needDefs()[p].live).length;

    return {
      steps: steps.map((st, idx) => ({
        num: st.num, short: st.short,
        on: idx === i ? '1' : '0',
        done: idx < i ? '1' : '0',
        selected: idx === i ? 'true' : 'false',
        pick: () => this.setState({ step: idx })
      })),
      curNum: cur.num, curPhase: cur.phase, curTitle: cur.title, curDo: cur.doIt,
      curPoints: cur.points.slice(0, 2).map(text => ({ text })),
      shots: steps.map((st, idx) => ({ num: st.num, hide: idx !== i })),
      curPanelLab: cur.panel, curWhy: cur.why,
      isQuote: cur.kind === 'quote',
      isPick: cur.kind === 'pick',
      isDiagram: cur.kind === 'diagram',
      quotes: (quotesFor[cur.num] || []).map(text => ({ text })),
      diagram: cur.diagram || [],
      pickAsk: 'She asked about sleep. Which of the six needs do you think screening found?',
      needs,
      reveal: () => this.setState(s => ({ revealed: !s.revealed })),
      revealLabel: revealed ? 'reset' : 'reveal what screening found',
      pickResult: revealed
        ? hits + ' of ' + liveCount + ' live needs spotted. Four were in play, and she named one.'
        : '',
      pathSteps: this.pathData().map((p, idx) => ({
        num: p.num, name: p.name, short: p.short,
        on: idx === (this.state.pathStep ?? 0) ? '1' : '0',
        hover: () => this.setState({ pathStep: idx })
      })),
      clearStep: () => this.setState({ pathStep: 0 }),
      pathLab: 'step ' + this.pathData()[this.state.pathStep ?? 0].num + ' · ' + this.pathData()[this.state.pathStep ?? 0].name,
      pathText: this.pathData()[this.state.pathStep ?? 0].text,
      prev: () => this.setState({ step: Math.max(0, i - 1) }),
      next: () => this.setState({ step: (i + 1) % steps.length }),
      nextLabel: i === steps.length - 1 ? 'start again →' : 'next step →'
    };
  }

  

  renderVals() {
    const e = !!this.props.embedded, base = this.baseVals ? this.baseVals() : {};
    return Object.assign({}, base, { w1: e ? '' : 'v2', w2: e ? '' : 'cs cs-main', w3: e ? '' : 'cs-col', ws: e ? 'display:contents' : '' });
  }
}
    return Component;
  })();
  var Effects = (function () {
class Component extends DCLogic {
  state = { step: 0, picked: [], revealed: false, pathStep: 0 };

  stepData() {
    const T = (lab, val, fill) => ({ lab, val, style: 'background:' + fill });
    return [
      { num: '01', short: 'Observe', phase: 'observe',
        title: 'Listen to what she actually said',
        doIt: 'No survey. I sit in the sessions and write down the sentences people use when they are not being asked a question.',
        points: [
          'Recorded verbatim, in their words, never paraphrased into clinical language.',
          'The useful lines arrive in the ten minutes after a session, not on the form.',
          'Three of these from three different rooms is a pattern, not an anecdote.'
        ],
        panel: 'what she said', kind: 'quote',
        why: 'Everything downstream is built from this. Get the language wrong here and the service is invisible to the person it is for.' },

      { num: '02', short: 'Define needs', phase: 'define',
        title: 'Guess which needs are really live',
        doIt: 'She came asking about sleep. Pick the needs you think are actually in play, then reveal what screening found.',
        points: [
          'A stated need is a symptom, and usually the most socially acceptable one.',
          'Six need areas, because young people do not arrive pre-sorted into services.',
          'Guessing wrong here is the whole reason screening covers all six.'
        ],
        panel: 'your turn', kind: 'pick',
        why: 'This is the step most services skip. They design for the need that was said out loud.' },

      { num: '03', short: 'Engage', phase: 'engage',
        title: 'Talk to her before designing anything',
        doIt: 'A real conversation, unhurried, with no form between us. I am testing whether my read of the need survives contact.',
        points: [
          'Ten protected minutes at the end of every session, staffed on purpose.',
          'Open questions about her week, not her symptoms.',
          'One practitioner, so she is telling the story once rather than four times.'
        ],
        panel: 'what changes in the room', kind: 'diagram',
        diagram: [
          T('She says: "just tips for sleeping"', 'the safe ask', 'var(--tint-2)'),
          T('She mentions: nobody to eat with', 'the real one', 'var(--tint-3)'),
          T('She mentions: job going nowhere', 'and another', 'var(--tint-4)'),
          T('I stop guessing and start grouping', 'next step', 'var(--tint-1)')
        ],
        why: 'Psychotherapy training earns its keep here: hearing what sits under the presenting complaint without diagnosing it.' },

      { num: '04', short: 'Group', phase: 'group',
        title: 'Find the other forty people saying the same thing',
        doIt: 'One person is a story. I group similar accounts across programmes until the size of the segment justifies a service.',
        points: [
          'Cross-checked against digital engagement, since what people click and save shows whether the issue is common.',
          'Grouped by underlying need, not by which door they came through.',
          'Cross-checked against Youth Research Centre data and public health statistics.',
          'A segment too small to staff becomes a referral, not a programme.'
        ],
        panel: 'the segment', kind: 'diagram',
        diagram: [
          T('Young working adults, living alone', 'largest cluster', 'var(--tint-3)'),
          T('Sleep + isolation + career drift', 'shared pattern', 'var(--tint-2)'),
          T('Will not enter anything labelled mental health', 'shared blocker', 'var(--tint-5)'),
          T('Will turn up to something framed as an activity', 'the opening', 'var(--tint-1)')
        ],
        why: 'This is where a service designer differs from a counsellor. I am designing for a group, from evidence, not for the person in front of me.' },

      { num: '05', short: 'Underlying issue', phase: 'define',
        title: 'Name the struggle under the symptom',
        doIt: 'Write the problem statement the service has to answer, in one line, in language she would recognise.',
        points: [
          'Not "poor sleep hygiene". Closer to "she lies awake replaying the workday because there is nobody to tell it to".',
          'Structural: young adults leave school into a workplace with no peers their age and no low-stakes place to decompress.',
          'Testable: give her somewhere to put the day down, and the sleep follows.'
        ],
        panel: 'the problem statement', kind: 'quote',
        why: 'A vague problem statement produces a service that is pleasant and useless.' },

      { num: '06', short: 'How to help', phase: 'design',
        title: 'Choose the ingredients, then who holds them',
        doIt: 'Wellness experience for the reason to come, therapeutic technique for the substance, professionals and community resources for the depth.',
        points: [
          'Psychotherapy skills: group facilitation, active listening, safe disclosure and escalation.',
          'Wellness experience: something to do with your hands, a room worth being in, food.',
          'Professionals and community: clinicians on call, and local partners for what we are not.'
        ],
        panel: 'the mix', kind: 'diagram',
        diagram: [
          T('Wellness experience', 'the reason she comes', 'var(--tint-1)'),
          T('Therapeutic technique', 'the reason it works', 'var(--tint-3)'),
          T('Professionals on call', 'the reason it is safe', 'var(--tint-4)'),
          T('Community resources', 'the reason it lasts', 'var(--tint-2)')
        ],
        why: 'Any one of these alone fails: a nice event with no substance, or a clinical service nobody enters.' },

      { num: '07', short: 'Design it', phase: 'design',
        title: 'Design the service, and every join in it',
        doIt: 'Sessions, run sheet, intake, and the pathway out. Every handoff gets a named owner and a review date before it launches.',
        points: [
          'Front stage: what she experiences, in order, minute by minute.',
          'Back stage: who is holding each step, and what they do if it goes wrong.',
          'I led the design, with community wellness services and youth wellness practitioners in the room shaping it.',
          'Sourced community partners to run the forms we could not: wellness groups, lectures, and specialist sessions.',
          'The exit: screening, a plan, or a route into training if she wants a role.'
        ],
        panel: 'front stage, back stage', kind: 'diagram',
        diagram: [
          T('She works with her hands while the group talks about their week', 'front stage', 'var(--tint-2)'),
          T('Facilitator seats her beside two others living alone, and watches the room', 'back stage', 'var(--paper-sunk)'),
          T('She stays back ten minutes and says the job thing out loud', 'front stage', 'var(--tint-3)'),
          T('Disclosure of self-harm: same-day handover to the on-call clinician', 'back stage', 'var(--tint-5)')
        ],
        why: 'A service is not the sessions. It is the joins between them, which is where every failure I traced actually lived.' },

      { num: '08', short: 'Trial', phase: 'test',
        title: 'Run it small, with the people it is for',
        doIt: 'One cohort, real conditions, me in the room. I am watching behaviour rather than reading the satisfaction form.',
        points: [
          'Did they come back, unprompted, is the only signal I trust early.',
          'Where did the energy drop, and where did people linger.',
          'What did the practitioners quietly work around, because that is a design fault.'
        ],
        panel: 'what I watch', kind: 'diagram',
        diagram: [
          T('Return rate, unprompted', 'trust this', 'var(--tint-3)'),
          T('Who lingers after, and for how long', 'trust this', 'var(--tint-2)'),
          T('What staff improvise around', 'a design fault', 'var(--tint-5)'),
          T('Satisfaction score on the day', 'trust this least', 'var(--paper-sunk)')
        ],
        why: 'Pilots are cheap. Launching a fully staffed programme built on an untested assumption is not.' },

      { num: '09', short: 'Iterate', phase: 'iterate',
        title: 'Take the feedback, then write it down so it survives me',
        doIt: 'Change the thing, run it again, and turn what worked into a blueprint another team can open a centre from.',
        points: [
          'Feedback from participants, practitioners and the partners who fund it.',
          'Rewritten as a run sheet, an intake script and a training module.',
          'That written version is how the second centre opened, and why it opened faster.'
        ],
        panel: 'what the loop produced', kind: 'diagram',
        diagram: [
          T('400+ programmes across six needs', '2021 to 2024', 'var(--tint-1)'),
          T('1,500+ practitioners trained', '2021 to 2024', 'var(--tint-3)'),
          T('20,000+ young people reached', '2021 to 2024', 'var(--tint-2)'),
          T('15,000 service places planned', 'the 24-25 year alone', 'var(--tint-5)'),
          T('2 centres from one blueprint', 'replicated', 'var(--tint-4)')
        ],
        why: 'If it only works when I am in the room, it is not a system yet. That test is why this loop ran nine times, not once.' }
    ];
  }

  needDefs() {
    return [
      { name: 'emotional', live: true },
      { name: 'physical', live: true },
      { name: 'financial', live: false },
      { name: 'social', live: true },
      { name: 'digital', live: false },
      { name: 'career', live: true }
    ];
  }

  pathData() {
    return [
      ['01','Online discovery','content, campaigns, inbox',
       'They find us through content written in their own words. No form, no label, nothing to admit to. The only job of this step is to make the next one feel possible.'],
      ['02','Health screening','physical baseline',
       'A practitioner takes the physical baseline: sleep, weight, blood pressure, activity. It is deliberately concrete, because a body measurement is easier to accept than a mental health question.'],
      ['03','Wellness screening','the six needs',
       'One conversation covering all six needs at once, so nobody is sorted by whichever door they walked through. This is where the real need usually surfaces.'],
      ['04','Care plan','written with them',
       'The plan is written with the person, not for them, in their language. They keep a copy, which is what turns it from our record into their plan.'],
      ['05','Group programmes','the prescribed dose',
       'The prescription itself: a group programme matched to what screening found. Wellness experience gets them in the room, therapeutic technique makes it work.'],
      ['06','Community matching','somewhere to belong',
       'The link worker connects them to community resources beyond us, from exercise groups to interest classes. This is what makes the change outlast the programme.'],
      ['07','Specialist referral','when it is needed',
       'When something clinical shows up, the link worker refers out and stays in contact. A named owner on both ends, because a referral without one is where people disappear.'],
      ['08','Review','a date, not a hope',
       'A review date set at the start, not left to goodwill. The plan gets revised, and whether it worked feeds back into how the next one is designed.']
    ].map(([num, name, short, text]) => ({ num, name, short, text }));
  }

  renderVals() {
    const steps = this.stepData();
    const i = Math.max(0, Math.min(this.state.step, steps.length - 1));
    const cur = steps[i];
    const revealed = this.state.revealed;
    const picked = this.state.picked;

    const quotesFor = {
      '01': [
        '"I am fine, I just cannot sleep."',
        '"I have not really spoken to anyone since Tuesday."',
        '"Everyone at work is older than me."'
      ],
      '05': [
        '"I get home, and there is nobody to tell the day to."',
        'Young adults enter a workplace where everyone is older, so the workday goes unprocessed and follows them to bed.',
        'Design somewhere to put the day down, and the sleep follows.'
      ]
    };

    const needs = this.needDefs().map((n, idx) => {
      const isPicked = picked.indexOf(idx) > -1;
      let state = isPicked ? 'picked' : 'idle';
      let mark = '';
      if (revealed) {
        if (isPicked && n.live) { state = 'hit'; mark = 'live'; }
        else if (isPicked && !n.live) { state = 'miss'; mark = 'not this time'; }
        else if (!isPicked && n.live) { state = 'missed'; mark = 'also live'; }
        else { state = 'idle'; mark = ''; }
      }
      return {
        name: n.name, state, mark,
        toggle: () => this.setState(s => ({
          picked: s.picked.indexOf(idx) > -1 ? s.picked.filter(x => x !== idx) : s.picked.concat([idx])
        }))
      };
    });

    const liveCount = this.needDefs().filter(n => n.live).length;
    const hits = picked.filter(p => this.needDefs()[p].live).length;

    return {
      steps: steps.map((st, idx) => ({
        num: st.num, short: st.short,
        on: idx === i ? '1' : '0',
        done: idx < i ? '1' : '0',
        selected: idx === i ? 'true' : 'false',
        pick: () => this.setState({ step: idx })
      })),
      curNum: cur.num, curPhase: cur.phase, curTitle: cur.title, curDo: cur.doIt,
      curPoints: cur.points.slice(0, 2).map(text => ({ text })),
      shots: steps.map((st, idx) => ({ num: st.num, hide: idx !== i })),
      curPanelLab: cur.panel, curWhy: cur.why,
      isQuote: cur.kind === 'quote',
      isPick: cur.kind === 'pick',
      isDiagram: cur.kind === 'diagram',
      quotes: (quotesFor[cur.num] || []).map(text => ({ text })),
      diagram: cur.diagram || [],
      pickAsk: 'She asked about sleep. Which of the six needs do you think screening found?',
      needs,
      reveal: () => this.setState(s => ({ revealed: !s.revealed })),
      revealLabel: revealed ? 'reset' : 'reveal what screening found',
      pickResult: revealed
        ? hits + ' of ' + liveCount + ' live needs spotted. Four were in play, and she named one.'
        : '',
      pathSteps: this.pathData().map((p, idx) => ({
        num: p.num, name: p.name, short: p.short,
        on: idx === (this.state.pathStep ?? 0) ? '1' : '0',
        hover: () => this.setState({ pathStep: idx })
      })),
      clearStep: () => this.setState({ pathStep: 0 }),
      pathLab: 'step ' + this.pathData()[this.state.pathStep ?? 0].num + ' · ' + this.pathData()[this.state.pathStep ?? 0].name,
      pathText: this.pathData()[this.state.pathStep ?? 0].text,
      prev: () => this.setState({ step: Math.max(0, i - 1) }),
      next: () => this.setState({ step: (i + 1) % steps.length }),
      nextLabel: i === steps.length - 1 ? 'start again →' : 'next step →'
    };
  }

  __staticOff() {            // the sections are imported, so wait for the last one before wiring effects
    let tries = 0;
    const go = () => { if (document.getElementById('close') || tries++ > 150) this.mountFx(); else setTimeout(go, 60); };
    go();
  }

  mountFx() {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fmt = n => n.toLocaleString('en-US');

    document.querySelectorAll('[data-count]').forEach(el => {
      const target = parseInt(el.getAttribute('data-count'), 10);
      const suffix = el.getAttribute('data-suffix') || '';
      if (reduce) { el.textContent = fmt(target) + suffix; return; }
      el.textContent = '0';
      const io = new IntersectionObserver(es => {
        es.forEach(e => {
          if (!e.isIntersecting) return;
          io.disconnect();
          const t0 = performance.now(), dur = 1100;
          const tick = now => {
            const p = Math.min(1, (now - t0) / dur);
            const eased = 1 - Math.pow(1 - p, 3);
            el.textContent = fmt(Math.round(target * eased)) + (p === 1 ? suffix : '');
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      }, { threshold: 0.4 });
      io.observe(el);
    });

    // scroll reveals: everything that should arrive rather than just exist
    if (!reduce) {
      const groups = [
        ['.needs', '.need'], ['.chain', '.link'], ['.sysmap', '.sysbox'],
        ['.statrow', '.stat'], ['.care', '.caretier'], ['.path', '.step'],
        ['.wheel', '.node'], ['.courses', '.course'], ['.pkg', '.pkgcard'],
        ['.logos', '.logo'], ['.vs', '.vscol'], ['.evrow', '.ev'], ['.pile', '.tilecard']
      ];
      const io = new IntersectionObserver(es => {
        es.forEach(e => { if (e.isIntersecting) { e.target.setAttribute('data-lift', '1'); io.unobserve(e.target); } });
      }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
      groups.forEach(([wrap, item]) => {
        document.querySelectorAll(wrap).forEach(w => {
          [...w.querySelectorAll(item)].forEach((el, i) => {
            el.style.setProperty('--lift-delay', (i * 70) + 'ms');
            el.setAttribute('data-lift', '0');
            io.observe(el);
          });
        });
      });

      // headings and the accent underline draw in on arrival
      const hio = new IntersectionObserver(es => {
        es.forEach(e => { if (e.isIntersecting) { e.target.setAttribute('data-in', '1'); hio.unobserve(e.target); } });
      }, { threshold: 0.4 });
      document.querySelectorAll('main h2, main h3, .bignum, .statmult, .carenum, .quote').forEach(el => {
        el.setAttribute('data-in', '0'); hio.observe(el);
      });

      // the wait bar fills when it scrolls in
      document.querySelectorAll('.waitbar').forEach(bar => {
        const spans = [...bar.querySelectorAll('span')];
        const w = spans.map(s => s.style.width || getComputedStyle(s).width);
        spans.forEach(s => { s.style.transition = 'width 900ms cubic-bezier(.2,.7,.2,1)'; s.style.width = '0px'; });
        const bio = new IntersectionObserver(es => {
          es.forEach(e => {
            if (!e.isIntersecting) return;
            bio.disconnect();
            spans.forEach((s, i) => setTimeout(() => { s.style.width = w[i]; }, i * 140));
          });
        }, { threshold: 0.4 });
        bio.observe(bar);
      });
    }

    const links = [...document.querySelectorAll('.rail a[data-rail]')];
    const secs = links.map(a => document.getElementById(a.getAttribute('data-rail'))).filter(Boolean);
    if (secs.length) {
      const spy = new IntersectionObserver(es => {
        es.forEach(e => {
          if (!e.isIntersecting) return;
          links.forEach(a => a.setAttribute('data-on', a.getAttribute('data-rail') === e.target.id ? '1' : '0'));
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      secs.forEach(s => spy.observe(s));
    }
  }
}
    return Component;
  })();

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function setText(el, t) { if (el) el.textContent = t; }

  function initExplorer() {
    var wrap = document.querySelector('.simwrap');
    if (!wrap) return;
    var c = new Explorer();
    var v = null, shownKey = null;
    var tabs = [].slice.call(wrap.querySelectorAll('.simtab'));
    var right = wrap.querySelector('.simright');
    var nav = [].slice.call(wrap.children).filter(function (n) { return n.classList.contains('simnav'); })[0];
    var navBtns = nav ? nav.querySelectorAll('button') : [];

    function panelHtml() {
      if (v.isQuote) {
        return '<div class="quotebox">' + v.quotes.map(function (q) { return '<p class="quote">' + esc(q.text) + '</p>'; }).join('') + '</div>';
      }
      if (v.isPick) {
        return '<div class="pickbox"><p class="pickask">' + esc(v.pickAsk) + '</p><div class="picks">' +
          v.needs.map(function (n) {
            return '<button class="pick" type="button" data-state="' + esc(n.state) + '"><span class="pickname">' + esc(n.name) +
              '</span><span class="pickmark">' + esc(n.mark) + '</span></button>';
          }).join('') +
          '</div><div class="simnav" style="margin-top:0"><button class="btn btn--outline pickreveal" type="button">' + esc(v.revealLabel) +
          '</button></div><p class="pickresult">' + esc(v.pickResult) + '</p></div>';
      }
      if (v.isDiagram) {
        return '<div class="dgram">' + v.diagram.map(function (d) {
          return '<div class="dnode" style="' + esc(d.style) + '"><span class="dlab">' + esc(d.lab) + '</span><span class="dval">' + esc(d.val) + '</span></div>';
        }).join('') + '</div>';
      }
      return '';
    }

    function draw() {
      v = c.renderVals();
      tabs.forEach(function (t, i) {
        var s = v.steps[i]; if (!s) return;
        t.setAttribute('data-on', s.on);
        t.setAttribute('data-done', s.done);
        t.setAttribute('aria-selected', s.selected);
      });
      setText(wrap.querySelector('.simkick'), 'step ' + v.curNum + ' of 08 · ' + v.curPhase);
      setText(wrap.querySelector('.simtitle'), v.curTitle);
      setText(wrap.querySelector('.simdo'), v.curDo);
      var list = wrap.querySelector('.simlist');
      if (list) list.innerHTML = v.curPoints.map(function (p) { return '<p class="simpoint">' + esc(p.text) + '</p>'; }).join('');
      setText(wrap.querySelector('.simwhy'), v.curWhy);
      [].slice.call(wrap.querySelectorAll('.simshot')).forEach(function (s, i) {
        if (v.shots[i]) s.hidden = !!v.shots[i].hide;
      });
      setText(wrap.querySelector('.simlab'), v.curPanelLab);
      if (right) {
        if (shownKey !== v.curNum) {
          [].slice.call(right.querySelectorAll('.quotebox,.pickbox,.dgram')).forEach(function (n) { n.remove(); });
          right.insertAdjacentHTML('beforeend', panelHtml());
          shownKey = v.curNum;
        } else if (v.isPick) {
          [].slice.call(right.querySelectorAll('.pick')).forEach(function (b, i) {
            var n = v.needs[i]; if (!n) return;
            b.setAttribute('data-state', n.state);
            setText(b.querySelector('.pickmark'), n.mark);
          });
          setText(right.querySelector('.pickreveal'), v.revealLabel);
          setText(right.querySelector('.pickresult'), v.pickResult);
        }
      }
      if (navBtns[1]) navBtns[1].textContent = v.nextLabel;
    }

    c._r = draw;
    tabs.forEach(function (t, i) { t.addEventListener('click', function () { v.steps[i].pick(); }); });
    if (navBtns[0]) navBtns[0].addEventListener('click', function () { v.prev(); });
    if (navBtns[1]) navBtns[1].addEventListener('click', function () { v.next(); });
    if (right) right.addEventListener('click', function (e) {
      var pick = e.target.closest('.pick');
      if (pick) {
        var i = [].indexOf.call(right.querySelectorAll('.pick'), pick);
        if (v.needs[i]) v.needs[i].toggle();
        return;
      }
      if (e.target.closest('.pickreveal')) v.reveal();
    });
    draw();
  }

  function initPathway() {
    var path = document.querySelector('.path');
    if (!path) return;
    var c = new Pathway();
    var v = null;
    var steps = [].slice.call(path.querySelectorAll('.step'));
    var note = path.parentNode.querySelector('.pathnote');
    function draw() {
      v = c.renderVals();
      steps.forEach(function (s, i) { if (v.pathSteps[i]) s.setAttribute('data-on', v.pathSteps[i].on); });
      if (note) {
        setText(note.querySelector('.pathnotelab'), v.pathLab);
        setText(note.querySelector('p'), v.pathText);
      }
    }
    c._r = draw;
    steps.forEach(function (s, i) {
      var go = function () { v.pathSteps[i].hover(); };
      s.addEventListener('mouseenter', go);
      s.addEventListener('focus', go);
    });
    path.addEventListener('mouseleave', function () { v.clearStep(); });
    draw();
  }

  function init() {
    initExplorer();
    initPathway();
    try { new Effects().mountFx(); } catch (e) { if (window.console) console.error(e); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
