/** English function words, in the form left by `splitWords`. Other languages are not filtered. */
export const COMMON_WORDS = new Set(
  `a about after again all also am an and any are aren't as at be because been before being but by
  can can't could couldn't did didn't do does doesn't doing don't done down each else even every for
  from get got had has have haven't having he he's her here him his how i i'd i'll i'm i've if in
  into is isn't it it's its just like me more most much my myself no not now of off on once one only
  or other our out over own really same she she's should so some still such than that that's the
  their them then there there's these they they're this those through to too under until up us very
  was wasn't we we'll we're we've were what when where which while who why will with won't would
  wouldn't you you're your`.split(/\s+/),
);
