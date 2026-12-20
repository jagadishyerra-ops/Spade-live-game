// "Tell me more!" follow-ups, topic categories and Silly-to-Deep levels.
// Follow-ups by card type. Each card draws 3, in a stable order per card.
window.TT_FOLLOW = {
  warm: ["Why that one?", "What would be the funniest part?", "What would you pick if you had to choose the other one?", "Who do you think would pick the opposite?", "What would a day like that look like?", "Okay, now ask me the same question!"],
  imag: ["What's the very first thing you'd see?", "Who would you bring with you, and why?", "What's the best part? What's the trickiest part?", "And then what happens?", "What would you name it?", "What rules would there be?", "How would you get back home?", "What would you tell your friends about it?"],
  refl: ["What made it feel that way?", "Can you tell me more about that?", "What would you do differently next time?", "Who else knows about this?", "What would help, even a little?", "Has that happened before?", "How did your body feel when it happened?", "What do you think I'd say about it?"],
  story: ["What does the hero want most?", "Uh oh, a problem! What goes wrong?", "Who comes to help?", "What's the surprise twist?", "How does it end?", "What's the name of this story?"],
  game: ["Let's switch: now you ask me!", "How did you decide?", "Want to play one more round?", "Which answer surprised you the most?", "Make up a new rule for this game."],
  askp: ["Ask a follow-up question about that!", "What do you think you would have done?", "Ask: how did that make you feel?", "Ask: what did you learn from it?", "Is that like anything that happened to you?"],
  find: ["Where did it come from?", "Why did you pick that one?", "If it could talk, what would it say?", "What else could it be used for?", "What's your favorite thing about it?"],
  teach: ["How did you learn that?", "What's the hardest part to get right?", "Can you show me one more step?", "What would you teach me next time?", "Who taught you something cool like that?"],
  wond: ["What's your best guess?", "How could we find out?", "Who might know the answer?", "What else does that make you wonder?", "Want to save it to our wonder list?"],
  gold: ["Tell me more.", "When did you first feel that way?", "What could we do together about it?", "Thank you for telling me. Is there anything else?", "What do you hope I'll remember about this?"],
  close: ["What should we talk about tomorrow?", "What was the funniest thing tonight?", "Did you learn anything new about me?"],
  qcheck: ["What was the coolest thing you found out?", "What was harder than you thought?", "What's your next step?", "Who could you teach this to?"],
  wcheck: ["What's your best guess now?", "Where could we look it up?", "What made you think of that question?"]
};
// Spark cards also draw from their interest area.
window.TT_FOLLOW_DOM = {
  animals: ["If you could talk to that animal, what would you ask?", "What other animal is a little like that one?", "Where in the world does it live?"],
  nature: ["Where could we go to see that for real?", "What do you think happens in winter?", "What would a plant say if it could talk?"],
  space: ["What would you pack for that trip?", "How long do you think it would take to get there?", "What do you think it looks like up close?"],
  science: ["How could we test that at home?", "What do you think would happen if we changed one thing?", "What's your hypothesis, your best guess?"],
  building: ["What would you build it out of?", "How could we make it stronger?", "Can you draw what it would look like?"],
  tech: ["How do you think it works inside?", "What would you make it do?", "What could go wrong, and how would you fix it?"],
  art: ["What colors would you use?", "How would it make people feel?", "Can you draw it right now, quickly?"],
  music: ["Can you hum or tap how it would sound?", "What instrument would play it?", "Who would you perform it for?"],
  stories: ["Who's the main character?", "What's the problem in the story?", "How would it end?"],
  numbers: ["How could we count or measure that?", "What's your guess? Let's check it!", "Can you find a pattern?"],
  people: ["What do you think kids there do for fun?", "What would you want to ask someone from there?", "How is that like or different from us?"],
  sports: ["How could you practice that?", "What would make you better at it?", "Want to try it together this week?"]
};
// Topic categories for the Settings topic toggles.
window.TT_CATS = [
  {id:"silly", name:"Silly & games"},
  {id:"imagination", name:"Imagination & stories"},
  {id:"feelings", name:"Feelings"},
  {id:"family", name:"Family"},
  {id:"friends", name:"Friends"},
  {id:"school", name:"School"},
  {id:"values", name:"Values & big questions"},
  {id:"discovery", name:"Discovery & science"}
];
// Silly (0) to Deep (2) level by card type.
window.TT_DEPTH = {warm:0, game:0, find:0, story:1, imag:1, teach:1, wond:1, spark:1, askp:1, close:1, refl:2, gold:2};
