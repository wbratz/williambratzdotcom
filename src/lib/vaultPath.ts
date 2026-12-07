export type VaultStageStatus =
  "built" | "pilot" | "measured" | "output" | "in-progress";

export type VaultStage = {
  short: string;
  role: string;
  title: string;
  status: VaultStageStatus;
  summary: string;
  details: string[];
  handoff: string;
  example: string;
  boundary: string;
};

export const vaultStages: VaultStage[] = [
  {
    short: "Sources",
    role: "Files, code, sessions",
    title: "A session proposes a cap on retries",
    status: "built",
    summary:
      "While fixing an outage, an engineer and a coding agent propose that a service retry a failed call at most three times. The session keeps their reasons. The service’s owner hasn’t approved the cap yet. Sessions like this, along with decisions, conversations, notes, and code changes, are what the Vault learns from.",
    details: [
      "A source shows what happened or what someone said. It doesn’t prove that the claim is still true, or true everywhere.",
      "Where a source came from, when, and who may see it all matter. The next reader needs to know whose view the record holds.",
    ],
    handoff:
      "The session goes to intake, which checks it before any agent can read it.",
    example:
      "Their reason, as recorded: each extra retry adds load to a downstream service that is already failing.",
    boundary:
      "These are made-up examples. The map doesn’t show private Vault records.",
  },
  {
    short: "Intake",
    role: "Privacy and routing gate",
    title: "The session is checked and filed by service",
    status: "built",
    summary:
      "Before any agent can read the retry session, the Vault checks that it’s allowed in. Every source passes this gate, which records where it came from and decides where it belongs.",
    details: [
      "Privacy and consent checks decide what can be processed or published.",
      "How much authority a source carries decides which pages an agent may change because of it.",
    ],
    handoff:
      "The accepted session is saved as raw evidence that people and agents can inspect.",
    example:
      "The retry session is filed under the service it’s about, with its date and origin attached.",
    boundary:
      "Filing the session doesn’t approve the cap. This gate stays visible so a useful summary can’t quietly become an authorized decision, and a model’s verdict alone can’t authorize publishing or a policy change.",
  },
  {
    short: "Raw",
    role: "Evidence archive",
    title: "The original session is kept as written",
    status: "built",
    summary:
      "The Vault stores the retry session exactly as it was, separate from anything it later writes about it. A person or agent can open it and read what was actually said.",
    details: [
      "Claims in the wiki can link to the exact passage, so a person or agent can check them.",
      "The session keeps its date and origin, so a reader can tell when and where it was said.",
    ],
    handoff:
      "A compile step reads new sources and drafts wiki pages that cite them.",
    example:
      "Raw is only ever added to. If the owner later raises the cap to five, that becomes new evidence, and the original session stays as it was.",
    boundary:
      "A matching quote proves the words were said, not that the conclusion follows from them.",
  },
  {
    short: "Wiki",
    role: "Cited knowledge pages",
    title: "The owner approves the retry rule",
    status: "built",
    summary:
      "The compile step drafts a wiki page from the session, and the service’s owner approves the cap. The page then states the rule, why it exists, and where it applies, with a link back to the session.",
    details: [
      "A model helps pull out and connect the material. Code writes and checks the files, citations, and indexes.",
      "A cited page isn’t automatically usable knowledge. The reader still has to see how the rule connects to the service, where it stops applying, and how certain it is.",
    ],
    handoff:
      "The page and its claims feed the next step, which pins down what each term means.",
    example:
      "Like every wiki page, it ties the decision, its limits, and any open disagreement to the sources behind them.",
    boundary:
      "The page is the Vault’s maintained reading of the session. The session stays available to check it against.",
  },
  {
    short: "Ontology",
    role: "Terms and relationships",
    title: "The rule is linked to its service and owner",
    status: "pilot",
    summary:
      "In a local pilot, the retry rule becomes a claim with a stated scope, linked to the service it governs, the failure it guards against, and who has the authority to change it. Defined terms and links that name each relationship make it easier to see what a page means and where its rules apply.",
    details: [
      "The design follows Talisman’s progression: vocabulary, metadata, taxonomy, thesaurus, ontology, and knowledge graph. Those stages guide the design. They aren’t six services already running in the Vault.",
      "The pilot records stable concepts, scoped claims, and typed links that say how two things relate or what evidence supports a claim.",
    ],
    handoff:
      "Reviewed terms and claims are added back to the readable pages and the views built from them.",
    example:
      "The pilot also keeps the engineer’s suggestion to cap retries separate from the owner’s decision to adopt it.",
    boundary:
      "A formal ontology or a dedicated graph service still has to earn its place by answering real questions.",
  },
  {
    short: "Storage",
    role: "Markdown and indexes",
    title: "The retry page is saved and indexed",
    status: "built",
    summary:
      "The retry rule lives in a Markdown file a person can open and read. The indexes, search, and a small graph view are all built from those files.",
    details: [
      "Small summary files and indexes give agents a cheap place to start. Deeper pages stay available without filling the first prompt.",
      "The pilot builds its graph view from reviewed records. A separate graph database would be a second copy to keep in sync.",
    ],
    handoff:
      "Search and the indexes give agents a way in, narrowed to the service they’re working on.",
    example:
      "A short index entry points agents to the retry page, so they can find it without loading the whole page up front.",
    boundary:
      "A graph view helps you inspect connections. It doesn’t prove they’re correct.",
  },
  {
    short: "Retrieval",
    role: "Find the right pages",
    title: "A later retry task finds the rule",
    status: "built",
    summary:
      "Weeks later, an agent is asked to change how the service handles failures. It starts from the small index, searches for retries in that service, finds the rule, and only then opens the session behind it.",
    details: [
      "Search checks test whether the right page comes up. They don’t prove that the final answer is supported or useful.",
    ],
    handoff:
      "The pages and rules it picks become context for the current work.",
    example:
      "If another service has the same overload problem, shared labels and links can help its tasks reach this rule too.",
    boundary:
      "A top search result is a route to evidence, not the answer itself.",
  },
  {
    short: "Serving",
    role: "Context to the agent",
    title: "The rule comes back with the edit result",
    status: "measured",
    summary:
      "The agent edits a file the retry rule covers. The edit goes through, and the result comes back with the rule attached, leaving out pages that don’t apply. The aim is the smallest context that applies, delivered when the agent can use it.",
    details: [
      "The agent can follow the rule’s citation to the session, check the current code, and keep the rule out of unrelated work.",
      "Blind coding runs measured the changes that resulted. A separate routing test measured whether rules stored far from the work were seen before the first edit.",
    ],
    handoff: "The agent uses what it was shown to write an answer or a change.",
    example:
      "If the edit removed the cap or raised it, the agent checks its change against the rule and fixes it.",
    boundary:
      "The goal is the context that applies, not every document in every prompt.",
  },
  {
    short: "Answer",
    role: "Result to the person",
    title: "The person gets the change and the reason",
    status: "output",
    summary:
      "The engineer gets the change back with the cap still in place, a short reason it’s there, and a link to the rule. The Vault aims to make any answer, recommendation, or change something you can check against evidence.",
    details: [
      "A useful answer ties its conclusion to the evidence and the rules it used.",
      "For engineering work, the change itself is the output. Its tests and review are evidence about the result. They don’t replace explaining the decision.",
    ],
    handoff: "The result and the trail behind it become material for review.",
    example:
      "A good answer also says what it isn’t sure of, such as whether three is still the right number at today’s traffic.",
    boundary:
      "Finding the right page doesn’t guarantee that the answer or change is right.",
  },
  {
    short: "Review",
    role: "Grade the result",
    title: "Search, answer, and change are each graded",
    status: "in-progress",
    summary:
      "Three questions are graded separately: did search find the retry page, does the evidence back the answer, and how good is the resulting change?",
    details: [
      "Existing search checks measure whether the right pages are found, and blind coding tests grade the changes. Local pilots check narrower distinctions in answers, such as an engineer’s suggestion versus an owner’s decision.",
    ],
    handoff: "Corrections and new evidence feed the next compile and review.",
    example:
      "If the agent missed the rule, the fix might be a corrected source, a clearer term, a better search route, or showing the rule at a different moment. Fixes go back into the wiki and the semantic model.",
    boundary:
      "The current compiler doesn’t automatically prove that every claim it writes follows from its citation.",
  },
];

export const ontologySteps = [
  "Vocabulary",
  "Metadata",
  "Taxonomy",
  "Thesaurus",
  "Ontology",
  "Knowledge graph",
];
